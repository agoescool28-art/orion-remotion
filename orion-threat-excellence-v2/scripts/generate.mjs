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

async function generateTTS(fullText, outputPath) {
  try {
    const sentences = fullText
      .match(/[^.!?]+[.!?]*/g)
      ?.map((s) => s.trim())
      .filter(Boolean) || [fullText];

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
    console.log('Audio voiceover berhasil dibuat:', outputPath);
    return true;
  } catch (err) {
    console.warn('Gagal membuat TTS otomatis, lanjut tanpa audio baru:', err.message);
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
Kamu adalah Director Motion Graphic untuk video vertikal 9:16 (1080x1920, 30fps).
Ubah topik atau naskah pengguna menjadi skenario JSON terstruktur dengan 4 sampai 6 scene yang padat, visual, dan enak dibaca.

WAJIB keluarkan HANYA valid JSON tanpa markdown fence atau teks tambahan apa pun.
Gunakan format persis seperti ini:
{
  "title": "Judul Utama Video",
  "accentColor": "#38BDF8",
  "scenes": [
    {
      "badge": "HOOK",
      "title": "TEKS UTAMA SINGKAT (2-5 KATA)",
      "secondaryTitle": "TEKS PENGGANTI (hanya diisi jika textAnimation adalah text-morph)",
      "subtitle": "Penjelasan ringkas 1 kalimat yang tampil di kartu bawah.",
      "narration": "Kalimat voiceover bahasa Indonesia yang natural untuk scene ini.",
      "textAnimation": "mask-reveal",
      "visualStyle": "infographic",
      "visualData": {
        "items": [
          { "label": "Normal", "value": 90 },
          { "label": "Delay", "value": 35 }
        ],
        "leftLabel": "SEBELUM",
        "rightLabel": "SESUDAH",
        "metricValue": "85%",
        "metricUnit": "%"
      },
      "imageKeyword": "kata kunci bahasa Inggris untuk cari foto di Pixabay"
    }
  ]
}

ATURAN PILIHAN "textAnimation" (variasikan di tiap scene):
- "mask-reveal", "spring-pop", "highlighter-wipe", "counting" (wajib jika ada angka), "blur-in", "tracking", "scramble", "text-morph" (wajib isi secondaryTitle), "letter-wave", "typewriter" (maks 3 kata).

ATURAN PILIHAN "visualStyle" (pilih yang paling cocok dengan konteks tiap scene agar video dinamis dan tidak monoton):
- "kinetic-typography": untuk hook kuat, kutipan, atau penekanan ritmis
- "infographic": untuk data angka, perbandingan persentase, atau grafik (wajib isi visualData.items)
- "flat-2d-vector": untuk ilustrasi cara kerja mesin, roda gigi, atau sistem minimalis
- "isometric": untuk alur kerja pabrik, sistem 3D isometrik, atau tahapan proses (isi leftLabel & rightLabel)
- "whiteboard": untuk penjelasan konsep edukasi / diagram papan tulis
- "stick-figure": untuk ilustrasi perilaku, metafora, atau poin penting karakter
- "paper-cutout": untuk sejarah, arsip, atau dokumentasi
- "3d-motion": untuk tampilan objek 3D otomotif, produk, atau highlight utama
- "mixed-media": untuk footage/foto nyata dengan overlay HUD sinematik (menggunakan imageKeyword Pixabay)
- "abstract-glitch": untuk peringatan, masalah kritis, atau transisi energik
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

  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    if (!s.imageUrl && s.imageKeyword) {
      s.imageUrl = await fetchPixabayImage(s.imageKeyword);
    }
  }

  const fullNarration = scenes
    .map((s) => (s.narration || s.subtitle || s.title || '').trim())
    .filter(Boolean)
    .join('. ');

  const audioOutputPath = path.resolve('public/vo_generated.mp3');
  const hasAudio = await generateTTS(fullNarration, audioOutputPath);

  const totalAudioDuration = hasAudio ? getAudioDurationSeconds(audioOutputPath) : 0;
  const wordCounts = scenes.map((s) => {
    const txt = (s.narration || s.subtitle || s.title || '').trim();
    return Math.max(3, txt.split(/\s+/).length);
  });
  const totalWords = wordCounts.reduce((a, b) => a + b, 0);

  const FPS = 30;
  let totalFrames = 0;

  const enrichedScenes = scenes.map((s, idx) => {
    let sec;
    if (s.durationInSeconds) {
      sec = s.durationInSeconds;
    } else if (totalAudioDuration > 0) {
      sec = Math.max(2.5, (wordCounts[idx] / totalWords) * (totalAudioDuration + 0.8));
    } else {
      sec = Math.max(3, wordCounts[idx] * 0.42);
    }

    const durationInFrames = Math.round(sec * FPS);
    totalFrames += durationInFrames;

    return {
      ...s,
      id: idx + 1,
      durationInSeconds: Number(sec.toFixed(2)),
      durationInFrames,
    };
  });

  const finalProps = {
    title: scenario.title || 'Orion Motion Video',
    accentColor: scenario.accentColor || '#38BDF8',
    bgColor: '#0A0F1C',
    audioFile: hasAudio ? 'vo_generated.mp3' : undefined,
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

  console.log(`Mulai merender DynamicMotionVideo (${totalFrames} frames / ${(totalFrames / FPS).toFixed(1)}s)...`);
  execSync(
    `npx remotion render DynamicMotionVideo "${outputVideoPath}" --props="${propsPath}" --crf=24`,
    { stdio: 'inherit' }
  );

  console.log('Render selesai:', outputVideoPath);

  await sendVideoToTelegram(
    outputVideoPath,
    `🎬 *${finalProps.title}*\nDurasi: ${(totalFrames / FPS).toFixed(1)} detik | ${enrichedScenes.length} Scene`
  );
}

main().catch((err) => {
  console.error('Fatal Error di generate.mjs:', err);
  process.exit(1);
});
