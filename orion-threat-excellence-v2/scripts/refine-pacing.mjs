import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const SRC_MANIFEST = path.join(ROOT, "src", "materi.json");
const LOCK_PATH = path.join(ROOT, "release", "materi.lock.json");
const TIMING_PATH = path.join(ROOT, "public", "transcript_timing.json");

const FALLBACK_PLAN = [
  { archetype: "hero-kinetic", layoutType: "bullet-cards", chapterLabel: "CHAPTER 01" },
  { archetype: "kpi-stagger", layoutType: "metric-chart", chapterLabel: "CHAPTER 02" },
  { archetype: "calendar-spotlight", layoutType: "bullet-cards", chapterLabel: "CHAPTER 03" },
  { archetype: "callout-split", layoutType: "bullet-cards", chapterLabel: "CHAPTER 04" },
  { archetype: "shift-matrix", layoutType: "split-comparison", chapterLabel: "CHAPTER 05" },
  { archetype: "bar-race", layoutType: "cycle-loop", chapterLabel: "CHAPTER 06" },
  { archetype: "closing-thesis", layoutType: "cycle-loop", chapterLabel: "CHAPTER 07" },
];

function cleanCaption(text = "") {
  return String(text)
    .replace(/\b(?:Icin|Isin|Aysin)\b/gi, "Aisin")
    .replace(/\s+/g, " ")
    .trim();
}

function toShortCaption(text = "", maxLen = 115) {
  const cleaned = cleanCaption(text);
  if (cleaned.length <= maxLen) return cleaned;
  const sentences = cleaned.split(/(?<=[.!?])\s+/);
  const picked = [];
  for (const s of sentences) {
    const candidate = [...picked, s].join(" ");
    if (candidate.length > maxLen && picked.length > 0) break;
    picked.push(s);
  }
  const out = picked.join(" ") || cleaned.slice(0, maxLen - 1);
  return out.length > maxLen ? `${out.slice(0, maxLen - 3).trim()}...` : out;
}

function findAnchorSec(segments, regex, fallbackSec) {
  const hit = segments.find((seg) => regex.test(String(seg?.text || "")));
  return hit && Number.isFinite(Number(hit.start)) ? Number(hit.start) : fallbackSec;
}

function getAudioDurationSec(audioFile) {
  if (!audioFile) return null;
  const fullPath = path.join(ROOT, "public", audioFile);
  if (!fs.existsSync(fullPath)) return null;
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
        fullPath,
      ],
      { encoding: "utf8" }
    ).trim();
    const sec = Number.parseFloat(out);
    return Number.isFinite(sec) && sec > 0 ? sec : null;
  } catch {
    return null;
  }
}

function ensureMinimumScenes(scenes, minCount = 7) {
  const list = [...scenes];
  let i = 0;
  while (list.length < minCount) {
    const base = list[i % list.length] || {};
    const plan = FALLBACK_PLAN[list.length % FALLBACK_PLAN.length];
    list.push({
      ...base,
      id: list.length + 1,
      chapterLabel: plan.chapterLabel,
      archetype: plan.archetype,
      layoutType: plan.layoutType,
    });
    i += 1;
  }
  return list;
}

function main() {
  if (!fs.existsSync(SRC_MANIFEST)) {
    console.error("[PACING FAIL] src/materi.json tidak ditemukan.");
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(SRC_MANIFEST, "utf8"));
  const fps = Math.max(1, Number(manifest.fps || 30));

  const segments = fs.existsSync(TIMING_PATH)
    ? JSON.parse(fs.readFileSync(TIMING_PATH, "utf8"))
    : [];
  const timingMaxSec = Array.isArray(segments)
    ? segments.reduce((max, s) => Math.max(max, Number(s?.end ?? s?.start ?? 0) || 0), 0)
    : 0;

  const audioSec = getAudioDurationSec(manifest.audioFile);
  const totalSec = Math.max(
    10,
    audioSec ?? (timingMaxSec > 0 ? timingMaxSec : Number(manifest.durationSeconds || 213.79))
  );

  const tQ1 = findAnchorSec(segments, /\bjanuari\b/i, totalSec * 0.12);
  const tQ2 = findAnchorSec(segments, /\bapril\b/i, totalSec * 0.29);
  const tQ3 = findAnchorSec(segments, /\bjuli\b|family day/i, totalSec * 0.45);
  const tQ4 = findAnchorSec(segments, /\boktober\b/i, totalSec * 0.62);
  const tRecap = findAnchorSec(segments, /daftar hari kerja|per bulan|rekap/i, totalSec * 0.74);
  const tClosing = findAnchorSec(segments, /satu tahun|penutup|acuan resmi/i, totalSec * 0.88);

  const rawScenes = Array.isArray(manifest.scenes) ? manifest.scenes : [];
  const scenes = ensureMinimumScenes(rawScenes, 7);

  const cuts = [0, tQ1, tQ2, tQ3, tQ4, tRecap, tClosing, totalSec]
    .map((v) => Math.max(0, Math.min(totalSec, Number(v) || 0)))
    .sort((a, b) => a - b);

  const targetCount = Math.min(scenes.length, cuts.length - 1);
  const totalFrames = Math.max(fps * targetCount * 4, Math.round(totalSec * fps));
  const minSceneFrames = fps * 4;

  const refined = [];
  let cursorFrame = 0;

  for (let idx = 0; idx < targetCount; idx++) {
    const sc = scenes[idx];
    const remainingScenes = targetCount - idx - 1;
    const maxAllowedEnd = totalFrames - remainingScenes * minSceneFrames;

    let endFrame;
    if (idx === targetCount - 1) {
      endFrame = totalFrames;
    } else {
      const targetEndFrame = Math.round(cuts[idx + 1] * fps);
      endFrame = Math.max(cursorFrame + minSceneFrames, Math.min(targetEndFrame, maxAllowedEnd));
    }

    const durationInFrames = Math.max(minSceneFrames, endFrame - cursorFrame);
    const startSec = +(cursorFrame / fps).toFixed(2);
    const endSec = +((cursorFrame + durationInFrames) / fps).toFixed(2);
    const durSec = +(durationInFrames / fps).toFixed(2);

    const slice = Array.isArray(segments)
      ? segments.filter((s) => Number(s.start ?? 0) >= startSec && Number(s.start ?? 0) < endSec)
      : [];
    const sliceText = cleanCaption(slice.map((s) => s.text || "").join(" "));

    const cues = slice
      .filter((_, i) => i % 3 === 0)
      .slice(0, 5)
      .map((s) => ({
        atSec: Math.max(0, +(Number(s.start || 0) - startSec).toFixed(1)),
        type: "focus",
        label: cleanCaption(s.text || "").split(/\s+/).slice(0, 3).join(" ").toUpperCase(),
      }))
      .filter((c) => c.label.length > 0);

    const shortCaption = toShortCaption(sliceText || sc.subtitle || sc.narration || "");

    refined.push({
      ...sc,
      startSec,
      endSec,
      durationInSeconds: durSec,
      startFrame: cursorFrame,
      endFrame: cursorFrame + durationInFrames,
      durationInFrames,
      subtitle: shortCaption,
      narration: shortCaption,
      cues: cues.length > 0 ? cues : sc.cues,
      visualData: {
        ...(sc.visualData || {}),
        cues: cues.length > 0 ? cues : sc.visualData?.cues,
      },
    });

    cursorFrame += durationInFrames;
  }

  const finalFrames = refined.reduce((acc, s) => acc + s.durationInFrames, 0);
  const updated = {
    ...manifest,
    fps,
    scenes: refined,
    durationInFrames: finalFrames,
    durationSeconds: +(finalFrames / fps).toFixed(2),
  };

  fs.writeFileSync(SRC_MANIFEST, JSON.stringify(updated, null, 2), "utf8");

  if (fs.existsSync(LOCK_PATH)) {
    const lock = JSON.parse(fs.readFileSync(LOCK_PATH, "utf8"));
    lock.pacingRefinedAt = new Date().toISOString();
    lock.fps = fps;
    lock.width = updated.width || lock.width || 1080;
    lock.height = updated.height || lock.height || 1920;
    lock.audioFile = updated.audioFile || lock.audioFile;
    lock.manifest = updated;
    fs.writeFileSync(LOCK_PATH, JSON.stringify(lock, null, 2), "utf8");
  }

  console.log(
    `[PACING OK] ${refined.length} scenes diselaraskan ke ${updated.durationSeconds}s (${finalFrames} frames).`
  );
}

main();
