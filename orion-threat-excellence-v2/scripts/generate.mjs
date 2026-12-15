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

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function ensureStudioSfx() {
  const sfxDir = path.join(PUBLIC_DIR, "sfx");
  ensureDir(sfxDir);

  const whooshPath = path.join(sfxDir, "whoosh.wav");
  const popPath = path.join(sfxDir, "pop.wav");

  // 1. Efek Whoosh halus & hangat (0.34 detik, tidak menutupi VO)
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
    console.log("[SFX OK] public/sfx/whoosh.wav siap (48kHz balanced).");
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
    console.log("[SFX OK] public/sfx/pop.wav siap (48kHz balanced).");
  } catch (e) {
    console.warn("[SFX WARN] Gagal membuat pop.wav:", e.message);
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

function findAnchorSec(words, anchorPhrase, fallbackSec) {
  if (!anchorPhrase || !words || !words.length) return fallbackSec;
  const tokens = cleanText(anchorPhrase)
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);
  if (!tokens.length) return fallbackSec;

  const normWords = words.map((w) =>
    w.word.toLowerCase().replace(/[^\w]/g, "")
  );

  for (let i = 0; i <= normWords.length - tokens.length; i++) {
    let matched = 0;
    for (let j = 0; j < tokens.length; j++) {
      if (normWords[i + j] === tokens[j] || normWords[i + j].startsWith(tokens[j])) {
        matched++;
      }
    }
    if (matched >= Math.ceil(tokens.length * 0.7)) {
      // Visual mendahului 0.20 detik sebelum ucapan VO dimulai (sesuai prinsip anticipation/rhythm)
      return Math.max(0, words[i].start - 0.2);
    }
  }
  return fallbackSec;
}

async function prepareAudioAndTranscript(directJson) {
  ensureDir(PUBLIC_DIR);

  const requestedAudio = (process.env.AUDIO_FILE || directJson?.audioFile || "").trim();
  const rawInput = (process.env.NARRATION_TEXT || process.env.IDE_KONTEN || "").trim();

  const narrationInput = directJson
    ? directJson.scenes.map((s) => s.subtitle || s.headline || s.title || "").join(" ").trim()
    : rawInput;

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

  const isBiography = /(lahir\s+di|wafat|berpulang|silsilah|rihlah|sejarah|perjuangan|agresi\s+militer|tokoh|biografi|klender|madrasah|pesantren|pahlawan)/i.test(text);
  if (isBiography) return "biography-history";

  const isAutomotive = /(mesin|transmisi|kopling|clutch|oee|yamazumi|kanban|kaizen|tps|manufaktur|pabrik|produksi|oli|rem|silinder)/i.test(text);
  if (isAutomotive) return "automotive-industrial";

  const isLegalCorporate = /(undang-undang|uu\s+no|pesangon|pensiun|regulasi|hukum\s+kerja|perusahaan|karier|organisasi|gaji|pajak)/i.test(text);
  if (isLegalCorporate) return "legal-corporate";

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
    default:
      return "islamic-emerald";
  }
}

function buildLocalFallbackScenes(transcriptText, words, durationSec, category) {
  console.warn("[FALLBACK LOKAL] Menyusun adegan otomatis dari timestamp Whisper (Zero-Failure Mode)...");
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
      return wds.length > 7 ? `${wds.slice(0, 7).join(" ")}` : s;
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

    scenes.push({
      id: i + 1,
      startSec,
      endSec,
      startAnchor: segWords.slice(0, 3).map((w) => w.word).join(" "),
      layoutType: "kinetic-scene",
      choreography,
      kicker: `BAGIAN ${i + 1}`,
      headline: (headlineWords.slice(0, 2).join(" ") || `POIN ${i + 1}`).toUpperCase(),
      headlineAccent: (headlineWords.slice(2, 4).join(" ") || "").toUpperCase(),
      subKeyword: bullets[0] || "",
      statValue: bigStatMatch ? bigStatMatch[1] : yearMatch ? yearMatch[1] : `${i + 1}`,
      statLabel: bigStatMatch ? "CAPAIAN UTAMA" : "CATATAN SEJARAH",
      quoteText: sentences[0] || segText.slice(0, 110),
      highlightPhrase: headlineWords.slice(0, 2).join(" "),
      sourceLabel: "NARASI UTAMA",
      tableHeaders: ["TOPIK", "URAIAN"],
      bullets: bullets.length > 0 ? bullets : [segText.slice(0, 60)],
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
- PRINSIP TIPOGRAFI LAYAR: "headline" dan "headlineAccent" WAJIB ringkas (3–6 kata total, maksimal 2 baris), padat, dan langsung ke inti topik!
- WAJIB isi "startAnchor" dengan 2-4 kata PERTAMA yang persis diucapkan narator saat topik adegan itu mulai dibahas (lihat TIMELINE DETIK PER DETIK!).
- WAJIB pilih "choreography" yang PALING RELEVAN dengan isi kalimat narasi (DILARANG mengulang koreografi yang sama berturut-turut, dan PISAHKAN statistik cabang dengan daftar karya tulis menjadi 2 adegan berbeda!):
  1. "hero-emblem" -> Hook pembuka (1-3 detik pertama): emblem tematik + kicker + headline utama (nama tokoh/topik) + headlineAccent (frasa ikonik pembuka) + subKeyword.
  2. "timeline-milestone" -> Peristiwa bersejarah / kelahiran / kronologi tahun: "statValue" = tahun utama (misal "1913"), "bullets" = 2-3 fakta singkat (maks 7 kata per bullet).
  3. "route-network" -> Perjalanan antar kota / rihlah / ekspansi lokasi: "bullets" = 3-4 titik lokasi berurutan.
  4. "trio-pillars" -> 3 tokoh serangkai / 3 pilar utama / 3 konsep inti: "bullets" = tepat 3 item singkat.
  5. "quote-spotlight" -> Kutipan ikonik / pesan tokoh / dalil / prinsip: "quoteText" = kutipan lengkap bersih, "highlightPhrase" = 2-4 kata kunci yang PERSIS ADA di dalam quoteText, "sourceLabel" = penuturnya.
  6. "stat-counter" -> WAJIB dipakai setiap kali narasi menyebut angka capaian/kuantitas (misal "60+", "85%", "100"): "statValue" = angka menonjol (misal "60+"), "statLabel" = satuannya (misal "CABANG MADRASAH"), "bullets" = 2 wilayah/detail pendukung (JANGAN campur dengan topik karya tulis).
  7. "comparison-matrix" -> Perbandingan 2 era / sebelum vs sesudah: "tableHeaders" (2 kolom) dan "bullets" = format "Sisi Kiri | Sisi Kanan" (2-3 baris).
  8. "process-flow" -> Alur sebab-akibat / tahapan kerja / sanad keilmuan: "bullets" = 3 tahapan berurutan.
  9. "numbered-roadmap" -> Daftar karya tulis / langkah aksi / warisan program: "bullets" = 3 poin ringkas TANPA awalan nomor (JANGAN tulis "1. ").
  10. "legacy-outro" -> Adegan penutup video: rangkuman warisan abadi dengan "headline", "headlineAccent", "subKeyword", dan "sourceLabel".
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

ATURAN TEKNIS WAJIB:
1. Buat ${sceneCountInstruction} dari detik 0.00 sampai ${durationSec.toFixed(2)}.
2. Pastikan "startSec" dan "startAnchor" setiap adegan TEPAT sesuai detik ketika kalimat tersebut mulai diucapkan pada TIMELINE di atas!
3. Terapkan prinsip "Satu ide per beat": setiap bullet maksimal 7 kata, headline maksimal 3–5 kata.
4. Seluruh teks di layar HARUS 100% bersumber dari konteks narasi pada rentang detik adegan tersebut.
5. Jangan pernah memakai simbol ligatur Unicode ﷺ (tulis "SAW") dan pastikan tidak ada spasi sebelum tanda baca koma/titik.
6. Kembalikan HANYA JSON valid:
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
  console.log("=== ORION SMART MOTION GRAPHIC ENGINE V13 (STUDIO 9:16 STANDARD + STAT LOCK) START ===");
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

    // PENGUNCI STAT-COUNTER: Jika ada angka capaian besar (misal 60+, 85%, 100) bukan tahun, wajib tampilkan stat-counter
    const cleanStat = cleanText(s.statValue || "");
    const hasBigStat =
      /(\d+\+|\d+%|\b\d{2,3}\b)/.test(cleanStat) &&
      !/\b(18\d{2}|19\d{2}|20\d{2})\b/.test(cleanStat);
    if (!isFirst && !isLast && hasBigStat && prevChoreography !== "stat-counter") {
      assignedChoreography = "stat-counter";
    }

    prevChoreography = assignedChoreography;

    console.log(
      `  Scene ${i + 1} [${startSec.toFixed(1)}s - ${endSec.toFixed(1)}s] -> ${assignedChoreography} (${cleanText(s.headline || s.title || "")})`
    );

    normalizedScenes.push({
      id: i + 1,
      startFrame,
      endFrame,
      durationInFrames: Math.max(30, endFrame - startFrame),
      layoutType: isExcelCategory ? "excel-grid" : "kinetic-scene",
      choreography: assignedChoreography,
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
      bullets: Array.isArray(s.bullets) ? s.bullets.map((b) => cleanText(b)) : [],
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
    `[SUCCESS] src/materi.json selesai (${normalizedScenes.length} scenes studio-grade + stat-counter locked)`
  );
}

main().catch((err) => {
  console.error("ERROR FATAL generate.mjs:", err);
  process.exit(1);
});
