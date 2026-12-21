import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { GoogleGenAI } from "@google/genai";

const FPS = 30;
const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const SRC_DIR = path.join(ROOT_DIR, "src");
const OUTPUT_JSON = path.join(SRC_DIR, "materi.json");
const TIMING_JSON = path.join(PUBLIC_DIR, "transcript_timing.json");

const GEMINI_MODELS = Array.from(
  new Set(
    [(process.env.GEMINI_MODEL || "").trim(), "gemini-2.5-flash", "gemini-2.5-pro"].filter(Boolean)
  )
);

const ARCHETYPES = [
  "hero-kinetic",
  "kpi-stagger",
  "calendar-spotlight",
  "bar-race",
  "shift-matrix",
  "callout-split",
  "closing-thesis",
];

const CARD_PRESETS = [
  "scale-pop",
  "slide-in",
  "flip-card",
  "split-reveal",
  "stack-build",
  "parallax-card",
  "floating-card",
  "stagger-reveal",
  "orbit-card",
  "morph-card",
];

const CAMERA_MOVES = [
  "drift-up",
  "zoom-in-soft",
  "pan-left-subtle",
  "pan-right-subtle",
  "breath-center",
];

const ACCENT_VARIANTS = ["cyan", "amber", "emerald", "indigo"];

const DEFAULT_AISIN_MONTHLY = [
  { month: "Jan", days: 18 },
  { month: "Feb", days: 20.5 },
  { month: "Mar", days: 13.5 },
  { month: "Apr", days: 22 },
  { month: "May", days: 19.5 },
  { month: "Jun", days: 21.5 },
  { month: "Jul", days: 22, tag: "FD" },
  { month: "Aug", days: 21 },
  { month: "Sep", days: 22, tag: "SO" },
  { month: "Oct", days: 21 },
  { month: "Nov", days: 22 },
  { month: "Dec", days: 22, tag: "SO" },
];

const MONTH_PATTERNS = [
  { month: 1, name: "JAN", re: /\bjanuari\b/i },
  { month: 2, name: "FEB", re: /\bfebruari\b/i },
  { month: 3, name: "MAR", re: /\bmaret\b/i },
  { month: 4, name: "APR", re: /\bapril\b/i },
  { month: 5, name: "MEI", re: /\bmei\b/i },
  { month: 6, name: "JUN", re: /\bjuni\b/i },
  { month: 7, name: "JUL", re: /\bjuli\b/i },
  { month: 8, name: "AGU", re: /\bagustus\b/i },
  { month: 9, name: "SEP", re: /\bseptember\b/i },
  { month: 10, name: "OKT", re: /\boktober\b/i },
  { month: 11, name: "NOV", re: /\bnovember\b/i },
  { month: 12, name: "DES", re: /\bdesember\b/i },
];

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function cleanText(input = "") {
  const s = String(input ?? "");
  if (/^\s*[\{\[]\s*"(?:title|scenes)"/.test(s)) return "";
  return s
    .replace(/```(?:json)?|```/gi, " ")
    .replace(/\{[\s\S]*?"(?:title|scenes|kpiCards|monthlyBreakdown|operationalCards)"[\s\S]*?\}/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\b0\s+0\b/g, " ")
    .replace(/\b(?:Icin|Isin|Aysin)\b/gi, "Aisin")
    .replace(/["{}\[\]]/g, " ")
    .replace(/,\s*\d+\s*\.?$/g, "")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function parseIdeKontenPayload(rawInput = "") {
  const text = String(rawInput ?? "").trim();
  if (!text) return { parsedJson: null, plainText: "" };
  const candidates = [text];
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) candidates.unshift(fenceMatch[1].trim());
  for (const cand of candidates) {
    if (!cand.startsWith("{") && !cand.startsWith("[")) continue;
    try {
      const parsed = JSON.parse(cand);
      if (Array.isArray(parsed)) return { parsedJson: { scenes: parsed }, plainText: "" };
      if (parsed && typeof parsed === "object") return { parsedJson: parsed, plainText: "" };
    } catch {}
  }
  return { parsedJson: null, plainText: cleanText(text) };
}

function extractReadableTextFromJson(parsedJson) {
  if (!parsedJson || typeof parsedJson !== "object") return "";
  const parts = [];
  if (typeof parsedJson.title === "string") parts.push(parsedJson.title);
  if (Array.isArray(parsedJson.scenes)) {
    for (const sc of parsedJson.scenes) {
      if (!sc || typeof sc !== "object") continue;
      if (typeof sc.title === "string") parts.push(sc.title);
      if (typeof sc.subtitle === "string") parts.push(sc.subtitle);
      if (typeof sc.narration === "string") parts.push(sc.narration);
      if (Array.isArray(sc.bullets)) parts.push(...sc.bullets.filter((b) => typeof b === "string"));
    }
  }
  return cleanText(parts.join(". "));
}

function loadTranscriptTiming() {
  if (!fs.existsSync(TIMING_JSON)) return { segments: [], text: "", maxEndSec: 0 };
  try {
    const raw = JSON.parse(fs.readFileSync(TIMING_JSON, "utf8"));
    const segments = Array.isArray(raw) ? raw : [];
    let maxEndSec = 0;
    for (const s of segments) {
      const end = Number(s?.end ?? s?.start ?? 0);
      if (Number.isFinite(end) && end > maxEndSec) maxEndSec = end;
    }
    const text = cleanText(segments.map((s) => s?.text || "").join(" "));
    return { segments, text, maxEndSec };
  } catch (e) {
    console.warn("[TIMING WARN]", e.message);
    return { segments: [], text: "", maxEndSec: 0 };
  }
}

function getAudioDurationSeconds(audioPath) {
  try {
    const out = execFileSync(
      "ffprobe",
      ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", audioPath],
      { encoding: "utf8" }
    ).trim();
    const sec = parseFloat(out);
    if (Number.isFinite(sec) && sec > 0) return sec;
  } catch (e) {
    console.warn("[FFPROBE WARN]", e.message);
  }
  return 60;
}

function ensureAmbientBedWav(filePath) {
  ensureDir(path.dirname(filePath));
  if (fs.existsSync(filePath) && fs.statSync(filePath).size > 1024) return;
  try {
    execFileSync(
      "ffmpeg",
      [
        "-y", "-f", "lavfi", "-i", "sine=frequency=110:sample_rate=44100:duration=12",
        "-f", "lavfi", "-i", "sine=frequency=165:sample_rate=44100:duration=12",
        "-filter_complex", "[0:a]volume=0.04[a];[1:a]volume=0.025[b];[a][b]amix=inputs=2:duration=shortest",
        "-c:a", "pcm_s16le", filePath,
      ],
      { stdio: "ignore" }
    );
  } catch {}
}

function detectIntentArchetype(text, idx, total, prevArchetype, kpiUsedCount) {
  const t = text.toLowerCase();
  let candidate = "callout-split";
  if (idx === 0) candidate = "hero-kinetic";
  else if (idx === total - 1) candidate = "closing-thesis";
  else if (kpiUsedCount < 1 && /(365|245|18|5|ringkasan tahunan)/i.test(t)) candidate = "kpi-stagger";
  else if (/(daftar hari kerja|per bulan|grafik|distribusi)/i.test(t)) candidate = "bar-race";
  else if (/(shift|operasional|ganti hari|cut-off)/i.test(t)) candidate = "shift-matrix";
  else if (/(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)/i.test(t)) {
    candidate = "calendar-spotlight";
  } else {
    const pool = ARCHETYPES.filter((a) => a !== "hero-kinetic" && a !== "closing-thesis" && a !== "kpi-stagger");
    candidate = pool[idx % pool.length];
  }
  if (candidate === prevArchetype) {
    const pool = ARCHETYPES.filter((a) => a !== prevArchetype && a !== "kpi-stagger");
    candidate = pool[idx % pool.length] || "callout-split";
  }
  return candidate;
}

function buildCuesForScene(segSlice, startSec, archetype) {
  const cues = [];
  for (const seg of segSlice) {
    const text = cleanText(seg?.text || "");
    if (!text) continue;
    const relSec = Math.max(0, +(Number(seg.start || 0) - startSec).toFixed(1));
    const foundMonth = MONTH_PATTERNS.find((m) => m.re.test(text));
    if (foundMonth) {
      cues.push({
        atSec: relSec,
        type: archetype === "bar-race" ? "bar" : "month",
        target: foundMonth.month,
        label: foundMonth.name,
      });
    } else if (/family day/i.test(text)) {
      cues.push({ atSec: relSec, type: "date", target: "3 JUL", label: "Family Day" });
    } else if (/stock opname|stok opname/i.test(text)) {
      cues.push({ atSec: relSec, type: "date", target: "SO", label: "Stock Opname" });
    }
    if (cues.length >= 6) break;
  }
  return cues;
}

function buildImprovisedScenes(transcriptText, timingSegments, durationSec, isCorporateCalendar, parsedJson) {
  const jsonScenes = Array.isArray(parsedJson?.scenes) ? parsedJson.scenes : [];
  const totalFrames = Math.max(180, Math.round(durationSec * FPS));
  const targetCount =
    jsonScenes.length >= 4 ? Math.min(12, jsonScenes.length) : Math.max(7, Math.min(10, Math.round(durationSec / 24)));
  const baseChunk = Math.floor(totalFrames / targetCount);

  let prevArchetype = "";
  let prevPreset = "";
  let kpiUsedCount = 0;
  let cursorFrame = 0;
  const scenes = [];

  for (let i = 0; i < targetCount; i++) {
    const hint = jsonScenes[i] || {};
    const durationInFrames = i === targetCount - 1 ? Math.max(90, totalFrames - cursorFrame) : baseChunk;
    const startFrame = cursorFrame;
    const endFrame = startFrame + durationInFrames;
    cursorFrame = endFrame;

    const startSec = +(startFrame / FPS).toFixed(2);
    const endSec = +(endFrame / FPS).toFixed(2);

    const segSlice = timingSegments.filter(
      (s) => Number(s.start ?? 0) >= startSec - 0.5 && Number(s.start ?? 0) < endSec
    );
    const segText =
      cleanText(segSlice.map((s) => s.text || "").join(" ")) ||
      cleanText(hint.narration || hint.subtitle || hint.title || "") ||
      transcriptText.slice(0, 120);

    const archetype =
      typeof hint.archetype === "string" && hint.archetype.trim()
        ? hint.archetype.trim()
        : detectIntentArchetype(segText, i, targetCount, prevArchetype, kpiUsedCount);
    if (archetype === "kpi-stagger") kpiUsedCount += 1;
    prevArchetype = archetype;

    let cardAnimation = hint.cardAnimation || CARD_PRESETS[i % CARD_PRESETS.length];
    if (cardAnimation === prevPreset) {
      cardAnimation = CARD_PRESETS[(i + 1) % CARD_PRESETS.length];
    }
    prevPreset = cardAnimation;

    const cues = buildCuesForScene(segSlice, startSec, archetype);
    const activeMonth = cues.find((c) => typeof c.target === "number")?.target;

    const layoutType =
      archetype === "shift-matrix"
        ? "split-comparison"
        : archetype === "bar-race" || archetype === "closing-thesis"
        ? "cycle-loop"
        : archetype === "kpi-stagger"
        ? "metric-chart"
        : "bullet-cards";

    const operationalCards =
      archetype === "shift-matrix"
        ? [
            { title: "NS & S1", detail: "Koordinasi pergantian shift & handover", badge: "SHIFT" },
            { title: "S2 & S3", detail: "Kepatuhan jadwal grup & lembur", badge: "GRUP" },
            { title: "CUT-OFF SO", detail: "Penutupan stok opname sesuai jadwal", badge: "OPNAME" },
          ]
        : undefined;

    const visualData = {
      ...(hint.visualData || {}),
      cardAnimation,
      ...(activeMonth ? { activeMonth } : {}),
      cues,
      enableConveyor: i === 0 || i === targetCount - 1,
      calendarData: {
        totalDays: 365,
        holidays: 18,
        collectiveLeaves: 5,
        workingDays: 245,
        monthlyDays: DEFAULT_AISIN_MONTHLY.map((m) => m.days),
        highlights: [
          { month: 7, day: 3, label: "Family Day", tag: "FD" },
          { month: 9, label: "Stock Opname", tag: "SO" },
          { month: 12, label: "Stock Opname", tag: "SO" },
        ],
        shiftRules: operationalCards?.map((c) => ({
          group: c.title,
          window: c.badge,
          note: c.detail,
        })),
        ...(hint.visualData?.calendarData || {}),
      },
    };

    scenes.push({
      id: hint.id ?? i + 1,
      chapterLabel: cleanText(hint.chapterLabel || hint.badge) || `CHAPTER ${String(i + 1).padStart(2, "0")}`,
      startFrame,
      endFrame,
      durationInFrames,
      durationInSeconds: +(durationInFrames / FPS).toFixed(2),
      startSec,
      endSec,
      layoutType,
      archetype,
      cardAnimation,
      cameraMove: CAMERA_MOVES[i % CAMERA_MOVES.length],
      accentVariant: ACCENT_VARIANTS[i % ACCENT_VARIANTS.length],
      cues,
      calendarData: visualData.calendarData,
      visualData,
      title: cleanText(hint.title) || (i === 0 ? "PT AISIN INDONESIA 2027" : segText.split(/\s+/).slice(0, 5).join(" ").toUpperCase()),
      subtitle: segText,
      narration: segText,
      kpiCards:
        archetype === "kpi-stagger" && isCorporateCalendar
          ? [
              { value: "365", label: "HARI" },
              { value: "18", label: "LIBUR" },
              { value: "5", label: "CUTI" },
              { value: "245", label: "HARI KERJA" },
            ]
          : undefined,
      monthlyBreakdown: archetype === "bar-race" && isCorporateCalendar ? DEFAULT_AISIN_MONTHLY : undefined,
      operationalCards,
    });
  }

  return scenes;
}

async function refineScenesWithGemini(transcriptText, scenes, isCorporateCalendar) {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return scenes;
  const ai = new GoogleGenAI({ apiKey });
  const compactInput = scenes.map((s) => ({ id: s.id, archetype: s.archetype, subtitle: s.subtitle }));

  const prompt = `
Kamu adalah Motion Director profesional.
Perkaya judul singkat (maks 5 kata) dan chapterLabel untuk tiap scene tanpa mengubah id, archetype, layoutType, cardAnimation, cues, atau calendarData.
Konteks: ${isCorporateCalendar ? "Kalender Kerja PT AISIN INDONESIA 2027" : "Motion Graphic"}.
Kembalikan JSON {"scenes":[{"id":1,"chapterLabel":"...","title":"..."}]}.
Data: ${JSON.stringify(compactInput)}
Naskah: ${transcriptText.slice(0, 2200)}
`;

  for (const model of GEMINI_MODELS) {
    try {
      const resp = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: "application/json" },
      });
      const parsed = JSON.parse(resp.text || "{}");
      if (!Array.isArray(parsed.scenes)) continue;
      const mapById = new Map(parsed.scenes.map((x) => [Number(x.id), x]));
      return scenes.map((s) => {
        const patch = mapById.get(Number(s.id));
        if (!patch) return s;
        return {
          ...s,
          chapterLabel: cleanText(patch.chapterLabel || s.chapterLabel),
          title: cleanText(patch.title || s.title) || s.title,
        };
      });
    } catch (e) {
      console.warn(`[GEMINI WARN] ${model}:`, e.message);
    }
  }
  return scenes;
}

async function main() {
  ensureDir(SRC_DIR);
  const ambientPath = path.join(PUBLIC_DIR, "sfx", "ambient_bed.wav");
  ensureAmbientBedWav(ambientPath);

  const timing = loadTranscriptTiming();
  const requestedAudio = (process.env.AUDIO_FILE || "").trim();
  const candidateAudio = requestedAudio || "Kalender_Kerja_AII_2027_v2.mp4";
  const audioPath = path.join(PUBLIC_DIR, candidateAudio);
  const hasAudioFile = fs.existsSync(audioPath);

  const rawInput = process.env.NARRATION_TEXT || process.env.IDE_KONTEN || "";
  const { parsedJson, plainText } = parseIdeKontenPayload(rawInput);

  const durationSec = hasAudioFile
    ? Math.max(getAudioDurationSeconds(audioPath), timing.maxEndSec || 0)
    : Math.max(timing.maxEndSec || 0, 215.7);

  const rawText =
    cleanText(timing.text || extractReadableTextFromJson(parsedJson) || plainText) ||
    "Kalender Kerja PT AISIN INDONESIA 2027 dengan 365 hari, 18 libur nasional, 5 cuti bersama, 245 hari kerja.";

  const isCorporateCalendar = /(aisin|kalender\s+kerja|cuti\s+bersama|stok\s+opname|family\s+day)/i.test(
    rawText + " " + candidateAudio
  );

  const baseScenes = buildImprovisedScenes(
    rawText,
    timing.segments,
    durationSec,
    isCorporateCalendar,
    parsedJson
  );
  const scenes = await refineScenesWithGemini(rawText, baseScenes, isCorporateCalendar);
  const durationInFrames = scenes.reduce((acc, sc) => acc + sc.durationInFrames, 0);

  const payload = {
    title: isCorporateCalendar ? "Kalender Kerja PT AISIN INDONESIA 2027" : "Smart Auto Motion Graphic",
    theme: "dark-glass",
    bgColor: typeof parsedJson?.bgColor === "string" ? parsedJson.bgColor : "#0A0F1C",
    accentColor: typeof parsedJson?.accentColor === "string" ? parsedJson.accentColor : "#38BDF8",
    enableAmbientBed: fs.existsSync(ambientPath),
    ambientAudioFile: "sfx/ambient_bed.wav",
    fps: FPS,
    width: 1080,
    height: 1920,
    audioFile: hasAudioFile ? candidateAudio : undefined,
    durationSeconds: +(durationInFrames / FPS).toFixed(2),
    durationInFrames,
    scenes,
  };

  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(payload, null, 2), "utf8");
  console.log(`[CUES SYNC OK] ${scenes.length} scenes, ${durationInFrames} frames -> ${OUTPUT_JSON}`);
}

main().catch((err) => {
  console.error("[FATAL]", err);
  process.exit(1);
});
