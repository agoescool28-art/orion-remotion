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
    return (data.models || [])
      .filter(
        (m) =>
          Array.isArray(m.supportedGenerationMethods) &&
          m.supportedGenerationMethods.includes('generateContent') &&
          /gemini-(2\.5|3)/i.test(m.name) &&
          !/embedding|imagen|image|veo|tts|audio/i.test(m.name)
      )
      .map((m) => m.name.replace(/^models\//, ''));
  } catch {
    return [];
  }
}

async function callGeminiWithFallback(promptText) {
  const discovered = await getAvailableGeminiModels();
  const preferred = ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.5-flash-lite'];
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
            console.warn(`Model ${model} tidak tersedia (404), lanjut...`);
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

function buildHeadlineLinesFromText(title, narration) {
  const cleanNarration = String(narration || '').replace(/["""'']/g, '').trim();
  const clauses = cleanNarration
    .split(/[,.;:!?]/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 4);

  if (clauses.length >= 2) {
    return clauses.slice(0, 3).map((clause, idx) => {
      const words = clause.split(/\s+/).slice(0, 4).join(' ').toUpperCase();
      return { text: words, highlight: idx === 1 };
    });
  }

  const titleWords = String(title || 'POIN UTAMA').trim().split(/\s+/);
  if (titleWords.length >= 2) {
    const mid = Math.ceil(titleWords.length / 2);
    return [
      { text: titleWords.slice(0, mid).join(' ').toUpperCase(), highlight: false },
      { text: titleWords.slice(mid).join(' ').toUpperCase(), highlight: true },
    ];
  }

  return [{ text: String(title || 'POIN UTAMA').toUpperCase(), highlight: true }];
}

function extractStepsFromAny(vd, narration, title) {
  const candidates =
    vd.steps || vd.items || vd.points || vd.branches || vd.nodes || vd.milestones || [];
  if (Array.isArray(candidates) && candidates.length > 0) {
    const mapped = candidates
      .map((item, idx) => {
        if (typeof item === 'string') {
          return { title: item.trim(), icon: idx === 0 ? 'book' : 'spark' };
        }
        if (item && typeof item === 'object') {
          const t = String(item.title || item.label || item.name || item.word || item.text || '').trim();
          const d = String(item.detail || item.sub || item.description || item.desc || '').trim();
          const tag = String(item.tag || item.era || item.step || '').trim();
          if (t) {
            return {
              title: t,
              detail: d || undefined,
              tag: tag || undefined,
              icon: item.icon || ['book', 'star', 'spark', 'bolt'][idx % 4],
              strike: Boolean(item.strike),
            };
          }
        }
        return null;
      })
      .filter(Boolean);
    if (mapped.length > 0) return mapped;
  }

  const sentences = String(narration || '')
    .split(/[.!?]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 5);

  if (sentences.length >= 2) {
    return sentences.slice(0, 3).map((s, idx) => {
      const words = s.split(/\s+/);
      return {
        title: words.slice(0, 3).join(' '),
        detail: s,
        icon: ['book', 'star', 'spark'][idx % 3],
      };
    });
  }

  return [
    {
      title: String(title || 'Poin Utama'),
      detail: String(narration || ''),
      icon: 'spark',
    },
  ];
}

// Universal Visual Normalizer: menjamin 100% scene memiliki visual kaya dan tidak pernah kosong
function normalizeSceneVisuals(scene, index) {
  const vd = { ...(scene.visualData || {}) };
  let layout = String(scene.layoutType || '').trim();
  const title = String(scene.title || `Poin ${index + 1}`).trim();
  const narration = String(scene.narration || title).trim();

  const validLayouts = [
    'editorial-typographic',
    'network-constellation',
    'timeline-ribbon',
    'tree-diagram',
    'stat-focus',
    'kinetic-morph',
    'relation-diagram',
    'split-comparison',
    'process-flow',
  ];

  if (!validLayouts.includes(layout)) {
    layout = validLayouts[index % 6];
  }

  // 1. editorial-typographic
  if (layout === 'editorial-typographic') {
    const rawLines = Array.isArray(vd.headlineLines)
      ? vd.headlineLines
      : Array.isArray(vd.lines)
      ? vd.lines
      : [];
    const normalizedLines = rawLines
      .map((l, idx) => {
        if (typeof l === 'string' && l.trim()) {
          return { text: l.trim().toUpperCase(), highlight: idx === 1 };
        }
        if (l && typeof l === 'object') {
          const t = String(l.text || l.title || l.label || '').trim();
          return t ? { text: t.toUpperCase(), highlight: Boolean(l.highlight ?? idx === 1) } : null;
        }
        return null;
      })
      .filter(Boolean);

    vd.headlineLines =
      normalizedLines.length > 0
        ? normalizedLines
        : buildHeadlineLinesFromText(title, narration);
    if (!vd.quoteBox) {
      vd.quoteBox = narration;
    }
  }

  // 2. network-constellation
  if (layout === 'network-constellation') {
    const rawOrbits = Array.isArray(vd.orbitNodes)
      ? vd.orbitNodes
      : Array.isArray(vd.nodes)
      ? vd.nodes
      : extractStepsFromAny(vd, narration, title).map((s) => ({
          label: s.title,
          sub: s.detail,
        }));

    const validOrbits = rawOrbits
      .map((n) => {
        if (typeof n === 'string' && n.trim()) return { label: n.trim() };
        if (n && typeof n === 'object') {
          const lbl = String(n.label || n.title || n.name || '').trim();
          const sub = String(n.sub || n.detail || n.role || '').trim();
          return lbl ? { label: lbl, sub: sub || undefined } : null;
        }
        return null;
      })
      .filter(Boolean)
      .slice(0, 4);

    if (validOrbits.length >= 2) {
      vd.centerNode = String(vd.centerNode || vd.rootLabel || title).toUpperCase();
      vd.orbitNodes = validOrbits;
    } else {
      layout = 'editorial-typographic';
      vd.headlineLines = buildHeadlineLinesFromText(title, narration);
      vd.quoteBox = narration;
    }
  }

  // 3. timeline-ribbon
  if (layout === 'timeline-ribbon') {
    const steps = extractStepsFromAny(vd, narration, title).slice(0, 3);
    vd.steps = steps.map((st, idx) => ({
      ...st,
      tag: st.tag || `TAHAP 0${idx + 1}`,
    }));
  }

  // 4. tree-diagram
  if (layout === 'tree-diagram') {
    const steps = extractStepsFromAny(vd, narration, title).slice(0, 3);
    vd.rootLabel = String(vd.rootLabel || vd.centerNode || title).toUpperCase();
    vd.steps = steps;
  }

  // 5. stat-focus
  if (layout === 'stat-focus') {
    vd.bigStat = String(vd.bigStat || vd.stat || title).toUpperCase();
    vd.bigStatSub = String(vd.bigStatSub || vd.sub || '').trim() || undefined;
    const steps = extractStepsFromAny(vd, narration, title).slice(0, 2);
    vd.steps = steps;
  }

  // 6. kinetic-morph
  if (layout === 'kinetic-morph') {
    const rawMorph = Array.isArray(vd.morphWords) ? vd.morphWords : [];
    const normalized = rawMorph
      .map((m) => {
        if (typeof m === 'string' && m.trim()) return { word: m.trim().toUpperCase() };
        if (m && typeof m === 'object') {
          const w = String(m.word || m.text || m.title || m.label || '').trim();
          const sub = String(m.sub || m.detail || '').trim();
          return w ? { word: w.toUpperCase(), sub: sub || undefined, color: m.color } : null;
        }
        return null;
      })
      .filter(Boolean);

    if (normalized.length >= 2) {
      vd.morphWords = normalized;
    } else {
      layout = 'editorial-typographic';
      vd.headlineLines = buildHeadlineLinesFromText(title, narration);
      vd.quoteBox = narration;
    }
  }

  // 7. split-comparison
  if (layout === 'split-comparison') {
    const getPts = (side) => {
      if (!side) return [];
      const arr = side.points || side.items || side.bullets || [];
      return Array.isArray(arr) ? arr.map((x) => String(x || '').trim()).filter(Boolean) : [];
    };
    const lPts = getPts(vd.leftSide);
    const rPts = getPts(vd.rightSide);
    if (lPts.length > 0 && rPts.length > 0) {
      vd.leftSide = {
        label: vd.leftSide?.label || 'ASPEK A',
        isPositive: vd.leftSide?.isPositive ?? false,
        points: lPts,
      };
      vd.rightSide = {
        label: vd.rightSide?.label || 'ASPEK B',
        isPositive: vd.rightSide?.isPositive ?? true,
        points: rPts,
      };
    } else {
      layout = 'process-flow';
      vd.steps = extractStepsFromAny(vd, narration, title).slice(0, 3);
    }
  }

  // 8. relation-diagram
  if (layout === 'relation-diagram') {
    if (!vd.nodeA || !vd.nodeB) {
      layout = 'tree-diagram';
      vd.rootLabel = title.toUpperCase();
      vd.steps = extractStepsFromAny(vd, narration, title).slice(0, 3);
    }
  }

  // 9. process-flow
  if (layout === 'process-flow') {
    vd.steps = extractStepsFromAny(vd, narration, title).slice(0, 3);
  }

  return {
    ...scene,
    title,
    narration,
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

ATURAN WAJIB:
1. Pecah konten menjadi 16–24 scene berdurasi 5–9 detik per scene agar ritme cepat dan anti-bosan.
2. Perbaiki salah eja transkripsi Whisper pada "narration" agar ejaan nama tokoh, tempat, dan istilah 100% baku.
3. Ganti "layoutType" secara bergantian di setiap scene (JANGAN memakai layout yang sama berturut-turut!) dan isi "visualData" dengan struktur PERSIS seperti contoh di bawah:

CONTOH STRUKTUR JSON WAJIB:
{
  "title": "Judul Utama Video",
  "theme": "auto",
  "scenes": [
    {
      "badge": "01 • HOOK",
      "title": "TRADISI SANAD ILMU",
      "narration": "Dalam tradisi Islam, ilmu bukan sekadar pengetahuan yang diwariskan melalui tulisan.",
      "durationInSeconds": 6.0,
      "layoutType": "editorial-typographic",
      "visualData": {
        "headlineLines": [
          { "text": "BUKAN SEKADAR", "highlight": false },
          { "text": "TULISAN DI BUKU", "highlight": true },
          { "text": "TAPI SANAD HIDUP", "highlight": false }
        ],
        "quoteBox": "Ilmu diwariskan langsung dari guru ke murid secara bersambung."
      }
    },
    {
      "badge": "02 • JARINGAN",
      "title": "MATA RANTAI ULAMA",
      "narration": "Ia hidup melalui guru, murid, dan mata rantai keilmuan yang terus bersambung.",
      "durationInSeconds": 6.5,
      "layoutType": "network-constellation",
      "visualData": {
        "centerNode": "SANAD KEILMUAN",
        "orbitNodes": [
          { "label": "GURU", "sub": "Sumber Otoritas" },
          { "label": "MURID", "sub": "Penerus Estafet" },
          { "label": "ADAB", "sub": "Penjaga Berkah" },
          { "label": "GENERASI", "sub": "Bersambung Terus" }
        ]
      }
    },
    {
      "badge": "03 • PERJALANAN",
      "title": "JEJAK KEILMUAN BETAWI",
      "narration": "Perjalanan keilmuan Guru Marzuki berawal dari lingkungan pendidikan Islam di Betawi.",
      "durationInSeconds": 7.0,
      "layoutType": "timeline-ribbon",
      "visualData": {
        "steps": [
          { "tag": "FASE 1", "title": "Lingkungan Betawi", "detail": "Akar pendidikan surau dan majelis lokal" },
          { "tag": "FASE 2", "title": "Ulama Perintis", "detail": "Menyerap dasar ilmu agama dari guru setempat" }
        ]
      }
    },
    {
      "badge": "04 • POHON ILMU",
      "title": "GURU-GURU DI MAKKAH",
      "narration": "Di Makkah, Guru Marzuki belajar kepada Syaikh Ahmad Zaini Dahlan, Syaikh Mahfuz Al-Tarmasi, dan Syaikh Ahmad Khatib Al-Minangkabawi.",
      "durationInSeconds": 8.0,
      "layoutType": "tree-diagram",
      "visualData": {
        "rootLabel": "GURU DI HARAMAIN",
        "steps": [
          { "title": "Syaikh Ahmad Zaini Dahlan", "detail": "Mufti Syafi'iyah Makkah", "icon": "book" },
          { "title": "Syaikh Mahfuz Al-Tarmasi", "detail": "Pakar Hadits & Sanad Nusantara", "icon": "star" },
          { "title": "Syaikh Ahmad Khatib", "detail": "Ulama Besar Minangkabau", "icon": "spark" }
        ]
      }
    },
    {
      "badge": "05 • SOROTAN",
      "title": "POROS BETAWI - MAKKAH",
      "narration": "Makkah bukan hanya tempat belajar, tetapi ruang pertemuan ulama Nusantara dan dunia.",
      "durationInSeconds": 6.5,
      "layoutType": "stat-focus",
      "visualData": {
        "bigStat": "HARAMAIN",
        "bigStatSub": "Pusat Pertemuan Ulama Dunia",
        "steps": [
          { "title": "Jaringan Nusantara", "detail": "Menghubungkan ulama Betawi dengan dunia Islam", "icon": "shield" }
        ]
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

  const scenes = rawScenes.map((sc, idx) => normalizeSceneVisuals(sc, idx));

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
