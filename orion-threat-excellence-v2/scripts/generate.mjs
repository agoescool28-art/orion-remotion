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
    .replace(/\uFDFA/g, "SAW")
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
  const isExcel = /(excel|spreadsheet|vlookup|iferror|sumif|countif|average|rumus|sel\s+[a-h]\d+|worksheet)/i.test(
    text
  );
  if (isCalendar) return "excel-calendar";
  if (isExcel) return "excel-spreadsheet";
  return "creative-motion";
}

async function generateScenesWithGemini(transcriptText, durationSec, category) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY belum diatur.");

  const ai = new GoogleGenAI({ apiKey });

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
  const prompt = `
Anda adalah Creative Director Motion Graphic Remotion 9:16 (1080x1920, 30 FPS) bergaya sinematik minimalis seperti Claude.
Pecah transkrip narasi berdurasi ${durationSec.toFixed(2)} detik berikut menjadi ${sceneCountInstruction} dari detik 0.00 sampai ${durationSec.toFixed(2)}.
    categoryPrompt = `
MODE: CINEMATIC MULTI-BEAT MOTION GRAPHIC (10 UNIQ CHOREOGRAPHIES — ZERO REPETITION)
- Pilih theme: "islamic-emerald" (keislaman/fiqih), "claude-blueprint" (teknologi/hukum/sistem), "industrial-carbon" (otomotif/manufaktur), atau "editorial-paper" (sejarah/filsafat).
- WAJIB menggunakan 10 koreografi yang SEMUANYA BERBEDA (1 adegan = 1 koreografi unik, DILARANG mengulang koreografi yang sama dua kali dalam satu video):
  1. "hero-prayer-mat" -> Adegan 1 pembuka: sajadah bercahaya -> 5 lingkaran cahaya -> siluet masjid.
  2. "flow-diagram" -> Diagram alur vertikal bertahap (TAKBIRATUL IHRAM -> RANGKAIAN UCAPAN & PERBUATAN -> SALAM).
  3. "arc-ascension" -> Komet cahaya melesat melengkung ke langit malam (Isra Mikraj / pencapaian tinggi).
  4. "five-times-dial" -> Jam lingkaran 5 fase waktu (Malam, Fajar, Siang, Sore, Senja) + kotak kutipan ayat/dalil.
  5. "isometric-pillars" -> Balok 3D isometrik merakit tiang pilar utama (Rukun Islam / Tiang Agama).
  6. "pose-sequence" -> Gerakan salat (berdiri -> ruku -> sujud -> duduk) + kaligrafi Arab raksasa.
  7. "quote-highlight" -> Kutipan hadis/peringatan dengan sorotan warna merah pada frasa inti ("meninggalkan salat").
  8. "split-consequence" -> Perbandingan 2 kartu keadaan atas-bawah yang bertransformasi menjadi tabel hukum 2 kolom.
  9. "taubat-steps" -> Kompas arah kembali + 3 langkah bernomor untuk taubat nasuha & qadha salat.
  10. "mosque-dawn-walk" -> Adegan 10 penutup: figur berjalan ke masjid saat fajar + 5 lingkaran cahaya + end-card kaligrafi kitab.
- Batasi "headline" maksimal 2-3 kata singkat agar tidak terpotong di tepi layar.
`;
  }
  
const sceneCountInstruction =
    category === "excel-calendar" || category === "excel-spreadsheet"
      ? "8 sampai 12 adegan bertahap mengikuti setiap langkah pengetikan rumus"
      : "tepat 10 adegan berkesinambungan";

const prompt = `
Anda adalah Creative Director Motion Graphic Remotion 9:16 (1080x1920, 30 FPS) bergaya sinematik minimalis seperti Claude.
Pecah transkrip narasi berdurasi ${durationSec.toFixed(2)} detik berikut menjadi ${sceneCountInstruction} dari detik 0.00 sampai ${durationSec.toFixed(2)}.
TRANSKRIP NARASI:
"""
${transcriptText}
"""

${categoryPrompt}

ATURAN WAJIB:
1. startSec scene 1 = 0, endSec scene terakhir = ${durationSec.toFixed(2)}, tanpa celah waktu.
2. Jangan pernah memakai simbol ligatur Unicode ﷺ (tulis "SAW").
3. Kembalikan HANYA JSON valid:
{
  "title": "Judul Video",
  "theme": "islamic-emerald",
  "scenes": [
    {
      "id": 1,
      "startSec": 0,
      "endSec": 18.0,
      "layoutType": "kinetic-scene",
      "choreography": "hero-prayer-mat",
      "kicker": "RUBU' IBADAT • KITAB SHALAT",
      "headline": "SATU IBADAH",
      "headlineAccent": "",
      "arabicCalligraphy": "",
      "arabicSub": "",
      "subKeyword": "KEWAJIBAN UTAMA SEORANG MUSLIM",
      "quoteText": "",
      "highlightPhrase": "",
      "sourceLabel": "",
      "bullets": [],
      "subtitle": "Potongan narasi untuk sinkronisasi"
    }
  ]
}
`;

  let lastErr = null;
  for (const model of GEMINI_MODELS) {
    try {
      console.log(`[GEMINI] Merancang 10 koreografi unik (${category}) dengan ${model}...`);
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.3
        }
      });
      const parsed = JSON.parse(response.text || "");
      if (parsed && Array.isArray(parsed.scenes) && parsed.scenes.length > 0) {
        return parsed;
      }
    } catch (err) {
      lastErr = err;
      console.warn(`[GEMINI WARN] Model ${model} gagal:`, err.message);
    }
  }
  throw lastErr || new Error("Gagal menghasilkan JSON koreografi.");
}

async function main() {
  console.log("=== ORION CINEMATIC CHOREOGRAPHY ENGINE V7 (FINAL POLISH) START ===");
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

  const rawTotalFrames = directJson
    ? rawScenes.reduce((acc, s) => acc + Math.max(30, Number(s.durationInFrames) || 90), 0)
    : totalFrames;
  const scaleRatio = rawTotalFrames > 0 ? totalFrames / rawTotalFrames : 1;

  const uniqueChoreographies = [
    "hero-prayer-mat",
    "flow-diagram",
    "arc-ascension",
    "five-times-dial",
    "isometric-pillars",
    "pose-sequence",
    "quote-highlight",
    "split-consequence",
    "taubat-steps",
    "mosque-dawn-walk"
  ];

  const usedSet = new Set();
  const normalizedScenes = [];
  let cursorFrame = 0;

  for (let i = 0; i < rawScenes.length; i++) {
    const s = rawScenes[i];
    const isLast = i === rawScenes.length - 1;

    let durationInFrames;
    if (directJson && Number(s.durationInFrames) > 0) {
      const scaled = Math.round(Number(s.durationInFrames) * scaleRatio);
      durationInFrames = isLast
        ? Math.max(30, totalFrames - cursorFrame)
        : Math.max(30, scaled);
    } else {
      const rawDurationSec = Math.max(3.0, (Number(s.endSec) || 0) - (Number(s.startSec) || 0));
      durationInFrames = isLast
        ? Math.max(30, totalFrames - cursorFrame)
        : Math.max(60, Math.round(rawDurationSec * FPS));

      if (!isLast && cursorFrame + durationInFrames >= totalFrames - 45) {
        durationInFrames = Math.max(
          45,
          Math.floor((totalFrames - cursorFrame) / (rawScenes.length - i))
        );
      }
    }

    const startFrame = cursorFrame;
    const endFrame = isLast ? totalFrames : Math.min(totalFrames, startFrame + durationInFrames);
    cursorFrame = endFrame;

    const sceneWords = words.filter(
      (w) => w.start >= startFrame / FPS - 0.15 && w.start < endFrame / FPS + 0.1
    );

    const isExcelCategory = category === "excel-calendar" || category === "excel-spreadsheet";

    let assignedChoreography = "mosque-dawn-walk";
    if (!isLast) {
      const requested = s.choreography;
      if (requested && uniqueChoreographies.includes(requested) && !usedSet.has(requested) && requested !== "mosque-dawn-walk") {
        assignedChoreography = requested;
      } else {
        assignedChoreography =
          uniqueChoreographies.find((c) => !usedSet.has(c) && c !== "mosque-dawn-walk") ||
          uniqueChoreographies[i % (uniqueChoreographies.length - 1)];
      }
    }
    usedSet.add(assignedChoreography);

    normalizedScenes.push({
      id: i + 1,
      startFrame,
      endFrame,
      durationInFrames: Math.max(15, endFrame - startFrame),
      layoutType: isExcelCategory ? "excel-grid" : "kinetic-scene",
      choreography: assignedChoreography,
      arabicCalligraphy: cleanText(s.arabicCalligraphy || ""),
      arabicSub: cleanText(s.arabicSub || ""),
      kicker: cleanText(s.kicker || s.stepBadge || ""),
      headline: cleanText(s.headline || s.title || ""),
      headlineAccent: cleanText(s.headlineAccent || ""),
      subKeyword: cleanText(s.subKeyword || ""),
      quoteText: cleanText(s.quoteText || ""),
      highlightPhrase: cleanText(s.highlightPhrase || ""),
      sourceLabel: cleanText(s.sourceLabel || ""),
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
      : generated.theme || "islamic-emerald";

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
    `[SUCCESS] src/materi.json selesai (${normalizedScenes.length} scenes unik tanpa pengulangan, theme: ${finalTheme})`
  );
}

main().catch((err) => {
  console.error("ERROR FATAL generate.mjs:", err);
  process.exit(1);
});
