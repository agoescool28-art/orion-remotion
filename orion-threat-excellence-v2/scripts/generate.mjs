import dns from "node:dns";
dns.setDefaultResultOrder("ipv4first");
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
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

function generateSoundDesignAssets(totalDurationSec) {
  const publicDir = path.resolve('public');
  fs.mkdirSync(publicDir, { recursive: true });

  const whooshPath = path.join(publicDir, 'sfx_whoosh.mp3');
  const bgmPath = path.join(publicDir, 'bgm_ambient.mp3');

  let hasWhoosh = false;
  let hasBgm = false;

  try {
    execSync(
      `ffmpeg -y -f lavfi -i "anoisesrc=d=0.32:c=pink:r=44100:a=0.42" -af "bandpass=f=720:w=520,afade=t=in:st=0:d=0.06,afade=t=out:st=0.10:d=0.22" -c:a libmp3lame -q:a 4 "${whooshPath}"`,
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

async function getAvailableGeminiModels() {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${GEMINI_API_KEY}`
    );
    if (!res.ok) return [];
    const data = await res.json();
    const models = (data.models || [])
      .filter(
        (m) =>
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes('generateContent') &&
          /gemini-(2\.5|3)/i.test(m.name) &&
          !/embedding|imagen|image|veo|tts|audio/i.test(m.name)
      )
      .map((m) => m.name.replace(/^models\//, ''));
    return models;
  } catch {
    return [];
  }
}

async function callGeminiWithFallback(promptText) {
  const discovered = await getAvailableGeminiModels();
  const preferred = [
    'gemini-2.5-flash',
    'gemini-2.5-pro',
    'gemini-2.5-flash-lite',
  ];
  const models = [...new Set([...preferred, ...discovered])];
  let lastError = null;

  for (const model of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`Memanggil Gemini (${model}, percobaan ${attempt})...`);
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: promptText }] }],
            generationConfig: {
              temperature: 0.65,
              responseMimeType: 'application/json',
            },
          }),
        });

        if (!response.ok) {
          const errText = await response.text();
          if (response.status === 404) {
            console.warn(`Model ${model} tidak tersedia (404), lanjut ke model berikutnya...`);
            break;
          }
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
        await new Promise((r) => setTimeout(r, 3000 * attempt));
      }
    }
  }
  throw lastError || new Error('Semua model Gemini gagal merespons.');
}

// Sanitizer: Mencegah kartu kosong pada kinetic-morph, split-comparison, atau stat-focus
function sanitizeSceneVisuals(scene) {
  const vd = { ...(scene.visualData || {}) };
  let layout = scene.layoutType || 'process-flow';
  const narration = String(scene.narration || scene.title || '').trim();

  if (layout === 'kinetic-morph') {
    const rawMorph = Array.isArray(vd.morphWords) ? vd.morphWords : [];
    const normalized = rawMorph
      .map((item) => {
        if (typeof item === 'string') return { word: item.trim() };
        if (item && typeof item === 'object') {
          const w = String(item.word || item.text || item.title || item.label || '').trim();
          const sub = String(item.sub || item.detail || item.description || '').trim();
          return w ? { word: w, sub: sub || undefined, color: item.color } : null;
        }
        return null;
      })
      .filter(Boolean);

    if (normalized.length >= 2) {
      vd.morphWords = normalized;
    } else if (Array.isArray(vd.steps) && vd.steps.length >= 2) {
      vd.morphWords = vd.steps.map((st) => ({
        word: String(st.title || '').toUpperCase(),
        sub: st.detail,
      }));
    } else {
      layout = 'editorial-typographic';
      const chunks = narration
        .split(/[,.;]/)
        .map((c) => c.trim())
        .filter((c) => c.length > 3)
        .slice(0, 3);
      vd.headlineLines =
        chunks.length > 0
          ? chunks.map((text, idx) => ({
              text: text.split(/\s+/).slice(0, 4).join(' ').toUpperCase(),
              highlight: idx === 1,
            }))
          : [{ text: String(scene.title || 'POIN UTAMA').toUpperCase(), highlight: true }];
    }
  }

  if (layout === 'split-comparison') {
    const extractPoints = (side) => {
      if (!side) return [];
      const raw = side.points || side.items || side.bullets || side.list || side.detail;
      if (Array.isArray(raw)) return raw.map((x) => String(x || '').trim()).filter(Boolean);
      if (typeof raw === 'string' && raw.trim()) return [raw.trim()];
      return [];
    };

    const leftPts = extractPoints(vd.leftSide);
    const rightPts = extractPoints(vd.rightSide);

    if (leftPts.length === 0 || rightPts.length === 0) {
      layout = 'process-flow';
      if (!Array.isArray(vd.steps) || vd.steps.length === 0) {
        const parts = narration
          .split(/[.!?]/)
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 2);
        vd.steps = parts.map((p, idx) => ({
          title: idx === 0 ? vd.leftSide?.label || 'Aspek Pertama' : vd.rightSide?.label || 'Aspek Kedua',
          detail: p,
          icon: idx === 0 ? 'book' : 'spark',
        }));
      }
    } else {
      vd.leftSide = {
        label: vd.leftSide?.label || 'SISI PERTAMA',
        isPositive: vd.leftSide?.isPositive ?? false,
        points: leftPts,
      };
      vd.rightSide = {
        label: vd.rightSide?.label || 'SISI KEDUA',
        isPositive: vd.rightSide?.isPositive ?? true,
        points: rightPts,
      };
    }
  }

  if (layout === 'stat-focus') {
    if (!Array.isArray(vd.steps) || vd.steps.length === 0) {
      const sentence = narration.split(/[.!?]/).map((s) => s.trim()).filter(Boolean)[0] || '';
      if (sentence) {
        vd.steps = [
          {
            title: vd.bigStatSub || scene.title || 'Penjelasan Utama',
            detail: sentence,
            icon: 'star',
          },
        ];
      }
    }
  }

  return {
    ...scene,
    layoutType: layout,
    visualData: vd,
  };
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
Kamu adalah Creative Motion Graphic Director kelas dunia (gaya visual Anthropic Claude Explainer) untuk video vertikal 9:16 (1080x1920, 30fps).
Tugas utamamu: ubah input menjadi video motion graphic yang AGRESIF, DINAMIS, ANTI-BOSAN, dan SANGAT KOMUNIKATIF.

ATURAN DESAIN & PACING WAJIB:
1. PACING CEPAT: Setiap scene idealnya berdurasi 4 sampai 8 detik (jangan lebih dari 10 detik per scene!). Pecah audio panjang menjadi 16 sampai 26 scene.
2. KOREKSI EJAAN NARASI: Data Whisper sering salah eja nama tokoh/istilah (contoh: "Banasan" seharusnya "bin Ahsan", "link kungan" seharusnya "lingkungan", "ke ilmu wan" seharusnya "keilmuan", "materan type" seharusnya "mata rantai"). Tulis field "narration" dengan EJAAN BAHASA INDONESIA & NAMA TOKOH YANG 100% BENAR DAN BAKU sesuai konteks!
3. ANTI-SLIDESHOW: DILARANG menggunakan layout yang sama dua kali berturut-turut! Gunakan struktur field yang PERSIS sesuai spesifikasi berikut:
   - "editorial-typographic": wajib isi visualData.headlineLines: [{"text": "BARIS 1", "highlight": false}, {"text": "KATA KUNCI", "highlight": true}] dan quoteBox.
   - "network-constellation": wajib isi visualData.centerNode (string) dan visualData.orbitNodes: [{"label": "NAMA", "sub": "Peran"}] (3 sampai 4 item).
   - "timeline-ribbon": wajib isi visualData.steps: [{"tag": "TAHAP", "title": "Judul", "detail": "Penjelasan"}].
   - "kinetic-morph": wajib isi visualData.morphWords: [{"word": "KATA1", "sub": "Keterangan singkat"}, {"word": "KATA2", "sub": "Keterangan singkat"}] (wajib properti "word", minimal 3 item!).
   - "tree-diagram": wajib isi visualData.rootLabel dan visualData.steps: [{"title": "Cabang", "detail": "Penjelasan", "icon": "book"}].
   - "relation-diagram": wajib isi visualData.nodeALabel, nodeA, nodeBLabel, nodeB, relationBadgeA, relationPositive.
   - "stat-focus": wajib isi visualData.bigStat, visualData.bigStatSub, DAN minimal 2 item di visualData.steps: [{"title": "...", "detail": "...", "icon": "star"}] agar layar penuh terisi.
   - "split-comparison": wajib isi visualData.leftSide: {"label": "Judul Kiri", "isPositive": false, "points": ["Poin 1", "Poin 2"]} dan visualData.rightSide: {"label": "Judul Kanan", "isPositive": true, "points": ["Poin 1", "Poin 2"]}.
   - "process-flow": wajib isi visualData.steps: [{"title": "...", "detail": "...", "icon": "key|fire|shield|book|brain|scale|bolt|alert|chart|gear|star|spark|check"}].

WAJIB keluarkan HANYA valid JSON tanpa markdown fence:
{
  "title": "Judul Utama Video",
  "theme": "auto",
  "scenes": [ ... ]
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
      userPayload += `CATATAN / NASKAH REFERENSI USER:\n${trimmed}`;
    } else if (!whisperData) {
      userPayload += `TOPIK:\nPerbandingan Takt Time vs Cycle Time di Lini Produksi`;
    }

    scenario = await callGeminiWithFallback(`${systemPrompt}\n\n${userPayload}`);
  }

  const rawScenes = Array.isArray(scenario.scenes) ? scenario.scenes : [];
  if (rawScenes.length === 0) {
    throw new Error('JSON tidak memiliki array scenes yang valid.');
  }

  const scenes = rawScenes.map(sanitizeSceneVisuals);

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
      sec = audioDurSec + 0.35;
    } else {
      const words = Math.max(3, narrationText.split(/\s+/).length);
      sec = Math.max(3, words * 0.42);
    }

    const durationInFrames = Math.round(sec * FPS);
    totalFrames += durationInFrames;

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
    if (customSec > 0 && totalFrames > 0) {
      const customTotalFrames = Math.ceil(customSec * FPS);
      const scaleRatio = customTotalFrames / totalFrames;
      console.log(
        `Menyelaraskan durasi scene secara proporsional (rasio ${scaleRatio.toFixed(3)}x ke ${customSec.toFixed(2)}s)...`
      );

      let runningFrames = 0;
      for (let i = 0; i < enrichedScenes.length; i++) {
        const item = enrichedScenes[i];
        if (i === enrichedScenes.length - 1) {
          item.durationInFrames = Math.max(30, customTotalFrames - runningFrames);
        } else {
          item.durationInFrames = Math.max(30, Math.round(item.durationInFrames * scaleRatio));
          runningFrames += item.durationInFrames;
        }
        item.durationInSeconds = Number((item.durationInFrames / FPS).toFixed(2));
      }
      totalFrames = enrichedScenes.reduce((acc, item) => acc + item.durationInFrames, 0);
    }
  }

  // Gunakan teks narration yang sudah bersih & baku untuk karaoke subtitle agar bebas typo Whisper
  let cumulativeFrames = 0;
  for (const item of enrichedScenes) {
    const startSec = cumulativeFrames / FPS;
    item.startTimeInSeconds = Number(startSec.toFixed(3));
    delete item.wordTimings;
    cumulativeFrames += item.durationInFrames;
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
    `npx remotion render DynamicMotionVideo "${outputVideoPath}" --props="${propsPath}" --crf=23 --concurrency=2 --timeout=120000`,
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
