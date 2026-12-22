import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const LOCK_PATH = path.join(ROOT, "release", "materi.lock.json");
const SRC_MANIFEST = path.join(ROOT, "src", "materi.json");
const PUBLIC_DIR = path.join(ROOT, "public");

const MAX_CAPTION_CHARS = 135;
const MAX_AUDIO_DRIFT_SEC = 2.0;

function getAudioDurationSec(audioFile) {
  if (!audioFile) return null;
  const fullPath = path.join(PUBLIC_DIR, audioFile);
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

function main() {
  const errors = [];
  const warnings = [];

  const targetPath = fs.existsSync(LOCK_PATH) ? LOCK_PATH : SRC_MANIFEST;
  if (!fs.existsSync(targetPath)) {
    console.error("[GATE FAIL] Tidak ada manifest maupun lock file.");
    process.exit(1);
  }

  const raw = JSON.parse(fs.readFileSync(targetPath, "utf8"));
  const manifest = raw.manifest || raw;
  const fps = Number(manifest.fps || 30);
  const scenes = Array.isArray(manifest.scenes) ? manifest.scenes : [];
  const isCalendarMode =
    manifest.mode === "calendar" ||
    /kalender\s+kerja|aisin/i.test(String(manifest.title || ""));

  if (manifest.width !== 1080 || manifest.height !== 1920) {
    errors.push(`Resolusi harus 1080x1920, ditemukan ${manifest.width}x${manifest.height}.`);
  }

  if (scenes.length < 5) {
    errors.push(`Jumlah scene terlalu sedikit (${scenes.length}).`);
  }

  let totalFrames = 0;
  let prevSignature = "";

  scenes.forEach((sc, idx) => {
    const id = sc.id ?? idx + 1;
    const durFrames = Number(
      sc.durationInFrames || Math.round((sc.durationInSeconds || 0) * fps)
    );
    if (!Number.isFinite(durFrames) || durFrames < fps * 4) {
      errors.push(`Scene ${id}: durasi terlalu pendek (${durFrames} frames).`);
    }
    totalFrames += Math.max(0, durFrames);

    const arch = sc.archetype || "unknown";
    const layout = sc.layoutType || "unknown";
    const sig = `${arch}:${layout}`;
    if (
      idx > 0 &&
      sig === prevSignature &&
      !["callout-split", "calendar-spotlight", "noir-stack", "noir-spark"].includes(arch)
    ) {
      warnings.push(`Scene ${id}: duplikasi signature berurutan (${sig}).`);
    }
    prevSignature = sig;

    const vd = sc.visualData || {};
    const cal = sc.calendarData || vd.calendarData || {};

    // KPI check: wajib >= 4 hanya di mode kalender; mode umum cukup >= 1 jika pakai metric-chart
    if (layout === "metric-chart" || arch === "kpi-stagger") {
      const minItems = isCalendarMode ? 4 : 1;
      const metricsOk = Array.isArray(vd.metrics) && vd.metrics.length >= minItems;
      const kpiOk = Array.isArray(sc.kpiCards) && sc.kpiCards.length >= minItems;
      if (!metricsOk && !kpiOk) {
        errors.push(`Scene ${id} (KPI): metrics/kpiCards kosong.`);
      }
    }

    // Shift/Split check: hanya wajib jika archetype memang shift-matrix atau mode kalender
    if (arch === "shift-matrix" || (isCalendarMode && layout === "split-comparison")) {
      const hasRules = Array.isArray(cal.shiftRules) && cal.shiftRules.length >= 2;
      const hasSides = Boolean(vd.leftSide && vd.rightSide);
      if (!hasRules && !hasSides) {
        errors.push(`Scene ${id} (Shift): shiftRules maupun leftSide/rightSide kosong.`);
      }
    }

    // 12-month check: hanya wajib untuk bar-race atau cycle-loop di mode kalender
    if (arch === "bar-race" || (isCalendarMode && layout === "cycle-loop")) {
      const monthly = vd.monthlyDays || cal.monthlyDays || sc.monthlyBreakdown;
      if (!Array.isArray(monthly) || monthly.length !== 12) {
        errors.push(`Scene ${id} (12M): data bulanan tidak lengkap (wajib 12 item).`);
      }
    }

    const caption = String(sc.subtitle || sc.narration || "").trim();
    if (caption.length > MAX_CAPTION_CHARS) {
      warnings.push(
        `Scene ${id}: caption ${caption.length} chars (> ${MAX_CAPTION_CHARS}), berpotensi menumpuk di 9:16.`
      );
    }
  });

  const manifestSec = totalFrames / fps;
  const audioSec = getAudioDurationSec(manifest.audioFile);
  if (audioSec !== null) {
    const drift = Math.abs(manifestSec - audioSec);
    if (drift > MAX_AUDIO_DRIFT_SEC) {
      errors.push(
        `Drift durasi vs audio ${manifest.audioFile}: manifest=${manifestSec.toFixed(2)}s, audio=${audioSec.toFixed(2)}s (selisih ${drift.toFixed(2)}s).`
      );
    }
  }

  for (const w of warnings) console.warn(`[GATE WARN] ${w}`);
  if (errors.length > 0) {
    for (const e of errors) console.error(`[GATE ERROR] ${e}`);
    process.exit(1);
  }

  console.log(
    `[GATE PASS] ${scenes.length} scenes, ${manifestSec.toFixed(2)}s${audioSec ? ` (audio ${audioSec.toFixed(2)}s)` : ""}.`
  );
}

main();
