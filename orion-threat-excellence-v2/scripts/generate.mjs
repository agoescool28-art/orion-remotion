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

const ARCHETYPES = [
  "hero-kinetic",
  "kpi-stagger",
  "calendar-spotlight",
  "bar-race",
  "shift-matrix",
  "callout-split",
  "closing-thesis"
];

const CAMERA_MOVES = [
  "drift-up",
  "zoom-in-soft",
  "pan-left-subtle",
  "pan-right-subtle",
  "breath-center"
];

const ACCENT_VARIANTS = ["cyan", "amber", "emerald", "indigo"];

const DEFAULT_AISIN_MONTHLY = [
  { month: "Jan", days: 18 },
  { month: "Feb", days: 20.5 },
  { month: "Mar", days: 21, tag: "SO" },
  { month: "Apr", days: 20 },
  { month: "May", days: 19 },
  { month: "Jun", days: 20, tag: "SO" },
  { month: "Jul", days: 21, tag: "FD" },
  { month: "Aug", days: 21 },
  { month: "Sep", days: 21, tag: "SO" },
  { month: "Oct", days: 21 },
  { month: "Nov", days: 21 },
  { month: "Dec", days: 21, tag: "SO" }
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
      if (Array.isArray(parsed)) {
        return { parsedJson: { scenes: parsed }, plainText: "" };
      }
      if (parsed && typeof parsed === "object") {
        return { parsedJson: parsed, plainText: "" };
      }
    } catch {
      // Lanjut ke fallback pembersihan teks
    }
  }

  const stripped = text
    .replace(/```(?:json)?|```/gi, " ")
    .replace(
      /"(?:title|theme|enableAmbientBed|ambientAudioFile|smartAutoMode|fps|width|height|audioFile|durationSeconds|durationInFrames|scenes|chapterLabel|startFrame|endFrame|layoutType|archetype|cameraMove|accentVariant|subtitle|bullets|kpiCards|monthlyBreakdown|operationalCards|value|label|month|days|tag|detail|badge|id)"\s*:/gi,
      " "
    )
    .replace(/[{}\[\]"]/g, " ")
    .replace(/\b0\s+0\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return { parsedJson: null, plainText: stripped };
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
      if (Array.isArray(sc.bullets)) {
        parts.push(...sc.bullets.filter((b) => typeof b === "string"));
      }
    }
  }
  return cleanText(parts.join(". "));
}

function seededIndex(seedStr, modulo) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % modulo;
}

function detectIntentArchetype(text, idx, total, prevArchetype, kpiUsedCount = 0) {
  const t = text.toLowerCase();
  let candidate = "callout-split";

  if (idx === 0) {
    candidate = "hero-kinetic";
  } else if (idx === total - 1) {
    candidate = "closing-thesis";
  } else if (
    kpiUsedCount < 2 &&
    /(365|245|18|5|libur|cuti|hari kerja|ringkasan|total)/i.test(t)
  ) {
    candidate = "kpi-stagger";
  } else if (
    /(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|grafik|per bulan|stock opname|family day)/i.test(
      t
    )
  ) {
    candidate = idx % 2 === 0 ? "bar-race" : "calendar-spotlight";
  } else if (/(shift|operasional|jam kerja|lembur|ganti shift|produksi)/i.test(t)) {
    candidate = "shift-matrix";
  } else {
    const pool = ARCHETYPES.filter(
      (a) => a !== "hero-kinetic" && a !== "closing-thesis" && a !== "kpi-stagger"
    );
    candidate = pool[idx % pool.length];
  }

  if (candidate === prevArchetype) {
    const pool = ARCHETYPES.filter((a) => a !== prevArchetype && a !== "kpi-stagger");
    candidate = pool[idx % pool.length] || "callout-split";
  }
  return candidate;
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
  } catch (e) {
    console.warn("[FFPROBE WARN]", e.message);
  }
  return 60;
}

function ensureAmbientBedWav(filePath) {
  ensureDir(path.dirname(filePath));
  if (fs.existsSync(filePath) && fs.statSync(filePath).size > 1024) {
    return;
  }
  try {
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-f",
        "lavfi",
        "-i",
        "sine=frequency=110:sample_rate=44100:duration=12",
        "-f",
        "lavfi",
        "-i",
        "sine=frequency=165:sample_rate=44100:duration=12",
        "-filter_complex",
        "[0:a]volume=0.04,afade=t=in:st=0:d=2,afade=t=out:st=9:d=3[a];[1:a]volume=0.025,afade=t=in:st=0:d=2,afade=t=out:st=9:d=3[b];[a][b]amix=inputs=2:duration=shortest,pan=stereo|c0=c0|c1=c1",
        "-c:a",
        "pcm_s16le",
        filePath
      ],
      { stdio: "ignore" }
    );
  } catch {
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-f",
        "lavfi",
        "-i",
        "anullsrc=r=44100:cl=stereo",
        "-t",
        "12",
        "-c:a",
        "pcm_s16le",
        filePath
      ],
      { stdio: "ignore" }
    );
  }
}

function buildImprovisedScenes(
  transcriptText,
  words,
  durationSec,
  isCorporateCalendar,
  parsedJson
) {
  const totalFrames = Math.max(180, Math.round(durationSec * FPS));
  const jsonScenes = Array.isArray(parsedJson?.scenes) ? parsedJson.scenes : [];
  const targetCount =
    jsonScenes.length >= 4
      ? Math.min(14, jsonScenes.length)
      : Math.max(6, Math.min(14, Math.round(durationSec / 18)));
  const baseChunk = Math.floor(totalFrames / targetCount);

  const sentences = cleanText(transcriptText)
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);

  let prevArchetype = "";
  let kpiUsedCount = 0;
  const scenes = [];

  for (let i = 0; i < targetCount; i++) {
    const startFrame = i * baseChunk;
    const endFrame = i === targetCount - 1 ? totalFrames : (i + 1) * baseChunk;
    const durationInFrames = Math.max(90, endFrame - startFrame);

    const startSec = +(startFrame / FPS).toFixed(2);
    const endSec = +(endFrame / FPS).toFixed(2);

    const segWords = (words || []).filter(
      (w) => w.start >= startSec && w.start < endSec
    );
    const hint = jsonScenes[i] || {};
    const hintText = cleanText(
      [
        hint.title,
        hint.subtitle,
        Array.isArray(hint.bullets) ? hint.bullets.join(". ") : ""
      ]
        .filter(Boolean)
        .join(". ")
    );

    const segText =
      cleanText(segWords.map((w) => w.word).join(" ")) ||
      hintText ||
      sentences[i % Math.max(1, sentences.length)] ||
      `Ringkasan kalender kerja segmen ${i + 1}`;

    const archetype = detectIntentArchetype(
      segText,
      i,
      targetCount,
      prevArchetype,
      kpiUsedCount
    );
    if (archetype === "kpi-stagger") kpiUsedCount += 1;
    prevArchetype = archetype;

    const cameraMove =
      CAMERA_MOVES[(i + seededIndex(segText, CAMERA_MOVES.length)) % CAMERA_MOVES.length];
    const accentVariant = ACCENT_VARIANTS[i % ACCENT_VARIANTS.length];

    const fallbackTitle =
      i === 0
        ? "PT AISIN INDONESIA 2027"
        : segText.split(/\s+/).slice(0, 5).join(" ").toUpperCase();

    const scene = {
      id: i + 1,
      chapterLabel: cleanText(hint.chapterLabel) || `CHAPTER ${String(i + 1).padStart(2, "0")}`,
      startFrame,
      endFrame,
      durationInFrames,
      startSec,
      endSec,
      layoutType: archetype,
      archetype,
      cameraMove,
      accentVariant,
      title: cleanText(hint.title) || fallbackTitle || `SEGMEN ${i + 1}`,
      subtitle: cleanText(hint.subtitle) || segText,
      bullets: Array.isArray(hint.bullets)
        ? hint.bullets.map((b) => cleanText(b)).filter(Boolean).slice(0, 3)
        : undefined,
      kpiCards:
        archetype === "kpi-stagger" && isCorporateCalendar
          ? Array.isArray(hint.kpiCards) && hint.kpiCards.length > 0
            ? hint.kpiCards
            : [
                { value: "365", label: "HARI" },
                { value: "18", label: "LIBUR" },
                { value: "5", label: "CUTI" },
                { value: "245", label: "HARI KERJA" }
              ]
          : undefined,
      monthlyBreakdown:
        archetype === "bar-race" && isCorporateCalendar
          ? Array.isArray(hint.monthlyBreakdown) && hint.monthlyBreakdown.length > 0
            ? hint.monthlyBreakdown
            : DEFAULT_AISIN_MONTHLY
          : undefined,
      operationalCards:
        archetype === "shift-matrix"
          ? Array.isArray(hint.operationalCards) && hint.operationalCards.length > 0
            ? hint.operationalCards
            : [
                { title: "SHIFT 1", detail: "07:15 – 16:00 WIB", badge: "PAGI" },
                { title: "SHIFT 2", detail: "16:00 – 00:30 WIB", badge: "SORE" },
                { title: "SHIFT 3", detail: "00:30 – 07:15 WIB", badge: "MALAM" }
              ]
          : undefined
    };

    scenes.push(scene);
  }

  return scenes;
}

async function refineScenesWithGemini(transcriptText, scenes, isCorporateCalendar) {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) return scenes;

  const ai = new GoogleGenAI({ apiKey });
  const compactInput = scenes.map((s) => ({
    id: s.id,
    archetype: s.archetype,
    subtitle: s.subtitle
  }));

  const prompt = `
Kamu adalah Motion Director profesional gaya Claude.
Perkaya judul singkat (maks 5 kata), kicker/chapterLabel, dan 2-3 bullet poin padat untuk tiap scene berikut tanpa mengubah id, startFrame, endFrame, atau durationInFrames.
Konteks: ${isCorporateCalendar ? "Kalender Kerja PT AISIN INDONESIA 2027" : "Motion Graphic Edukasi"}.
Kembalikan JSON {"scenes":[{"id":1,"chapterLabel":"...","title":"...","bullets":["..."]}]}.
Data: ${JSON.stringify(compactInput)}
Naskah: ${transcriptText.slice(0, 2500)}
`;

  for (const model of GEMINI_MODELS) {
    try {
      const resp = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });
      const parsed = JSON.parse(resp.text || "{}");
      if (!Array.isArray(parsed.scenes)) continue;

      const mapById = new Map(parsed.scenes.map((x) => [Number(x.id), x]));
      return scenes.map((s) => {
        const patch = mapById.get(Number(s.id));
        if (!patch) return s;
        const nextTitle = cleanText(patch.title || "");
        const nextSubtitle = cleanText(patch.subtitle || "");
        return {
          ...s,
          chapterLabel: cleanText(patch.chapterLabel || s.chapterLabel),
          title: nextTitle || s.title,
          subtitle: nextSubtitle || s.subtitle,
          bullets: Array.isArray(patch.bullets)
            ? patch.bullets.map((b) => cleanText(b)).filter(Boolean).slice(0, 3)
            : s.bullets
        };
      });
    } catch (e) {
      console.warn(`[GEMINI IMPROVISE WARN] ${model}:`, e.message);
    }
  }

  return scenes;
}

async function main() {
  ensureDir(SRC_DIR);
  const ambientPath = path.join(PUBLIC_DIR, "sfx", "ambient_bed.wav");
  ensureAmbientBedWav(ambientPath);

  const audioFile = (process.env.AUDIO_FILE || "kalender_aii27.mp3").trim();
  const audioPath = path.join(PUBLIC_DIR, audioFile);
  const durationSec = fs.existsSync(audioPath)
    ? getAudioDurationSeconds(audioPath)
    : 213.8;

  const rawInput =
    process.env.NARRATION_TEXT ||
    process.env.IDE_KONTEN ||
    "Kalender Kerja PT AISIN INDONESIA 2027 dengan 365 hari, 18 libur nasional, 5 cuti bersama, 245 hari kerja, Stock Opname, Family Day 3 Juli, dan pengaturan shift.";

  const { parsedJson, plainText } = parseIdeKontenPayload(rawInput);
  const rawText =
    cleanText(extractReadableTextFromJson(parsedJson) || plainText) ||
    "Kalender Kerja PT AISIN INDONESIA 2027 dengan 365 hari, 18 libur nasional, 5 cuti bersama, 245 hari kerja, Stock Opname, Family Day 3 Juli, dan pengaturan shift.";

  const isCorporateCalendar =
    /(aisin|kalender\s+kerja|cuti\s+bersama|stock\s+opname|family\s+day)/i.test(
      rawText + " " + audioFile
    );

  const baseScenes = buildImprovisedScenes(
    rawText,
    [],
    durationSec,
    isCorporateCalendar,
    parsedJson
  );
  const scenes = await refineScenesWithGemini(rawText, baseScenes, isCorporateCalendar);
  const durationInFrames = Math.max(180, Math.round(durationSec * FPS));

  const payload = {
    title: isCorporateCalendar
      ? "Kalender Kerja PT AISIN INDONESIA 2027"
      : "Smart Auto Motion Graphic",
    theme: "claude-blueprint",
    enableAmbientBed: fs.existsSync(ambientPath),
    ambientAudioFile: "sfx/ambient_bed.wav",
    smartAutoMode: {
      enabled: true,
      antiMonotony: true,
      cameraImprovisation: true,
      safeCardBinding: true
    },
    fps: FPS,
    width: 1080,
    height: 1920,
    audioFile,
    durationSeconds: +durationSec.toFixed(2),
    durationInFrames,
    scenes
  };

  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(payload, null, 2), "utf8");
  console.log(
    `[SMART AUTO OK] ${scenes.length} scenes, ${durationInFrames} frames -> ${OUTPUT_JSON}`
  );
}

main().catch((err) => {
  console.error("[FATAL]", err);
  process.exit(1);
});
