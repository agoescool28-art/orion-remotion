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
    [
      (process.env.GEMINI_MODEL || "").trim(),
      "gemini-2.5-flash",
      "gemini-2.5-pro",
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

// Rekap resmi Kalender Kerja PT Aisin Indonesia 2027 (total 245 hari kerja; SO di Sep & Des)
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

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function cleanText(input = "") {
  const s = String(input ?? "");
  if (/^\s*[\{\[]\s*"(?:title|scenes)"/.test(s)) return "";
  return s
    .replace(/```(?:json)?|```/gi, " ")
    .replace(
      /\{[\s\S]*?"(?:title|scenes|kpiCards|monthlyBreakdown|operationalCards)"[\s\S]*?\}/g,
      " "
    )
    .replace(/<[^>]+>/g, " ")
    .replace(/\b0\s+0\b/g, " ")
    .replace(/\bIcin\b/gi, "Aisin")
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
      /"(?:title|theme|enableAmbientBed|ambientAudioFile|smartAutoMode|fps|width|height|audioFile|durationSeconds|durationInFrames|scenes|chapterLabel|startFrame|endFrame|layoutType|archetype|cardAnimation|cameraMove|accentVariant|subtitle|narration|bullets|kpiCards|monthlyBreakdown|operationalCards|imageKeyword|mediaFile|visualData|value|label|month|days|tag|detail|badge|id)"\s*:/gi,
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
      if (typeof sc.narration === "string") parts.push(sc.narration);
      if (Array.isArray(sc.bullets)) {
        parts.push(...sc.bullets.filter((b) => typeof b === "string"));
      }
    }
  }
  return cleanText(parts.join(". "));
}

function loadTranscriptTiming() {
  if (!fs.existsSync(TIMING_JSON)) {
    return { segments: [], words: [], text: "", maxEndSec: 0 };
  }
  try {
    const raw = JSON.parse(fs.readFileSync(TIMING_JSON, "utf8"));
    const segments = Array.isArray(raw) ? raw : [];
    const words = [];
    let maxEndSec = 0;

    for (const seg of segments) {
      if (!seg || typeof seg !== "object") continue;
      const start = Number(seg.start ?? 0);
      const end = Number(seg.end ?? start);
      if (Number.isFinite(end) && end > maxEndSec) maxEndSec = end;

      if (Array.isArray(seg.words) && seg.words.length > 0) {
        for (const w of seg.words) {
          const token = cleanText(w?.w ?? w?.word ?? "");
          const t = Number(w?.t ?? w?.start ?? start);
          if (token) words.push({ word: token, start: Number.isFinite(t) ? t : start });
        }
      } else {
        const segText = cleanText(seg.text || "");
        if (segText) words.push({ word: segText, start: Number.isFinite(start) ? start : 0 });
      }
    }

    const text = cleanText(segments.map((s) => s?.text || "").join(" "));
    return { segments, words, text, maxEndSec };
  } catch (e) {
    console.warn("[TIMING WARN]", e.message);
    return { segments: [], words: [], text: "", maxEndSec: 0 };
  }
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
    /(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|grafik|per bulan|stok opname|stock opname|family day)/i.test(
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

function detectActiveMonth(text, fallbackMonth) {
  const months = [
    { month: 1, re: /\bjanuari\b/i },
    { month: 2, re: /\bfebruari\b/i },
    { month: 3, re: /\bmaret\b/i },
    { month: 4, re: /\bapril\b/i },
    { month: 5, re: /\bmei\b/i },
    { month: 6, re: /\bjuni\b/i },
    { month: 7, re: /\bjuli\b/i },
    { month: 8, re: /\bagustus\b/i },
    { month: 9, re: /\bseptember\b/i },
    { month: 10, re: /\boktober\b/i },
    { month: 11, re: /\bnovember\b/i },
    { month: 12, re: /\bdesember\b/i },
  ];
  let matched = fallbackMonth;
  for (const m of months) {
    if (m.re.test(text)) matched = m.month;
  }
  return matched;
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
        audioPath,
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
        filePath,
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
        filePath,
      ],
      { stdio: "ignore" }
    );
  }
}

function buildImprovisedScenes(
  transcriptText,
  timingSegments,
  words,
  durationSec,
  isCorporateCalendar,
  parsedJson
) {
  const jsonScenes = Array.isArray(parsedJson?.scenes) ? parsedJson.scenes : [];
  const totalFrames = Math.max(180, Math.round(durationSec * FPS));

  const targetCount =
    jsonScenes.length >= 4
      ? Math.min(14, jsonScenes.length)
      : Math.max(6, Math.min(14, Math.round(durationSec / 22)));
  const baseChunk = Math.floor(totalFrames / targetCount);

  const sentences = cleanText(transcriptText)
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);

  let prevArchetype = "";
  let kpiUsedCount = 0;
  let cursorFrame = 0;
  const scenes = [];

  for (let i = 0; i < targetCount; i++) {
    const hint = jsonScenes[i] || {};
    const durationInFrames =
      i === targetCount - 1
        ? Math.max(90, totalFrames - cursorFrame)
        : baseChunk;
    const startFrame = cursorFrame;
    const endFrame = startFrame + durationInFrames;
    cursorFrame = endFrame;

    const startSec = +(startFrame / FPS).toFixed(2);
    const endSec = +(endFrame / FPS).toFixed(2);

    const segSlice = (timingSegments || []).filter(
      (s) => Number(s.start ?? 0) >= startSec - 0.5 && Number(s.start ?? 0) < endSec
    );
    const segWords = (words || []).filter((w) => w.start >= startSec && w.start < endSec);

    const hintText = cleanText(
      [
        hint.title,
        hint.subtitle,
        hint.narration,
        Array.isArray(hint.bullets) ? hint.bullets.join(". ") : "",
      ]
        .filter(Boolean)
        .join(". ")
    );

    const segText =
      cleanText(segSlice.map((s) => s.text || "").join(" ")) ||
      cleanText(segWords.map((w) => w.word).join(" ")) ||
      hintText ||
      sentences[i % Math.max(1, sentences.length)] ||
      `Ringkasan kalender kerja segmen ${i + 1}`;

    const archetype =
      typeof hint.archetype === "string" && hint.archetype.trim()
        ? hint.archetype.trim()
        : detectIntentArchetype(segText, i, targetCount, prevArchetype, kpiUsedCount);
    if (archetype === "kpi-stagger") kpiUsedCount += 1;
    prevArchetype = archetype;

    const cardAnimation =
      hint.cardAnimation ||
      hint.visualData?.cardAnimation ||
      CARD_PRESETS[i % CARD_PRESETS.length];

    const cameraMove =
      CAMERA_MOVES[(i + seededIndex(segText, CAMERA_MOVES.length)) % CAMERA_MOVES.length];
    const accentVariant = ACCENT_VARIANTS[i % ACCENT_VARIANTS.length];

    const fallbackTitle =
      i === 0
        ? "PT AISIN INDONESIA 2027"
        : segText.split(/\s+/).slice(0, 5).join(" ").toUpperCase();

    const activeMonth = detectActiveMonth(
      `${segText} ${hintText}`,
      hint.visualData?.activeMonth
    );

    const beats = segSlice
      .filter((_, idx) => idx % 2 === 0)
      .slice(0, 4)
      .map((s) => ({
        atSec: Math.max(0, +(Number(s.start || 0) - startSec).toFixed(1)),
        focus: cleanText(s.text || "").split(/\s+/).slice(0, 3).join(" ").toUpperCase(),
      }))
      .filter((b) => b.focus.length > 0);

    const layoutType =
      archetype === "shift-matrix"
        ? "split-comparison"
        : typeof hint.layoutType === "string"
        ? hint.layoutType
        : archetype;

    const kpiCards =
      archetype === "kpi-stagger" && isCorporateCalendar
        ? Array.isArray(hint.kpiCards) && hint.kpiCards.length > 0
          ? hint.kpiCards
          : [
              { value: "365", label: "HARI" },
              { value: "18", label: "LIBUR" },
              { value: "5", label: "CUTI" },
              { value: "245", label: "HARI KERJA" },
            ]
        : undefined;

    const monthlyBreakdown =
      archetype === "bar-race" && isCorporateCalendar
        ? Array.isArray(hint.monthlyBreakdown) && hint.monthlyBreakdown.length > 0
          ? hint.monthlyBreakdown
          : DEFAULT_AISIN_MONTHLY
        : undefined;

    const operationalCards =
      archetype === "shift-matrix"
        ? Array.isArray(hint.operationalCards) && hint.operationalCards.length > 0
          ? hint.operationalCards
          : [
              { title: "SHIFT 1", detail: "Ketentuan per kelompok shift", badge: "PAGI" },
              { title: "SHIFT 2", detail: "Ketentuan per kelompok shift", badge: "SORE" },
              { title: "SHIFT 3", detail: "Ketentuan per kelompok shift", badge: "MALAM" },
            ]
        : undefined;

    const existingVisualData =
      hint.visualData && typeof hint.visualData === "object" ? hint.visualData : {};

    const visualData = {
      ...existingVisualData,
      cardAnimation,
      ...(activeMonth ? { activeMonth } : {}),
      ...(beats.length ? { beats } : {}),
      ...(monthlyBreakdown && !existingVisualData.monthlyDays
        ? { monthlyDays: monthlyBreakdown.map((m) => m.days) }
        : {}),
      ...(kpiCards && !existingVisualData.metrics
        ? {
            metrics: kpiCards.map((k) => ({
              label: k.label,
              value: Number(k.value) || 0,
            })),
          }
        : {}),
    };

    scenes.push({
      id: hint.id ?? i + 1,
      chapterLabel:
        cleanText(hint.chapterLabel || hint.badge) ||
        `CHAPTER ${String(i + 1).padStart(2, "0")}`,
      startFrame,
      endFrame,
      durationInFrames,
      durationInSeconds: +(durationInFrames / FPS).toFixed(2),
      startSec,
      endSec,
      layoutType,
      archetype,
      cardAnimation,
      cameraMove,
      accentVariant,
      accentColor: typeof hint.accentColor === "string" ? hint.accentColor : undefined,
      imageKeyword: typeof hint.imageKeyword === "string" ? hint.imageKeyword : undefined,
      mediaFile: typeof hint.mediaFile === "string" ? hint.mediaFile : undefined,
      visualData,
      title: cleanText(hint.title) || fallbackTitle || `SEGMEN ${i + 1}`,
      subtitle: cleanText(hint.subtitle || hint.narration) || segText,
      narration: cleanText(hint.narration || hint.subtitle) || segText,
      bullets: Array.isArray(hint.bullets)
        ? hint.bullets.map((b) => cleanText(b)).filter(Boolean).slice(0, 3)
        : undefined,
      kpiCards,
      monthlyBreakdown,
      operationalCards,
    });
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
    subtitle: s.subtitle,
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
        config: { responseMimeType: "application/json" },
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
            : s.bullets,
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

  const timing = loadTranscriptTiming();

  const requestedAudio = (process.env.AUDIO_FILE || "").trim();
  const candidateAudio = requestedAudio || "kalender_aii27.mp3";
  const audioPath = path.join(PUBLIC_DIR, candidateAudio);
  const hasAudioFile = fs.existsSync(audioPath);

  const rawInput =
    process.env.NARRATION_TEXT ||
    process.env.IDE_KONTEN ||
    "Kalender Kerja PT AISIN INDONESIA 2027 dengan 365 hari, 18 libur nasional, 5 cuti bersama, 245 hari kerja, Stok Opname, Family Day 3 Juli, dan pengaturan shift.";

  const { parsedJson, plainText } = parseIdeKontenPayload(rawInput);

  const envDur = parseFloat(process.env.AUDIO_DURATION_SEC || "");
  const jsonDurationSec = Array.isArray(parsedJson?.scenes)
    ? parsedJson.scenes.reduce(
        (sum, sc) => sum + (typeof sc?.durationInSeconds === "number" ? sc.durationInSeconds : 0),
        0
      )
    : 0;

  const durationSec = hasAudioFile
    ? Math.max(getAudioDurationSeconds(audioPath), timing.maxEndSec || 0)
    : Number.isFinite(envDur) && envDur > 0
    ? envDur
    : jsonDurationSec > 0
    ? jsonDurationSec
    : 216;

  const rawText =
    cleanText(
      timing.text || extractReadableTextFromJson(parsedJson) || plainText
    ) ||
    "Kalender Kerja PT AISIN INDONESIA 2027 dengan 365 hari, 18 libur nasional, 5 cuti bersama, 245 hari kerja, Stok Opname, Family Day 3 Juli, dan pengaturan shift.";

  const isCorporateCalendar =
    /(aisin|kalender\s+kerja|cuti\s+bersama|stok\s+opname|stock\s+opname|family\s+day)/i.test(
      rawText + " " + candidateAudio
    );

  const baseScenes = buildImprovisedScenes(
    rawText,
    timing.segments,
    timing.words,
    durationSec,
    isCorporateCalendar,
    parsedJson
  );
  const scenes = await refineScenesWithGemini(rawText, baseScenes, isCorporateCalendar);
  const durationInFrames = scenes.reduce((acc, sc) => acc + sc.durationInFrames, 0);

  const payload = {
    title: isCorporateCalendar
      ? "Kalender Kerja PT AISIN INDONESIA 2027"
      : "Smart Auto Motion Graphic",
    theme: "dark-glass",
    bgColor: typeof parsedJson?.bgColor === "string" ? parsedJson.bgColor : "#0A0F1C",
    accentColor: typeof parsedJson?.accentColor === "string" ? parsedJson.accentColor : "#38BDF8",
    enableAmbientBed: fs.existsSync(ambientPath),
    ambientAudioFile: "sfx/ambient_bed.wav",
    smartAutoMode: {
      enabled: true,
      antiMonotony: true,
      cameraImprovisation: true,
      safeCardBinding: true,
      transcriptSync: timing.segments.length > 0,
    },
    fps: FPS,
    width: 1080,
    height: 1920,
    audioFile: hasAudioFile ? candidateAudio : undefined,
    durationSeconds: +(durationInFrames / FPS).toFixed(2),
    durationInFrames,
    scenes,
  };

  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(payload, null, 2), "utf8");
  console.log(
    `[SMART AUTO OK] ${scenes.length} scenes, ${durationInFrames} frames, timingSegs=${timing.segments.length} -> ${OUTPUT_JSON}`
  );
}

main().catch((err) => {
  console.error("[FATAL]", err);
  process.exit(1);
});
