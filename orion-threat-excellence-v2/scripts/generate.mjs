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
  "gemini-3.0-flash"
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

async function prepareAudioAndTranscript() {
  ensureDir(PUBLIC_DIR);

  const requestedAudio = (process.env.AUDIO_FILE || "").trim();
  const narrationInput = (process.env.NARRATION_TEXT || process.env.IDE_KONTEN || "").trim();

  let activeAudioFilename = "";
  let activeAudioPath = "";

  // PRIORITAS 1: Gunakan file audio eksternal (misal ElevenLabs) jika ada di public/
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

  // PRIORITAS 2: Jika tidak ada audio eksternal, generate via TTS dari teks
  if (!activeAudioPath) {
    if (!narrationInput) {
      throw new Error("Tidak ditemukan file audio di public/ maupun teks narasi (NARRATION_TEXT / IDE_KONTEN).");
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

function isExcelOrSpreadsheetTopic(text = "") {
  return /(excel|spreadsheet|datevalue|sequence|weekday|conditional formatting|rumus|kalender|sel\s+[a-h]\d+|worksheet)/i.test(
    text
  );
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

async function generateScenesWithGemini(transcriptText, durationSec, isExcelMode) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY belum diatur.");

  const ai = new GoogleGenAI({ apiKey });

  const excelRules = isExcelMode
    ? `
KHUSUS TOPIK TUTORIAL EXCEL / KALENDER SPREADSHEET:
- Gunakan theme: "excel-light"
- Hampir seluruh scene (minimal 10 dari 12-15 scene) WAJIB menggunakan layoutType: "excel-grid".
- JANGAN isi imageQuery (selalu kosongkan "") karena video ini harus menampilkan simulasi antarmuka Microsoft Excel asli, BUKAN foto stok.
- Setiap scene "excel-grid" wajib memiliki objek "excelState" yang progresif mengikuti alur narasi:
  * stage: pilih salah satu sesuai urutan narasi:
    1. "dropdown-demo" (kalender sudah jadi, dropdown bulan terbuka mengganti bulan)
    2. "select-d11" (grid kosong B4:H9, fokus pada sel D11 "Tanggal 1:")
    3. "formula-datevalue" (mengetik =DATEVALUE("1 "&D1&" "&B1) di D11, tampil kartu rumus)
    4. "result-datevalue" (sel D11 terisi "01/09/2027")
    5. "formula-sequence" (fokus sel B4, mengetik =SEQUENCE(6;7;D11-WEEKDAY(D11;2)+1), tampil kartu rumus)
    6. "serial-numbers" (42 kotak B4:H9 terisi angka seri 46629 sampai 46670)
    7. "format-custom" (blok B4:H9 hijau, dialog/badge Ctrl+1 -> Custom -> d)
    8. "calendar-dates" (42 kotak berubah menjadi tanggal 30, 31, 1..31, 1..10)
    9. "conditional-rule" (dialog/kartu Conditional Formatting: =MONTH(B4)<>$D$11)
    10. "dimmed-final" (tanggal bulan lain 30, 31 & 1..10 meredup abu-abu, bulan berganti otomatis)
  * activeMonth: nama bulan Inggris misal "May", "September", "December", "February"
  * activeCell: misal "D1", "D11", "B4", "B4:H9"
  * formulaBar: teks persis pada formula bar Excel di bagian atas
  * formulaCard: rumus yang disorot pada kartu putih di atas subtitle (atau "" jika tidak ada)
  * stepBadge: label kapsul kecil di atas subtitle, misal "LANGKAH 1", "LANGKAH 2", "LANGKAH 3", "LANGKAH 4", "RUMUS", "RUMUS RULE", atau ""
`
    : `
- Pilih theme yang sesuai topik: "editorial-paper" | "industrial-carbon" | "islamic-emerald" | "claude-blueprint"
- Variasikan layoutType: "hero" | "step-list" | "comparison" | "stats" | "timeline" | "code-block" | "quote"
`;

  const prompt = `
Anda adalah Sutradara Motion Graphic Remotion 9:16 (30 FPS).
Pecah transkrip narasi berdurasi ${durationSec.toFixed(2)} detik berikut menjadi 12 sampai 15 scene yang sinkron secara kronologis dari detik 0 sampai ${durationSec.toFixed(2)}.

TRANSKRIP NARASI:
"""
${transcriptText}
"""

${excelRules}

ATURAN UMUM:
1. Total durasi seluruh scene harus tepat sama dengan ${durationSec.toFixed(2)} detik (startSec scene pertama = 0, endSec scene terakhir = ${durationSec.toFixed(2)}, dan setiap scene menyambung rapat tanpa celah).
2. "subtitle" adalah potongan kalimat narasi yang diucapkan pada rentang waktu scene tersebut (maksimal 12 kata per scene agar terbaca jelas di layar HP).
3. "highlightWords" adalah 1-3 kata kunci penting dari subtitle untuk diberi sorotan warna kuning/emas.
4. Kembalikan HANYA JSON valid dengan struktur berikut:
{
  "title": "Judul Video",
  "theme": "${isExcelMode ? "excel-light" : "editorial-paper"}",
  "scenes": [
    {
      "id": 1,
      "startSec": 0,
      "endSec": 5.5,
      "layoutType": "${isExcelMode ? "excel-grid" : "hero"}",
      "stepBadge": "LANGKAH 1",
      "title": "Judul Singkat Scene",
      "subtitle": "Teks narasi di layar",
      "highlightWords": ["kalender dinding"],
      "bullets": ["Poin 1", "Poin 2"],
      "codeSnippet": "",
      "imageQuery": "",
      "excelState": {
        "stage": "dropdown-demo",
        "activeMonth": "May",
        "activeCell": "D1",
        "formulaBar": "May",
        "formulaCard": ""
      }
    }
  ]
}
`;

  let lastErr = null;
  for (const model of GEMINI_MODELS) {
    try {
      console.log(`[GEMINI] Menghasilkan struktur scene menggunakan ${model}...`);
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.35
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
  console.log("=== ORION SMART MODE GENERATOR START ===");
  ensureDir(SRC_DIR);

  const { audioFile, durationSec, transcriptText, words } = await prepareAudioAndTranscript();
  const isExcelMode = isExcelOrSpreadsheetTopic(transcriptText);
  console.log(`[MODE] Excel/Spreadsheet Visual Mode: ${isExcelMode ? "AKTIF" : "NON-AKTIF"}`);

  const generated = await generateScenesWithGemini(transcriptText, durationSec, isExcelMode);

  const totalFrames = Math.max(FPS * 3, Math.ceil(durationSec * FPS));
  const rawScenes = generated.scenes;

  // Normalisasi waktu scene agar presisi ke frame 30 FPS
  const normalizedScenes = [];
  let cursorFrame = 0;

  for (let i = 0; i < rawScenes.length; i++) {
    const s = rawScenes[i];
    const isLast = i === rawScenes.length - 1;
    const rawDurationSec = Math.max(1.8, (Number(s.endSec) || 0) - (Number(s.startSec) || 0));
    let durationInFrames = isLast
      ? Math.max(30, totalFrames - cursorFrame)
      : Math.max(45, Math.round(rawDurationSec * FPS));

    if (!isLast && cursorFrame + durationInFrames >= totalFrames - 30) {
      durationInFrames = Math.max(30, Math.floor((totalFrames - cursorFrame) / (rawScenes.length - i)));
    }

    const startFrame = cursorFrame;
    const endFrame = isLast ? totalFrames : Math.min(totalFrames, startFrame + durationInFrames);
    cursorFrame = endFrame;

    let imageUrl = "";
    if (!isExcelMode && s.imageQuery) {
      imageUrl = (await fetchPixabayImage(s.imageQuery)) || "";
    }

    const sceneWords = words.filter(
      (w) => w.start >= startFrame / FPS - 0.15 && w.start < endFrame / FPS + 0.1
    );

    normalizedScenes.push({
      id: i + 1,
      startFrame,
      endFrame,
      durationInFrames: Math.max(15, endFrame - startFrame),
      layoutType: isExcelMode ? "excel-grid" : s.layoutType || "step-list",
      stepBadge: s.stepBadge || "",
      title: s.title || "",
      subtitle: s.subtitle || "",
      highlightWords: Array.isArray(s.highlightWords) ? s.highlightWords : [],
      bullets: Array.isArray(s.bullets) ? s.bullets.map(String) : [],
      codeSnippet: s.codeSnippet || "",
      imageUrl,
      words: sceneWords,
      excelState: s.excelState || {
        stage: "calendar-dates",
        activeMonth: "September",
        activeCell: "B4:H9",
        formulaBar: "=SEQUENCE(6;7;D11-WEEKDAY(D11;2)+1)",
        formulaCard: ""
      }
    });
  }

  const finalJson = {
    title: generated.title || "Tutorial Kalender Otomatis Excel",
    theme: isExcelMode ? "excel-light" : generated.theme || "editorial-paper",
    fps: FPS,
    width: 1080,
    height: 1920,
    durationInFrames: totalFrames,
    audioFile,
    transcript: transcriptText,
    scenes: normalizedScenes
  };

  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(finalJson, null, 2), "utf8");
  console.log(`[SUCCESS] src/materi.json berhasil ditulis (${normalizedScenes.length} scenes, audio: ${audioFile})`);
}

main().catch((err) => {
  console.error("ERROR FATAL generate.mjs:", err);
  process.exit(1);
});
