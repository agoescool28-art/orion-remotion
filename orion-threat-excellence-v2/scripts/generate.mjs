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

async function fetchPixabayMedia(keyword) {
  if (!PIXABAY_API_KEY || !keyword) return { imageUrl: '', videoUrl: '' };
  const query = encodeURIComponent(keyword);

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

function resolvePublicAsset(filename) {
  if (!filename) return undefined;
  const publicDir = path.resolve('public');
  const clean = filename.replace(/^\/+/, '').replace(/^public\//i, '');
  if (fs.existsSync(path.join(publicDir, clean))) return clean;
  ...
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

  // Cek apakah Faster-Whisper sudah mengekstrak timestamp audio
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
1. Jika diberikan DATA TIMESTAMP AUDIO (start, end, text), kamu WAJIB membagi atau mengelompokkan segmen-segmen tersebut menjadi 4 sampai 8 scene yang berurutan tanpa celah waktu.
2. Hitung "durationInSeconds" tiap scene agar PERSIS sama dengan selisih waktu segmen yang digabung (end terakhir dikurangi start awal), sehingga pergantian visual 100% sinkron dengan suara!
3. Jangan pernah menulis teks metadata/instruksi ke dalam title, subtitle, atau badge. Teks di layar harus singkat, tajam, dan mudah dibaca (maksimal 5 kata untuk title).
4. Variasikan "layoutType" antar scene agar tidak monoton: pilih antara "hero-stat", "split-comparison", "process-steps", "metric-bars", atau "quote-highlight".
5. Variasikan "textAnimation": pilih antara "spring-pop", "mask-reveal", "highlighter-wipe", atau "text-morph".

WAJIB keluarkan HANYA valid JSON tanpa markdown fence:
{
  "title": "Judul Utama Video",
  "bgColor": "#0A0F1C",
  "accentColor": "#38BDF8",
  "visualFocus": "media-dominant",
  "scenes": [
    {
      "badge": "01 • TOPIK",
      "title": "JUDUL SINGKAT (2-5 KATA)",
      "secondaryTitle": "TEKS PENGGANTI (hanya jika textAnimation = text-morph)",
      "subtitle": "Poin pendukung 1 kalimat pendek.",
      "narration": "Teks narasi pada segmen waktu ini.",
      "durationInSeconds": 4.5,
      "textAnimation": "spring-pop",
      "layoutType": "split-comparison",
      "visualData": {
        "leftSide": {
          "label": "KONDISI AWAL",
          "points": ["Poin A", "Poin B"],
          "isPositive": false
        },
        "rightSide": {
          "label": "SOLUSI OPTIMAL",
          "points": ["Poin C", "Poin D"],
          "isPositive": true
        },
        "steps": [
          { "title": "Langkah 1", "detail": "Keterangan 3-4 kata", "icon": "bolt" },
          { "title": "Langkah 2", "detail": "Keterangan 3-4 kata", "icon": "gear" }
        ],
        "metrics": [
          { "label": "Sebelum", "value": 45, "unit": "%" },
          { "label": "Sesudah", "value": 92, "unit": "%" }
        ],
        "highlightStat": "HEMAT 40%"
      },
      "imageKeyword": "2-3 kata kunci bahasa Inggris untuk latar visual"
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

  // Tentukan audio kustom (prioritas: input workflow -> JSON -> Whisper -> file terbaru di public/)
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
    const keyword = s.imageKeyword || s.visualQuery;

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
      `Scene ${i + 1} [${s.layoutType || 'auto'}]: durasi=${sec.toFixed(2)}s (${durationInFrames} frames)`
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

  // Penyesuaian halus total durasi agar sama persis dengan panjang audio kustom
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
