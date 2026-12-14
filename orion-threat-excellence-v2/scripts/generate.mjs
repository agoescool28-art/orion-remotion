import fs from "node:fs";
import path from "node:path";
import { execFileSync, execSync } from "node:child_process";
import { GoogleGenAI } from "@google/genai";

const FPS = 30;
const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const SRC_DIR = path.join(ROOT_DIR, "src");
const OUTPUT_JSON = path.join(SRC_DIR, "materi.json");
const GENERATED_TSX = path.join(SRC_DIR, "GeneratedScenes.tsx");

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

// ============================================================================
// GENERATE STRUCTURED STORYBOARD JSON
// ============================================================================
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
    categoryPrompt = `
MODE: CINEMATIC KINETIC MOTION GRAPHIC (ALA CLAUDE — BUKAN SLIDE PRESENTASI)
- Pilih theme: "islamic-emerald" (keislaman/fiqih/sirah), "claude-blueprint" (teknologi/sistem/hukum), "industrial-carbon" (otomotif/manufaktur/keuangan), atau "editorial-paper" (sejarah/filsafat).
- DILARANG membuat paragraf panjang atau kapsul teks penuh. Gunakan tipografi kinetik:
  - "kicker": label singkat 1-3 kata huruf kapital di atas judul (misal "RUKUN ISLAM KE-2")
  - "headline": 2-4 kata kunci sangat kuat & besar di tengah atas (misal "SATU IBADAH", "LIMA WAKTU", "TIANG AGAMA")
  - "arabicCalligraphy": jika topik Islami dan relevan, isi dengan kata/frasa Arab berharakat lengkap (misal "الصَّلَاةُ", "مَوْقُوتًا", "تَرْكُ الصَّلَاةِ"), jika tidak relevan kosongkan "".
  - "subKeyword": 1 frasa penegas singkat maksimal 6-8 kata (misal "Diterima langsung tanpa perantara malaikat").
  - "visualMetaphor": deskripsi metafora visual kustom yang harus digambar di layar (misal "sajadah bercahaya di bawah sorot lampu", "siluet figur berdiri lalu ruku dan sujud", "berkas cahaya melesat ke langit malam", "jam 5 fase waktu malam fajar siang sore senja", "pilar isometrik rukun islam", "neraca dua keadaan meninggalkan salat", "figur berjalan menuju cahaya masjid").
  - "bullets": maksimal 2-3 label singkat (maksimal 5 kata per item) HANYA jika diperlukan untuk perbandingan/urutan.
`;
  }

  const prompt = `
Anda adalah Creative Director Motion Graphic Remotion 9:16 (1080x1920, 30 FPS) bergaya sinematik minimalis seperti Claude.
Pecah narasi berdurasi ${durationSec.toFixed(2)} detik berikut menjadi 12 sampai 16 adegan berkesinambungan dari detik 0.00 sampai ${durationSec.toFixed(2)}.

NARASI:
"""
${transcriptText}
"""

${categoryPrompt}

ATURAN WAJIB:
1. startSec scene 1 = 0, endSec scene terakhir = ${durationSec.toFixed(2)}, tanpa celah waktu.
2. Pilih "motionStyle" dari: "spring" | "easing" | "squash-stretch" | "follow-through" | "stagger" | "floating" | "sprite" | "motion-trail".
3. Jangan pernah memakai simbol ligatur Unicode ﷺ (tulis "SAW").
4. Kembalikan HANYA JSON valid:
{
  "title": "Judul Video",
  "theme": "islamic-emerald",
  "scenes": [
    {
      "id": 1,
      "startSec": 0,
      "endSec": 6.5,
      "layoutType": "kinetic-scene",
      "motionStyle": "spring",
      "kicker": "KEWAJIBAN UTAMA",
      "headline": "SATU IBADAH",
      "arabicCalligraphy": "الصَّلَاةُ",
      "subKeyword": "Bukan sekadar rutinitas harian",
      "visualMetaphor": "sajadah bercahaya di bawah sorot lampu",
      "bullets": [],
      "subtitle": "Potongan narasi singkat untuk sinkronisasi"
    }
  ]
}
`;

  let lastErr = null;
  for (const model of GEMINI_MODELS) {
    try {
      console.log(`[GEMINI] Merancang storyboard kreatif (${category}) dengan ${model}...`);
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.35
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
  throw lastErr || new Error("Gagal menghasilkan storyboard JSON.");
}

// ============================================================================
// GENERATIVE TSX COMPOSER: AI MENULIS ADEGAN SVG & ANIMASI KUSTOM
// ============================================================================
async function generateCustomScenesTsx(scenes, theme) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return false;

  const ai = new GoogleGenAI({ apiKey });

  const sceneSpecSummary = scenes.map((s) => ({
    id: s.id,
    startFrame: s.startFrame,
    durationInFrames: s.durationInFrames,
    kicker: s.kicker || s.stepBadge || "",
    headline: s.headline || s.title || "",
    arabicCalligraphy: s.arabicCalligraphy || "",
    subKeyword: s.subKeyword || "",
    visualMetaphor: s.visualMetaphor || s.title || "",
    bullets: (s.bullets || []).slice(0, 3),
    motionStyle: s.motionStyle || "spring"
  }));

  const codePrompt = `
Anda adalah Senior Remotion Motion Graphic Engineer. Tugas Anda menulis kode React/TypeScript lengkap untuk file \`src/GeneratedScenes.tsx\` pada kanvas vertikal 1080x1920 (30 FPS).

PANDUAN DESAIN VISUAL (WAJIB DIIKUTI):
1. Gaya visual sinematik minimalis bergaya Claude:
   - Gunakan \`<CinematicBackdrop />\` yang diimpor dari \`./DynamicMotionVideo\` sebagai latar belakang gradien gelap mendalam dengan sorot cahaya vertikal (spotlight) dan partikel cahaya mengambang.
   - DILARANG membuat kapsul subtitle panjang di bawah layar! Layar harus bersih, lega, dan visual-sentris.
   - Setiap adegan memiliki 3 zona vertikal yang harmonis di dalam kanvas 1080x1920:
     * ZONA ATAS (y: 120–420px): \`kicker\` kecil kapital berjarak huruf lebar + \`headline\` tipografi kinetik SANGAT BESAR (64px–82px, 2-4 kata) + garis aksen tipis.
     * ZONA TENGAH (y: 440–1160px): **ILUSTRASI VEKTOR SVG KUSTOM BERANIMASI** yang digambar khusus sesuai \`visualMetaphor\` adegan tersebut! (Misalnya: sajadah perspektif bercahaya, siluet figur manusia berubah pose berdiri -> ruku -> sujud berdasarkan \`frame\`, berkas cahaya melesat ke langit dengan bulan sabit & bintang, jam lingkaran 5 fase waktu dengan jarum berputar, pilar 3D isometrik bertingkat, neraca 2 sisi bergerak, figur berjalan menuju cahaya masjid, atau diagram mekanik/sistem). Gunakan animasi \`interpolate\`, \`spring\`, \`strokeDashoffset\`, \`transform\`, dan \`useMotionPhysics(frame, fps, delay)\`.
     * ZONA BAWAH (y: 1200–1720px): \`arabicCalligraphy\` (jika ada, ukuran 68px warna aksen emas, \`direction: "rtl"\`), \`subKeyword\` (38px–42px), serta maksimal 2–3 kartu kaca transparan tipis (\`rgba(255,255,255,0.06)\`) HANYA jika \`bullets\` tidak kosong.
2. Palet warna berdasarkan \`theme = "${theme}"\`:
   - Jika \`islamic-emerald\`: bgTop="#0F3D32", bgBottom="#051410", fg="#F8FAFC", accent="#FACC15", sub="#A7F3D0"
   - Jika \`industrial-carbon\`: bgTop="#1E293B", bgBottom="#090D16", fg="#F8FAFC", accent="#F59E0B", sub="#94A3B8"
   - Jika \`editorial-paper\`: bgTop="#292524", bgBottom="#141210", fg="#FAFAF9", accent="#F59E0B", sub="#D6D3D1"
   - Default (\`claude-blueprint\`): bgTop="#132A4A", bgBottom="#070E1A", fg="#F8FAFC", accent="#38BDF8", sub="#94A3B8"
3. ATURAN TEKNIS TYPESCRIPT & REMOTION (ANTI-ERROR):
   - Impor HANYA dari \`react\`, \`remotion\`, dan \`./DynamicMotionVideo\`:
     \`\`\`tsx
     import React from "react";
     import { AbsoluteFill, Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
     import { CinematicBackdrop, SceneItem, useMotionPhysics } from "./DynamicMotionVideo";
     \`\`\`
   - JANGAN gunakan modul Node.js, JANGAN gunakan \`<img>\` eksternal, JANGAN gunakan karakter ligatur \`ﷺ\`.
   - Pastikan semua properti SVG JSX menggunakan camelCase yang valid (\`strokeWidth\`, \`strokeLinecap\`, \`strokeLinejoin\`, \`strokeDasharray\`, \`strokeDashoffset\`, \`fillOpacity\`, \`strokeOpacity\`).
   - Buat komponen terpisah \`Scene1\`, \`Scene2\`, ... hingga \`Scene${sceneSpecSummary.length}\` agar setiap adegan punya ilustrasi SVG unik yang benar-benar berbeda sesuai \`visualMetaphor\`-nya, lalu bungkus masing-masing di dalam \`<Sequence from={...} durationInFrames={...}>\` di dalam \`export const GeneratedScenes: React.FC<{ scenes: SceneItem[]; theme: string }> = ({ scenes, theme }) => { ... }\` dan \`export default GeneratedScenes;\`.
   - Gunakan \`startFrame\` dan \`durationInFrames\` persis seperti data di bawah ini!

DATA ADEGAN YANG HARUS DIRENDER:
${JSON.stringify(sceneSpecSummary, null, 2)}

Kembalikan HANYA kode TypeScript murni tanpa markdown fence \`\`\`tsx atau penjelasan apa pun.
`;

  for (const model of GEMINI_MODELS) {
    try {
      console.log(`[CREATIVE ENGINE] AI sedang merancang ilustrasi vektor & animasi kustom di GeneratedScenes.tsx (${model})...`);
      const response = await ai.models.generateContent({
        model,
        contents: codePrompt,
        config: {
          temperature: 0.45
        }
      });

      let code = (response.text || "").trim();
      code = code
        .replace(/^```(?:tsx|typescript|ts|jsx|javascript)?\s*/i, "")
        .replace(/\s*```$/i, "")
        .replace(/\uFDFA/g, "SAW")
        .trim();

      if (!code.includes("GeneratedScenes") || !code.includes("Sequence")) {
        console.warn(`[CREATIVE WARN] Output ${model} tidak lengkap, mencoba model berikutnya...`);
        continue;
      }

      fs.writeFileSync(GENERATED_TSX, code, "utf8");

      // Validasi TypeScript sebelum dipakai Remotion
      try {
        execSync("npx tsc --noEmit", { stdio: "pipe" });
        console.log("[CREATIVE OK] GeneratedScenes.tsx lolos uji TypeScript 100%!");
        return true;
      } catch (tscErr) {
        console.warn(
          "[CREATIVE FALLBACK] Kode generatif memiliki error TypeScript, mencoba regenerasi/fallback aman:",
          tscErr.stdout?.toString().slice(0, 400) || tscErr.message
        );
      }
    } catch (err) {
      console.warn(`[CREATIVE WARN] Gagal memanggil ${model}:`, err.message);
    }
  }

  // Kembalikan file stub aman jika gagal lolos tsc
  const safeStub = `import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneItem } from "./DynamicMotionVideo";

export const GeneratedScenes: React.FC<{ scenes: SceneItem[]; theme: string }> = () => {
  return <AbsoluteFill style={{ backgroundColor: "#061410" }} />;
};

export default GeneratedScenes;
`;
  fs.writeFileSync(GENERATED_TSX, safeStub, "utf8");
  return false;
}

async function main() {
  console.log("=== ORION CREATIVE MOTION ENGINE V5 START ===");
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
      const rawDurationSec = Math.max(2.0, (Number(s.endSec) || 0) - (Number(s.startSec) || 0));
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

    const sceneWords = words.filter(
      (w) => w.start >= startFrame / FPS - 0.15 && w.start < endFrame / FPS + 0.1
    );

    const isExcelCategory = category === "excel-calendar" || category === "excel-spreadsheet";

    normalizedScenes.push({
      id: i + 1,
      startFrame,
      endFrame,
      durationInFrames: Math.max(15, endFrame - startFrame),
      layoutType: isExcelCategory ? "excel-grid" : s.layoutType || "kinetic-scene",
      visualMetaphor: cleanText(s.visualMetaphor || s.title || ""),
      arabicCalligraphy: cleanText(s.arabicCalligraphy || ""),
      kicker: cleanText(s.kicker || s.stepBadge || ""),
      headline: cleanText(s.headline || s.title || ""),
      subKeyword: cleanText(s.subKeyword || ""),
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

  const isExcel = finalTheme === "excel-light";
  const useGeneratedScenes = !isExcel ? await generateCustomScenesTsx(normalizedScenes, finalTheme) : false;

  const finalJson = {
    title: cleanText(generated.title || "Video Edukasi Motion Graphic"),
    theme: finalTheme,
    useGeneratedScenes,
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
    `[SUCCESS] src/materi.json selesai (${normalizedScenes.length} scenes, theme: ${finalTheme}, generativeTSX: ${useGeneratedScenes})`
  );
}

main().catch((err) => {
  console.error("ERROR FATAL generate.mjs:", err);
  process.exit(1);
});
