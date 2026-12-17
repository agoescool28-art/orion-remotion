import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { GoogleGenAI } from "@google/genai";

const FPS = 30;
const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const SRC_DIR = path.join(ROOT_DIR, "src");
const OUTPUT_JSON = path.join(SRC_DIR, "materi.json");

const GEMINI_MODELS = Array.from(
  new Set(
    [
      (process.env.GEMINI_MODEL || "").trim(),
      "gemini-3.5-flash-lite",
      "gemini-3-flash-preview",
      "gemini-2.5-pro"
    ].filter(Boolean)
  )
);

const VALID_MOTIFS = [
  "none",
  "scholar",
  "mosque",
  "struggle",
  "kitab",
  "farewell",
  "chart-growth",
  "gear-system",
  "balance-scale",
  "brain-nodes",
  "document-shield",
  "abstract-waves"
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function ensureStudioSfx() {
  const sfxDir = path.join(PUBLIC_DIR, "sfx");
  ensureDir(sfxDir);

  const whooshPath = path.join(sfxDir, "whoosh.wav");
  const popPath = path.join(sfxDir, "pop.wav");
  const ambientPath = path.join(sfxDir, "ambient_bed.wav");

  // 1. Efek Whoosh halus & hangat (0.34 detik)
  try {
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-f",
        "lavfi",
        "-i",
        "anoisesrc=d=0.34:c=pink:r=48000:a=0.7,bandpass=f=680:width_type=h:w=520,afade=t=in:ss=0:d=0.09,afade=t=out:st=0.12:d=0.22,volume=2.2",
        whooshPath
      ],
      { stdio: "ignore" }
    );
    console.log("[SFX OK] public/sfx/whoosh.wav siap.");
  } catch (e) {
    console.warn("[SFX WARN] Gagal membuat whoosh.wav:", e.message);
  }

  // 2. Efek Pop / Chime lembut untuk kemunculan kartu (0.14 detik)
  try {
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-f",
        "lavfi",
        "-i",
        "sine=frequency=740:duration=0.14:sample_rate=48000,afade=t=in:ss=0:d=0.01,afade=t=out:st=0.03:d=0.11,volume=1.35",
        popPath
      ],
      { stdio: "ignore" }
    );
    console.log("[SFX OK] public/sfx/pop.wav siap.");
  } catch (e) {
    console.warn("[SFX WARN] Gagal membuat pop.wav:", e.message);
  }

  // 3. Ambient Background Bed lembut (12 detik loopable, frekuensi hangat 110Hz + 165Hz + 220Hz)
  try {
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-f",
        "lavfi",
        "-i",
        "aevalsrc=0.28*sin(2*PI*110*t)+0.22*sin(2*PI*164.81*t)+0.16*sin(2*PI*220*t)+0.10*sin(2*PI*329.63*t):s=48000:d=12,lowpass=f=420,afade=t=in:ss=0:d=1.2,afade=t=out:st=10.8:d=1.2,volume=0.35",
        ambientPath
      ],
      { stdio: "ignore" }
    );
    console.log("[SFX OK] public/sfx/ambient_bed.wav siap.");
  } catch (e) {
    console.warn("[SFX WARN] Gagal membuat ambient_bed.wav:", e.message);
  }
}

function cleanText(str = "") {
  return String(str)
    .replace(/<[^>]+>/g, " ")
    .replace(/\uFDFA/g, "SAW")
    .replace(/\uFDFB/g, "Jalla Jalaluhu")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

// Merapikan kapitalisasi judul karya/poin (misal: "Risalah salat Tarawih" -> "Risalah Salat Tarawih")
function toSmartTitleCase(str = "") {
  const cleaned = cleanText(str);
  if (!cleaned) return "";
  // Jika sudah ALL CAPS seluruhnya, biarkan tetap tegas
  if (cleaned === cleaned.toUpperCase() && /[A-Z]/.test(cleaned)) return cleaned;

  const minorWords = new Set(["dan", "atau", "di", "ke", "dari", "yang", "untuk", "pada", "dalam", "dengan", "atas"]);
  return cleaned
    .split(/\s+/)
    .map((word, idx) => {
      if (/^[A-Z0-9]{2,}$/.test(word)) return word; // Pertahankan singkatan seperti KH, NU, TNI, OEE
      const lower = word.toLowerCase();
      if (idx > 0 && minorWords.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function tryParseDirectJson(raw = "") {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("{")) return null;
  try {
    const obj = JSON.parse(trimmed);
    if (obj && Array.isArray(obj.scenes) && obj.scenes.length > 0) {
      return obj;
    }
  } catch {
    return null;
  }
  return null;
}

function getAudioDurationSeconds(audioPath) {
  try {
    const out = execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        audioPath
      ],
      { encoding: "utf8" }
    ).trim();
    const sec = parseFloat(out);
    if (Number.isFinite(sec) && sec > 0) return sec;
  } catch (err) {
    console.warn("ffprobe gagal membaca durasi, fallback ke estimasi:", err.message);
  }
  return 60;
}

function runWhisperTimestamps(audioPath) {
  const pyScript = `
import json, sys
from faster_whisper import WhisperModel

audio_path = sys.argv[1]
model = WhisperModel("base", device="cpu", compute_type="int8")
segments, info = model.transcribe(audio_path, language="id", word_timestamps=True)

words = []
segs = []
full_text = []
for seg in segments:
    t = seg.text.strip()
    full_text.append(t)
    segs.append({
        "start": round(float(seg.start), 2),
        "end": round(float(seg.end), 2),
        "text": t
    })
    if seg.words:
        for w in seg.words:
            words.append({
                "word": w.word.strip(),
                "start": round(float(w.start), 3),
                "end": round(float(w.end), 3)
            })

print(json.dumps({
    "text": " ".join(full_text).strip(),
    "segments": segs,
    "words": words
}, ensure_ascii=False))
`;
  const tmpPy = path.join(ROOT_DIR, ".tmp_whisper.py");
  fs.writeFileSync(tmpPy, pyScript, "utf8");
  try {
    const raw = execFileSync("python3", [tmpPy, audioPath], {
      encoding: "utf8",
      maxBuffer: 20 * 1024 * 1024
    });
    const lastLine = raw.trim().split("\n").pop();
    return JSON.parse(lastLine);
  } finally {
    if (fs.existsSync(tmpPy)) fs.unlinkSync(tmpPy);
  }
}

function generateTtsAudio(text, outMp3Path) {
  const clean = cleanText(text);
  try {
    execFileSync(
      "edge-tts",
      ["--voice", "id-ID-ArdiNeural", "--text", clean, "--write-media", outMp3Path],
      { stdio: "inherit" }
    );
    return;
  } catch {
    console.warn("edge-tts gagal, beralih ke gTTS...");
  }
  const pyTts = `
import sys
from gtts import gTTS
tts = gTTS(text=sys.argv[1], lang="id")
tts.save(sys.argv[2])
`;
  const tmpTts = path.join(ROOT_DIR, ".tmp_gtts.py");
  fs.writeFileSync(tmpTts, pyTts, "utf8");
  try {
    execFileSync("python3", [tmpTts, clean, outMp3Path], { stdio: "inherit" });
  } finally {
    if (fs.existsSync(tmpTts)) fs.unlinkSync(tmpTts);
  }
}

function alignWordsWithReferenceScript(whisperWords, referenceScript, totalDuration) {
  const refTokens = cleanText(referenceScript)
    .split(/\s+/)
    .filter(Boolean);

  if (!refTokens.length) return whisperWords;
  if (!whisperWords || !whisperWords.length) {
    const step = totalDuration / refTokens.length;
    return refTokens.map((w, i) => ({
      word: w,
      start: +(i * step).toFixed(3),
      end: +((i + 1) * step).toFixed(3)
    }));
  }

  const aligned = [];
  const wLen = whisperWords.length;
  const rLen = refTokens.length;

  for (let i = 0; i < rLen; i++) {
    const startIdx = Math.min(wLen - 1, Math.floor((i / rLen) * wLen));
    const endIdx = Math.min(wLen - 1, Math.max(startIdx, Math.floor(((i + 1) / rLen) * wLen) - 1));
    const start = whisperWords[startIdx].start;
    const end = Math.max(start + 0.08, whisperWords[endIdx].end);
    aligned.push({
      word: refTokens[i],
      start,
      end
    });
  }
  return aligned;
}

function buildTimestampedTimeline(words) {
  if (!words || !words.length) return "";
  const lines = [];
  const step = 10;
  for (let i = 0; i < words.length; i += step) {
    const chunk = words.slice(i, i + step);
    const t0 = chunk[0].start.toFixed(1);
    const t1 = chunk[chunk.length - 1].end.toFixed(1);
    const txt = chunk.map((w) => w.word).join(" ");
    lines.push(`[${t0}s - ${t1}s] ${txt}`);
  }
  return lines.join("\n");
}

function normalizePhoneticToken(str = "") {
  return str
    .toLowerCase()
    .replace(/[-']/g, "")
    .replace(/th/g, "t")
    .replace(/sh/g, "s")
    .replace(/kh/g, "k")
    .replace(/dh/g, "d")
    .replace(/zh/g, "z")
    .replace(/[^\w]/g, "");
}

function findAnchorSec(words, anchorPhrase, fallbackSec) {
  if (!anchorPhrase || !words || !words.length) return fallbackSec;
  const tokens = cleanText(anchorPhrase)
    .split(/[\s\-]+/)
    .map(normalizePhoneticToken)
    .filter((t) => t.length >= 2);
  if (!tokens.length) return fallbackSec;

  const normWords = words.map((w) => normalizePhoneticToken(w.word));

  let bestStart = -1;
  let bestScore = 0;

  for (let i = 0; i <= normWords.length - tokens.length; i++) {
    let matched = 0;
    for (let j = 0; j < tokens.length; j++) {
      if (
        normWords[i + j] === tokens[j] ||
        (tokens[j].length >= 4 && normWords[i + j].startsWith(tokens[j].slice(0, 4)))
      ) {
        matched++;
      }
    }
    const score = matched / tokens.length;
    if (score >= 0.65 && score > bestScore) {
      bestScore = score;
      bestStart = words[i].start;
    }
  }

  return bestStart >= 0 ? Math.max(0, bestStart - 0.2) : fallbackSec;
}
async function prepareAudioAndTranscript(directJson) {
  ensureDir(PUBLIC_DIR);

  const requestedAudio = (process.env.AUDIO_FILE || directJson?.audioFile || "").trim();
  const rawInput = (process.env.NARRATION_TEXT || process.env.IDE_KONTEN || "").trim();

  const narrationInput = directJson ? "" : rawInput;

  let activeAudioFilename = "";
  let activeAudioPath = "";

  if (requestedAudio) {
    const candidate1 = path.join(PUBLIC_DIR, requestedAudio);
    const candidate2 = path.join(PUBLIC_DIR, "audio", requestedAudio);
    if (fs.existsSync(candidate1)) {
      activeAudioFilename = requestedAudio;
      activeAudioPath = candidate1;
      console.log(`[AUDIO OK] Menggunakan audio eksternal dari public/${requestedAudio}`);
    } else if (fs.existsSync(candidate2)) {
      activeAudioFilename = `audio/${requestedAudio}`;
      activeAudioPath = candidate2;
      console.log(`[AUDIO OK] Menggunakan audio eksternal dari public/audio/${requestedAudio}`);
    } else {
      console.warn(`[AUDIO WARN] File '${requestedAudio}' tidak ditemukan di public/.`);
    }
  }

  if (!activeAudioPath) {
    if (!narrationInput) {
      throw new Error("Tidak ditemukan file audio di public/ maupun teks narasi.");
    }
    activeAudioFilename = "narasi_auto.mp3";
    activeAudioPath = path.join(PUBLIC_DIR, activeAudioFilename);
    console.log("[TTS] Membuat audio narasi otomatis dari teks...");
    generateTtsAudio(narrationInput, activeAudioPath);
  }

  const durationSec = getAudioDurationSeconds(activeAudioPath);
  console.log(`[DURATION] Durasi audio: ${durationSec.toFixed(2)} detik`);

  const whisper = runWhisperTimestamps(activeAudioPath);
  const transcriptText = narrationInput ? cleanText(narrationInput) : whisper.text;
  const words = narrationInput
    ? alignWordsWithReferenceScript(whisper.words, narrationInput, durationSec)
    : whisper.words;

  return {
    audioFile: activeAudioFilename,
    durationSec,
    transcriptText,
    words
  };
}

function detectTopicCategory(text = "") {
  const isCalendar = /(kalender\s+otomatis|datevalue|sequence\(6|weekday\()/i.test(text);
  const isExcel = /(excel|spreadsheet|vlookup|iferror|sumif|countif|average|rumus|sel\s+[a-h]\d+|worksheet)/i.test(text);
  if (isCalendar) return "excel-calendar";
  if (isExcel) return "excel-spreadsheet";

  const isBiography = /(lahir\s+di|wafat|berpulang|silsilah|rihlah|sejarah|perjuangan|agresi\s+militer|tokoh|biografi|klender|madrasah|pesantren|pahlawan|ulama|kiai)/i.test(text);
  if (isBiography) return "biography-history";

  const isAutomotive = /(mesin|transmisi|kopling|clutch|oee|yamazumi|kanban|kaizen|tps|manufaktur|pabrik|produksi|oli|rem|silinder)/i.test(text);
  if (isAutomotive) return "automotive-industrial";

  const isLegalCorporate = /(undang-undang|uu\s+no|pesangon|pensiun|regulasi|hukum\s+kerja|perusahaan|karier|organisasi|gaji|pajak)/i.test(text);
  if (isLegalCorporate) return "legal-corporate";

  const isPsychologyHealth = /(psikologi|otak|mental|stres|kebiasaan|bias|sindrom|kesehatan|saraf|medis|fokus)/i.test(text);
  if (isPsychologyHealth) return "psychology-health";

  return "smart-explainer";
}

function resolveDefaultTheme(category) {
  switch (category) {
    case "excel-calendar":
    case "excel-spreadsheet":
      return "excel-light";
    case "biography-history":
      return "editorial-emerald";
    case "automotive-industrial":
      return "industrial-carbon";
    case "legal-corporate":
      return "claude-blueprint";
    case "psychology-health":
      return "claude-blueprint";
    default:
      return "islamic-emerald";
  }
}

// Pemilih motif vektor cerdas lintas topik (anti-salah tema)
function inferSmartVisualMotif(segText = "", category = "smart-explainer", choreography = "") {
  const t = segText.toLowerCase();

  if (category === "biography-history") {
    if (/(wafat|berpulang|rahmatullah|dimakamkan|akhir\s+hayat|1982)/i.test(t)) return "farewell";
    if (/(kitab|risalah|karya\s+tulis|karangan|pedoman|buku|menulis)/i.test(t)) return "kitab";
    if (/(perjuangan|belanda|agresi|tiga\s+serangkai|kemerdekaan|laskar|penjajah)/i.test(t)) return "struggle";
    if (/(madrasah|masjid|cabang|al-wathoniyah|pesantren|pendidikan|makkah|rihlah)/i.test(t)) return "mosque";
    if (/(kiai|kh\.|ulama|guru|silsilah|keturunan|penerus|tokoh|lahir)/i.test(t)) return "scholar";
    return "mosque";
  }

  if (category === "automotive-industrial") {
    if (/(oee|target|efisiensi|meningkat|capaian|persen|%)/i.test(t) || choreography === "stat-counter") {
      return "chart-growth";
    }
    return "gear-system";
  }

  if (category === "legal-corporate") {
    if (/(undang-undang|uu|pasal|hak|kewajiban|adil|hukum|regulasi)/i.test(t)) return "balance-scale";
    if (/(pesangon|uang|dana|gaji|pajak|kompensasi|rupiah)/i.test(t) || choreography === "stat-counter") {
      return "chart-growth";
    }
    return "document-shield";
  }

  if (category === "psychology-health") {
    return "brain-nodes";
  }

  // Smart explainer umum: sesuaikan kata kunci
  if (/(grafik|tumbuh|persen|data|statistik|keuangan|bisnis|target)/i.test(t)) return "chart-growth";
  if (/(sistem|proses|mesin|langkah|mekanisme|alur)/i.test(t)) return "gear-system";
  if (/(hukum|aturan|keadilan|kebijakan|hak)/i.test(t)) return "balance-scale";
  if (/(otak|pikiran|psikologi|mental|ide|belajar)/i.test(t)) return "brain-nodes";
  return "abstract-waves";
}

function buildLocalFallbackScenes(transcriptText, words, durationSec, category) {
  console.warn("[FALLBACK LOKAL] Menyusun adegan otomatis dari timestamp Whisper...");
  const targetScenes = durationSec > 140 ? 12 : durationSec > 70 ? 9 : 6;
  const chunkSec = durationSec / targetScenes;
  const fallbackChoreos = [
    "hero-emblem",
    "timeline-milestone",
    "route-network",
    "trio-pillars",
    "quote-spotlight",
    "stat-counter",
    "numbered-roadmap",
    "process-flow",
    "legacy-outro"
  ];

  const scenes = [];
  for (let i = 0; i < targetScenes; i++) {
    const startSec = +(i * chunkSec).toFixed(2);
    const endSec = i === targetScenes - 1 ? +durationSec.toFixed(2) : +((i + 1) * chunkSec).toFixed(2);
    const segWords = words.filter((w) => w.start >= startSec && w.start < endSec);
    const segText = segWords.map((w) => w.word).join(" ").trim() || transcriptText.slice(0, 120);

    const sentences = segText
      .split(/[.!?]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 6);

    const headlineWords = segText
      .replace(/[^\w\s'-]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 3)
      .slice(0, 4);

    const yearMatch = segText.match(/\b(18\d{2}|19\d{2}|20\d{2})\b/);
    const bigStatMatch = segText.match(/\b(\d+\+|\d+%|\d{2,3})\b/);

    const bullets = sentences.slice(0, 3).map((s) => {
      const wds = s.split(/\s+/);
      const trimmed = wds.length > 7 ? `${wds.slice(0, 7).join(" ")}` : s;
      return toSmartTitleCase(trimmed);
    });

    const isFirst = i === 0;
    const isLast = i === targetScenes - 1;
    let choreography = isFirst
      ? "hero-emblem"
      : isLast
      ? "legacy-outro"
      : fallbackChoreos[i % (fallbackChoreos.length - 1) || 1];

    if (!isFirst && !isLast && bigStatMatch && !yearMatch) {
      choreography = "stat-counter";
    }

    const visualMotif = inferSmartVisualMotif(segText, category, choreography);

    scenes.push({
      id: i + 1,
      startSec,
      endSec,
      startAnchor: segWords.slice(0, 3).map((w) => w.word).join(" "),
      layoutType: "kinetic-scene",
      choreography,
      visualMotif,
      routeBadgePrefix: /(kota|rihlah|perjalanan|makkah|cirebon|jakarta|rute|cabang)/i.test(segText) ? "ETAPE" : "POIN",
      kicker: `BAGIAN ${i + 1}`,
      headline: (headlineWords.slice(0, 2).join(" ") || `POIN ${i + 1}`).toUpperCase(),
      headlineAccent: (headlineWords.slice(2, 4).join(" ") || "").toUpperCase(),
      subKeyword: bullets[0] || "",
      statValue: bigStatMatch ? bigStatMatch[1] : yearMatch ? yearMatch[1] : `${i + 1}`,
      statLabel: bigStatMatch ? "CAPAIAN UTAMA" : "CATATAN UTAMA",
      quoteText: sentences[0] || segText.slice(0, 110),
      highlightPhrase: headlineWords.slice(0, 2).join(" "),
      sourceLabel: "NARASI UTAMA",
      tableHeaders: ["TOPIK", "URAIAN"],
      bullets: bullets.length > 0 ? bullets : [toSmartTitleCase(segText.slice(0, 60))],
      subtitle: segText
    });
  }

  return {
    title: "Video Edukasi Motion Graphic",
    theme: resolveDefaultTheme(category),
    scenes
  };
}

async function generateScenesWithGemini(transcriptText, words, durationSec, category) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return buildLocalFallbackScenes(transcriptText, words, durationSec, category);
  }

  const ai = new GoogleGenAI({ apiKey });
  const timelineGuide = buildTimestampedTimeline(words);

  const sceneCountInstruction =
    category === "excel-calendar" || category === "excel-spreadsheet"
      ? "8 sampai 12 adegan bertahap mengikuti setiap langkah pengetikan rumus"
      : durationSec > 140
      ? "12 sampai 15 adegan berkesinambungan (satu ide per beat, pecah jika ada 2 topik berbeda dalam satu paragraf)"
      : durationSec > 70
      ? "9 sampai 11 adegan berkesinambungan"
      : "6 sampai 8 adegan rapat (perubahan visual tiap 4-7 detik)";

  let categoryPrompt = "";
  if (category === "excel-calendar") {
    categoryPrompt = `
MODE: TUTORIAL KALENDER EXCEL
- theme: "excel-light", layoutType: "excel-grid", excelState.mode: "calendar"
- stage progresif: "dropdown-demo" -> "select-d11" -> "formula-datevalue" -> "result-datevalue" -> "formula-sequence" -> "serial-numbers" -> "format-custom" -> "calendar-dates" -> "conditional-rule" -> "dimmed-final".
`;
  } else if (category === "excel-spreadsheet") {
    categoryPrompt = `
MODE: TUTORIAL EXCEL DINAMIS
- theme: "excel-light", layoutType: "excel-grid", excelState.mode: "spreadsheet"
- activeCell WAJIB baris 2 ke bawah (misal B2, C2, B6), DILARANG baris 1.
`;
  } else {
    const defaultTheme = resolveDefaultTheme(category);
    categoryPrompt = `
MODE: SMART STUDIO MOTION GRAPHIC (VERTICAL 9:16 REELS/TIKTOK/SHORTS STANDARD)
- Gunakan theme: "${defaultTheme}".
- PRINSIP TIPOGRAFI LAYAR: "headline" dan "headlineAccent" WAJIB ringkas (3–6 kata total, maksimal 2 baris). Gunakan Title Case yang rapi untuk judul karya/kitab di dalam bullets (misal: "Risalah Salat Tarawih").
- WAJIB isi "startAnchor" dengan 2-4 kata PERTAMA yang persis diucapkan narator saat topik adegan itu mulai dibahas.
- WAJIB pilih "visualMotif" (ilustrasi siluet/vektor minimalis yang selaras dengan topik adegan tersebut, HINDARI siluet ulama/masjid jika topik bukan religi/sejarah!):
  * "scholar" -> Siluet tokoh ulama/ilmuwan/guru (khusus saat menyebut nama tokoh/kiai/ulama/penerus).
  * "mosque" -> Siluet kubah masjid/madrasah/rihlah kota suci.
  * "struggle" -> Siluet tiga figur pejuang/perlawanan sejarah.
  * "kitab" -> Siluet kitab terbuka & pena qalam (saat bahas buku/karya tulis/literatur).
  * "farewell" -> Siluet kubah masjid senja & bulan sabit (saat wafat/penutup).
  * "chart-growth" -> Grafik batang & panah pertumbuhan (untuk bisnis, ekonomi, statistik, efisiensi).
  * "gear-system" -> Roda gigi & alur mekanisme (untuk manufaktur, otomotif, sistem kerja, SOP).
  * "balance-scale" -> Timbangan keadilan/regulasi (untuk hukum, UU, kebijakan, hak pekerja).
  * "brain-nodes" -> Jaringan saraf/otak (untuk psikologi, sains, perilaku, kesehatan).
  * "document-shield" -> Dokumen & perisai perlindungan (untuk legalitas, kontrak, perlindungan dana).
  * "abstract-waves" -> Gelombang geometris elegan (untuk konsep umum/transisi).
  * "none" -> Tanpa siluet tambahan.
- WAJIB pilih "choreography" yang PALING RELEVAN (DILARANG mengulang koreografi yang sama berturut-turut, dan PISAHKAN statistik angka dengan daftar karya tulis menjadi 2 adegan berbeda!):
  1. "hero-emblem" -> Hook pembuka (1-3 detik pertama).
  2. "timeline-milestone" -> Peristiwa bersejarah / tahun: "statValue" = tahun utama (misal "1913"), "bullets" = 2-3 fakta singkat.
  3. "route-network" -> Perjalanan antar lokasi ATAU daftar berurutan: isi "routeBadgePrefix": "ETAPE" jika rute perjalanan kota, atau "POIN" jika urutan non-perjalanan!
  4. "trio-pillars" -> 3 tokoh serangkai / 3 pilar utama: "bullets" = tepat 3 item singkat.
  5. "quote-spotlight" -> Kutipan ikonik / pesan tokoh / dalil: "quoteText" = kutipan lengkap bersih, "highlightPhrase" = 2-4 kata kunci yang PERSIS ADA di dalam quoteText, "sourceLabel" = penuturnya.
  6. "stat-counter" -> WAJIB dipakai setiap kali narasi menyebut angka capaian/kuantitas (misal "60+", "85%", "100"): "statValue" = angka target akhir langsung (misal "60+"), "statLabel" = satuannya (misal "CABANG MADRASAH"), "bullets" = 2 detail pendukung.
  7. "comparison-matrix" -> Perbandingan 2 hal: "tableHeaders" (2 kolom) dan "bullets" = format "Sisi Kiri | Sisi Kanan".
  8. "process-flow" -> Alur tahapan kerja / sanad keilmuan: "bullets" = 3 tahapan berurutan.
  9. "numbered-roadmap" -> Daftar karya tulis / langkah aksi: "bullets" = 3 poin ringkas TANPA awalan nomor (JANGAN tulis "1. ") dan gunakan Title Case yang rapi.
  10. "legacy-outro" -> Adegan penutup video.
`;
  }
  function cleanExcelNarration(text = "") {
  return String(text || "")
    .replace(/\uFDFA/g, "SAW")
    .replace(/\uFDFB/g, "Jalla Jalaluhu")
    .replace(/\bif\s+strip\s+error\b/gi, "IFERROR")
    .replace(/\bn-strip\s*a\b/gi, "IFERROR")
    .replace(/\bexel\b/gi, "Excel")
    .replace(/\bkeritariat\b/gi, "kriteria")
    .replace(/\blinknean\b/gi, "VLOOKUP")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
}

function buildTutorialPresetByTopic(narration = "") {
  const t = narration.toLowerCase();

  if (
    t.includes("iferror") ||
    t.includes("vlookup") ||
    t.includes("#n/a") ||
    t.includes("error")
  ) {
    return {
      sheetName: "Master_Barang",
      activeCell: "D2",
      formulaBar: '=IFERROR(VLOOKUP(C2,$A$2:$B$5,2,FALSE),"Tidak Ditemukan")',
      formulaCard: '=IFERROR(VLOOKUP(C2,$A$2:$B$5,2,FALSE),"Tidak Ditemukan")',
      proTipBanner:
        "Bungkus VLOOKUP dengan IFERROR agar sel yang tidak cocok tidak memunculkan #N/A.",
      headers: ["Kode", "Nama Barang", "Cari Kode", "Hasil"],
      rows: [
        ["BRG-01", "Keyboard", "BRG-01", "Keyboard"],
        ["BRG-02", "Mouse", "BRG-09", "Tidak Ditemukan"],
        ["BRG-03", "Monitor", "BRG-03", "Monitor"],
        ["BRG-04", "Headset", "BRG-99", "Tidak Ditemukan"],
      ],
    };
  }

  if (
    t.includes("if(") ||
    t.includes("logika") ||
    t.includes("lulus") ||
    t.includes("countif") ||
    t.includes("sumif")
  ) {
    return {
      sheetName: "Nilai_Ujian",
      activeCell: "C2",
      formulaBar: '=IF(B2>=75,"Lulus","Remedial")',
      formulaCard: '=IF(B2>=75,"Lulus","Remedial")',
      proTipBanner:
        'Gunakan tanda kutip ganda ("...") untuk hasil teks pada fungsi IF, SUMIF, dan COUNTIF.',
      headers: ["Nama Siswa", "Nilai", "Status"],
      rows: [
        ["Aisyah", "88", "Lulus"],
        ["Bima", "68", "Remedial"],
        ["Citra", "92", "Lulus"],
        ["Deni", "74", "Remedial"],
      ],
    };
  }

  if (
    t.includes("average") ||
    t.includes("max") ||
    t.includes("min") ||
    t.includes("count")
  ) {
    return {
      sheetName: "Rekap_Statistik",
      activeCell: "B6",
      formulaBar: "=AVERAGE(B2:B5)",
      formulaCard:
        "AVERAGE (rata-rata) · MAX (tertinggi) · MIN (terendah) · COUNT (jumlah angka)",
      proTipBanner:
        "COUNT hanya menghitung sel angka, sedangkan COUNTA menghitung sel teks maupun angka.",
      headers: ["Periode", "Penjualan", "Catatan"],
      rows: [
        ["Minggu 1", "120", "Target tercapai"],
        ["Minggu 2", "150", "Naik"],
        ["Minggu 3", "90", "Evaluasi"],
        ["Minggu 4", "180", "Tertinggi"],
      ],
    };
  }

  return {
    sheetName: "Penjualan_Harian",
    activeCell: "B6",
    formulaBar: "=SUM(B2:B5)",
    formulaCard: "=SUM(B2:B5)",
    proTipBanner:
      "Selalu awali rumus Excel dengan (=) dan cek pemisah argumen (; atau ,) sesuai regional Excel.",
    headers: ["Item", "Jumlah", "Keterangan"],
    rows: [
      ["Produk A", "25", "Terjual"],
      ["Produk B", "40", "Terjual"],
      ["Produk C", "15", "Terjual"],
      ["Produk D", "30", "Terjual"],
    ],
  };
}

function enrichSceneSmartAuto(scene) {
  const cleanedTitle = cleanExcelNarration(scene.title || "");
  const cleanedSubtitle = cleanExcelNarration(scene.subtitle || "");
  const isExcelScene =
    scene.layoutType === "excel-grid" ||
    ["excel_hook", "excel_shortcut_pro", "excel_recap"].includes(scene.skillId);

  if (!isExcelScene) {
    return {
      ...scene,
      title: cleanedTitle,
      subtitle: cleanedSubtitle,
    };
  }

  const combinedText = [
    cleanedTitle,
    cleanedSubtitle,
    scene.quoteText,
    scene.headline,
  ]
    .filter(Boolean)
    .join(" ");
  const preset = buildTutorialPresetByTopic(combinedText);
  const existing = scene.excelState || {};
  const hasRealRows =
    Array.isArray(existing.rows) &&
    existing.rows.length >= 3 &&
    !String(existing.rows[0]?.[0] || "")
      .toLowerCase()
      .startsWith("data 1");

  return {
    ...scene,
    title: cleanedTitle || preset.sheetName,
    subtitle: cleanedSubtitle,
    excelState: {
      mode: existing.mode || "spreadsheet",
      sheetName: cleanExcelNarration(existing.sheetName || preset.sheetName),
      activeCell: existing.activeCell || preset.activeCell,
      formulaBar: cleanExcelNarration(existing.formulaBar || preset.formulaBar),
      formulaCard: cleanExcelNarration(
        existing.formulaCard || preset.formulaCard
      ),
      isTyping: existing.isTyping ?? true,
      proTipBanner: cleanExcelNarration(
        existing.proTipBanner || preset.proTipBanner
      ),
      headers:
        Array.isArray(existing.headers) && existing.headers.length >= 2
          ? existing.headers.map(cleanExcelNarration)
          : preset.headers,
      rows: hasRealRows
        ? existing.rows.map((r) =>
            Array.isArray(r) ? r.map(cleanExcelNarration) : r
          )
        : preset.rows,
    },
  };
}
const MOTION_SKILL_PROMPT = `
SMART AUTO MODE — Untuk setiap scene pada array "scenes", WAJIB isi properti "skillId" dengan salah satu ID yang paling sesuai topik narasi:
- Excel Shortcut Pro: excel_hook, excel_shortcut_pro, excel_recap
- Angka & Uang: pembagian_uang, struk_modal, tumpukan_uang, perayaan_angka, grafik_pertumbuhan, lini_masa
- Produk & Aplikasi: kartu_harga, produk_3d, tampilan_aplikasi, demo_layar, produk_terurai, bedah_lapisan
- Stickman Split: kamar_jam_merah, simulasi_bulan, dua_kamar_bertumpuk, lembur_vs_pulang, timelapse_rumah, dua_ruangan_timer
- Stickman: sinematik_malam, perumpamaan_gelap, satir_pipa_koin, dua_panel_hitung_hari, sorot_lampu, progres_vs_menunda
- Konsep & Cerita: gunung_es, berita_utama, obrolan_teks, lukisan_tinta, catatan_riset, rute_peta

Aturan:
- Jika topik adalah tutorial/shortcut Excel, gunakan excel_hook untuk pembuka, excel_shortcut_pro untuk tiap langkah (isi shortcutKeys, formula, activeCell, demoMode, headers, rows, caption), dan excel_recap untuk penutup.
- Jangan mengulang skillId yang sama pada 2 scene berturut-turut (kecuali excel_shortcut_pro untuk langkah berurutan).
`; 
const prompt = `
Anda adalah Senior Motion Graphic Director untuk video vertikal Remotion 9:16 (1080x1920, 30 FPS).
Durasi total audio adalah ${durationSec.toFixed(2)} detik.

TIMELINE NARASI DENGAN DETIK PRESISI:
"""
${timelineGuide}
"""

${categoryPrompt}

${MOTION_SKILL_PROMPT}
ATURAN TEKNIS WAJIB:
1. Buat ${sceneCountInstruction} dari detik 0.00 sampai ${durationSec.toFixed(2)}.
2. Pastikan "startSec" dan "startAnchor" setiap adegan TEPAT sesuai detik ketika kalimat tersebut mulai diucapkan pada TIMELINE di atas!
3. Pastikan "visualMotif" 100% sesuai topik kalimat narasi pada segmen tersebut.
4. Jangan pernah memakai simbol ligatur Unicode ﷺ (tulis "SAW") dan pastikan tidak ada spasi sebelum tanda baca koma/titik.
5. Kembalikan HANYA JSON valid:
{
  "title": "Judul Utama Video",
  "theme": "${resolveDefaultTheme(category)}",
  "scenes": [
    {
      "id": 1,
      "startSec": 0.0,
      "endSec": 21.5,
      "startAnchor": "Di balik hiruk",
      "layoutType": "kinetic-scene",
      "choreography": "hero-emblem",
      "visualMotif": "scholar",
      "routeBadgePrefix": "ETAPE",
      "kicker": "JEJAK ULAMA BETAWI",
      "headline": "KH. HASBIYALLAH",
      "headlineAccent": "DAN AL-WATHONIYAH",
      "subKeyword": "ULAMA • PEJUANG • PENDIDIK",
      "statValue": "",
      "statLabel": "",
      "quoteText": "",
      "highlightPhrase": "",
      "sourceLabel": "",
      "tableHeaders": ["ASPEK", "KETERANGAN"],
      "bullets": [],
      "subtitle": "Potongan narasi pada segmen ini"
    }
  ]
}
`;

  for (const model of GEMINI_MODELS) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(`[GEMINI] Merancang Smart Choreography (${category}) dengan ${model} (percobaan ${attempt}/3)...`);
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.18
          }
        });
        const parsed = JSON.parse(response.text || "");
        if (parsed && Array.isArray(parsed.scenes) && parsed.scenes.length > 0) {
          console.log(`[GEMINI OK] Berhasil menyusun ${parsed.scenes.length} adegan menggunakan ${model}.`);
          return parsed;
        }
      } catch (err) {
        const msg = String(err?.message || "");
        console.warn(`[GEMINI WARN] ${model} (percobaan ${attempt}/3) gagal:`, msg);
        if (msg.includes("404") || msg.includes("NOT_FOUND")) {
          break;
        }
        if (attempt < 3) {
          const waitMs = attempt * 6000;
          console.log(`[RETRY] Server sibuk, menunggu ${waitMs / 1000} detik sebelum mencoba ulang...`);
          await sleep(waitMs);
        }
      }
    }
  }

  return buildLocalFallbackScenes(transcriptText, words, durationSec, category);
}

async function main() {
  console.log("=== ORION SMART MOTION GRAPHIC ENGINE V14 (ADAPTIVE MULTI-TOPIC VISUAL MOTIFS) START ===");
  ensureDir(SRC_DIR);
  ensureStudioSfx();

  const rawIde = (process.env.IDE_KONTEN || process.env.NARRATION_TEXT || "").trim();
  const directJson = tryParseDirectJson(rawIde);

  const { audioFile, durationSec, transcriptText, words } = await prepareAudioAndTranscript(directJson);
  const category = directJson ? "direct-json" : detectTopicCategory(transcriptText);
  console.log(`[MODE] Kategori Visual Terdeteksi: ${category.toUpperCase()}`);

  const generated = directJson
    ? directJson
    : await generateScenesWithGemini(transcriptText, words, durationSec, category);

  const totalFrames = Math.max(FPS * 3, Math.ceil(durationSec * FPS));
  const rawScenes = generated.scenes;

  const validChoreographies = [
    "hero-emblem",
    "timeline-milestone",
    "route-network",
    "trio-pillars",
    "quote-spotlight",
    "stat-counter",
    "comparison-matrix",
    "process-flow",
    "numbered-roadmap",
    "legacy-outro"
  ];

  const resolvedStartSecs = rawScenes.map((s, idx) => {
    if (idx === 0) return 0;
    const rawStart = Number(s.startSec) || (idx / rawScenes.length) * durationSec;
    const anchored = findAnchorSec(words, s.startAnchor || "", rawStart);
    return Math.min(durationSec - 2.0, Math.max(1.5, anchored));
  });

  for (let i = 1; i < resolvedStartSecs.length; i++) {
    if (resolvedStartSecs[i] < resolvedStartSecs[i - 1] + 2.5) {
      resolvedStartSecs[i] = Math.min(durationSec - 1.5, resolvedStartSecs[i - 1] + 2.5);
    }
  }

  const normalizedScenes = [];
  let prevChoreography = "";

  for (let i = 0; i < rawScenes.length; i++) {
    const s = rawScenes[i];
    const isFirst = i === 0;
    const isLast = i === rawScenes.length - 1;

    const startSec = resolvedStartSecs[i];
    const endSec = isLast ? durationSec : resolvedStartSecs[i + 1];

    const startFrame = Math.round(startSec * FPS);
    const endFrame = isLast ? totalFrames : Math.max(startFrame + 45, Math.round(endSec * FPS));

    const sceneWords = words.filter(
      (w) => w.start >= startFrame / FPS - 0.1 && w.start < endFrame / FPS + 0.1
    );
    const sceneContextText = `${s.headline || ""} ${s.subtitle || ""} ${(s.bullets || []).join(" ")}`;

    const isExcelCategory = category === "excel-calendar" || category === "excel-spreadsheet";

    let assignedChoreography = s.choreography;
    if (isFirst && (!assignedChoreography || !validChoreographies.includes(assignedChoreography))) {
      assignedChoreography = "hero-emblem";
    } else if (isLast) {
      assignedChoreography = "legacy-outro";
    } else if (!assignedChoreography || !validChoreographies.includes(assignedChoreography) || assignedChoreography === prevChoreography) {
      const candidates = validChoreographies.filter(
        (c) => c !== prevChoreography && c !== "hero-emblem" && c !== "legacy-outro"
      );
      assignedChoreography = candidates[i % candidates.length];
    }

   // PENGUNCI STAT-COUNTER: Hanya aktif jika angka target BENAR-BENAR disebut di narasi adegan ini
    const cleanStat = cleanText(s.statValue || "");
    const statDigitsMatch = cleanStat.match(/\d+/);
    const statDigits = statDigitsMatch ? statDigitsMatch[0] : "";
    const spokenInScene =
      statDigits.length > 0 &&
      (new RegExp(`\\b${statDigits}\\b`).test(sceneContextText) ||
        (statDigits === "60" && /enam\s+puluh/i.test(sceneContextText)));

    const hasBigStat =
      spokenInScene &&
      /(\d+\+|\d+%|\b\d{2,3}\b)/.test(cleanStat) &&
      !/\b(18\d{2}|19\d{2}|20\d{2})\b/.test(cleanStat);

    if (!isFirst && !isLast && hasBigStat && prevChoreography !== "stat-counter") {
      assignedChoreography = "stat-counter";
    } else if (assignedChoreography === "stat-counter" && !hasBigStat) {
      assignedChoreography = "timeline-milestone";
    }

    prevChoreography = assignedChoreography;

    // Validasi motif vektor agar 100% relevan dengan topik
    let chosenMotif = (s.visualMotif || "").trim();
    if (!VALID_MOTIFS.includes(chosenMotif)) {
      chosenMotif = inferSmartVisualMotif(sceneContextText, category, assignedChoreography);
    }
    // Lindungi topik non-biografi agar tidak tidak sengaja memakai siluet ulama/masjid
    if (
      category !== "biography-history" &&
      category !== "direct-json" &&
      ["scholar", "mosque", "struggle", "kitab", "farewell"].includes(chosenMotif)
    ) {
      chosenMotif = inferSmartVisualMotif(sceneContextText, category, assignedChoreography);
    }

    // Deteksi apakah route-network benar-benar perjalanan lokasi atau sekadar poin daftar
    const isTrueJourney = /(cipinang|cirebon|makkah|jakarta|bekasi|kota|perjalanan|rihlah|rute|ekspansi|wilayah)/i.test(
      sceneContextText
    );
    const routeBadgePrefix =
      s.routeBadgePrefix === "POIN" || !isTrueJourney ? "POIN" : "ETAPE";

    const cleanBullets = Array.isArray(s.bullets)
      ? s.bullets.map((b) => toSmartTitleCase(b)).filter(Boolean)
      : [];

    console.log(
      `  Scene ${i + 1} [${startSec.toFixed(1)}s - ${endSec.toFixed(1)}s] -> ${assignedChoreography} | motif:${chosenMotif} (${cleanText(s.headline || s.title || "")})`
    );

    normalizedScenes.push({
      id: i + 1,
      startFrame,
      endFrame,
      durationInFrames: Math.max(30, endFrame - startFrame),
      layoutType: isExcelCategory ? "excel-grid" : "kinetic-scene",
      choreography: assignedChoreography,
      visualMotif: chosenMotif,
      routeBadgePrefix,
      arabicCalligraphy: cleanText(s.arabicCalligraphy || ""),
      arabicSub: cleanText(s.arabicSub || ""),
      kicker: cleanText(s.kicker || s.stepBadge || ""),
      headline: cleanText(s.headline || s.title || ""),
      headlineAccent: cleanText(s.headlineAccent || ""),
      subKeyword: cleanText(s.subKeyword || ""),
      statValue: cleanStat,
      statLabel: cleanText(s.statLabel || ""),
      quoteText: cleanText(s.quoteText || ""),
      highlightPhrase: cleanText(s.highlightPhrase || ""),
      sourceLabel: cleanText(s.sourceLabel || ""),
      tableHeaders: Array.isArray(s.tableHeaders) && s.tableHeaders.length >= 2
        ? s.tableHeaders.slice(0, 2).map((h) => cleanText(h))
        : ["ASPEK", "KETERANGAN"],
      motionStyle: s.motionStyle || "spring",
      stepBadge: cleanText(s.stepBadge || s.kicker || ""),
      title: cleanText(s.title || s.headline || ""),
      subtitle: cleanText(s.subtitle || ""),
      highlightWords: Array.isArray(s.highlightWords) ? s.highlightWords.map((w) => cleanText(w)) : [],
      bullets: cleanBullets,
      codeSnippet: s.codeSnippet || "",
      words: sceneWords,
      excelState: s.excelState || {
        mode: category === "excel-calendar" ? "calendar" : "spreadsheet",
        stage: "calendar-dates",
        activeMonth: "September",
        activeCell: "B2",
        formulaBar: "",
        formulaCard: "",
        headers: ["Item", "Nilai"],
        rows: [["Data 1", "100"]]
      }
    });
  }

  const finalTheme =
    category === "excel-calendar" || category === "excel-spreadsheet"
      ? "excel-light"
      : generated.theme || resolveDefaultTheme(category);

  const finalJson = {
    title: cleanText(generated.title || "Video Edukasi Motion Graphic"),
    theme: finalTheme,
    fps: FPS,
    width: 1080,
    height: 1920,
    durationInFrames: totalFrames,
    audioFile,
    transcript: transcriptText,
    scenes: normalizedScenes
  };

  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(finalJson, null, 2), "utf8");
  console.log(
    `[SUCCESS] src/materi.json selesai (${normalizedScenes.length} scenes studio-grade + adaptive visual motifs)`
  );
}

main().catch((err) => {
  console.error("ERROR FATAL generate.mjs:", err);
  process.exit(1);
});
