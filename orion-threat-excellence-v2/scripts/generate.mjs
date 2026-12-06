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
```[cite: 4]

---

### File Kode 2: `src/DynamicMotionVideo.tsx` (Salin & Tempel Utuh)

```tsx
import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  staticFile,
} from 'remotion';
import { TextAnimator, TextAnimationType } from './components/TextAnimator';
import {
  VisualStage,
  VisualLayoutType,
  ContentVisualData,
} from './components/VisualStage';

export interface SceneData {
  id?: string | number;
  badge?: string;
  title: string;
  secondaryTitle?: string;
  subtitle?: string;
  narration?: string;
  textAnimation?: TextAnimationType;
  layoutType?: VisualLayoutType;
  visualData?: ContentVisualData;
  audioFile?: string;
  durationInFrames?: number;
  durationInSeconds?: number;
  imageUrl?: string;
  videoUrl?: string;
  localImageFile?: string;
  localVideoFile?: string;
  accentColor?: string;
}

export interface DynamicMotionVideoProps {
  title?: string;
  scenes?: SceneData[];
  audioUrl?: string;
  audioFile?: string;
  bgmFile?: string;
  sfxWhooshFile?: string;
  bgColor?: string;
  accentColor?: string;
  visualFocus?: 'media-dominant' | 'balanced';
  totalDurationInFrames?: number;
}

const DEFAULT_SCENES: SceneData[] = [
  {
    badge: 'ORION ENGINE',
    title: 'MOTION GRAPHIC BERBASIS KONTEN',
    subtitle: 'Visual otomatis menyesuaikan alur penjelasan & sinkronisasi suara.',
    textAnimation: 'mask-reveal',
    layoutType: 'hero-hook',
    durationInSeconds: 3,
  },
];

// Komponen Karaoke Caption ringkas di bagian bawah
const KaraokeCaption: React.FC<{
  text: string;
  accentColor: string;
  durationInFrames: number;
}> = ({ text, accentColor, durationInFrames }) => {
  const frame = useCurrentFrame();
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  const activeWordIndex = Math.min(
    words.length - 1,
    Math.floor((frame / Math.max(1, durationInFrames - 10)) * words.length)
  );

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '6px 8px',
        padding: '14px 20px',
        backgroundColor: 'rgba(10, 15, 28, 0.88)',
        backdropFilter: 'blur(8px)',
        borderLeft: `5px solid ${accentColor}`,
        borderRadius: '0 14px 14px 0',
        boxShadow: '0 10px 28px rgba(0, 0, 0, 0.45)',
      }}
    >
      {words.map((word, idx) => {
        const isCurrent = idx === activeWordIndex;
        const isSpoken = idx <= activeWordIndex;
        return (
          <span
            key={idx}
            style={{
              fontSize: 25,
              fontWeight: isCurrent ? 900 : 600,
              color: isCurrent ? accentColor : isSpoken ? '#F8FAFC' : '#64748B',
              backgroundColor: isCurrent ? `${accentColor}22` : 'transparent',
              padding: isCurrent ? '0 6px' : '0',
              borderRadius: 6,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

const BlueprintGridBackground: React.FC<{ bgColor: string; accentColor: string }> = ({
  bgColor,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const offset = (frame * 0.45) % 60;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        backgroundImage: `
          linear-gradient(to right, ${accentColor}16 1px, transparent 1px),
          linear-gradient(to bottom, ${accentColor}16 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px',
        backgroundPosition: `${offset}px ${offset}px`,
      }}
    />
  );
};

// Bingkai Visual Utama (Video Footage Lokal/Pixabay atau Foto Resolusi Tinggi)
const PrimaryVisualMedia: React.FC<{
  scene: SceneData;
  accentColor: string;
  height: number;
  imageZoom: number;
}> = ({ scene, accentColor, height, imageZoom }) => {
  const localVid = scene.localVideoFile
    ? staticFile(scene.localVideoFile.replace(/^\/+/, ''))
    : null;
  const localImg = scene.localImageFile
    ? staticFile(scene.localImageFile.replace(/^\/+/, ''))
    : null;

  const videoSrc = localVid || scene.videoUrl || null;
  const imageSrc = localImg || scene.imageUrl || null;

  if (!videoSrc && !imageSrc) return null;

  return (
    <div
      style={{
        width: '100%',
        height,
        borderRadius: 26,
        overflow: 'hidden',
        border: `2.5px solid ${accentColor}99`,
        boxShadow: `0 18px 44px rgba(0, 0, 0, 0.55), 0 0 24px ${accentColor}22`,
        position: 'relative',
        backgroundColor: '#0F172A',
        flexShrink: 0,
      }}
    >
      {videoSrc ? (
        <OffthreadVideo
          src={videoSrc}
          muted
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${imageZoom})`,
          }}
        />
      ) : imageSrc ? (
        <Img
          src={imageSrc}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${imageZoom})`,
          }}
        />
      ) : null}

      {/* Vignette halus di tepi bawah bingkai visual */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(to top, rgba(10,15,28,0.45) 0%, transparent 35%)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

const SceneRenderer: React.FC<{
  scene: SceneData;
  accentColor: string;
  sceneIndex: number;
  totalScenes: number;
  sfxWhooshFile?: string;
}> = ({ scene, accentColor, sceneIndex, totalScenes, sfxWhooshFile }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const activeAccent = scene.accentColor || accentColor;
  const layout: VisualLayoutType =
    scene.layoutType || (sceneIndex === 0 ? 'hero-hook' : 'bullet-cards');

  const enterSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 130 },
  });

  const cameraScale = interpolate(frame, [0, durationInFrames], [1.0, 1.03], {
    extrapolateRight: 'clamp',
  });
  const imageZoom = interpolate(frame, [0, durationInFrames], [1.0, 1.12], {
    extrapolateRight: 'clamp',
  });
  const slideInY = interpolate(enterSpring, [0, 1], [32, 0]);

  const exitOpacity = interpolate(
    frame,
    [Math.max(0, durationInFrames - 7), durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const safeTitle = (scene.title || '').trim();
  const captionText = (scene.narration || scene.subtitle || '').trim();
  const animType: TextAnimationType = scene.textAnimation || 'mask-reveal';

  const sceneAudioSrc = scene.audioFile
    ? staticFile(scene.audioFile.replace(/^\/+/, ''))
    : null;
  const whooshSrc = sfxWhooshFile
    ? staticFile(sfxWhooshFile.replace(/^\/+/, ''))
    : null;

  const bgImageSrc = scene.localImageFile
    ? staticFile(scene.localImageFile.replace(/^\/+/, ''))
    : scene.imageUrl;

  const hasVisualMedia = Boolean(
    scene.localVideoFile || scene.localImageFile || scene.videoUrl || scene.imageUrl
  );

  return (
    <AbsoluteFill
      style={{
        opacity: exitOpacity,
        transform: `scale(${cameraScale}) translateY(${slideInY}px)`,
      }}
    >
      {sceneAudioSrc ? <Audio src={sceneAudioSrc} volume={1.0} /> : null}
      {whooshSrc ? <Audio src={whooshSrc} volume={0.35} /> : null}

      {/* Latar belakang atmosferik halus */}
      {bgImageSrc ? (
        <AbsoluteFill style={{ overflow: 'hidden', opacity: 0.2 }}>
          <Img
            src={bgImageSrc}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'blur(6px)',
            }}
          />
        </AbsoluteFill>
      ) : null}

      <AbsoluteFill
        style={{
          padding: '46px 46px',
          justifyContent: 'space-between',
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        }}
      >
        {/* Header Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            opacity: enterSpring,
          }}
        >
          <div
            style={{
              padding: '9px 20px',
              borderRadius: '999px',
              backgroundColor: `${activeAccent}22`,
              border: `2px solid ${activeAccent}`,
              color: activeAccent,
              fontSize: 21,
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            {scene.badge || `BAGIAN 0${sceneIndex + 1}`}
          </div>

          <div
            style={{
              color: '#94A3B8',
              fontSize: 21,
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {String(sceneIndex + 1).padStart(2, '0')} / {String(totalScenes).padStart(2, '0')}
          </div>
        </div>

        {/* LAYOUT HERO-HOOK */}
        {layout === 'hero-hook' ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 24,
              marginTop: 'auto',
              marginBottom: 'auto',
            }}
          >
            <PrimaryVisualMedia
              scene={scene}
              accentColor={activeAccent}
              height={620}
              imageZoom={imageZoom}
            />

            <div style={{ lineHeight: 1.12 }}>
              <TextAnimator
                text={safeTitle}
                secondaryText={scene.secondaryTitle}
                animation={animType}
                delay={3}
                durationInFrames={Math.min(28, Math.floor(durationInFrames * 0.45))}
                highlightColor="#0284C7"
                style={{
                  fontSize: safeTitle.length > 26 ? 54 : 66,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  letterSpacing: '-0.02em',
                }}
              />
            </div>

            {captionText ? (
              <KaraokeCaption
                text={captionText}
                accentColor={activeAccent}
                durationInFrames={durationInFrames}
              />
            ) : null}
          </div>
        ) : (
          /* LAYOUT KONTEN VISUAL DOMINAN + DIAGRAM RINGKAS */
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
              marginTop: 'auto',
              marginBottom: 'auto',
            }}
          >
            <div style={{ lineHeight: 1.15 }}>
              <TextAnimator
                text={safeTitle}
                secondaryText={scene.secondaryTitle}
                animation={animType}
                delay={3}
                durationInFrames={Math.min(24, Math.floor(durationInFrames * 0.4))}
                highlightColor="#0284C7"
                style={{
                  fontSize: safeTitle.length > 26 ? 42 : 52,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  letterSpacing: '-0.02em',
                }}
              />
            </div>

            <PrimaryVisualMedia
              scene={scene}
              accentColor={activeAccent}
              height={hasVisualMedia ? 450 : 0}
              imageZoom={imageZoom}
            />

            <VisualStage
              layoutType={layout}
              accentColor={activeAccent}
              visualData={scene.visualData}
            />

            {captionText ? (
              <KaraokeCaption
                text={captionText}
                accentColor={activeAccent}
                durationInFrames={durationInFrames}
              />
            ) : null}
          </div>
        )}

        {/* Footer Progress Bar */}
        <div style={{ width: '100%' }}>
          <div
            style={{
              width: '100%',
              height: 6,
              backgroundColor: 'rgba(255,255,255,0.15)',
              borderRadius: 3,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${interpolate(frame, [0, durationInFrames], [0, 100], {
                  extrapolateRight: 'clamp',
                })}%`,
                height: '100%',
                backgroundColor: activeAccent,
              }}
            />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const DynamicMotionVideo: React.FC<DynamicMotionVideoProps> = ({
  scenes = DEFAULT_SCENES,
  audioUrl,
  audioFile,
  bgmFile,
  sfxWhooshFile,
  bgColor = '#0A0F1C',
  accentColor = '#38BDF8',
}) => {
  const { fps } = useVideoConfig();
  const validScenes = Array.isArray(scenes) && scenes.length > 0 ? scenes : DEFAULT_SCENES;

  let currentStartFrame = 0;
  const timeline = validScenes.map((scene) => {
    const duration =
      scene.durationInFrames ||
      Math.round((scene.durationInSeconds || 4) * fps);
    const item = {
      scene,
      startFrame: currentStartFrame,
      durationInFrames: Math.max(15, duration),
    };
    currentStartFrame += item.durationInFrames;
    return item;
  });

  const globalAudioSrc = audioUrl
    ? audioUrl
    : audioFile
    ? staticFile(audioFile.replace(/^\/+/, ''))
    : null;

  const bgmSrc = bgmFile ? staticFile(bgmFile.replace(/^\/+/, '')) : null;

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      <BlueprintGridBackground bgColor={bgColor} accentColor={accentColor} />
      {bgmSrc ? <Audio src={bgmSrc} volume={0.14} loop /> : null}
      {globalAudioSrc ? <Audio src={globalAudioSrc} volume={1.0} /> : null}

      {timeline.map((item, index) => (
        <Sequence
          key={item.scene.id || index}
          from={item.startFrame}
          durationInFrames={item.durationInFrames}
        >
          <SceneRenderer
            scene={item.scene}
            accentColor={accentColor}
            sceneIndex={index}
            totalScenes={timeline.length}
            sfxWhooshFile={sfxWhooshFile}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export default DynamicMotionVideo;
```[cite: 3]
