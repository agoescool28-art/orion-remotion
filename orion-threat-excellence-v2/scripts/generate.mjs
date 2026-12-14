import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { GoogleGenAI } from "@google/genai";

const FPS = 30;
const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const SRC_DIR = path.join(ROOT_DIR, "src");
const OUTPUT_JSON = path.join(SRC_DIR, "materi.json");

const GEMINI_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.0-flash",
  "gemini-2.5-flash"
];

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function cleanText(str = "") {
  return String(str)
    .replace(/<[^>]+>/g, " ")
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

print(json.dumps({
    "text": " ".join(full_text).strip(),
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

async function prepareAudioAndTranscript(directJson) {
  ensureDir(PUBLIC_DIR);

  const requestedAudio = (process.env.AUDIO_FILE || directJson?.audioFile || "").trim();
  const rawInput = (process.env.NARRATION_TEXT || process.env.IDE_KONTEN || "").trim();

  const narrationInput = directJson
    ? directJson.scenes.map((s) => s.subtitle || s.title || "").join(" ").trim()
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
  const isExcel = /(excel|spreadsheet|vlookup|iferror|sumif|countif|average|rumus|sel\s+[a-h]\d+|worksheet)/i.test(
    text
  );
  if (isCalendar) return "excel-calendar";
  if (isExcel) return "excel-spreadsheet";
  return "general";
}

async function fetchPixabayImage(query) {
  const apiKey = process.env.PIXABAY_API_KEY;
  if (!apiKey || !query) return null;
  try {
    const url = `https://pixabay.com/api/?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(
      query
    )}&image_type=photo&orientation=vertical&per_page=3&safesearch=true`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (data.hits && data.hits.length > 0) {
      return data.hits[0].largeImageURL || data.hits[0].webformatURL || null;
    }
  } catch {
    return null;
  }
  return null;
}

async function generateScenesWithGemini(transcriptText, durationSec, category) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY belum diatur.");

  const ai = new GoogleGenAI({ apiKey });

  let categoryPrompt = "";

  if (category === "excel-calendar") {
    categoryPrompt = `
MODE: TUTORIAL KALENDER EXCEL
- theme: "excel-light"
- layoutType: "excel-grid" pada seluruh scene, dengan excelState.mode = "calendar".
- Gunakan stage progresif: "dropdown-demo" -> "select-d11" -> "formula-datevalue" -> "result-datevalue" -> "formula-sequence" -> "serial-numbers" -> "format-custom" -> "calendar-dates" -> "conditional-rule" -> "dimmed-final".
- Kosongkan imageQuery ("").
`;
  } else if (category === "excel-spreadsheet") {
    categoryPrompt = `
MODE: TUTORIAL RUMUS / DATA EXCEL DINAMIS (BUKAN KALENDER)
- theme: "excel-light"
- layoutType: "excel-grid" pada seluruh scene, dengan excelState.mode = "spreadsheet".
- DILARANG keras menggunakan stage kalender ("dropdown-demo", "format-custom", "serial-numbers").
- Setiap scene WAJIB mengisi data tabel Excel yang relevan dengan kalimat narasi saat itu di dalam "excelState":
  - "mode": "spreadsheet"
  - "sheetName": nama sheet relevan, misal "Penjualan", "Nilai_Ujian", "Stok_Harga", atau "Tips_Rumus"
  - "activeCell": koordinat sel yang sedang dibahas (WAJIB mulai dari baris 2 ke bawah seperti "B2", "B6", "C2", DILARANG keras menggunakan baris 1 seperti "A1" atau "B1" agar tidak menimpa header tabel! Selain itu, pastikan koordinat mengarah ke sel yang berisi data di dalam "rows", bukan baris kosong).
  - "formulaBar": isi formula bar di atas (misal "=SUM(B2:B8)", "=IF(B2>=75; \\"Lulus\\"; \\"Remedial\\")", atau teks penjelasan singkat)
  - "formulaCard": rumus besar yang ditampilkan pada kartu putih di atas subtitle (atau "" jika hanya pengantar/tips)
  - "isTyping": true jika sedang mendemonstrasikan pengetikan rumus, false jika sudah menampilkan hasil
  - "highlightRange": array koordinat sel yang disorot kuning/hijau, misal ["B2","B3","B4","B5","B6"]
  - "headers": array maksimal 5 header kolom singkat, misal ["Hari", "Penjualan", "Target", "Status"]
  - "rows": array 5 sampai 6 baris data nyata (setiap baris adalah array string sesuai jumlah headers).
  - "proTipBanner": teks banner khusus jika sedang membahas perbandingan (misal "Pemisah Rumus: Titik Koma ( ; ) vs Koma ( , )"), selain itu "".
- Kosongkan imageQuery ("").
`;
  } else {
    categoryPrompt = `
MODE: SMART MOTION EXPLAINER (NON-EXCEL)
- Pilih theme paling cocok: "claude-blueprint" (teknis/sistem/kerja), "editorial-paper" (edukasi/sejarah/hukum), "islamic-emerald" (keislaman/sirah), atau "industrial-carbon" (otomotif/manufaktur/keuangan).
- Variasikan "layoutType" secara cerdas mengikuti isi kalimat narasi:
  - "hero": pembuka dramatis dengan judul besar & subjudul
  - "stats": menyorot angka/persentase/fakta utama dalam kartu besar (format bullets: "ANGKA | Keterangan")
  - "comparison": membandingkan 2 hal (isi bullets tepat 2 item: "JUDUL KIRI | Penjelasan" dan "JUDUL KANAN | Penjelasan")
  - "timeline": urutan langkah 1, 2, 3 secara vertikal
  - "step-list": daftar poin kunci dengan ikon aksen
  - "quote": kutipan penting / kesimpulan / ajakan penutup (CTA)
- Isi "imageQuery" dengan 2-3 kata kunci bahasa Inggris yang sangat relevan untuk background foto halus (atau "" jika tidak perlu).
`;
  }

  const prompt = `
Anda adalah Sutradara Motion Graphic Remotion Pro 9:16 (30 FPS) yang menguasai 8 prinsip animasi (Easing, Spring, Squash & Stretch, Follow-through, Stagger, Floating, Sprite, Motion Trail).
Pecah transkrip narasi berdurasi ${durationSec.toFixed(2)} detik berikut menjadi 12 sampai 16 scene yang sinkron secara kronologis dari detik 0 sampai ${durationSec.toFixed(2)}.

TRANSKRIP NARASI:
"""
${transcriptText}
"""

${categoryPrompt}

ATURAN WAJIB:
1. Total durasi seluruh scene harus tepat sama dengan ${durationSec.toFixed(2)} detik (startSec scene 1 = 0, endSec scene terakhir = ${durationSec.toFixed(2)}, tanpa celah).
2. Pilih "motionStyle" yang paling pas untuk energi tiap scene dari salah satu nilai berikut:
   "spring" | "easing" | "squash-stretch" | "follow-through" | "stagger" | "floating" | "sprite" | "motion-trail"
3. "subtitle" adalah potongan kalimat narasi yang diucapkan pada rentang waktu scene tersebut (maksimal 12-14 kata per scene). Penulisan istilah teknis di subtitle harus akurat (misal "#N/A", "IFERROR", "VLOOKUP").
4. "highlightWords" adalah 1-3 kata kunci dari subtitle untuk diberi sorotan kuning.
5. Kembalikan HANYA JSON valid dengan struktur:
{
  "title": "Judul Video",
  "theme": "excel-light",
  "scenes": [
    {
      "id": 1,
      "startSec": 0,
      "endSec": 5.5,
      "layoutType": "excel-grid",
      "motionStyle": "stagger",
      "stepBadge": "LANGKAH 1",
      "title": "Judul Singkat",
      "subtitle": "Teks narasi di layar",
      "highlightWords": ["kata kunci"],
      "bullets": ["Poin 1", "Poin 2"],
      "codeSnippet": "",
      "imageQuery": "",
      "excelState": {
        "mode": "spreadsheet",
        "sheetName": "Penjualan",
        "activeCell": "B6",
        "formulaBar": "=SUM(B2:B5)",
        "formulaCard": "=SUM(B2:B5)",
        "isTyping": true,
        "highlightRange": ["B2", "B3", "B4", "B5"],
        "headers": ["Hari", "Total Penjualan"],
        "rows": [
          ["Senin", "1.500.000"],
          ["Selasa", "2.100.000"],
          ["Rabu", "1.800.000"],
          ["Kamis", "2.400.000"],
          ["Total", "=SUM(B2:B5)"]
        ],
        "proTipBanner": ""
      }
    }
  ]
}
`;

  let lastErr = null;
  for (const model of GEMINI_MODELS) {
    try {
      console.log(`[GEMINI] Menghasilkan struktur scene (${category}) menggunakan ${model}...`);
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.3
        }
      });
      const rawText = response.text || "";
      const parsed = JSON.parse(rawText);
      if (parsed && Array.isArray(parsed.scenes) && parsed.scenes.length > 0) {
        return parsed;
      }
    } catch (err) {
      lastErr = err;
      console.warn(`[GEMINI WARN] Model ${model} gagal:`, err.message);
    }
  }
  throw lastErr || new Error("Semua model Gemini gagal menghasilkan JSON.");
}

async function main() {
  console.log("=== ORION SMART MODE GENERATOR V3 (8-MOTION PHYSICS) START ===");
  ensureDir(SRC_DIR);

  const rawIde = (process.env.IDE_KONTEN || process.env.NARRATION_TEXT || "").trim();
  const directJson = tryParseDirectJson(rawIde);

  const { audioFile, durationSec, transcriptText, words } = await prepareAudioAndTranscript(directJson);
  const category = directJson ? "direct-json" : detectTopicCategory(transcriptText);
  console.log(`[MODE] Kategori Visual Terdeteksi: ${category.toUpperCase()}`);

  const generated = directJson
    ? directJson
    : await generateScenesWithGemini(transcriptText, durationSec, category);

  const totalFrames = Math.max(FPS * 3, Math.ceil(durationSec * FPS));
  const rawScenes = generated.scenes;

  const normalizedScenes = [];
  let cursorFrame = 0;

  for (let i = 0; i < rawScenes.length; i++) {
    const s = rawScenes[i];
    const isLast = i === rawScenes.length - 1;

    let durationInFrames;
    if (directJson && Number(s.durationInFrames) > 0) {
      durationInFrames = isLast
        ? Math.max(30, totalFrames - cursorFrame)
        : Math.max(30, Math.round(Number(s.durationInFrames)));
    } else {
      const rawDurationSec = Math.max(1.8, (Number(s.endSec) || 0) - (Number(s.startSec) || 0));
      durationInFrames = isLast
        ? Math.max(30, totalFrames - cursorFrame)
        : Math.max(45, Math.round(rawDurationSec * FPS));

      if (!isLast && cursorFrame + durationInFrames >= totalFrames - 30) {
        durationInFrames = Math.max(
          30,
          Math.floor((totalFrames - cursorFrame) / (rawScenes.length - i))
        );
      }
    }

    const startFrame = cursorFrame;
    const endFrame = isLast ? totalFrames : Math.min(totalFrames, startFrame + durationInFrames);
    cursorFrame = endFrame;

    let imageUrl = s.imageUrl || "";
    if (!imageUrl && category === "general" && s.imageQuery) {
      imageUrl = (await fetchPixabayImage(s.imageQuery)) || "";
    }

    const sceneWords = words.filter(
      (w) => w.start >= startFrame / FPS - 0.15 && w.start < endFrame / FPS + 0.1
    );

    const isExcelCategory = category === "excel-calendar" || category === "excel-spreadsheet";

    normalizedScenes.push({
      id: i + 1,
      startFrame,
      endFrame,
      durationInFrames: Math.max(15, endFrame - startFrame),
      layoutType: isExcelCategory ? "excel-grid" : s.layoutType || "step-list",
      motionStyle: s.motionStyle || "spring",
      stepBadge: s.stepBadge || "",
      title: s.title || "",
      subtitle: s.subtitle || "",
      highlightWords: Array.isArray(s.highlightWords) ? s.highlightWords : [],
      bullets: Array.isArray(s.bullets) ? s.bullets.map(String) : [],
      codeSnippet: s.codeSnippet || "",
      imageUrl,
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

  const finalJson = {
    title: generated.title || "Video Edukasi Motion Graphic",
    theme:
      category === "excel-calendar" || category === "excel-spreadsheet"
        ? "excel-light"
        : generated.theme || "claude-blueprint",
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
    `[SUCCESS] src/materi.json berhasil ditulis (${normalizedScenes.length} scenes, mode: ${category}, audio: ${audioFile})`
  );
}

main().catch((err) => {
  console.error("ERROR FATAL generate.mjs:", err);
  process.exit(1);
});
