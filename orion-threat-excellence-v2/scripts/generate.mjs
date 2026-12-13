import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { GoogleGenAI } from '@google/genai';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const PIXABAY_API_KEY = process.env.PIXABAY_API_KEY || '';
const GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash'];
const FPS = 30;

const PUBLIC_DIR = path.resolve('public');
const SRC_DIR = path.resolve('src');
if (!fs.existsSync(PUBLIC_DIR)) fs.mkdirSync(PUBLIC_DIR, { recursive: true });
if (!fs.existsSync(SRC_DIR)) fs.mkdirSync(SRC_DIR, { recursive: true });

// ---------------------------------------------------------
// 1. SMART MODE DIRECTOR & LAYOUT RULES
// ---------------------------------------------------------
const SMART_DIRECTOR_PROMPT = `
Anda adalah Sutradara Motion Graphic & Art Director Senior untuk video vertikal 9:16 (1080x1920, 30 FPS).
Tugas Anda: membaca transkrip narasi dan timestamp per-kata dari audio, lalu merancang JSON storyboard lengkap untuk Remotion.

ATURAN SMART MODE (DETEKSI GAYA OTOMATIS DARI TOPIK NARASI):
Analisis topik, emosi, dan kata kunci dari narasi untuk memilih SATU "theme" yang paling sesuai:
1. "tech-window" -> Pilih jika topik membahas: coding, AI, software, aplikasi, tutorial digital, GitHub, otomasi, algoritma, atau teknologi.
2. "noir-spotlight" -> Pilih jika topik membahas: keuangan/gaji/investasi, psikologi kerja, filosofi hidup, manajemen/kepemimpinan, masalah-solusi mendalam, atau kisah inspiratif.
3. "industrial-carbon" -> Pilih jika topik membahas: manufaktur, otomotif, teknik mesin, Lean TPS, Kaizen, OEE, pabrik, atau keselamatan kerja.
4. "islamic-emerald" -> Pilih jika topik membahas: kajian Islam, Al-Qur'an, hadis, sejarah Islam, atau ibadah.
5. "editorial-paper" -> Pilih jika topik membahas: regulasi/hukum, kebijakan publik, sejarah umum, edukasi sekolah, atau berita umum.

ATURAN VARIASI LAYOUT SCENE (WAJIB BERAGAM ANTAR ADEGAN, JANGAN MONOTON):
Pilih "layoutType" yang paling cocok dengan makna setiap segmen narasi:
- "terminal-code": Mockup jendela macOS berisi kode/perintah/langkah teknis ketikan otomatis (Sangat disarankan untuk tema tech-window). Isi field "codeSnippet" dan "windowTitle".
- "line-chart": Grafik garis kurva SVG animasi (1 atau 2 seri data perbandingan tren, misal GAJI vs PENGELUARAN). Isi field "lineSeries".
- "spotlight-figure": Siluet karakter minimalis bercahaya di bawah sorotan lampu panggung + headline besar (Sangat disarankan untuk tema noir-spotlight).
- "hero-stat": Angka besar animasi counter untuk nominal Rupiah, persentase, durasi, atau tahun penting. Isi field "statValue", "statPrefix", "statSuffix".
- "comparison-cards": Dua kartu perbandingan kontras (Sebelum vs Sesudah, Level 2 vs Level 4, Masalah vs Solusi). Isi field "cards" (maksimal 2 item).
- "bar-chart": Grafik batang vertikal untuk perbandingan 3-5 angka/kategori. Isi field "chartData".
- "timeline": Alur 3-4 langkah berurutan atau kronologi. Isi field "steps".
- "split-media": Teks kunci dipadukan dengan ilustrasi ikon SVG atau foto/video latar.

ATURAN STRUKTUR & KETELITIAN:
- Pecah narasi menjadi 10 sampai 16 scene yang ritmis (sekitar 3-6 detik per scene) mengikuti alur napas & kalimat di timestamp.
- Jangan mengubah urutan kalimat narasi. Setiap scene harus mencakup rentang kata yang berurutan dari awal hingga akhir transkrip.
- Semua nilai numerik untuk grafik atau counter HARUS berupa angka murni (number), bukan string.
- Untuk "svgIcon", tulis kode SVG bersih sederhana (viewBox="0 0 100 100") tanpa tag <script> atau event handler.
- Output WAJIB berupa JSON valid murni tanpa markdown fence.

SKEMA JSON TARGET:
{
  "theme": "noir-spotlight",
  "projectTitle": "Judul Utama Video",
  "accentColor": "#38BDF8",
  "scenes": [
    {
      "id": 1,
      "startSec": 0.0,
      "endSec": 4.5,
      "layoutType": "spotlight-figure",
      "kicker": "LABEL KECIL DI ATAS",
      "title": "HEADLINE SINGKAT 2-5 KATA",
      "highlightWord": "KATA KUNCI",
      "narration": "Teks narasi utuh pada segmen ini...",
      "visualKeyword": "minimalist spotlight stage",
      "statValue": 0,
      "statPrefix": "",
      "statSuffix": "",
      "windowTitle": "terminal — bash",
      "codeSnippet": "",
      "lineSeries": [
        { "label": "SERI A", "color": "#4ADE80", "points": [20, 35, 50, 65, 80] }
      ],
      "chartData": [
        { "label": "Item 1", "value": 45 }
      ],
      "cards": [
        { "badge": "SEBELUM", "title": "Kondisi Awal", "desc": "Penjelasan singkat" },
        { "badge": "SESUDAH", "title": "Kondisi Baru", "desc": "Penjelasan singkat" }
      ],
      "steps": [
        { "step": "01", "title": "Langkah Pertama", "desc": "Detail singkat" }
      ],
      "svgIcon": "<svg viewBox='0 0 100 100' fill='none' stroke='currentColor' stroke-width='4'><circle cx='50' cy='50' r='35'/></svg>"
    }
  ]
}
`;

// ---------------------------------------------------------
// 2. AUDIO & WHISPER TIMESTAMP EXTRACTION
// ---------------------------------------------------------
function findInputAudio() {
  const candidates = ['input.mp3', 'input.wav', 'input.m4a', 'audio.mp3', 'audio.wav', 'suara.mp3'];
  for (const file of candidates) {
    if (fs.existsSync(file)) return file;
  }
  const files = fs.readdirSync('.').filter((f) => /\.(mp3|wav|m4a|ogg)$/i.test(f));
  return files.length > 0 ? files[0] : null;
}

function getAudioDuration(filePath) {
  try {
    const out = execSync(
      `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${filePath}"`,
      { encoding: 'utf8' }
    ).trim();
    const dur = parseFloat(out);
    return Number.isFinite(dur) && dur > 0 ? dur : 60;
  } catch {
    return 60;
  }
}

async function prepareAudioAndTranscript() {
  const rawNarrative = fs.existsSync('naskah.txt')
    ? fs.readFileSync('naskah.txt', 'utf8').trim()
    : (process.env.NARRATION_TEXT || '').trim();

  let audioFile = findInputAudio();
  const targetAudio = path.join(PUBLIC_DIR, 'narration.mp3');

  if (!audioFile) {
    if (!rawNarrative) {
      throw new Error('Tidak ditemukan file audio maupun teks narasi (naskah.txt / NARRATION_TEXT).');
    }
    console.log('Audio tidak ditemukan, membuat TTS otomatis dari teks narasi...');
    fs.writeFileSync('tts_input.txt', rawNarrative, 'utf8');
    try {
      execSync(`edge-tts --voice id-ID-ArdiNeural --file tts_input.txt --write-media "${targetAudio}"`, { stdio: 'inherit' });
    } catch {
      execSync(`python3 -c "from gtts import gTTS; gTTS(open('tts_input.txt').read(), lang='id').save('${targetAudio}')"`, { stdio: 'inherit' });
    }
  } else {
    console.log(`Mengonversi audio input (${audioFile}) ke ${targetAudio}...`);
    execSync(`ffmpeg -y -i "${audioFile}" -ar 44100 -ac 2 -b:a 192k "${targetAudio}"`, { stdio: 'ignore' });
  }

  const durationSec = getAudioDuration(targetAudio);
  console.log(`Durasi audio: ${durationSec.toFixed(2)} detik. Mengekstrak timestamp kata dengan Whisper...`);

  const whisperScript = `
import json, sys
from faster_whisper import WhisperModel

model = WhisperModel("small", device="cpu", compute_type="int8")
segments, _ = model.transcribe("${targetAudio}", language="id", word_timestamps=True)
words = []
full_text = []
for seg in segments:
    full_text.append(seg.text.strip())
    if seg.words:
        for w in seg.words:
            words.append({
                "word": w.word.strip(),
                "start": round(float(w.start), 3),
                "end": round(float(w.end), 3)
            })
with open("whisper_out.json", "w", encoding="utf-8") as f:
    json.dump({"text": " ".join(full_text), "words": words}, f, ensure_ascii=False, indent=2)
`;
  fs.writeFileSync('run_whisper.py', whisperScript, 'utf8');
  let whisperData = { text: rawNarrative, words: [] };
  try {
    execSync('python3 run_whisper.py', { stdio: 'inherit' });
    if (fs.existsSync('whisper_out.json')) {
      whisperData = JSON.parse(fs.readFileSync('whisper_out.json', 'utf8'));
    }
  } catch (err) {
    console.warn('Whisper gagal dijalankan, memakai estimasi waktu merata:', err.message);
  }

  const finalNarration = rawNarrative || whisperData.text;
  const alignedWords = alignWordsWithReference(finalNarration, whisperData.words, durationSec);

  return { durationSec, finalNarration, alignedWords };
}

function alignWordsWithReference(referenceText, whisperWords, durationSec) {
  const refTokens = referenceText
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);

  if (refTokens.length === 0) return whisperWords;

  if (!whisperWords || whisperWords.length === 0) {
    const step = durationSec / refTokens.length;
    return refTokens.map((w, i) => ({
      word: w,
      start: Number((i * step).toFixed(3)),
      end: Number(((i + 1) * step).toFixed(3)),
    }));
  }

  // Pemetaan proporsional yang menjaga teks referensi bebas typo namun tetap mengunci timing Whisper
  return refTokens.map((token, idx) => {
    const ratioStart = idx / refTokens.length;
    const ratioEnd = (idx + 1) / refTokens.length;
    const wIdxStart = Math.min(whisperWords.length - 1, Math.floor(ratioStart * whisperWords.length));
    const wIdxEnd = Math.min(whisperWords.length - 1, Math.max(wIdxStart, Math.floor(ratioEnd * whisperWords.length) - 1));
    return {
      word: token,
      start: whisperWords[wIdxStart].start,
      end: Math.max(whisperWords[wIdxStart].end, whisperWords[wIdxEnd].end),
    };
  });
}

// ---------------------------------------------------------
// 3. PIXABAY MEDIA FETCHER & SVG SANITIZER
// ---------------------------------------------------------
async function fetchPixabayImage(keyword, sceneId) {
  if (!PIXABAY_API_KEY || !keyword) return null;
  try {
    const q = encodeURIComponent(keyword.split(' ').slice(0, 3).join(' '));
    const url = `https://pixabay.com/api/?key=${PIXABAY_API_KEY}&q=${q}&image_type=photo&orientation=vertical&per_page=3&safesearch=true`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.hits && data.hits.length > 0) {
      const imgUrl = data.hits[0].largeImageURL;
      const imgRes = await fetch(imgUrl);
      const buf = Buffer.from(await imgRes.arrayBuffer());
      const filename = `bg_scene_${sceneId}.jpg`;
      fs.writeFileSync(path.join(PUBLIC_DIR, filename), buf);
      return filename;
    }
  } catch {
    return null;
  }
  return null;
}

function sanitizeSvg(rawSvg) {
  if (!rawSvg || typeof rawSvg !== 'string') {
    return `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="4"><circle cx="50" cy="50" r="36"/><path d="M35 50l10 10 20-20"/></svg>`;
  }
  let clean = rawSvg
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/on\w+="[^"]*"/gi, '')
    .replace(/on\w+='[^']*'/gi, '');
  if (!clean.includes('<svg')) {
    return `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="4"><rect x="20" y="20" width="60" height="60" rx="12"/></svg>`;
  }
  return clean;
}

// ---------------------------------------------------------
// 4. GEMINI STORYBOARD GENERATOR WITH FALLBACK
// ---------------------------------------------------------
async function callGeminiWithFallback(promptText) {
  if (!GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY belum diatur di environment variables.');
  }
  const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  let lastError = null;

  for (const model of GEMINI_MODELS) {
    try {
      console.log(`Menghubungi model Gemini: ${model}...`);
      const response = await ai.models.generateContent({
        model,
        contents: promptText,
        config: {
          temperature: 0.4,
          responseMimeType: 'application/json',
        },
      });
      const text = response.text || '';
      const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      return JSON.parse(cleaned);
    } catch (err) {
      console.warn(`Model ${model} gagal: ${err.message}`);
      lastError = err;
    }
  }
  throw lastError || new Error('Semua model Gemini gagal merespons.');
}

// ---------------------------------------------------------
// 5. NORMALIZATION & TIMING LOCK
// ---------------------------------------------------------
function normalizeStoryboard(rawPlan, durationSec, alignedWords) {
  const validThemes = ['tech-window', 'noir-spotlight', 'industrial-carbon', 'islamic-emerald', 'editorial-paper'];
  const theme = validThemes.includes(rawPlan.theme) ? rawPlan.theme : 'noir-spotlight';

  const defaultAccentByTheme = {
    'tech-window': '#38BDF8',
    'noir-spotlight': '#F8FAFC',
    'industrial-carbon': '#F59E0B',
    'islamic-emerald': '#10B981',
    'editorial-paper': '#2563EB',
  };

  const accentColor = rawPlan.accentColor || defaultAccentByTheme[theme];
  const rawScenes = Array.isArray(rawPlan.scenes) && rawPlan.scenes.length > 0 ? rawPlan.scenes : [];

  const totalScenes = rawScenes.length;
  const normalizedScenes = rawScenes.map((sc, idx) => {
    const fallbackStart = Number(((idx / totalScenes) * durationSec).toFixed(2));
    const fallbackEnd = Number((((idx + 1) / totalScenes) * durationSec).toFixed(2));

    let startSec = typeof sc.startSec === 'number' ? sc.startSec : fallbackStart;
    let endSec = typeof sc.endSec === 'number' ? sc.endSec : fallbackEnd;
    if (idx === 0) startSec = 0;
    if (idx === totalScenes - 1) endSec = durationSec;
    if (endSec <= startSec) endSec = Math.min(durationSec, startSec + 3);

    const startFrame = Math.round(startSec * FPS);
    const endFrame = Math.max(startFrame + 30, Math.round(endSec * FPS));

    // Ambil kata-kata Whisper yang masuk rentang waktu scene ini
    const sceneWords = alignedWords.filter((w) => w.start >= startSec - 0.15 && w.start <= endSec + 0.15);

    const chartData = Array.isArray(sc.chartData)
      ? sc.chartData.map((d) => ({
          label: String(d.label || 'Item'),
          value: Number(String(d.value || 0).replace(/[^0-9.-]/g, '')) || 0,
        }))
      : [];

    const lineSeries = Array.isArray(sc.lineSeries)
      ? sc.lineSeries.map((s, sIdx) => ({
          label: String(s.label || `Seri ${sIdx + 1}`),
          color: s.color || (sIdx === 0 ? '#4ADE80' : '#F87171'),
          points: Array.isArray(s.points)
            ? s.points.map((p) => Number(String(p).replace(/[^0-9.-]/g, '')) || 0)
            : [20, 40, 60, 80],
        }))
      : [];

    const cards = Array.isArray(sc.cards)
      ? sc.cards.slice(0, 2).map((c) => ({
          badge: String(c.badge || ''),
          title: String(c.title || ''),
          desc: String(c.desc || ''),
        }))
      : [];

    const steps = Array.isArray(sc.steps)
      ? sc.steps.slice(0, 4).map((st, sIdx) => ({
          step: String(st.step || `0${sIdx + 1}`),
          title: String(st.title || ''),
          desc: String(st.desc || ''),
        }))
      : [];

    return {
      id: idx + 1,
      startSec,
      endSec,
      startFrame,
      durationInFrames: endFrame - startFrame,
      layoutType: sc.layoutType || 'split-media',
      kicker: String(sc.kicker || '').toUpperCase(),
      title: String(sc.title || 'POIN UTAMA'),
      highlightWord: String(sc.highlightWord || ''),
      narration: String(sc.narration || ''),
      visualKeyword: String(sc.visualKeyword || ''),
      mediaFile: null,
      statValue: Number(String(sc.statValue || 0).replace(/[^0-9.-]/g, '')) || 0,
      statPrefix: String(sc.statPrefix || ''),
      statSuffix: String(sc.statSuffix || ''),
      windowTitle: String(sc.windowTitle || 'terminal — zsh'),
      codeSnippet: String(sc.codeSnippet || ''),
      lineSeries,
      chartData,
      cards,
      steps,
      svgIcon: sanitizeSvg(sc.svgIcon),
      words: sceneWords,
    };
  });

  return {
    fps: FPS,
    width: 1080,
    height: 1920,
    durationInFrames: Math.max(90, Math.round(durationSec * FPS)),
    durationSec,
    theme,
    projectTitle: String(rawPlan.projectTitle || 'Orion Motion Graphic'),
    accentColor,
    audioFile: 'narration.mp3',
    words: alignedWords,
    scenes: normalizedScenes,
  };
}

// ---------------------------------------------------------
// MAIN EXECUTION
// ---------------------------------------------------------
async function main() {
  console.log('=== ORION SMART MODE GENERATOR START ===');
  const { durationSec, finalNarration, alignedWords } = await prepareAudioAndTranscript();

  const compactTimeline = alignedWords
    .map((w) => `[${w.start.toFixed(1)}s] ${w.word}`)
    .join(' ');

  const prompt = `${SMART_DIRECTOR_PROMPT}

TOTAL DURASI AUDIO: ${durationSec.toFixed(2)} detik.
TEKS NARASI UTUH:
"${finalNarration}"

TIMELINE KATA (REFERENSI WAKTU):
${compactTimeline}
`;

  const rawStoryboard = await callGeminiWithFallback(prompt);
  const finalMateri = normalizeStoryboard(rawStoryboard, durationSec, alignedWords);

  // Unduh gambar pendukung dari Pixabay hanya untuk scene split-media jika API key tersedia
  for (const sc of finalMateri.scenes) {
    if (sc.layoutType === 'split-media' && sc.visualKeyword) {
      sc.mediaFile = await fetchPixabayImage(sc.visualKeyword, sc.id);
    }
  }

  const outPath = path.join(SRC_DIR, 'materi.json');
  fs.writeFileSync(outPath, JSON.stringify(finalMateri, null, 2), 'utf8');
  console.log(`Berhasil menulis ${outPath} | Tema Terpilih (Smart Mode): ${finalMateri.theme} | Total Scene: ${finalMateri.scenes.length}`);
}

main().catch((err) => {
  console.error('ERROR FATAL generate.mjs:', err);
  process.exit(1);
});
