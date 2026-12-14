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
  "gemini-2.5-flash",
  "gemini-3.0-flash",
  "gemini-3.5-flash-lite"
];

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function ensureStudioSfx() {
  const sfxDir = path.join(PUBLIC_DIR, "sfx");
  ensureDir(sfxDir);

  const whooshPath = path.join(sfxDir, "whoosh.wav");
  const popPath = path.join(sfxDir, "pop.wav");

  // 1. Efek Whoosh halus untuk transisi masuk adegan & kartu utama
  if (!fs.existsSync(whooshPath)) {
    try {
      execFileSync(
        "ffmpeg",
        [
          "-y",
          "-f",
          "lavfi",
          "-i",
          "anoisesrc=d=0.35:c=pink:r=44100:a=0.18,afade=t=in:ss=0:d=0.12,afade=t=out:st=0.15:d=0.20,lowpass=f=950",
          whooshPath
        ],
        { stdio: "ignore" }
      );
      console.log("[SFX OK] public/sfx/whoosh.wav berhasil dibuat.");
    } catch (e) {
      console.warn("[SFX WARN] Gagal membuat whoosh.wav:", e.message);
    }
  }

  // 2. Efek Pop/Chime lembut untuk kemunculan kartu poin berurutan (stagger)
  if (!fs.existsSync(popPath)) {
    try {
      execFileSync(
        "ffmpeg",
        [
          "-y",
          "-f",
          "lavfi",
          "-i",
          "sine=frequency=680:duration=0.12:sample_rate=44100,afade=t=in:ss=0:d=0.01,afade=t=out:st=0.04:d=0.08,volume=0.22",
          popPath
        ],
        { stdio: "ignore" }
      );
      console.log("[SFX OK] public/sfx/pop.wav berhasil dibuat.");
    } catch (e) {
      console.warn("[SFX WARN] Gagal membuat pop.wav:", e.message);
    }
  }
}

function cleanText(str = "") {
  return String(str)
    .replace(/<[^>]+>/g, " ")
    .replace(/\uFDFA/g, "SAW")
    .replace(/\uFDFB/g, "Jalla Jalaluhu")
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

async function generateScenesWithGemini(transcriptText, durationSec, category) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY belum diatur.");

  const ai = new GoogleGenAI({ apiKey });

  const sceneCountInstruction =
    category === "excel-calendar" || category === "excel-spreadsheet"
      ? "8 sampai 12 adegan bertahap mengikuti setiap langkah pengetikan rumus"
      : durationSec > 140
      ? "10 sampai 12 adegan berkesinambungan (masing-masing 12-20 detik)"
      : "8 sampai 10 adegan berkesinambungan";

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
MODE: SMART ADAPTIVE MOTION GRAPHIC STUDIO (100% CONTENT-DRIVEN, ZERO TEMPLATE)
- Gunakan theme: "${defaultTheme}".
- Setiap adegan WAJIB memilih "choreography" yang PALING RELEVAN dengan isi kalimat narasi pada detik tersebut (DILARANG mengulang koreografi yang sama secara berturut-turut):
  1. "hero-emblem" -> Pembuka dramatis: emblem/siluet tematik + kicker + headline utama + subKeyword.
  2. "timeline-milestone" -> Peristiwa bersejarah / kelahiran / kronologi tahun: isi "statValue" dengan tahun/angka utama (misal "1913" atau "1938"), dan "bullets" berisi 2-3 fakta singkat (misal ["Ayah: H. Mu'allim Ghayar", "Ibunda: Hj. Mamnin"]).
  3. "route-network" -> Perjalanan antar kota / ekspansi wilayah / jaringan: isi "bullets" dengan 3-4 titik lokasi berurutan (misal ["Klender, Jakarta Timur", "Cipinang Muara — Guru Marzuqi", "Pesantren Buntet — KH. Abbas", "Makkah Al-Mukarramah"]).
  4. "trio-pillars" -> 3 tokoh serangkai / 3 pilar utama / 3 karya besar: isi "bullets" dengan tepat 3 item singkat (misal ["KH. Hasbiyallah", "H. Darip", "KH. Achmad Mursyidi"]).
  5. "quote-spotlight" -> Kutipan ikonik / pesan tokoh / dalil / prinsip: isi "quoteText" dengan kutipan lengkap dari narasi, "highlightPhrase" dengan 2-4 kata kunci yang PERSIS ADA di dalam quoteText, dan "sourceLabel" dengan sumber/penuturnya.
  6. "stat-counter" -> Angka capaian / dampak besar / statistik: isi "statValue" dengan angka menonjol (misal "60+", "1982", "85%"), "statLabel" dengan satuannya (misal "CABANG AL-WATHONIYAH"), dan "bullets" dengan 2 wilayah/detail pendukung.
  7. "comparison-matrix" -> Perbandingan 2 era / 2 kondisi / sebelum vs sesudah: isi "tableHeaders" (misal ["ERA / KONDISI", "DAMPAK NYATA"]) dan "bullets" dengan format "Sisi Kiri | Sisi Kanan" (2-3 baris).
  8. "process-flow" -> Alur sebab-akibat / tahapan kerja / sanad keilmuan: isi "bullets" dengan 3 tahapan vertikal berurutan.
  9. "numbered-roadmap" -> Daftar karya tulis / langkah aksi / warisan program: isi "bullets" dengan 3 poin ringkas TANPA awalan nomor (JANGAN tulis "1. ", karena UI otomatis memberi nomor bulat).
  10. "legacy-outro" -> Adegan penutup video: rangkuman warisan abadi / kesimpulan utama dengan "headline", "headlineAccent", "subKeyword", dan "sourceLabel" (penanda tahun/penutup).

ATURAN KUALITAS DESAIN:
- "headline" dan "headlineAccent" masing-masing maksimal 2-4 kata tegas agar terbaca megah di layar vertikal 9:16.
- "bullets" setiap item maksimal 6-8 kata agar bersih, tidak menumpuk, dan mudah dipindai mata dalam 3 detik.
- DILARANG memasukkan tema ibadah salat apabila transkrip membahas biografi sejarah, otomotif, atau topik umum lainnya!
`;
  }

  const prompt = `
Anda adalah Senior Motion Graphic Director (setara studio kreatif kelas dunia) untuk video vertikal Remotion 9:16 (1080x1920, 30 FPS).
Analisa transkrip narasi berdurasi ${durationSec.toFixed(2)} detik berikut, lalu pecah menjadi ${sceneCountInstruction} dari detik 0.00 sampai ${durationSec.toFixed(2)}.

TRANSKRIP NARASI:
"""
${transcriptText}
"""

${categoryPrompt}

ATURAN TEKNIS WAJIB:
1. startSec scene 1 = 0, endSec scene terakhir = ${durationSec.toFixed(2)}, berurutan tanpa celah waktu.
2. Seluruh teks di layar (headline, bullets, quoteText, tableHeaders) HARUS 100% bersumber dari konteks transkrip di atas.
3. Jangan pernah memakai simbol ligatur Unicode ﷺ (tulis "SAW").
4. Kembalikan HANYA JSON valid dengan struktur persis berikut:
{
  "title": "Judul Utama Video",
  "theme": "${resolveDefaultTheme(category)}",
  "scenes": [
    {
      "id": 1,
      "startSec": 0,
      "endSec": 18.0,
      "layoutType": "kinetic-scene",
      "choreography": "hero-emblem",
      "kicker": "JEJAK SEJARAH ULAMA BETAWI",
      "headline": "KH. HASBIYALLAH",
      "headlineAccent": "CAHAYA AL-WATHONIYAH",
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

  let lastErr = null;
  for (const model of GEMINI_MODELS) {
    try {
      console.log(`[GEMINI] Merancang Smart Choreography (${category}) dengan ${model}...`);
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.25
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
  console.log("=== ORION SMART MOTION GRAPHIC ENGINE V9 (SFX + SYNC) START ===");
  ensureDir(SRC_DIR);
  ensureStudioSfx();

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

  const normalizedScenes = [];
  let cursorFrame = 0;
  let prevChoreography = "";

  for (let i = 0; i < rawScenes.length; i++) {
    const s = rawScenes[i];
    const isFirst = i === 0;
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
    prevChoreography = assignedChoreography;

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
      statValue: cleanText(s.statValue || ""),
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
    `[SUCCESS] src/materi.json selesai (${normalizedScenes.length} scenes adaptif + SFX, theme: ${finalTheme})`
  );
}

main().catch((err) => {
  console.error("ERROR FATAL generate.mjs:", err);
  process.exit(1);
});
