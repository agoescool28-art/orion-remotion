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

function extractReadableText(val = "") {
  if (val == null) return "";
  if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") {
    return String(val);
  }
  if (Array.isArray(val)) {
    return val.map((item) => extractReadableText(item)).filter(Boolean).join(" ");
  }
  if (typeof val === "object") {
    return (
      val.formulaCard ||
      val.formula ||
      val.formulaBar ||
      val.expression ||
      val.text ||
      val.label ||
      val.value ||
      ""
    );
  }
  return "";
}

function cleanText(str = "") {
  return String(extractReadableText(str))
    .replace(/<[^>]+>/g, " ")
    .replace(/\uFDFA/g, "SAW")
    .replace(/\uFDFB/g, "Jalla Jalaluhu")
    .replace(/\bif\s+strip\s+error\b/gi, "IFERROR")
    .replace(/\bn-strip\s*a\b/gi, "IFERROR")
    .replace(/\bexel\b/gi, "Excel")
    .replace(/\bkeritariat\b/gi, "kriteria")
    .replace(/\blinknean\b/gi, "VLOOKUP")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanExcelNarration(text = "") {
  return cleanText(text);
}

function toSmartTitleCase(str = "") {
  const cleaned = cleanText(str);
  if (!cleaned) return "";
  if (cleaned === cleaned.toUpperCase() && /[A-Z]/.test(cleaned)) return cleaned;

  const minorWords = new Set([
    "dan",
    "atau",
    "di",
    "ke",
    "dari",
    "yang",
    "untuk",
    "pada",
    "dalam",
    "dengan",
    "atas"
  ]);
  return cleaned
    .split(/\s+/)
    .map((word, idx) => {
      if (/^[A-Z0-9]{2,}$/.test(word)) return word;
      const lower = word.toLowerCase();
      if (idx > 0 && minorWords.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function stripJsonNoise(raw = "") {
  const trimmed = String(raw || "").trim();
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return trimmed;
  try {
    const parsed = JSON.parse(trimmed);
    const beats = Array.isArray(parsed?.scenes)
      ? parsed.scenes
      : Array.isArray(parsed?.smartBeats)
      ? parsed.smartBeats
      : [];
    const voJoined = beats
      .map((b) => b?.vo || b?.subtitle || b?.subheadline || "")
      .filter(Boolean)
      .join(" ");
    return cleanText(voJoined || parsed?.title || "");
  } catch {
    return cleanText(trimmed.replace(/[{}\[\]"]/g, " "));
  }
}

function tryParseDirectJson(raw = "") {
  const trimmed = String(raw || "").trim();
  if (!trimmed.startsWith("{")) return null;
  try {
    const obj = JSON.parse(trimmed);
    if (Array.isArray(obj.scenes) && obj.scenes.length > 0) return obj;
    if (Array.isArray(obj.smartBeats) && obj.smartBeats.length > 0) {
      return {
        ...obj,
        scenes: obj.smartBeats.map((beat, idx) => ({
          id: beat.id ?? idx + 1,
          startSec:
            typeof beat.startFrame === "number" ? beat.startFrame / FPS : undefined,
          endSec:
            typeof beat.endFrame === "number" ? beat.endFrame / FPS : undefined,
          headline: beat.headline || beat.title || `BAGIAN ${idx + 1}`,
          headlineAccent: beat.metric || "",
          kicker: beat.badge || beat.kicker || `SCENE ${idx + 1}`,
          subtitle: cleanText(beat.vo || beat.subtitle || beat.subheadline || ""),
          bullets: Array.isArray(beat.screenText) ? beat.screenText : [],
          visualCue: beat.visualCue || "none"
        }))
      };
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
    const endIdx = Math.min(
      wLen - 1,
      Math.max(startIdx, Math.floor(((i + 1) / rLen) * wLen) - 1)
    );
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
        (tokens[j].length >= 4 &&
          normWords[i + j].startsWith(tokens[j].slice(0, 4)))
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

  const requestedAudio = (
    process.env.AUDIO_FILE ||
    directJson?.audioFile ||
    ""
  ).trim();
  const rawInput = (
    process.env.NARRATION_TEXT ||
    process.env.IDE_KONTEN ||
    ""
  ).trim();

  const narrationInput = directJson ? "" : rawInput;

  let activeAudioFilename = "";
  let activeAudioPath = "";

  if (requestedAudio) {
    const candidate1 = path.join(PUBLIC_DIR, requestedAudio);
    const candidate2 = path.join(PUBLIC_DIR, "audio", requestedAudio);
    if (fs.existsSync(candidate1)) {
      activeAudioFilename = requestedAudio;
      activeAudioPath = candidate1;
      console.log(
        `[AUDIO OK] Menggunakan audio eksternal dari public/${requestedAudio}`
      );
    } else if (fs.existsSync(candidate2)) {
      activeAudioFilename = `audio/${requestedAudio}`;
      activeAudioPath = candidate2;
      console.log(
        `[AUDIO OK] Menggunakan audio eksternal dari public/audio/${requestedAudio}`
      );
    } else {
      console.warn(
        `[AUDIO WARN] File '${requestedAudio}' tidak ditemukan di public/.`
      );
    }
  }

  if (!activeAudioPath) {
    if (!narrationInput) {
      throw new Error(
        "Tidak ditemukan file audio di public/ maupun teks narasi."
      );
    }
    activeAudioFilename = "narasi_auto.mp3";
    activeAudioPath = path.join(PUBLIC_DIR, activeAudioFilename);
    console.log("[TTS] Membuat audio narasi otomatis dari teks...");
    generateTtsAudio(narrationInput, activeAudioPath);
  }

  const durationSec = getAudioDurationSeconds(activeAudioPath);
  console.log(`[DURATION] Durasi audio: ${durationSec.toFixed(2)} detik`);

  const whisper = runWhisperTimestamps(activeAudioPath);
  const transcriptText = narrationInput
    ? cleanText(narrationInput)
    : whisper.text;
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
  const isCalendar =
    /(kalender\s+otomatis|datevalue|sequence\(6|weekday\()/i.test(text);
  const isExcel =
    /(excel|spreadsheet|vlookup|iferror|sumif|countif|average|rumus|sel\s+[a-h]\d+|worksheet)/i.test(
      text
    );
  if (isCalendar) return "excel-calendar";
  if (isExcel) return "excel-spreadsheet";

  const isBiography =
    /(lahir\s+di|wafat|berpulang|silsilah|rihlah|sejarah|perjuangan|agresi\s+militer|tokoh|biografi|klender|madrasah|pesantren|pahlawan|ulama|kiai)/i.test(
      text
    );
  if (isBiography) return "biography-history";

  const isAutomotive =
    /(mesin|transmisi|kopling|clutch|oee|yamazumi|kanban|kaizen|tps|manufaktur|pabrik|produksi|oli|rem|silinder)/i.test(
      text
    );
  if (isAutomotive) return "automotive-industrial";

  const isLegalCorporate =
    /(undang-undang|uu\s+no|pesangon|pensiun|regulasi|hukum\s+kerja|perusahaan|karier|organisasi|gaji|pajak)/i.test(
      text
    );
  if (isLegalCorporate) return "legal-corporate";

  const isPsychologyHealth =
    /(psikologi|otak|mental|stres|kebiasaan|bias|sindrom|kesehatan|saraf|medis|fokus)/i.test(
      text
    );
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

function inferSmartVisualMotif(
  segText = "",
  category = "smart-explainer",
  choreography = ""
) {
  const t = segText.toLowerCase();

  if (category === "biography-history") {
    if (
      /(wafat|berpulang|rahmatullah|dimakamkan|akhir\s+hayat|1982)/i.test(t)
    )
      return "farewell";
    if (/(kitab|risalah|karya\s+tulis|karangan|pedoman|buku|menulis)/i.test(t))
      return "kitab";
    if (
      /(perjuangan|belanda|agresi|tiga\s+serangkai|kemerdekaan|laskar|penjajah)/i.test(
        t
      )
    )
      return "struggle";
    if (
      /(madrasah|masjid|cabang|al-wathoniyah|pesantren|pendidikan|makkah|rihlah)/i.test(
        t
      )
    )
      return "mosque";
    if (
      /(kiai|kh\.|ulama|guru|silsilah|keturunan|penerus|tokoh|lahir)/i.test(t)
    )
      return "scholar";
    return "mosque";
  }

  if (category === "automotive-industrial") {
    if (
      /(oee|target|efisiensi|meningkat|capaian|persen|%)/i.test(t) ||
      choreography === "stat-counter"
    ) {
      return "chart-growth";
    }
    return "gear-system";
  }

  if (category === "legal-corporate") {
    if (/(undang-undang|uu|pasal|hak|kewajiban|adil|hukum|regulasi)/i.test(t))
      return "balance-scale";
    if (
      /(pesangon|uang|dana|gaji|pajak|kompensasi|rupiah)/i.test(t) ||
      choreography === "stat-counter"
    ) {
      return "chart-growth";
    }
    return "document-shield";
  }

  if (category === "psychology-health") {
    return "brain-nodes";
  }

  if (
    /(grafik|tumbuh|persen|data|statistik|keuangan|bisnis|target)/i.test(t)
  )
    return "chart-growth";
  if (/(sistem|proses|mesin|langkah|mekanisme|alur)/i.test(t))
    return "gear-system";
  if (/(hukum|aturan|keadilan|kebijakan|hak)/i.test(t))
    return "balance-scale";
  if (/(otak|pikiran|psikologi|mental|ide|belajar)/i.test(t))
    return "brain-nodes";
  return "abstract-waves";
}

function buildTutorialPresetByTopic(narration = "") {
  const t = narration.toLowerCase();

  if (
    t.includes("titik koma") ||
    t.includes("pemisah") ||
    t.includes("regional") ||
    (t.includes("koma") && !t.includes("vlookup"))
  ) {
    return {
      sheetName: "Format_Regional",
      activeCell: "B2",
      formulaBar: '=IF(B2>=75;"Lulus";"Remedial")',
      formulaCard:
        'Pemisah (;): =IF(B2>=75;"Lulus";"Remedial")  |  Pemisah (,): =IF(B2>=75,"Lulus","Remedial")',
      proTipBanner:
        "Sesuaikan pemisah argumen (; atau ,) dengan pengaturan Regional / Locale pada komputer Anda.",
      headers: ["Regional", "Contoh Rumus", "Hasil"],
      rows: [
        ["Indonesia (;)", '=IF(B2>=75;"Lulus";"Remedial")', "Lulus"],
        ["English (,)", '=IF(B2>=75,"Lulus","Remedial")', "Lulus"],
        ["Angka Desimal", "1.250,50 vs 1,250.50", "Konsisten"],
        ["Panduan", "Simpan & praktikkan", "Siap"]
      ]
    };
  }

  if (
    t.includes("iferror") ||
    t.includes("#n/a") ||
    t.includes("error")
  ) {
    return {
      sheetName: "Anti_Error",
      activeCell: "D2",
      formulaBar: '=IFERROR(C2;"Tidak Ditemukan")',
      formulaCard:
        '=IFERROR(VLOOKUP(C2,$A$2:$B$5,2,FALSE),"Tidak Ditemukan")',
      proTipBanner:
        "Bungkus VLOOKUP dengan IFERROR agar nilai yang tidak ditemukan tidak memunculkan #N/A.",
      headers: ["Kode", "Barang", "Cari Kode", "Hasil"],
      rows: [
        ["BRG-01", "Keyboard", "BRG-01", "Keyboard"],
        ["BRG-02", "Mouse", "BRG-09", "Tidak Ditemukan"],
        ["BRG-03", "Monitor", "BRG-03", "Monitor"],
        ["BRG-04", "Headset", "BRG-99", "Tidak Ditemukan"]
      ]
    };
  }

  if (t.includes("vlookup")) {
    return {
      sheetName: "VLookup_Master",
      activeCell: "D2",
      formulaBar: "=VLOOKUP(C2,$A$2:$B$5,2,FALSE)",
      formulaCard: "=VLOOKUP(C2,$A$2:$B$5,2,FALSE)",
      proTipBanner:
        "Kolom kunci pencarian (C2) harus berada di kolom paling kiri pada tabel referensi ($A$2:$B$5).",
      headers: ["Kode", "Barang", "Cari Kode", "Hasil"],
      rows: [
        ["BRG-01", "Keyboard", "BRG-01", "Keyboard"],
        ["BRG-02", "Mouse", "BRG-03", "Monitor"],
        ["BRG-03", "Monitor", "BRG-04", "Headset"],
        ["BRG-04", "Headset", "BRG-02", "Mouse"]
      ]
    };
  }

  if (t.includes("sumif") || t.includes("countif") || t.includes("kriteria")) {
    return {
      sheetName: "Kriteria_Data",
      activeCell: "C2",
      formulaBar: '=SUMIF(B2:B5,">=75")',
      formulaCard:
        '=SUMIF(B2:B5,">=75")  ·  =COUNTIF(B2:B5,">=75")',
      proTipBanner:
        'Gunakan tanda kutip ganda ("...") saat menuliskan kriteria operator seperti ">=75" atau teks.',
      headers: ["Nama Siswa", "Nilai", "Status"],
      rows: [
        ["Aisyah", "88", "Lulus"],
        ["Bima", "68", "Remedial"],
        ["Citra", "92", "Lulus"],
        ["Deni", "74", "Remedial"]
      ]
    };
  }

  if (t.includes("if(") || t.includes("logika") || t.includes("lulus")) {
    return {
      sheetName: "Logika_IF",
      activeCell: "C2",
      formulaBar: '=IF(B2>=75;"Lulus";"Remedial")',
      formulaCard: '=IF(B2>=75;"Lulus";"Remedial")',
      proTipBanner:
        'Struktur IF: =IF(uji_logika; nilai_jika_benar; nilai_jika_salah). Teks wajib diapit tanda kutip.',
      headers: ["Nama Siswa", "Nilai", "Status"],
      rows: [
        ["Aisyah", "88", "Lulus"],
        ["Bima", "68", "Remedial"],
        ["Citra", "92", "Lulus"],
        ["Deni", "74", "Remedial"]
      ]
    };
  }

  if (t.includes("max") || t.includes("min") || t.includes("count")) {
    return {
      sheetName: "Analisis_Data",
      activeCell: "B6",
      formulaBar: "=MAX(B2:B5)",
      formulaCard:
        "=MAX(B2:B5)  ·  =MIN(B2:B5)  ·  =COUNT(B2:B5)",
      proTipBanner:
        "MAX mencari nilai tertinggi, MIN mencari nilai terendah, dan COUNT menghitung jumlah sel angka.",
      headers: ["Periode", "Penjualan", "Catatan"],
      rows: [
        ["Minggu 1", "120", "Target tercapai"],
        ["Minggu 2", "150", "Naik"],
        ["Minggu 3", "90", "Evaluasi"],
        ["Minggu 4", "180", "Tertinggi"]
      ]
    };
  }

  if (t.includes("average") || t.includes("rata-rata")) {
    return {
      sheetName: "Statistik",
      activeCell: "B6",
      formulaBar: "=AVERAGE(B2:B5)",
      formulaCard: "=AVERAGE(B2:B5)",
      proTipBanner:
        "AVERAGE menjumlahkan nilai lalu membaginya dengan banyaknya sel angka yang terisi.",
      headers: ["Periode", "Penjualan", "Catatan"],
      rows: [
        ["Minggu 1", "120", "Target tercapai"],
        ["Minggu 2", "150", "Naik"],
        ["Minggu 3", "90", "Evaluasi"],
        ["Minggu 4", "180", "Tertinggi"]
      ]
    };
  }

  if (
    t.includes("sama dengan") ||
    t.includes("aturan dasar") ||
    t.includes("teks biasa")
  ) {
    return {
      sheetName: "Aturan_Dasar",
      activeCell: "B2",
      formulaBar: "=25+40",
      formulaCard: "=25+40  (Tanpa tanda = akan dianggap teks biasa)",
      proTipBanner:
        "Setiap rumus Excel wajib diawali tanda sama dengan (=) agar dihitung sebagai formula.",
      headers: ["Item", "Jumlah", "Keterangan"],
      rows: [
        ["Produk A", "25", "Terjual"],
        ["Produk B", "40", "Terjual"],
        ["Produk C", "15", "Terjual"],
        ["Produk D", "30", "Terjual"]
      ]
    };
  }

  return {
    sheetName: "Penjualan_Harian",
    activeCell: "B6",
    formulaBar: "=SUM(B2:B5)",
    formulaCard: "=SUM(B2:B5)",
    proTipBanner:
      "SUM menjumlahkan seluruh angka dalam rentang sel dengan cepat dan akurat.",
    headers: ["Item", "Jumlah", "Keterangan"],
    rows: [
      ["Produk A", "25", "Terjual"],
      ["Produk B", "40", "Terjual"],
      ["Produk C", "15", "Terjual"],
      ["Produk D", "30", "Terjual"]
    ]
  };
}

function enrichSceneSmartAuto(scene) {
  const cleanedTitle = cleanExcelNarration(scene.title);
  const cleanedSubtitle = cleanExcelNarration(scene.subtitle);
  const isExcelScene =
    scene.layoutType === "excel-grid" ||
    scene.theme === "excel-light" ||
    scene.excelState?.mode === "spreadsheet" ||
    scene.excelState?.mode === "calendar" ||
    ["excel_hook", "excel_shortcut_pro", "excel_recap"].includes(scene.skillId);

  if (!isExcelScene) {
    return {
      ...scene,
      title: cleanedTitle,
      subtitle: cleanedSubtitle
    };
  }

  const combinedText = [
    cleanedTitle,
    cleanedSubtitle,
    extractReadableText(scene.quoteText),
    extractReadableText(scene.headline)
  ]
    .filter(Boolean)
    .join(" ");
  const preset = buildTutorialPresetByTopic(combinedText);
  const existing =
    scene.excelState && typeof scene.excelState === "object"
      ? scene.excelState
      : {};
  const hasRealRows =
    Array.isArray(existing.rows) &&
    existing.rows.length >= 3 &&
    !String(extractReadableText(existing.rows[0]?.[0]))
      .toLowerCase()
      .startsWith("data 1");

  const resolvedFormulaBar = cleanExcelNarration(
    existing.formulaBar || existing.formula || preset.formulaBar
  );
  const resolvedFormulaCard = cleanExcelNarration(
    existing.formulaCard || resolvedFormulaBar || preset.formulaCard
  );

  return {
    ...scene,
    title: cleanedTitle || preset.sheetName,
    subtitle: cleanedSubtitle,
    excelState: {
      ...existing,
      mode: existing.mode || "spreadsheet",
      sheetName: cleanExcelNarration(existing.sheetName || preset.sheetName),
      activeCell:
        cleanExcelNarration(existing.activeCell || preset.activeCell) || "B2",
      formulaBar: resolvedFormulaBar,
      formulaCard: resolvedFormulaCard,
      isTyping: existing.isTyping ?? true,
      proTipBanner: cleanExcelNarration(
        existing.proTipBanner || preset.proTipBanner
      ),
      headers:
        Array.isArray(existing.headers) && existing.headers.length >= 2
          ? existing.headers.map((h) => cleanExcelNarration(h))
          : preset.headers,
      rows: hasRealRows
        ? existing.rows.map((r) =>
            Array.isArray(r) ? r.map((cell) => cleanExcelNarration(cell)) : r
          )
        : preset.rows
    }
  };
}

function splitTranscriptIntoWindows(transcriptText, words, durationSec) {
  const isExcelCat = detectTopicCategory(transcriptText).startsWith("excel-");
  const maxChunkSec = isExcelCat ? 12 : 16;
  const targetScenes = Math.max(
    4,
    Math.min(16, Math.ceil(durationSec / maxChunkSec))
  );
  const chunkSec = durationSec / targetScenes;
  const windows = [];

  for (let i = 0; i < targetScenes; i++) {
    const startSec = +(i * chunkSec).toFixed(2);
    const endSec =
      i === targetScenes - 1
        ? +durationSec.toFixed(2)
        : +((i + 1) * chunkSec).toFixed(2);
    const segWords = (words || []).filter(
      (w) => w.start >= startSec && w.start < endSec
    );
    const segText =
      segWords
        .map((w) => w.word)
        .join(" ")
        .trim() || transcriptText.slice(0, 120);
    windows.push({ startSec, endSec, segWords, segText });
  }

  return windows;
}

function buildLocalFallbackScenes(transcriptText, words, durationSec, category) {
  console.warn(
    "[FALLBACK LOKAL] Menyusun adegan otomatis dari timestamp Whisper..."
  );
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

  const isExcelCat =
    category === "excel-calendar" || category === "excel-spreadsheet";
  const windows = splitTranscriptIntoWindows(transcriptText, words, durationSec);
  const targetScenes = windows.length;
  const scenes = [];

  for (let i = 0; i < targetScenes; i++) {
    const { startSec, endSec, segWords, segText } = windows[i];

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

    scenes.push(
      enrichSceneSmartAuto({
        id: i + 1,
        startSec,
        endSec,
        startAnchor: segWords
          .slice(0, 3)
          .map((w) => w.word)
          .join(" "),
        layoutType: isExcelCat ? "excel-grid" : "kinetic-scene",
        skillId: isExcelCat
          ? isFirst
            ? "excel_hook"
            : isLast
            ? "excel_recap"
            : "excel_shortcut_pro"
          : undefined,
        choreography,
        visualMotif,
        routeBadgePrefix:
          /(kota|rihlah|perjalanan|makkah|cirebon|jakarta|rute|cabang)/i.test(
            segText
          )
            ? "ETAPE"
            : "POIN",
        kicker: `BAGIAN ${i + 1}`,
        headline: (
          headlineWords.slice(0, 2).join(" ") || `POIN ${i + 1}`
        ).toUpperCase(),
        headlineAccent: (
          headlineWords.slice(2, 4).join(" ") || ""
        ).toUpperCase(),
        subKeyword: bullets[0] || "",
        statValue: bigStatMatch
          ? bigStatMatch[1]
          : yearMatch
          ? yearMatch[1]
          : `${i + 1}`,
        statLabel: bigStatMatch ? "CAPAIAN UTAMA" : "CATATAN UTAMA",
        quoteText: sentences[0] || segText.slice(0, 110),
        highlightPhrase: headlineWords.slice(0, 2).join(" "),
        sourceLabel: "NARASI UTAMA",
        tableHeaders: ["TOPIK", "URAIAN"],
        bullets:
          bullets.length > 0
            ? bullets
            : [toSmartTitleCase(segText.slice(0, 60))],
        subtitle: segText
      })
    );
  }

  return {
    title: "Video Edukasi Motion Graphic",
    theme: resolveDefaultTheme(category),
    scenes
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
- Jika topik adalah tutorial/shortcut Excel, pecah adegan setiap kali topik/rumus/tips berganti (sekitar 8-12 detik per adegan) dan isi excelState dengan sheetName, activeCell, formulaBar, formulaCard, proTipBanner, headers, dan rows sebagai string sederhana.
- Jangan mengulang skillId yang sama pada 2 scene berturut-turut (kecuali excel_shortcut_pro untuk langkah berurutan).
`;

async function generateScenesWithGemini(
  transcriptText,
  words,
  durationSec,
  category
) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return buildLocalFallbackScenes(transcriptText, words, durationSec, category);
  }

  const ai = new GoogleGenAI({ apiKey });
  const timelineGuide = buildTimestampedTimeline(words);

  const sceneCountInstruction =
    category === "excel-calendar" || category === "excel-spreadsheet"
      ? "9 sampai 13 adegan pendek (8-12 detik per adegan) mengikuti setiap rumus, sub-topik, dan tips"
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
- activeCell WAJIB baris 2 ke bawah (misal B2, C2, D2, B6), DILARANG baris 1.
- formulaCard WAJIB berupa string teks rumus, bukan objek.
`;
  } else {
    const defaultTheme = resolveDefaultTheme(category);
    categoryPrompt = `
MODE: SMART STUDIO MOTION GRAPHIC (VERTICAL 9:16 REELS/TIKTOK/SHORTS STANDARD)
- Gunakan theme: "${defaultTheme}".
- PRINSIP TIPOGRAFI LAYAR: "headline" dan "headlineAccent" WAJIB ringkas (3–6 kata total, maksimal 2 baris). Gunakan Title Case yang rapi untuk judul karya/kitab di dalam bullets (misal: "Risalah Salat Tarawih").
- WAJIB isi "startAnchor" dengan 2-4 kata PERTAMA yang persis diucapkan narator saat topik adegan itu mulai dibahas.
- WAJIB pilih "visualMotif" (ilustrasi siluet/vektor minimalis yang selaras dengan topik adegan tersebut, HINDARI siluet ulama/masjid jika topik bukan religi/sejarah!):
  - "scholar" -> Siluet tokoh ulama/ilmuwan/guru (khusus saat menyebut nama tokoh/kiai/ulama/penerus).
  - "mosque" -> Siluet kubah masjid/madrasah/rihlah kota suci.
  - "struggle" -> Siluet tiga figur pejuang/perlawanan sejarah.
  - "kitab" -> Siluet kitab terbuka & pena qalam (saat bahas buku/karya tulis/literatur).
  - "farewell" -> Siluet kubah masjid senja & bulan sabit (saat wafat/penutup).
  - "chart-growth" -> Grafik batang & panah pertumbuhan (untuk bisnis, ekonomi, statistik, efisiensi).
  - "gear-system" -> Roda gigi & alur mekanisme (untuk manufaktur, otomotif, sistem kerja, SOP).
  - "balance-scale" -> Timbangan keadilan/regulasi (untuk hukum, UU, kebijakan, hak pekerja).
  - "brain-nodes" -> Jaringan saraf/otak (untuk psikologi, sains, perilaku, kesehatan).
  - "document-shield" -> Dokumen & perisai perlindungan (untuk legalitas, kontrak, perlindungan dana).
  - "abstract-waves" -> Gelombang geometris elegan (untuk konsep umum/transisi).
  - "none" -> Tanpa siluet tambahan.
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
      "endSec": 12.0,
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
        console.log(
          `[GEMINI] Merancang Smart Choreography (${category}) dengan ${model} (percobaan ${attempt}/3)...`
        );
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
          console.log(
            `[GEMINI OK] Berhasil menyusun ${parsed.scenes.length} adegan menggunakan ${model}.`
          );
          return parsed;
        }
      } catch (err) {
        const msg = String(err?.message || "");
        console.warn(
          `[GEMINI WARN] ${model} (percobaan ${attempt}/3) gagal:`,
          msg
        );
        if (msg.includes("404") || msg.includes("NOT_FOUND")) {
          break;
        }
        if (attempt < 3) {
          const waitMs = attempt * 6000;
          console.log(
            `[RETRY] Server sibuk, menunggu ${waitMs / 1000} detik sebelum mencoba ulang...`
          );
          await sleep(waitMs);
        }
      }
    }
  }

  return buildLocalFallbackScenes(transcriptText, words, durationSec, category);
}

function finalizeScenesOutput(rawPlan, words, durationSec, category) {
  const rawScenes = Array.isArray(rawPlan?.scenes) ? rawPlan.scenes : [];
  const totalFrames = Math.max(30, Math.round(durationSec * FPS));
  const theme = rawPlan?.theme || resolveDefaultTheme(category);

  const normalized = rawScenes.map((s, idx) => {
    const fallbackStart = +(
      idx *
      (durationSec / Math.max(1, rawScenes.length))
    ).toFixed(2);
    const fallbackEnd =
      idx === rawScenes.length - 1
        ? +durationSec.toFixed(2)
        : +((idx + 1) * (durationSec / Math.max(1, rawScenes.length))).toFixed(
            2
          );

    const startSec =
      typeof s.startSec === "number"
        ? s.startSec
        : findAnchorSec(words, s.startAnchor, fallbackStart);
    const endSec =
      typeof s.endSec === "number" && s.endSec > startSec
        ? s.endSec
        : fallbackEnd;

    const startFrame = Math.max(
      0,
      Math.min(totalFrames - 15, Math.round(startSec * FPS))
    );
    const nextStartSec =
      idx < rawScenes.length - 1 &&
      typeof rawScenes[idx + 1]?.startSec === "number"
        ? rawScenes[idx + 1].startSec
        : endSec;
    const effectiveEndSec = Math.max(
      startSec + 0.5,
      Math.min(durationSec, nextStartSec || endSec)
    );
    const endFrame = Math.max(
      startFrame + 15,
      Math.min(totalFrames, Math.round(effectiveEndSec * FPS))
    );

    const sceneWords = (words || []).filter(
      (w) => w.end >= startSec && w.start <= effectiveEndSec
    );

    const visualMotif = VALID_MOTIFS.includes(s.visualMotif)
      ? s.visualMotif
      : inferSmartVisualMotif(
          s.subtitle || s.title || "",
          category,
          s.choreography
        );

    return enrichSceneSmartAuto({
      ...s,
      id: s.id || idx + 1,
      theme,
      startSec: +startSec.toFixed(2),
      endSec: +effectiveEndSec.toFixed(2),
      startFrame,
      endFrame,
      durationInFrames: Math.max(15, endFrame - startFrame),
      visualMotif,
      words: sceneWords
    });
  });

  return {
    title: cleanText(rawPlan?.title || "Video Edukasi Motion Graphic"),
    theme,
    fps: FPS,
    width: 1080,
    height: 1920,
    durationInFrames: totalFrames,
    scenes: normalized
  };
}

async function main() {
  console.log(
    "=== ORION SMART MOTION GRAPHIC ENGINE V14 (ADAPTIVE MULTI-TOPIC VISUAL MOTIFS) START ==="
  );
  ensureDir(SRC_DIR);
  ensureStudioSfx();

  const rawIde = (
    process.env.IDE_KONTEN ||
    process.env.NARRATION_TEXT ||
    ""
  ).trim();
  const directJson = tryParseDirectJson(rawIde);

  const { audioFile, durationSec, transcriptText, words } =
    await prepareAudioAndTranscript(directJson);
  const category = directJson
    ? "direct-json"
    : detectTopicCategory(transcriptText);
  console.log(`[MODE] Kategori terdeteksi: ${category}`);

  const plan = directJson
    ? directJson
    : await generateScenesWithGemini(
        transcriptText,
        words,
        durationSec,
        category
      );

  const output = {
    ...finalizeScenesOutput(plan, words, durationSec, category),
    audioFile
  };

  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(output, null, 2), "utf8");
  console.log(
    `[DONE] ${OUTPUT_JSON} tersimpan (${output.scenes.length} adegan, ${output.durationInFrames} frame).`
  );
}

main().catch((err) => {
  console.error("[FATAL]", err);
  process.exit(1);
});
