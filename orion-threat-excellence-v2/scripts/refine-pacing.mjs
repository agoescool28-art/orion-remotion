import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SRC_MANIFEST = path.join(ROOT, "src", "materi.json");
const LOCK_PATH = path.join(ROOT, "release", "materi.lock.json");
const TIMING_PATH = path.join(ROOT, "public", "transcript_timing.json");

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
function ensureMinimumScenes(scenes, minCount = 7) {
  const list = [...scenes];
  const fallbackPlan = [
    { archetype: "hero-kinetic", layoutType: "bullet-cards", chapterLabel: "CHAPTER 01" },
    { archetype: "kpi-stagger", layoutType: "metric-chart", chapterLabel: "CHAPTER 02" },
    { archetype: "calendar-spotlight", layoutType: "bullet-cards", chapterLabel: "CHAPTER 03" },
    { archetype: "callout-split", layoutType: "bullet-cards", chapterLabel: "CHAPTER 04" },
    { archetype: "shift-matrix", layoutType: "split-comparison", chapterLabel: "CHAPTER 05" },
    { archetype: "bar-race", layoutType: "cycle-loop", chapterLabel: "CHAPTER 06" },
    { archetype: "closing-thesis", layoutType: "cycle-loop", chapterLabel: "CHAPTER 07" },
  ];

  let i = 0;
  while (list.length < minCount) {
    const base = list[i % list.length] || {};
    const plan = fallbackPlan[list.length % fallbackPlan.length];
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
  const fps = Number(manifest.fps || 30);
  const totalSec = Number(manifest.durationSeconds || 215.7);

  const segments = fs.existsSync(TIMING_PATH)
    ? JSON.parse(fs.readFileSync(TIMING_PATH, "utf8"))
    : [];

  // Anchor waktu berbasis transkrip agar rekap bulanan tidak tertelan segmen shift
  const tQ1 = findAnchorSec(segments, /\bjanuari\b/i, 25);
  const tQ2 = findAnchorSec(segments, /\bapril\b/i, 62);
  const tQ3 = findAnchorSec(segments, /\bjuli\b|family day/i, 98);
  const tQ4 = findAnchorSec(segments, /\boktober\b/i, 134);
  const tShift = findAnchorSec(segments, /\bshift\b|ganti hari|cut-off/i, 140);
  const tRecap = findAnchorSec(segments, /daftar hari kerja|per bulan|rekap/i, 160);
  const tClosing = findAnchorSec(segments, /satu tahun|penutup|acuan resmi/i, 191);

  const scenes = Array.isArray(manifest.scenes) ? manifest.scenes : [];
  const cuts = [0, tQ1, tQ2, tQ3, tQ4, tRecap, tClosing, totalSec]
    .map((v) => Math.max(0, Math.min(totalSec, Number(v) || 0)))
    .sort((a, b) => a - b);

  // Pastikan tiap bab punya durasi minimal 10 detik bila slot mencukupi
  const targetCount = Math.min(scenes.length, cuts.length - 1);
  const refined = scenes.slice(0, targetCount).map((sc, idx) => {
    const startSec = idx === 0 ? 0 : cuts[idx];
    const endSec = idx === targetCount - 1 ? totalSec : Math.max(startSec + 10, cuts[idx + 1]);
    const durSec = Math.max(6, +(endSec - startSec).toFixed(2));
    const startFrame = Math.round(startSec * fps);
    const durationInFrames = Math.max(fps * 6, Math.round(durSec * fps));

    const slice = segments.filter(
      (s) => Number(s.start ?? 0) >= startSec && Number(s.start ?? 0) < endSec
    );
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

    return {
      ...sc,
      startSec: +startSec.toFixed(2),
      endSec: +endSec.toFixed(2),
      durationInSeconds: durSec,
      startFrame,
      endFrame: startFrame + durationInFrames,
      durationInFrames,
      subtitle: shortCaption,
      narration: shortCaption,
      cues: cues.length > 0 ? cues : sc.cues,
      visualData: {
        ...(sc.visualData || {}),
        cues: cues.length > 0 ? cues : sc.visualData?.cues,
      },
    };
  });

  // Tutup tepat ke akhir durasi audio
  if (refined.length > 0) {
    const last = refined[refined.length - 1];
    const prevEnd = refined.slice(0, -1).reduce((a, b) => a + b.durationInFrames, 0);
    const totalFrames = Math.max(prevEnd + fps * 6, Math.round(totalSec * fps));
    last.durationInFrames = totalFrames - prevEnd;
    last.durationInSeconds = +(last.durationInFrames / fps).toFixed(2);
    last.startFrame = prevEnd;
    last.endFrame = totalFrames;
    last.endSec = +totalSec.toFixed(2);
  }

  const finalFrames = refined.reduce((a, b) => a + b.durationInFrames, 0);
  const updated = {
    ...manifest,
    scenes: refined,
    durationInFrames: finalFrames,
    durationSeconds: +(finalFrames / fps).toFixed(2),
  };

  fs.writeFileSync(SRC_MANIFEST, JSON.stringify(updated, null, 2), "utf8");
  if (fs.existsSync(LOCK_PATH)) {
    const lock = JSON.parse(fs.readFileSync(LOCK_PATH, "utf8"));
    lock.pacingRefinedAt = new Date().toISOString();
    lock.manifest = updated;
    fs.writeFileSync(LOCK_PATH, JSON.stringify(lock, null, 2), "utf8");
  }

  console.log(`[PACING OK] ${refined.length} scenes diselaraskan ke ${updated.durationSeconds}s.`);
}

main();
