import dns from "node:dns";
dns.setDefaultResultOrder("ipv4first");
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const PIXABAY_API_KEY = process.env.PIXABAY_API_KEY || '';
const CUSTOM_AUDIO_INPUT = (process.env.CUSTOM_AUDIO || '').trim();
const RAW_INPUT =
  process.env.IDE_KONTEN ||
  process.env.TOPIC ||
  process.argv.slice(2).join(' ') ||
  '';

if (!GEMINI_API_KEY) {
  console.error('ERROR: GEMINI_API_KEY belum diset di Secrets GitHub.');
  process.exit(1);
}

// Generate BGM Ambient & SFX Whoosh otomatis menggunakan FFmpeg
function generateSoundDesignAssets(totalDurationSec) {
  const publicDir = path.resolve('public');
  fs.mkdirSync(publicDir, { recursive: true });

  const whooshPath = path.join(publicDir, 'sfx_whoosh.mp3');
  const bgmPath = path.join(publicDir, 'bgm_ambient.mp3');

  let hasWhoosh = false;
  let hasBgm = false;

  try {
    execSync(
      `ffmpeg -y -f lavfi -i "anoisesrc=d=0.35:c=pink:r=44100:a=0.4" -af "bandpass=f=650:w=500,afade=t=in:st=0:d=0.08,afade=t=out:st=0.12:d=0.23" -c:a libmp3lame -q:a 4 "${whooshPath}"`,
      { stdio: 'ignore' }
    );
    hasWhoosh = fs.existsSync(whooshPath);
  } catch (err) {
    console.warn('Lewati pembuatan SFX Whoosh:', err.message);
  }

  try {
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

function resolvePublicAsset(filename) {
  if (!filename) return undefined;
  const publicDir = path.resolve('public');
  const clean = filename.replace(/^\/+/, '').replace(/^public\//i, '');
  if (fs.existsSync(path.join(publicDir, clean))) return clean;

  const altUnderscore = clean.replace(/\s+/g, '_');
  if (fs.existsSync(path.join(publicDir, altUnderscore))) return altUnderscore;

  const altSpace = clean.replace(/_/g, ' ');
  if (fs.existsSync(path.join(publicDir, altSpace))) return altSpace;

  return undefined;
}

async function callGeminiWithFallback(promptText) {
  const models = [
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'gemini-2.0-flash',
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
              temperature: 0.6,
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

async function sendVideoToTelegram(videoPath, caption) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.log("Kredensial Telegram tidak ditemukan, melewati pengiriman Telegram.");
    return;
  }

  let fileToSend = videoPath;
  const stats = fs.statSync(videoPath);
  const fileSizeMB = stats.size / (1024 * 1024);
  console.log(`Ukuran video: ${fileSizeMB.toFixed(2)} MB`);

  if (fileSizeMB > 48) {
    console.log("Ukuran melebihi 48 MB, mengompres video untuk Telegram...");
    const compressedPath = videoPath.replace(/\.mp4$/, "_tg.mp4");
    execSync(
      `ffmpeg -y -i "${videoPath}" -c:v libx264 -crf 28 -preset fast -c:a aac -b:a 96k "${compressedPath}"`,
      { stdio: "inherit" }
    );
    fileToSend = compressedPath;
  }

  const form = new FormData();
  form.append("chat_id", chatId);
  form.append("caption", caption || "");
  const fileBuffer = fs.readFileSync(fileToSend);
  form.append("video", new Blob([fileBuffer], { type: "video/mp4" }), path.basename(fileToSend));

  const res = await fetch(`https://api.telegram.org/bot${token}/sendVideo`, {
    method: "POST",
    body: form,
  });
  const data = await res.json();

  if (!data.ok) {
    console.warn(`Peringatan: Gagal kirim ke Telegram (${JSON.stringify(data)}).`);
  } else {
    console.log("Video berhasil terkirim ke Telegram!");
  }
}

async function main() {
  const publicDir = path.resolve('public');
  fs.mkdirSync(publicDir, { recursive: true });

  const timestampJsonPath = path.join(publicDir, 'audio_timestamps.json');
  let whisperData = null;
  if (fs.existsSync(timestampJsonPath)) {
    whisperData = JSON.parse(fs.readFileSync(timestampJsonPath, 'utf-8'));
    console.log(`Ditemukan data timestamp Whisper untuk: ${whisperData.audioFile} (${whisperData.segments.length} segmen)`);
  }

  const systemPrompt = `
Kamu adalah Information Designer & Motion Graphic Director kelas studio untuk video vertikal 9:16 (1080x1920, 30fps).
Tugas utamamu: ubah input menjadi skenario motion graphic yang sangat visual, bersih, dan padat animasi.

ATURAN WAJIB:
1. Jika diberikan DATA TIMESTAMP AUDIO (start, end, text), kamu WAJIB membagi atau mengelompokkan segmen-segmen tersebut menjadi 4 sampai 8 scene yang berurutan tanpa celah waktu. Hitung "durationInSeconds" tiap scene agar PERSIS sama dengan selisih waktu segmen yang digabung (end terakhir dikurangi start awal).
2. Jangan pernah menulis teks metadata/instruksi ke dalam title, badge, atau visualData. Judul scene maksimal 5 kata tajam.
3. Variasikan "layoutType" antar scene menggunakan SALAH SATU dari 7 tipe resmi berikut:
   - "hero-hook": Pembuka/penutup atau kutipan penting (bisa memakai arabicText & quoteBox jika tema Islami, atau steps sorotan).
   - "kinetic-morph": Kata-kata kunci raksasa yang bergantian muncul (wajib isi visualData.morphWords).
   - "tree-diagram": Diagram pohon bercabang dari 1 akar ke 2-3 cabang (wajib isi visualData.rootLabel dan visualData.steps).
   - "relation-diagram": Hubungan sebab-akibat / subjek ke predikat (wajib isi visualData.nodeA, nodeB, relationPositive, relationNegative).
   - "stat-focus": Sorotan angka/fakta utama besar di atas + poin penjelasan di bawah (wajib isi visualData.bigStat & bigStatSub).
   - "split-comparison": Perbandingan dua sisi kontras kiri/atas vs kanan/bawah (wajib isi visualData.leftSide & rightSide).
   - "process-flow": Daftar langkah berurutan atau checklist dengan ikon (wajib isi visualData.steps dengan icon: key, fire, shield, book, brain, scale, bolt, alert, chart, gear, spark, check).

WAJIB keluarkan HANYA valid JSON tanpa markdown fence:
{
  "title": "Judul Utama Video",
  "theme": "auto",
  "scenes": [
    {
      "badge": "01 • KONSEP",
      "title": "JUDUL SINGKAT (2-5 KATA)",
      "narration": "Teks narasi bahasa Indonesia pada segmen waktu ini.",
      "durationInSeconds": 4.5,
      "layoutType": "split-comparison",
      "visualData": {
        "arabicText": "Opsional jika ada dalil/istilah Arab",
        "quoteBox": "Opsional terjemahan atau kutipan inti",
        "rootLabel": "AKAR UTAMA (untuk tree-diagram)",
        "bigStat": "85% (untuk stat-focus)",
        "bigStatSub": "Keterangan singkat angka",
        "nodeA": "SUBJEK (untuk relation-diagram)",
        "nodeB": "SIFAT / HUKUM",
        "relationPositive": "Menetapkan sifat",
        "relationNegative": "Meniadakan sifat",
        "morphWords": [
          { "word": "KATA 1", "sub": "Penjelasan singkat", "color": "#FACC15" },
          { "word": "KATA 2", "sub": "Penjelasan singkat", "color": "#38BDF8" }
        ],
        "leftSide": {
          "label": "KONDISI LAMA",
          "points": ["Poin masalah 1", "Poin masalah 2"],
          "isPositive": false
        },
        "rightSide": {
          "label": "SOLUSI OPTIMAL",
          "points": ["Poin solusi 1", "Poin solusi 2"],
          "isPositive": true
        },
        "steps": [
          { "title": "Poin Utama 1", "detail": "Keterangan singkat 3-5 kata", "icon": "bolt", "strike": false },
          { "title": "Poin Utama 2", "detail": "Keterangan singkat 3-5 kata", "icon": "shield", "strike": false }
        ],
        "bottomNote": "Kesimpulan 1 kalimat pendek (opsional)"
      }
    }
  ]
}
`;

  let scenario;
  const trimmed = RAW_INPUT.trim();

  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    console.log('Input terdeteksi sebagai JSON langsung...');
    scenario = JSON.parse(trimmed);
  } else {
    let userPayload = '';
    if (whisperData && whisperData.segments.length > 0) {
      userPayload += `DATA TIMESTAMP AUDIO (${whisperData.audioFile}):\n${JSON.stringify(whisperData.segments, null, 2)}\n\n`;
    }
    if (trimmed) {
      userPayload += `CATATAN / KONTEKS TAMBAHAN USER:\n${trimmed}`;
    } else if (!whisperData) {
      userPayload += `TOPIK:\nPerbandingan Takt Time vs Cycle Time di Lini Produksi`;
    }

    scenario = await callGeminiWithFallback(`${systemPrompt}\n\n${userPayload}`);
  }

  const scenes = Array.isArray(scenario.scenes) ? scenario.scenes : [];
  if (scenes.length === 0) {
    throw new Error('JSON tidak memiliki array scenes yang valid.');
  }

  let customAudioFilename = resolvePublicAsset(
    CUSTOM_AUDIO_INPUT || scenario.audioFile || scenario.audioUrl || (whisperData && whisperData.audioFile)
  );

  const customAudioFullPath = customAudioFilename
    ? path.join(publicDir, customAudioFilename)
    : '';
  const useCustomGlobalAudio =
    Boolean(customAudioFilename) && fs.existsSync(customAudioFullPath);

  if (useCustomGlobalAudio) {
    console.log(`Menggunakan file VO kustom: "${customAudioFilename}"`);
  } else {
    console.log('Menggunakan Google TTS otomatis per scene.');
  }

  const FPS = 30;
  let totalFrames = 0;
  const enrichedScenes = [];

  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    const localMediaFile = resolvePublicAsset(s.mediaFile);
    const narrationText = (s.narration || s.subtitle || s.title || '').trim();
    let sceneAudioFilename = undefined;
    let audioDurSec = 0;

    if (!useCustomGlobalAudio && !s.audioFile) {
      const generatedName = `scene_${i + 1}.mp3`;
      const generatedFullPath = path.join(publicDir, generatedName);
      const ok = await generateTTSForScene(narrationText, generatedFullPath);
      if (ok) {
        sceneAudioFilename = generatedName;
        audioDurSec = getAudioDurationSeconds(generatedFullPath);
      }
    } else if (s.audioFile) {
      const resolvedSceneAudio = resolvePublicAsset(s.audioFile);
      if (resolvedSceneAudio) {
        sceneAudioFilename = resolvedSceneAudio;
        audioDurSec = getAudioDurationSeconds(path.join(publicDir, resolvedSceneAudio));
      }
    }

    let sec;
    if (s.durationInSeconds && s.durationInSeconds > 0) {
      sec = Number(s.durationInSeconds);
    } else if (audioDurSec > 0) {
      sec = audioDurSec + 0.4;
    } else {
      const words = Math.max(3, narrationText.split(/\s+/).length);
      sec = Math.max(3, words * 0.42);
    }

    const durationInFrames = Math.round(sec * FPS);
    totalFrames += durationInFrames;

    console.log(
      `Scene ${i + 1} [${s.layoutType || 'process-flow'}]: durasi=${sec.toFixed(2)}s (${durationInFrames} frames)`
    );

    enrichedScenes.push({
      ...s,
      id: i + 1,
      mediaFile: localMediaFile || s.mediaFile,
      audioFile: sceneAudioFilename,
      durationInSeconds: Number(sec.toFixed(2)),
      durationInFrames,
    });
  }

  if (useCustomGlobalAudio) {
    const customSec = getAudioDurationSeconds(customAudioFullPath);
    if (customSec > 0) {
      const customTotalFrames = Math.ceil(customSec * FPS);
      const diff = customTotalFrames - totalFrames;
      if (Math.abs(diff) > 0 && enrichedScenes.length > 0) {
        const last = enrichedScenes[enrichedScenes.length - 1];
        last.durationInFrames = Math.max(30, last.durationInFrames + diff);
        last.durationInSeconds = Number((last.durationInFrames / FPS).toFixed(2));
        totalFrames = enrichedScenes.reduce((acc, item) => acc + item.durationInFrames, 0);
      }
    }
  }

  const totalDurationSec = totalFrames / FPS;
  const soundAssets = generateSoundDesignAssets(totalDurationSec);

  const finalProps = {
    title: scenario.title || 'Orion Motion Video',
    theme: scenario.theme || 'auto',
    accentColor: scenario.accentColor,
    audioFile: useCustomGlobalAudio ? customAudioFilename : undefined,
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
    `npx remotion render DynamicMotionVideo "${outputVideoPath}" --props="${propsPath}" --crf=23`,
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
