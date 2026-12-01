import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const PIXABAY_API_KEY = process.env.PIXABAY_API_KEY || '';
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';
const RAW_INPUT =
  process.env.IDE_KONTEN ||
  process.env.TOPIC ||
  process.argv.slice(2).join(' ') ||
  'Perbandingan Takt Time vs Cycle Time';

if (!GEMINI_API_KEY) {
  console.error('ERROR: GEMINI_API_KEY belum diset di Secrets GitHub.');
  process.exit(1);
}

// Generate BGM Ambient & SFX Whoosh secara otomatis menggunakan FFmpeg
function generateSoundDesignAssets(totalDurationSec) {
  const publicDir = path.resolve('public');
  fs.mkdirSync(publicDir, { recursive: true });

  const whooshPath = path.join(publicDir, 'sfx_whoosh.mp3');
  const bgmPath = path.join(publicDir, 'bgm_ambient.mp3');

  let hasWhoosh = false;
  let hasBgm = false;

  try {
    // SFX Whoosh halus 0.35 detik (pink noise terfilter sweep)
    execSync(
      `ffmpeg -y -f lavfi -i "anoisesrc=d=0.35:c=pink:r=44100:a=0.4" -af "bandpass=f=650:w=500,afade=t=in:st=0:d=0.08,afade=t=out:st=0.12:d=0.23" -c:a libmp3lame -q:a 4 "${whooshPath}"`,
      { stdio: 'ignore' }
    );
    hasWhoosh = fs.existsSync(whooshPath);
  } catch (err) {
    console.warn('Lewati pembuatan SFX Whoosh:', err.message);
  }

  try {
    // BGM Ambient Synth Pad hangat (akor harmonis frekuensi rendah + modulasi halus)
    const dur = Math.max(10, Math.ceil(totalDurationSec + 2));
    execSync(
      `ffmpeg -y -f lavfi -i "aevalsrc=0.18*sin(2*PI*130.81*t)+0.14*sin(2*PI*196.00*t)+0.12*sin(2*PI*246.94*t)+0.10*sin(2*PI*293.66*t):d=${dur}:s=44100" -af "lowpass=f=480,tremolo=f=0.25:d=0.35,afade=t=in:st=0:d=1.5,afade=t=out:st=${dur - 1.5}:d=1.5" -c:a libmp3lame -q:a 5 "${bgmPath}"`,
      { stdio: 'ignore' }
    );
    hasBgm = fs.existsSync(bgmPath);
  } catch (err) {
    console.warn('Lewati pembuatan BGM Ambient:', err.message);
  }

  return {
    sfxWhooshFile: hasWhoosh ? 'sfx_whoosh.mp3' : undefined,
    bgmFile: hasBgm ? 'bgm_ambient.mp3' : undefined,
  };
}

async function fetchPixabayImage(keyword) {
  if (!PIXABAY_API_KEY || !keyword) return '';
  try {
    const query = encodeURIComponent(keyword);
    const url = `https://pixabay.com/api/?key=${PIXABAY_API_KEY}&q=${query}&image_type=photo&orientation=vertical&per_page=3`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.hits && data.hits.length > 0) {
      return data.hits[0].largeImageURL || data.hits[0].webformatURL || '';
    }
  } catch (err) {
    console.warn(`Gagal ambil gambar Pixabay untuk "${keyword}":`, err.message);
  }
  return '';
}

async function generateTTSForScene(text, outputPath) {
  try {
    const cleanText = text.replace(/\s+/g, ' ').trim();
    if (!cleanText) return false;

    const sentences = cleanText
      .match(/[^.!?]+[.!?]*/g)
      ?.map((s) => s.trim())
      .filter(Boolean) || [cleanText];

    const chunks = [];
    let current = '';
    for (const s of sentences) {
      if ((current + ' ' + s).trim().length <= 180) {
        current = (current + ' ' + s).trim();
      } else {
        if (current) chunks.push(current);
        current = s.slice(0, 180);
      }
    }
    if (current) chunks.push(current);

    const buffers = [];
    for (const chunk of chunks) {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(
        chunk
      )}&tl=id&client=tw-ob`;
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const arrayBuf = await res.arrayBuffer();
      buffers.push(Buffer.from(arrayBuf));
    }

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, Buffer.concat(buffers));
    return true;
  } catch (err) {
    console.warn(`Gagal membuat TTS untuk "${outputPath}":`, err.message);
    return false;
  }
}

function getAudioDurationSeconds(filePath) {
  try {
    const out = execSync(
      `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${filePath}"`
    )
      .toString()
      .trim();
    const sec = parseFloat(out);
    return isNaN(sec) ? 0 : sec;
  } catch {
    return 0;
  }
}

async function callGeminiWithFallback(promptText) {
  const models = [
    'gemini-3.8-flash',
    'gemini-3.5-flash-lite',
    'gemini-3.5-flash',
  ];
  let lastError = null;

  for (const model of models) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(`Memanggil Gemini (${model}, percobaan ${attempt})...`);
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: promptText }] }],
            generationConfig: {
              temperature: 0.7,
              responseMimeType: 'application/json',
            },
          }),
        });

        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`HTTP ${response.status}: ${errText}`);
        }

        const result = await response.json();
        const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
        const cleanedJson = rawText
          .replace(/^```json\s*/i, '')
          .replace(/```\s*$/i, '')
          .trim();
        return JSON.parse(cleanedJson);
      } catch (err) {
        lastError = err;
        console.warn(`Gagal dengan ${model} (percobaan ${attempt}):`, err.message);
        await new Promise((r) => setTimeout(r, 4000 * attempt));
      }
    }
  }
  throw lastError || new Error('Semua model Gemini gagal merespons.');
}

async function sendVideoToTelegram(videoPath, captionText) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.warn('TELEGRAM_BOT_TOKEN atau TELEGRAM_CHAT_ID kosong. Lewati kirim Telegram.');
    return;
  }
  if (!fs.existsSync(videoPath)) {
    throw new Error(`File video tidak ditemukan untuk dikirim ke Telegram: ${videoPath}`);
  }

  console.log('Mengirim video ke Telegram...');
  const formData = new FormData();
  formData.append('chat_id', TELEGRAM_CHAT_ID);
  formData.append('caption', captionText.slice(0, 1000));
  formData.append('supports_streaming', 'true');

  const fileBuffer = fs.readFileSync(videoPath);
  const blob = new Blob([fileBuffer], { type: 'video/mp4' });
  formData.append('video', blob, path.basename(videoPath));

  const tgUrl = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendVideo`;
  const res = await fetch(tgUrl, {
    method: 'POST',
    body: formData,
  });

  const tgData = await res.json();
  if (!res.ok || !tgData.ok) {
    throw new Error(`Gagal kirim ke Telegram: ${JSON.stringify(tgData)}`);
  }
  console.log('SUKSES! Video berhasil terkirim ke Telegram.');
}

async function main() {
  console.log('Memproses topik/input:', RAW_INPUT);

  const systemPrompt = `
Kamu adalah Information Designer & Motion Graphic Director untuk video vertikal edukasi 9:16 (1080x1920, 30fps).
Tugas utamamu: ubah topik atau naskah menjadi 4 sampai 5 scene motion graphic di mana SETIAP ELEMEN VISUAL DI LAYAR BENAR-BENAR MEMVISUALISASIKAN ISI NARASI.

WAJIB keluarkan HANYA valid JSON tanpa markdown fence atau teks tambahan apa pun.
Gunakan struktur berikut:
{
  "title": "Judul Utama Video",
  "accentColor": "#38BDF8",
  "scenes": [
    {
      "badge": "KONSEP INTI",
      "title": "JUDUL SINGKAT SCENE (2-5 KATA)",
      "secondaryTitle": "TEKS PENGGANTI (hanya jika textAnimation = text-morph)",
      "subtitle": "Ringkasan 1 kalimat singkat.",
      "narration": "Kalimat voiceover bahasa Indonesia yang natural, padat, dan jelas (15-25 kata per scene).",
      "textAnimation": "mask-reveal",
      "layoutType": "split-comparison",
      "visualData": {
        "leftSide": {
          "label": "CARA LAMA",
          "points": ["Poin masalah 1", "Poin masalah 2"],
          "isPositive": false
        },
        "rightSide": {
          "label": "CARA BARU",
          "points": ["Poin solusi 1", "Poin solusi 2"],
          "isPositive": true
        },
        "steps": [
          { "title": "Nama Poin / Tahap 1", "detail": "Penjelasan singkat 3-5 kata", "icon": "bolt" },
          { "title": "Nama Poin / Tahap 2", "detail": "Penjelasan singkat 3-5 kata", "icon": "gear" },
          { "title": "Nama Poin / Tahap 3", "detail": "Penjelasan singkat 3-5 kata", "icon": "check" }
        ],
        "metrics": [
          { "label": "Metrik A", "value": 40, "unit": "%" },
          { "label": "Metrik B", "value": 85, "unit": "%" }
        ],
        "highlightStat": "EFISIENSI +45%"
      },
      "imageKeyword": "kata kunci bahasa Inggris untuk latar halus"
    }
  ]
}

ATURAN WAJIB PEMILIHAN "layoutType":
1. "hero-hook": WAJIB untuk Scene 1 (pembuka hook) dan boleh untuk Scene terakhir (kesimpulan tajam).
2. "split-comparison": WAJIB jika narasi membandingkan dua hal (Masalah vs Solusi, Sebelum vs Sesudah). Isi "leftSide" dan "rightSide".
3. "process-flow": WAJIB jika narasi menjelaskan langkah berurutan, cara kerja sistem, atau sebab-akibat. Isi 3-4 item di "steps".
4. "bullet-cards": WAJIB jika narasi menyebutkan daftar poin/jenis (jenis pemborosan, 3 penyebab utama, 3 prinsip). Isi 3-4 item di "steps" sesuai poin di narasi.
5. "cycle-loop": WAJIB jika narasi membahas siklus berulang (PDCA, Kaizen, perbaikan berkelanjutan). Isi 4 tahap di "steps".
6. "metric-chart": WAJIB jika narasi menyebut angka perbandingan, persentase, atau efisiensi. Isi "metrics" dan "highlightStat".

ATURAN PILIHAN "icon" pada steps: "gear", "alert", "check", "chart", "bolt", atau "shield".
ATURAN PILIHAN "textAnimation": "mask-reveal", "spring-pop", "highlighter-wipe", "counting", "blur-in", "tracking", "scramble", "text-morph", "letter-wave", "typewriter".
`;

  let scenario;
  const trimmed = RAW_INPUT.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    console.log('Input terdeteksi sebagai JSON langsung, melewati pemanggilan Gemini...');
    scenario = JSON.parse(trimmed);
  } else {
    scenario = await callGeminiWithFallback(`${systemPrompt}\n\nINPUT USER:\n${RAW_INPUT}`);
  }

  const scenes = Array.isArray(scenario.scenes) ? scenario.scenes : [];
  if (scenes.length === 0) {
    throw new Error('JSON tidak memiliki array scenes yang valid.');
  }

  const FPS = 30;
  let totalFrames = 0;
  const enrichedScenes = [];

  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];

    if (!s.imageUrl && s.imageKeyword) {
      s.imageUrl = await fetchPixabayImage(s.imageKeyword);
    }

    const narrationText = (s.narration || s.subtitle || s.title || '').trim();
    const sceneAudioFilename = `scene_${i + 1}.mp3`;
    const sceneAudioFullPath = path.resolve('public', sceneAudioFilename);

    const hasSceneAudio = await generateTTSForScene(narrationText, sceneAudioFullPath);
    const audioDurSec = hasSceneAudio ? getAudioDurationSeconds(sceneAudioFullPath) : 0;

    let sec;
    if (s.durationInSeconds) {
      sec = s.durationInSeconds;
    } else if (audioDurSec > 0) {
      sec = audioDurSec + 0.45;
    } else {
      const words = Math.max(3, narrationText.split(/\s+/).length);
      sec = Math.max(3, words * 0.45);
    }

    const durationInFrames = Math.round(sec * FPS);
    totalFrames += durationInFrames;

    console.log(
      `Scene ${i + 1} [${s.layoutType || 'auto'}]: audio=${audioDurSec.toFixed(2)}s -> durasi=${sec.toFixed(2)}s (${durationInFrames} frames)`
    );

    enrichedScenes.push({
      ...s,
      id: i + 1,
      audioFile: hasSceneAudio ? sceneAudioFilename : undefined,
      durationInSeconds: Number(sec.toFixed(2)),
      durationInFrames,
    });
  }

  const totalDurationSec = totalFrames / FPS;
  const soundAssets = generateSoundDesignAssets(totalDurationSec);

  const finalProps = {
    title: scenario.title || 'Orion Motion Video',
    accentColor: scenario.accentColor || '#38BDF8',
    bgColor: '#0A0F1C',
    bgmFile: soundAssets.bgmFile,
    sfxWhooshFile: soundAssets.sfxWhooshFile,
    totalDurationInFrames: totalFrames,
    scenes: enrichedScenes,
  };

  const propsPath = path.resolve('props.json');
  fs.writeFileSync(propsPath, JSON.stringify(finalProps, null, 2), 'utf-8');
  fs.mkdirSync(path.resolve('src'), { recursive: true });
  fs.writeFileSync(path.resolve('src/input-props.json'), JSON.stringify(finalProps, null, 2), 'utf-8');

  const outDir = path.resolve('out');
  fs.mkdirSync(outDir, { recursive: true });
  const outputVideoPath = path.join(outDir, 'video_1.mp4');

  console.log(`Mulai merender DynamicMotionVideo (${totalFrames} frames / ${totalDurationSec.toFixed(1)}s)...`);
  execSync(
    `npx remotion render DynamicMotionVideo "${outputVideoPath}" --props="${propsPath}" --crf=24`,
    { stdio: 'inherit' }
  );

  console.log('Render selesai:', outputVideoPath);

  await sendVideoToTelegram(
    outputVideoPath,
    `🎬 *${finalProps.title}*\nDurasi: ${totalDurationSec.toFixed(1)} detik | ${enrichedScenes.length} Scene`
  );
}

main().catch((err) => {
  console.error('Fatal Error di generate.mjs:', err);
  process.exit(1);
});
