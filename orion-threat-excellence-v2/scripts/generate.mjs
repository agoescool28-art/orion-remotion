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

  const cleanedRawInput = stripJsonNoise(rawInput);
  const narrationInput = directJson ? "" : cleanedRawInput;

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
  const transcriptText = narrationInput
    ? cleanText(narrationInput)
    : cleanText(whisper.text);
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
  const isCorporateCalendar =
    /(kalender\s+kerja|cuti\s+bersama|libur\s+nasional|stock\s+opname|ganti\s+shift|aisin)/i.test(
      text
    );
  if (isCorporateCalendar) return "corporate-calendar";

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
    case "corporate-calendar":
      return "claude-blueprint";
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

  if (category === "corporate-calendar") {
    if (/(grafik|hari\s+kerja|245|18|5|365|bulan|persen)/i.test(t)) {
      return "chart-growth";
    }
    return "gear-system";
  }

  if (category === "biography-history") {
    if (/(wafat|berpulang|rahmatullah|dimakamkan|akhir\s+hayat|1982)/i.test(t))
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
    if (/(kiai|kh\.|ulama|guru|silsilah|keturunan|penerus|tokoh|lahir)/i.test(t))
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

  if (/(grafik|tumbuh|persen|data|statistik|keuangan|bisnis|target)/i.test(t))
    return "chart-growth";
  if (/(sistem|proses|mesin|langkah|mekanisme|alur)/i.test(t))
    return "gear-system";
  if (/(hukum|aturan|keadilan|kebijakan|hak)/i.test(t))
    return "balance-scale";
  if (/(otak|pikiran|psikologi|mental|ide|belajar)/i.test(t))
    return "brain-nodes";
  return "abstract-waves";
}

function enrichSceneSmartAuto(scene) {
  const cleanedTitle = cleanText(scene.title);
  const cleanedSubtitle = cleanText(scene.subtitle);
  const motif = VALID_MOTIFS.includes(scene.visualMotif)
    ? scene.visualMotif
    : "gear-system";
  return {
    ...scene,
    title: cleanedTitle,
    subtitle: cleanedSubtitle,
    visualMotif: motif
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
  console.warn("[FALLBACK LOKAL] Menyusun adegan otomatis dari timestamp Whisper...");
  const isCorporateCalendar = category === "corporate-calendar";
  const fallbackChoreos = isCorporateCalendar
    ? [
        "hero-emblem",
        "stat-counter",
        "timeline-milestone",
        "process-flow",
        "numbered-roadmap",
        "legacy-outro"
      ]
    : [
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

  const windows = splitTranscriptIntoWindows(transcriptText, words, durationSec);
  const scenes = [];

  for (let i = 0; i < windows.length; i++) {
    const { startSec, endSec, segWords, segText } = windows[i];
    const isFirst = i === 0;
    const isLast = i === windows.length - 1;
    const choreography = isFirst
      ? "hero-emblem"
      : isLast
      ? "legacy-outro"
      : fallbackChoreos[i % (fallbackChoreos.length - 1) || 1];

    const visualMotif = inferSmartVisualMotif(segText, category, choreography);
    const headlineWords = segText
      .replace(/[^\w\s'-]/g, "")
      .split(/\s+/)
      .filter((w) => w.length > 3)
      .slice(0, 4);

    scenes.push(
      enrichSceneSmartAuto({
        id: i + 1,
        startSec,
        endSec,
        startAnchor: segWords.slice(0, 3).map((w) => w.word).join(" "),
        layoutType: "kinetic-scene",
        skillId: undefined,
        choreography,
        visualMotif,
        kicker: `BAGIAN ${i + 1}`,
        headline: (headlineWords.slice(0, 2).join(" ") || `POIN ${i + 1}`).toUpperCase(),
        headlineAccent: (headlineWords.slice(2, 4).join(" ") || "").toUpperCase(),
        subtitle: segText
      })
    );
  }

  return {
    title: isCorporateCalendar
      ? "Kalender Kerja PT AISIN INDONESIA 2027"
      : "Video Edukasi Motion Graphic",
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
  const defaultTheme = resolveDefaultTheme(category);

  const prompt = `
Susun JSON adegan motion graphic vertikal 9:16 untuk narasi berikut.
Kategori: ${category}
Theme wajib: "${defaultTheme}"
Durasi total: ${durationSec.toFixed(2)} detik (${FPS} fps)
${category === "corporate-calendar" ? "LARANGAN: Jangan gunakan skillId tumpukan_uang, pembagian_uang, struk_modal, atau rute_peta." : ""}

Timeline Whisper:
${timelineGuide}

Naskah:
${transcriptText}

Kembalikan JSON valid dengan struktur {"title": string, "theme": string, "scenes": [...]}.
`;

  for (const model of GEMINI_MODELS) {
    try {
      const resp = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });
      const parsed = JSON.parse(resp.text || "{}");
      if (Array.isArray(parsed.scenes) && parsed.scenes.length > 0) {
        return {
          title: cleanText(parsed.title || "Video Motion Graphic"),
          theme: defaultTheme,
          scenes: parsed.scenes.map((s, idx) =>
            enrichSceneSmartAuto({
              ...s,
              id: s.id ?? idx + 1,
              visualMotif:
                s.visualMotif ||
                inferSmartVisualMotif(
                  `${s.headline || ""} ${s.subtitle || ""}`,
                  category,
                  s.choreography || ""
                )
            })
          )
        };
      }
    } catch (err) {
      console.warn(`[GEMINI WARN] Model ${model} gagal:`, err.message);
      await sleep(500);
    }
  }

  return buildLocalFallbackScenes(transcriptText, words, durationSec, category);
}

function normalizeAndWriteOutput(directJson, audioMeta, category, generated) {
  ensureDir(SRC_DIR);
  const durationInFrames = Math.max(30, Math.round(audioMeta.durationSec * FPS));

  const payload = {
    ...(directJson && typeof directJson === "object" ? directJson : {}),
    title: generated.title,
    theme: directJson?.theme === "claude-blueprint" ? "claude-blueprint" : generated.theme,
    audioFile: audioMeta.audioFile,
    fps: FPS,
    durationSeconds: +audioMeta.durationSec.toFixed(2),
    durationInFrames,
    category,
    scenes: generated.scenes
  };

  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(payload, null, 2), "utf8");
  console.log(`[OUTPUT OK] Menulis ${OUTPUT_JSON} (${durationInFrames} frames).`);
}

async function main() {
  ensureStudioSfx();
  const rawIde = (process.env.IDE_KONTEN || process.env.NARRATION_TEXT || "").trim();
  const directJson = tryParseDirectJson(rawIde);
  const audioMeta = await prepareAudioAndTranscript(directJson);
  const category = detectTopicCategory(
    `${rawIde} ${audioMeta.transcriptText} ${directJson?.title || ""}`
  );
  const generated = directJson
    ? {
        title: cleanText(directJson.title || "Kalender Kerja PT AISIN INDONESIA 2027"),
        theme: resolveDefaultTheme(category),
        scenes: directJson.scenes.map((s, idx) =>
          enrichSceneSmartAuto({ ...s, id: s.id ?? idx + 1 })
        )
      }
    : await generateScenesWithGemini(
        audioMeta.transcriptText,
        audioMeta.words,
        audioMeta.durationSec,
        category
      );

  normalizeAndWriteOutput(directJson, audioMeta, category, generated);
}

main().catch((err) => {
  console.error("[FATAL] generate.mjs gagal:", err);
  process.exit(1);
});
