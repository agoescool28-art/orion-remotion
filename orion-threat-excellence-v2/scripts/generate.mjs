import dns from "node:dns";
dns.setDefaultResultOrder("ipv4first");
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

// Ambil gambar atau footage video vertikal dari Pixabay
async function fetchPixabayMedia(keyword) {
  if (!PIXABAY_API_KEY || !keyword) return { imageUrl: '', videoUrl: '' };
  const query = encodeURIComponent(keyword);

  // 1. Coba cari video footage vertikal terlebih dahulu untuk gerakan visual dinamis
  try {
    const vidUrl = `https://pixabay.com/api/videos/?key=${PIXABAY_API_KEY}&q=${query}&per_page=3`;
    const vidRes = await fetch(vidUrl);
    const vidData = await vidRes.json();
    if (vidData.hits && vidData.hits.length > 0) {
      const videos = vidData.hits[0].videos || {};
      const chosen = videos.medium || videos.small || videos.large;
      if (chosen && chosen.url) {
        return {
          imageUrl: vidData.hits[0].userImageURL || '',
          videoUrl: chosen.url,
        };
      }
    }
  } catch (err) {
    console.warn(`Lewati video Pixabay untuk "${keyword}":`, err.message);
  }

  // 2. Fallback ke foto resolusi tinggi vertikal
  try {
    const imgUrl = `https://pixabay.com/api/?key=${PIXABAY_API_KEY}&q=${query}&image_type=photo&orientation=vertical&per_page=3`;
    const res = await fetch(imgUrl);
    const data = await res.json();
    if (data.hits && data.hits.length > 0) {
      return {
        imageUrl: data.hits[0].largeImageURL || data.hits[0].webformatURL || '',
        videoUrl: '',
      };
    }
  } catch (err) {
    console.warn(`Gagal ambil foto Pixabay untuk "${keyword}":`, err.message);
  }

  return { imageUrl: '', videoUrl: '' };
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

// Cari file lokal di public/ baik nama persis maupun versi spasi/underscore
function resolvePublicAsset(filename) {
  if (!filename) return undefined;
  const publicDir = path.resolve('public');
  const clean = filename.replace(/^\/+/, '');
  if (fs.existsSync(path.join(publicDir, clean))) return clean;

  const altUnderscore = clean.replace(/\s+/g, '_');
  if (fs.existsSync(path.join(publicDir, altUnderscore))) return altUnderscore;

  const altSpace = clean.replace(/_/g, ' ');
  if (fs.existsSync(path.join(publicDir, altSpace))) return altSpace;

  return undefined;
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

  // Telegram Bot API maksimal 50 MB -> kompres otomatis jika > 48 MB
  if (fileSizeMB > 48) {
    console.log("Ukuran melebihi 48 MB, mengompres video untuk Telegram...");
    const compressedPath = videoPath.replace(/\.mp4$/, "_tg.mp4");
    execSync(
      `ffmpeg -y -i "${videoPath}" -c:v libx264 -crf 28 -preset fast -c:a aac -b:a 96k "${compressedPath}"`,
      { stdio: "inherit" }
    );
    fileToSend = compressedPath;
    const newSizeMB = fs.statSync(fileToSend).size / (1024 * 1024);
    console.log(`Ukuran setelah kompresi: ${newSizeMB.toFixed(2)} MB`);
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
    // Gunakan console.warn agar Upload Video Artifact di GitHub Actions tetap jalan
    console.warn(`Peringatan: Gagal kirim ke Telegram (${JSON.stringify(data)}). Video tetap disimpan sebagai Artifact.`);
  } else {
    console.log("Video berhasil terkirim ke Telegram!");
  }
}
async function main() {
  console.log('Memproses topik/input:', RAW_INPUT);

  const systemPrompt = `
Kamu adalah Information Designer & Motion Graphic Director untuk video vertikal edukasi 9:16 (1080x1920, 30fps).
Tugas utamamu: ubah topik atau naskah menjadi 4 sampai 6 scene motion graphic dengan dominasi visual (gambar/footage/diagram tajam) dan teks ringkas.

WAJIB keluarkan HANYA valid JSON tanpa markdown fence atau teks tambahan apa pun.
Gunakan struktur berikut:
{
  "title": "Judul Utama Video",
  "bgColor": "#0A0F1C",
  "accentColor": "#38BDF8",
  "visualFocus": "media-dominant",
  "scenes": [
    {
      "badge": "01 • KONSEP INTI",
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
          { "title": "Nama Poin 1", "detail": "Penjelasan 3-5 kata", "icon": "bolt" },
          { "title": "Nama Poin 2", "detail": "Penjelasan 3-5 kata", "icon": "gear" }
        ],
        "metrics": [
          { "label": "Metrik A", "value": 40, "unit": "%" },
          { "label": "Metrik B", "value": 85, "unit": "%" }
        ],
        "highlightStat": "EFISIENSI +45%"
      },
      "imageKeyword": "2-4 kata kunci bahasa Inggris untuk foto/footage utama"
    }
  ]
}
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

  const publicDir = path.resolve('public');
  fs.mkdirSync(publicDir, { recursive: true });

  // 1. Cek file VO kustom dari JSON atau auto-detect MP3/WAV terbaru di folder public/
  let customAudioFilename = resolvePublicAsset(scenario.audioFile || scenario.audioUrl);

  if (!customAudioFilename) {
    const ignored = new Set(['bgm_ambient.mp3', 'sfx_whoosh.mp3']);
    const uploadedAudio = fs
      .readdirSync(publicDir)
      .filter(
        (f) =>
          /\.(mp3|wav|m4a)$/i.test(f) &&
          !ignored.has(f.toLowerCase()) &&
          !/^scene_\d+\.(mp3|wav)$/i.test(f)
      )
      .map((f) => ({ name: f, time: fs.statSync(path.join(publicDir, f)).mtimeMs }))
      .sort((a, b) => b.time - a.time)[0];

    if (uploadedAudio) {
      customAudioFilename = uploadedAudio.name;
    }
  }

  const customAudioFullPath = customAudioFilename
    ? path.join(publicDir, customAudioFilename)
    : '';
  const useCustomGlobalAudio =
    Boolean(customAudioFilename) && fs.existsSync(customAudioFullPath);

  if (useCustomGlobalAudio) {
    console.log(`Menggunakan file VO kustom: "${customAudioFilename}" (melewati Google TTS).`);
  } else {
    console.log('Tidak ada file VO kustom di public/. Menggunakan Google TTS per scene.');
  }

  const FPS = 30;
  let totalFrames = 0;
  const enrichedScenes = [];

  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    const keyword = s.imageKeyword || s.visualQuery;

    // Cek apakah user melampirkan media lokal di public/ via mediaFile
    let localMediaFile = resolvePublicAsset(s.mediaFile);
    let resolvedImageUrl = s.imageUrl || '';
    let resolvedVideoUrl = s.videoUrl || '';

    if (localMediaFile) {
      if (/\.(mp4|webm|mov)$/i.test(localMediaFile)) {
        s.localVideoFile = localMediaFile;
      } else {
        s.localImageFile = localMediaFile;
      }
    } else if (!resolvedImageUrl && !resolvedVideoUrl && keyword) {
      const media = await fetchPixabayMedia(keyword);
      resolvedImageUrl = media.imageUrl;
      resolvedVideoUrl = media.videoUrl;
    }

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
      `Scene ${i + 1} [${s.layoutType || 'auto'}]: media=${
        s.localVideoFile || s.localImageFile || resolvedVideoUrl || resolvedImageUrl ? 'OK' : 'NONE'
      } | durasi=${sec.toFixed(2)}s (${durationInFrames} frames)`
    );

    enrichedScenes.push({
      ...s,
      id: i + 1,
      imageUrl: resolvedImageUrl || undefined,
      videoUrl: resolvedVideoUrl || undefined,
      audioFile: sceneAudioFilename,
      durationInSeconds: Number(sec.toFixed(2)),
      durationInFrames,
    });
  }

  // Sinkronkan total durasi video dengan panjang file VO kustom
  if (useCustomGlobalAudio) {
    const customSec = getAudioDurationSeconds(customAudioFullPath);
    if (customSec > 0) {
      const customTotalFrames = Math.ceil(customSec * FPS);
      if (customTotalFrames > totalFrames) {
        const diff = customTotalFrames - totalFrames;
        const last = enrichedScenes[enrichedScenes.length - 1];
        last.durationInFrames += diff;
        last.durationInSeconds = Number((last.durationInFrames / FPS).toFixed(2));
        totalFrames = customTotalFrames;
      }
    }
  }

  const totalDurationSec = totalFrames / FPS;
  const soundAssets = generateSoundDesignAssets(totalDurationSec);

  const finalProps = {
    title: scenario.title || 'Orion Motion Video',
    accentColor: scenario.accentColor || '#38BDF8',
    bgColor: scenario.bgColor || '#0A0F1C',
    visualFocus: scenario.visualFocus || 'media-dominant',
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
