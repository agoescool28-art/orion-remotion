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
      `ffmpeg -y -f lavfi -i "anoisesrc=d=0.26:c=pink:r=44100:a=0.35" -af "bandpass=f=680:w=480,afade=t=in:st=0:d=0.05,afade=t=out:st=0.08:d=0.18" -c:a libmp3lame -q:a 4 "${whooshPath}"`,
      { stdio: 'ignore' }
    );
    hasWhoosh = fs.existsSync(whooshPath);
  } catch (err) {
    console.warn('Lewati pembuatan SFX Whoosh:', err.message);
  }

  try {
    const dur = Math.max(10, Math.ceil(totalDurationSec + 2));
    execSync(
      `ffmpeg -y -f lavfi -i "aevalsrc=0.16*sin(2*PI*130.81*t)+0.12*sin(2*PI*196.00*t)+0.10*sin(2*PI*246.94*t)+0.09*sin(2*PI*293.66*t):d=${dur}:s=44100" -af "lowpass=f=460,tremolo=f=0.22:d=0.30,afade=t=in:st=0:d=1.5,afade=t=out:st=${dur - 1.5}:d=1.5" -c:a libmp3lame -q:a 5 "${bgmPath}"`,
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
              temperature: 0.45,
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

// Perbaikan universal + penyelarasan otomatis kata Whisper dengan naskah referensi
function fixCommonWhisperTypos(word) {
  const clean = String(word || '').trim();
  const rules = [
    [/^masak$/i, 'masa'],
    [/^di$/i, 'di'],
    [/^maximal$/i, 'maksimal'],
    [/^selesinya\.?$/i, 'selisihnya.'],
    [/^tujangan$/i, 'tunjangan'],
    [/^pedasar$/i, 'Dasar'],
    [/^sekedar$/i, 'sekadar'],
    [/^namah$/i, 'Nama'],
    [/^altarmasi$/i, 'Al-Tarmasi'],
    [/^banasan$/i, 'bin Ahsan'],
    [/^binhasan$/i, 'bin Hasan'],
    [/^al-dmiati$/i, 'Al-Dimyati'],
    [/^dimiati$/i, 'Dimyati'],
    [/^syata$/i, 'Syatha'],
    [/^kholwatiyah$/i, 'Khalwatiyah'],
    [/^shihabuddin$/i, 'Syihabuddin'],
  ];
  for (const [pattern, replacement] of rules) {
    if (pattern.test(clean)) return replacement;
  }
  return clean;
}

async function refineWhisperWordsWithGemini(wordsArray, referenceScript) {
  if (!Array.isArray(wordsArray) || wordsArray.length === 0) return wordsArray;

  try {
    console.log(`Menyelaraskan ejaan ${wordsArray.length} kata subtitle agar bebas typo...`);
    const indexedWords = wordsArray.map((w, i) => ({ i, w: w.word }));
    const prompt = `
Tugasmu adalah memperbaiki typo hasil transkripsi suara Bahasa Indonesia (ASR/Whisper) pada daftar kata berikut agar ejaannya baku, rapi, dan sesuai konteks${referenceScript ? ' serta NASKAH REFERENSI' : ''}.

ATURAN KETAT:
1. Kembalikan JSON berupa object: { "words": [ { "i": 0, "w": "kata_perbaikan" }, ... ] } dengan jumlah elemen dan urutan index "i" PERSIS SAMA (${wordsArray.length} item, dari 0 sampai ${wordsArray.length - 1}).
2. Jangan menghapus atau menambah index baru! Jika satu kata terpecah salah (misal "onko", "10", "lang" -> "ongkos", "pulang", ""), isi dengan padanan kata per slot atau "" jika sisa pecahan tidak terpakai.
3. Gabungkan awalan pasif yang terpisah salah kaprah seperti "di hitung" -> "dihitung", "di kali" -> "dikali" (isi slot pertama dengan kata baku gabungan, slot kedua dengan "").
4. Pertahankan tanda baca akhir kalimat (titik, koma, tanda tanya).

${referenceScript ? `NASKAH REFERENSI RESMI:\n${referenceScript}\n\n` : ''}DAFTAR KATA ASR:
${JSON.stringify(indexedWords)}
`;

    const res = await callGeminiWithFallback(prompt);
    const fixedList = Array.isArray(res?.words) ? res.words : [];

    if (fixedList.length === wordsArray.length) {
      const merged = [];
      for (let idx = 0; idx < wordsArray.length; idx++) {
        const orig = wordsArray[idx];
        const correctedText = String(fixedList[idx]?.w ?? orig.word).trim();
        if (correctedText) {
          merged.push({
            word: correctedText,
            start: orig.start,
            end: orig.end,
          });
        } else if (merged.length > 0) {
          // Perpanjang durasi kata sebelumnya jika slot ini digabung
          merged[merged.length - 1].end = Math.max(merged[merged.length - 1].end, orig.end);
        }
      }
      console.log('Koreksi ejaan subtitle berhasil diterapkan.');
      return merged;
    }
  } catch (err) {
    console.warn('Lewati koreksi ejaan AI, memakai aturan regex dasar:', err.message);
  }

  return wordsArray;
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

function normalizeSceneVisuals(scene, index) {
  const vd = { ...(scene.visualData || {}) };
  let layout = String(scene.layoutType || '').trim();
  const title = String(scene.title || `Poin ${index + 1}`).trim();
  const narration = String(scene.narration || title).trim();

  const validLayouts = [
    'editorial-typographic',
    'illustrated-hero',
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

  // Deteksi otomatis ilustrasi vektor tematik sesuai topik
  if (!vd.illustration) {
    const sample = `${title} ${narration}`.toLowerCase();
    if (/(mekah|makkah|haramain|perjalanan|menuju|lintas|nusantara|pulang)/.test(sample)) {
      vd.illustration = 'map-journey';
    } else if (/(tasawuf|tarekat|spiritual|batin|dimyati|alawiyah|khalwatiyah|jaminan|perlindungan|jht)/.test(sample)) {
      vd.illustration = 'spiritual-lantern';
    } else if (/(undang|pasal|hukum|peraturan|perjanjian|pkb|hak|kontrak)/.test(sample)) {
      vd.illustration = 'open-kitab';
    } else if (/(sanad|rantai|bersambung|generasi|estafet|warisan|masa kerja)/.test(sample)) {
      vd.illustration = 'sanad-chain';
    } else if (/(kitab|ilmu|belajar|majelis|ulama|guru|murid|pendidikan)/.test(sample)) {
      vd.illustration = 'open-kitab';
    } else if (/(mesin|pabrik|produksi|tps|kaizen|kanban|oee|hitung|rumus|upah)/.test(sample)) {
      vd.illustration = 'industrial-gears';
    } else {
      vd.illustration = 'open-kitab';
    }
  }

  if (layout === 'illustrated-hero') {
    vd.quoteBox = String(vd.quoteBox || narration).trim();
    const steps = extractStepsFromAny(vd, narration, title).slice(0, 2);
    vd.steps = steps;
  }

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
      layout = 'illustrated-hero';
      vd.quoteBox = narration;
      vd.steps = extractStepsFromAny(vd, narration, title).slice(0, 2);
    }
  }

  if (layout === 'timeline-ribbon') {
    const steps = extractStepsFromAny(vd, narration, title).slice(0, 3);
    vd.steps = steps.map((st, idx) => ({
      ...st,
      tag: st.tag || `TAHAP 0${idx + 1}`,
    }));
  }

  if (layout === 'tree-diagram') {
    const steps = extractStepsFromAny(vd, narration, title).slice(0, 3);
    if (steps.length < 2) {
      layout = 'illustrated-hero';
      vd.quoteBox = narration;
      vd.steps = steps;
    } else {
      vd.rootLabel = String(vd.rootLabel || vd.centerNode || title).toUpperCase();
      vd.steps = steps;
    }
  }

  if (layout === 'stat-focus') {
    vd.bigStat = String(vd.bigStat || vd.stat || title).toUpperCase();
    vd.bigStatSub = String(vd.bigStatSub || vd.sub || '').trim() || undefined;
    const steps = extractStepsFromAny(vd, narration, title).slice(0, 2);
    vd.steps = steps;
  }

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
      layout = 'illustrated-hero';
      vd.quoteBox = narration;
      vd.steps = extractStepsFromAny(vd, narration, title).slice(0, 2);
    }
  }

  if (layout === 'relation-diagram') {
    if (!vd.nodeA || !vd.nodeB) {
      layout = 'illustrated-hero';
      vd.quoteBox = narration;
      vd.steps = extractStepsFromAny(vd, narration, title).slice(0, 2);
    }
  }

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

ATURAN SINKRONISASI AUDIO & VISUAL WAJIB (SANGAT KRUSIAL!):
1. Jika diberikan DATA TIMESTAMP AUDIO (array segments dengan index 0 sampai N-1), kamu WAJIB memetakan seluruh segmen secara berurutan dari index 0 sampai index terakhir TANPA SATU PUN TERLEWAT DAN TANPA TUMPANG TINDIH!
2. Pada setiap scene, wajib sertakan field "segmentStartIndex" (integer) dan "segmentEndIndex" (integer). Scene pertama mulai dari 0, scene berikutnya mulai dari (segmentEndIndex sebelumnya + 1).
3. Hindari membuat scene terlalu singkat (< 4 detik); gabungkan segmen pendek yang masih satu gagasan agar setiap scene nyaman dibaca (ideal 5–10 detik per scene, total 8–11 scene).
4. Isi visual pada setiap scene (judul, kartu, node, poin) HARUS 100% membahas apa yang sedang diucapkan pada segmen waktu tersebut dan menggunakan ejaan baku Bahasa Indonesia (jika diberikan NASKAH REFERENSI USER, jadikan ejaan naskah tersebut sebagai acuan utama).
5. Ganti "layoutType" secara bergantian di setiap scene (JANGAN memakai layout yang sama berturut-turut!):
  - "stat-focus": WAJIB dipakai untuk angka besar, persentase, kelipatan (misal "2X PESANGON", "MAKS 9 BULAN"), atau sorotan istilah kunci + 2 poin pendukung (visualData.bigStat, bigStatSub, steps).
  - "editorial-typographic": Tipografi raksasa bertumpuk dengan stabilo warna menyala (visualData.headlineLines: [{text, highlight}], quoteBox).
  - "network-constellation": Peta jaringan simpul interaktif dengan kamera bergerak mengejar simpul (visualData.centerNode, orbitNodes: [{label, sub}] 3-4 item).
  - "timeline-ribbon": Garis waktu vertikal bercahaya dengan tonggak peristiwa/jenjang (visualData.steps: [{tag, title, detail}]).
  - "tree-diagram": Diagram pohon bercabang SVG dari 1 akar ke 2-3 cabang (HANYA pakai jika ada 2 atau 3 poin berbeda! visualData.rootLabel, steps).
  - "split-comparison": Perbandingan dua sisi/kondisi (visualData.leftSide: {label, isPositive, points}, rightSide: {label, isPositive, points}).
  - "process-flow": Daftar langkah/rumus berikon tajam (visualData.steps).
  - "illustrated-hero": Ilustrasi vektor tematik animasi di atas + kutipan/poin kunci di bawah (visualData.illustration: "open-kitab" | "map-journey" | "spiritual-lantern" | "sanad-chain" | "industrial-gears", quoteBox, steps).

WAJIB keluarkan HANYA valid JSON tanpa markdown fence:
{
  "title": "Judul Utama Video",
  "theme": "auto",
  "scenes": [
    {
      "segmentStartIndex": 0,
      "segmentEndIndex": 1,
      "badge": "01 • HOOK",
      "title": "HAK PEKERJA PENSIUN",
      "narration": "Banyak pekerja pensiun tanpa tahu haknya. Apa saja yang wajib kamu terima?",
      "layoutType": "editorial-typographic",
      "visualData": {
        "headlineLines": [
          { "text": "PENSIUN BUKAN", "highlight": false },
          { "text": "TANPA HAK", "highlight": true },
          { "text": "PAHAMI ATURANNYA", "highlight": false }
        ],
        "quoteBox": "Ketahui seluruh hak wajib yang dijamin undang-undang."
      }
    }
  ]
}
`;

  let scenario;
  const trimmed = RAW_INPUT.trim();
  const isDirectJson = trimmed.startsWith('{') && trimmed.endsWith('}');

  if (isDirectJson) {
    console.log('Input terdeteksi sebagai JSON langsung...');
    scenario = JSON.parse(trimmed);
  } else {
    let userPayload = '';
    if (whisperData && whisperData.segments.length > 0) {
      const indexedSegments = whisperData.segments.map((seg, idx) => ({
        index: idx,
        start: seg.start,
        end: seg.end,
        text: seg.text,
      }));
      userPayload += `DATA TIMESTAMP AUDIO (${whisperData.audioFile}, total ${indexedSegments.length} segmen dari index 0 sampai ${indexedSegments.length - 1}):\n${JSON.stringify(indexedSegments, null, 2)}\n\n`;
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

  // Kumpulkan word-level timings dari Whisper lalu selaraskan ejaannya dengan AI/naskah
  let allWhisperWords = [];
  const whisperSegments = Array.isArray(whisperData?.segments) ? whisperData.segments : [];
  for (const seg of whisperSegments) {
    if (Array.isArray(seg.words)) {
      for (const w of seg.words) {
        const cleanedWord = fixCommonWhisperTypos(w.word);
        if (cleanedWord) {
          allWhisperWords.push({
            word: cleanedWord,
            start: Number(w.start || 0),
            end: Number(w.end || 0),
          });
        }
      }
    }
  }

  if (allWhisperWords.length > 0) {
    const referenceText = !isDirectJson && trimmed
      ? trimmed
      : scenes.map((s) => s.narration).join(' ');
    allWhisperWords = await refineWhisperWordsWithGemini(allWhisperWords, referenceText);
  }

  const FPS = 30;
  const customAudioTotalSec = useCustomGlobalAudio
    ? getAudioDurationSeconds(customAudioFullPath)
    : 0;
  const hasWhisperSegments = useCustomGlobalAudio && whisperSegments.length > 0;
  const allScenesHaveSegmentIndex = scenes.every(
    (sc) => typeof sc.segmentEndIndex === 'number'
  );

  const enrichedScenes = [];

  if (hasWhisperSegments && allScenesHaveSegmentIndex) {
    console.log('Mengunci waktu setiap scene langsung pada timestamp asli Whisper (Hard Lock)...');
    let cursorSegIdx = 0;

    for (let i = 0; i < scenes.length; i++) {
      if (cursorSegIdx >= whisperSegments.length) break;

      const s = scenes[i];
      const localMediaFile = resolvePublicAsset(s.mediaFile);

      const startIdx = cursorSegIdx;
      let endIdx =
        typeof s.segmentEndIndex === 'number' && s.segmentEndIndex >= startIdx
          ? Math.min(whisperSegments.length - 1, Math.floor(s.segmentEndIndex))
          : startIdx;

      if (i === scenes.length - 1) {
        endIdx = whisperSegments.length - 1;
      }

      const sceneStartSec = i === 0 ? 0 : Number(whisperSegments[startIdx].start || 0);
      const nextSegStartSec =
        endIdx + 1 < whisperSegments.length
          ? Number(whisperSegments[endIdx + 1].start || whisperSegments[endIdx].end)
          : customAudioTotalSec > 0
          ? customAudioTotalSec
          : Number(whisperSegments[endIdx].end || sceneStartSec + 4);

      const sec = Math.max(1.5, nextSegStartSec - sceneStartSec);
      const exactSegmentText = whisperSegments
        .slice(startIdx, endIdx + 1)
        .map((seg) => seg.text.trim())
        .join(' ');

      enrichedScenes.push({
        ...s,
        id: i + 1,
        narration: s.narration || exactSegmentText,
        mediaFile: localMediaFile || s.mediaFile,
        startTimeInSeconds: Number(sceneStartSec.toFixed(3)),
        durationInSeconds: Number(sec.toFixed(3)),
      });

      cursorSegIdx = endIdx + 1;
    }
  } else {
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

      enrichedScenes.push({
        ...s,
        id: i + 1,
        mediaFile: localMediaFile || s.mediaFile,
        audioFile: sceneAudioFilename,
        durationInSeconds: Number(sec.toFixed(3)),
      });
    }
  }

  // Konversi ke frame tanpa kumulatif drift dan petakan wordTimings presisi
  let totalFrames = 0;
  for (let i = 0; i < enrichedScenes.length; i++) {
    const item = enrichedScenes[i];
    const startSec = totalFrames / FPS;
    item.startTimeInSeconds = Number(startSec.toFixed(3));

    let frames = Math.max(30, Math.round(item.durationInSeconds * FPS));
    if (i === enrichedScenes.length - 1 && customAudioTotalSec > 0) {
      const targetTotalFrames = Math.ceil(customAudioTotalSec * FPS);
      if (targetTotalFrames > totalFrames + 30) {
        frames = targetTotalFrames - totalFrames;
      }
    }

    item.durationInFrames = frames;
    item.durationInSeconds = Number((frames / FPS).toFixed(3));
    const endSec = (totalFrames + frames) / FPS;

    if (allWhisperWords.length > 0) {
      item.wordTimings = allWhisperWords.filter(
        (w) => w.start >= startSec - 0.08 && w.start < endSec
      );
    }

    totalFrames += frames;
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
