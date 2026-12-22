import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const SRC_MANIFEST = path.join(ROOT, "src", "materi.json");
const LOCK_PATH = path.join(ROOT, "release", "materi.lock.json");
const TIMING_PATH = path.join(ROOT, "public", "transcript_timing.json");

const PRESET_10 = [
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

const THEME_PALETTES = {
  "warm-noir": {
    bgColor: "#0D0E12",
    accentColor: "#FF6A1A",
    label: "WARM-NOIR",
  },
  "editorial-paper": {
    bgColor: "#F4F1EA",
    accentColor: "#B45309",
    label: "EDITORIAL",
  },
  "dark-glass": {
    bgColor: "#0A0F1C",
    accentColor: "#38BDF8",
    label: "MOTION PRO",
  },
};

function cleanCaption(text = "") {
  return String(text)
    .replace(/\b(?:Icin|Isin|Izin|IIN|Aysin|Ishin)\b/gi, "Aisin")
    .replace(/\bstock\s+of\s+nam[ae]\b/gi, "stock opname")
    .replace(/\bmejatong\s+krongan\b/gi, "meja tongkrongan")
    .replace(/\bmencari\s+ku\b/gi, "mencariku")
    .replace(/\b(\d{1,2})\s+setengah(\s+hari)?\b/gi, "$1,5 hari")
    .replace(/\bjatwal(\w*)\b/gi, "jadwal$1")
    .replace(/\s+/g, " ")
    .trim();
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

function detectTheme(manifest, fullText) {
  const t = fullText.toLowerCase();
  if (/(korek|bara|kopi|sunyi|malam|gelap|noir|api|asap|hangus|rokok)/.test(t)) {
    return "warm-noir";
  }
  if (/(sejarah|sirah|tokoh|biografi|ulama|pesantren|klender|nusantara|hikmah)/.test(t)) {
    return "editorial-paper";
  }
  if (manifest.theme && THEME_PALETTES[manifest.theme]) return manifest.theme;
  return "dark-glass";
}

function autoLayoutType(scene, text, idx, total, theme) {
  const lower = text.toLowerCase();

  if (theme === "warm-noir") {
    if (idx === 0) return "noir-hero";
    if (idx === total - 1) return "noir-ember";
    if (/(api|bara|percik|menyala|risiko|hangus|asap|gesek)/.test(lower)) return "noir-spark";
    if (/(dipakai|dibuang|habis|diabaikan|ironi|padam|kosong)/.test(lower)) return "noir-stack";
    return idx % 2 === 0 ? "noir-hero" : "noir-stack";
  }

  if (scene.layoutType) return scene.layoutType;
  if (Array.isArray(scene.visualData?.metrics) && scene.visualData.metrics.length > 0) {
    return "metric-chart";
  }
  if (scene.visualData?.leftSide || scene.visualData?.rightSide) {
    return "split-comparison";
  }
  if (/(vs|banding|perbedaan|sebelum|sesudah|shift|kelebihan|kekurangan)/.test(lower)) {
    return "split-comparison";
  }
  if (idx === total - 1) return "cycle-loop";
  const numMatches = text.match(/\b\d+([.,]\d+)?\b/g) || [];
  if (numMatches.length >= 3) return "metric-chart";
  return "bullet-cards";
}

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const SRC_MANIFEST = path.join(ROOT, "src", "materi.json");
const LOCK_PATH = path.join(ROOT, "release", "materi.lock.json");
const TIMING_PATH = path.join(ROOT, "public", "transcript_timing.json");

const PRESET_10 = [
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

const THEME_PALETTES = {
  "warm-noir": {
    bgColor: "#0D0E12",
    accentColor: "#FF6A1A",
    label: "WARM-NOIR",
  },
  "editorial-paper": {
    bgColor: "#F4F1EA",
    accentColor: "#B45309",
    label: "EDITORIAL",
  },
  "dark-glass": {
    bgColor: "#0A0F1C",
    accentColor: "#38BDF8",
    label: "MOTION PRO",
  },
};

function cleanCaption(text = "") {
  return String(text)
    .replace(/\b(?:Icin|Isin|Izin|IIN|Aysin|Ishin)\b/gi, "Aisin")
    .replace(/\bstock\s+of\s+nam[ae]\b/gi, "stock opname")
    .replace(/\bmejatong\s+krongan\b/gi, "meja tongkrongan")
    .replace(/\bmencari\s+ku\b/gi, "mencariku")
    .replace(/\b(\d{1,2})\s+setengah(\s+hari)?\b/gi, "$1,5 hari")
    .replace(/\bjatwal(\w*)\b/gi, "jadwal$1")
    .replace(/\s+/g, " ")
    .trim();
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

function detectTheme(manifest, fullText) {
  const t = fullText.toLowerCase();
  if (/(korek|bara|kopi|sunyi|malam|gelap|noir|api|asap|hangus|rokok)/.test(t)) {
    return "warm-noir";
  }
  if (/(sejarah|sirah|tokoh|biografi|ulama|pesantren|klender|nusantara|hikmah)/.test(t)) {
    return "editorial-paper";
  }
  if (manifest.theme && THEME_PALETTES[manifest.theme]) return manifest.theme;
  return "dark-glass";
}

function autoLayoutType(scene, text, idx, total, theme) {
  const lower = text.toLowerCase();

  if (theme === "warm-noir") {
    if (idx === 0) return "noir-hero";
    if (idx === total - 1) return "noir-ember";
    if (/(api|bara|percik|menyala|risiko|hangus|asap|gesek)/.test(lower)) return "noir-spark";
    if (/(dipakai|dibuang|habis|diabaikan|ironi|padam|kosong)/.test(lower)) return "noir-stack";
    return idx % 2 === 0 ? "noir-hero" : "noir-stack";
  }

  if (scene.layoutType) return scene.layoutType;
  if (Array.isArray(scene.visualData?.metrics) && scene.visualData.metrics.length > 0) {
    return "metric-chart";
  }
  if (scene.visualData?.leftSide || scene.visualData?.rightSide) {
    return "split-comparison";
  }
  if (/(vs|banding|perbedaan|sebelum|sesudah|shift|kelebihan|kekurangan)/.test(lower)) {
    return "split-comparison";
  }
  if (idx === total - 1) return "cycle-loop";
  const numMatches = text.match(/\b\d+([.,]\d+)?\b/g) || [];
  if (numMatches.length >= 3) return "metric-chart";
  return "bullet-cards";
}

function extractTitle(scene, text, idx) {
  const oldTitle = String(scene.title || "").trim();
  const isStaleAisin = /aisin|2027/i.test(oldTitle) && !/aisin|2027/i.test(text);
  if (oldTitle.length > 2 && !isStaleAisin) {
    return oldTitle.toUpperCase();
  }
  const words = cleanCaption(text).split(/\s+/).filter(Boolean).slice(0, 4);
  return words.length > 0 ? words.join(" ").toUpperCase() : `BAGIAN 0${idx + 1}`;
}

function buildAutoSteps(text) {
  const sentences = cleanCaption(text)
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 6);
  const picked = sentences.slice(0, 3);
  const icons = ["bolt", "check", "chart", "shield", "gear", "fire"];
  return picked.map((s, i) => {
    const words = s.split(/\s+/);
    const title = words.slice(0, 3).join(" ").replace(/[.,!?;:]+$/, "").toUpperCase();
    return {
      title: title || `POIN ${i + 1}`,
      detail: s,
      icon: icons[i % icons.length],
    };
  });
}

function buildAutoMetrics(text) {
  const matches = [...text.matchAll(/\b(\d+(?:[.,]\d+)?)\s+([a-zA-Z%]{2,14})/g)].slice(0, 4);
  if (matches.length === 0) return undefined;
  return matches.map((m) => ({
    value: Number(m[1].replace(",", ".")) || 0,
    label: m[2].toUpperCase(),
  }));
}

function buildSubtitleSegments(slice, startSec, sceneDurSec, fallbackText) {
  const list = slice
    .map((seg) => {
      const text = cleanCaption(seg?.text || "");
      const atSec = Math.max(0, +(Number(seg?.start ?? startSec) - startSec).toFixed(2));
      const endSec = Math.min(
        sceneDurSec,
        Math.max(atSec + 0.7, +(Number(seg?.end ?? startSec + atSec + 2) - startSec).toFixed(2))
      );
      return { atSec, endSec, text };
    })
    .filter((s) => s.text.length > 0);

  if (list.length > 0) return list;
  const cleaned = cleanCaption(fallbackText || "");
  return cleaned ? [{ atSec: 0, endSec: sceneDurSec, text: cleaned }] : [];
}

function ensureMinimumScenes(rawScenes, segments, minCount = 5) {
  if (rawScenes.length >= minCount) return rawScenes;
  const list = [...rawScenes];

  if (list.length === 0 && segments.length > 0) {
    const targetCount = Math.min(8, Math.max(minCount, Math.ceil(segments.length / 4)));
    const chunkSize = Math.ceil(segments.length / targetCount);
    for (let i = 0; i < targetCount; i++) {
      const part = segments.slice(i * chunkSize, (i + 1) * chunkSize);
      if (part.length === 0) continue;
      const text = cleanCaption(part.map((s) => s.text || "").join(" "));
      list.push({ id: i + 1, narration: text, subtitle: text });
    }
    return list;
  }

  let cursor = 0;
  while (list.length < minCount) {
    const base = list[cursor % Math.max(1, list.length)] || { narration: "Melanjutkan pembahasan" };
    list.push({
      ...base,
      id: list.length + 1,
      layoutType: undefined,
    });
    cursor += 1;
  }
  return list;
}

function findSplitCuts(scenes, segments, totalSec) {
  const count = scenes.length;
  const cuts = [0];

  for (let i = 1; i < count; i++) {
    const ratioSec = (totalSec * i) / count;
    const sc = scenes[i];
    const hintWords = cleanCaption(`${sc.title || ""} ${sc.narration || sc.subtitle || ""}`)
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 5)
      .slice(0, 4);

    let bestStart = null;
    if (hintWords.length > 0 && segments.length > 0) {
      const hit = segments.find((seg) => {
        const st = Number(seg?.start ?? 0);
        if (st <= cuts[i - 1] + 4 || st >= totalSec - (count - i) * 4) return false;
        const sText = String(seg?.text || "").toLowerCase();
        return hintWords.some((hw) => sText.includes(hw));
      });
      if (hit && Number.isFinite(Number(hit.start))) {
        bestStart = Number(hit.start);
      }
    }

    cuts.push(bestStart ?? ratioSec);
  }

  cuts.push(totalSec);
  return cuts;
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
    ? segments.reduce((m, s) => Math.max(m, Number(s?.end ?? s?.start ?? 0) || 0), 0)
    : 0;

  const audioSec = getAudioDurationSec(manifest.audioFile);
  const totalSec = Math.max(
    20,
    audioSec ?? (timingMaxSec > 0 ? timingMaxSec : Number(manifest.durationSeconds || 90))
  );

  const rawScenes = Array.isArray(manifest.scenes) ? manifest.scenes : [];
  const allText = [
    manifest.title || "",
    ...rawScenes.map((s) => `${s.title || ""} ${s.narration || s.subtitle || ""}`),
    ...(Array.isArray(segments) ? segments.map((s) => s.text || "") : []),
  ].join(" ");

  const theme = detectTheme(manifest, allText);
  const palette = THEME_PALETTES[theme];
  const minScenes = totalSec >= 120 ? 6 : 5;
  const scenes = ensureMinimumScenes(rawScenes, Array.isArray(segments) ? segments : [], minScenes);
  const cuts = findSplitCuts(scenes, Array.isArray(segments) ? segments : [], totalSec);

  const totalFrames = Math.round(totalSec * fps);
  const minSceneFrames = fps * 4;
  const refined = [];
  let cursorFrame = 0;

  for (let idx = 0; idx < scenes.length; idx++) {
    const sc = scenes[idx];
    const remaining = scenes.length - idx - 1;
    const maxEnd = totalFrames - remaining * minSceneFrames;
    const targetEndFrame = idx === scenes.length - 1 ? totalFrames : Math.round(cuts[idx + 1] * fps);
    const endFrame =
      idx === scenes.length - 1
        ? totalFrames
        : Math.max(cursorFrame + minSceneFrames, Math.min(targetEndFrame, maxEnd));

    const durationInFrames = Math.max(minSceneFrames, endFrame - cursorFrame);
    const startSec = +(cursorFrame / fps).toFixed(2);
    const endSec = +((cursorFrame + durationInFrames) / fps).toFixed(2);
    const durSec = +(durationInFrames / fps).toFixed(2);

    const slice = Array.isArray(segments)
      ? segments.filter((s) => Number(s?.start ?? 0) >= startSec && Number(s?.start ?? 0) < endSec)
      : [];
    const sliceText = cleanCaption(slice.map((s) => s?.text || "").join(" "));
    const baseText = sliceText || cleanCaption(sc.narration || sc.subtitle || sc.title || "");

    const layoutType = autoLayoutType(sc, baseText, idx, scenes.length, theme);
    const cardAnimation = sc.cardAnimation || PRESET_10[idx % PRESET_10.length];
    const title = extractTitle(sc, baseText, idx);
    const subtitleSegments = buildSubtitleSegments(slice, startSec, durSec, baseText);

    const autoSteps = buildAutoSteps(baseText);
    const autoMetrics = layoutType === "metric-chart" ? buildAutoMetrics(baseText) : undefined;
    const STOPWORDS = new Set([
      "yang", "untuk", "dengan", "pada", "dari", "dalam", "sebuah", "karena",
      "setiap", "selalu", "pernah", "bukan", "kalau", "suatu", "seolah", "tapi",
      "namun", "ketika", "begitu", "semua", "jadi", "cuma", "bisa", "akan",
      "sini", "situ", "tadi", "siapa", "mereka", "bilang", "sedang", "padahal",
    ]);

    const stackWords = [...new Set(
      baseText
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 4 && !STOPWORDS.has(w))
    )]
      .slice(0, 3)
      .map((w) => w.toUpperCase());

    refined.push({
      ...sc,
      id: idx + 1,
      chapterLabel: sc.chapterLabel || `${String(idx + 1).padStart(2, "0")} • ${palette.label}`,
      title,
      archetype: layoutType,
      layoutType,
      cardAnimation,
      startFrame: cursorFrame,
      endFrame: cursorFrame + durationInFrames,
      durationInFrames,
      durationInSeconds: durSec,
      startSec,
      endSec,
      subtitle: subtitleSegments[0]?.text || baseText.slice(0, 96),
      narration: baseText,
      subtitleSegments,
      visualData: {
        ...(sc.visualData || {}),
        cardAnimation,
        highlightWord: sc.visualData?.highlightWord || title,
        kicker: sc.visualData?.kicker || subtitleSegments[0]?.text || "",
        eyebrow: sc.visualData?.eyebrow || palette.label,
        steps: sc.visualData?.steps?.length ? sc.visualData.steps : autoSteps,
        metrics: sc.visualData?.metrics?.length ? sc.visualData.metrics : autoMetrics,
        stackWords:
          sc.visualData?.stackWords?.length
            ? sc.visualData.stackWords
            : stackWords.length >= 3
            ? stackWords
            : ["POIN 1", "POIN 2", "POIN 3"],
      },
    });

    cursorFrame += durationInFrames;
  }

  const finalFrames = refined.reduce((acc, s) => acc + s.durationInFrames, 0);
  const updated = {
    ...manifest,
    theme,
    bgColor: palette.bgColor,
    accentColor: palette.accentColor,
    width: 1080,
    height: 1920,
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
    lock.width = 1080;
    lock.height = 1920;
    lock.audioFile = updated.audioFile || lock.audioFile;
    lock.manifest = updated;
    fs.writeFileSync(LOCK_PATH, JSON.stringify(lock, null, 2), "utf8");
  }

  console.log(
    `[SMART AUTO OK] theme=${theme} | ${refined.length} scenes | ${updated.durationSeconds}s (${finalFrames} frames).`
  );
}

main();
function buildAutoSteps(text) {
  const sentences = cleanCaption(text)
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 6);
  const picked = sentences.slice(0, 3);
  const icons = ["bolt", "check", "chart", "shield", "gear", "fire"];
  return picked.map((s, i) => {
    const words = s.split(/\s+/);
    const title = words.slice(0, 3).join(" ").replace(/[.,!?;:]+$/, "").toUpperCase();
    return {
      title: title || `POIN ${i + 1}`,
      detail: s,
      icon: icons[i % icons.length],
    };
  });
}

function buildAutoMetrics(text) {
  const matches = [...text.matchAll(/\b(\d+(?:[.,]\d+)?)\s+([a-zA-Z%]{2,14})/g)].slice(0, 4);
  if (matches.length === 0) return undefined;
  return matches.map((m) => ({
    value: Number(m[1].replace(",", ".")) || 0,
    label: m[2].toUpperCase(),
  }));
}

function buildSubtitleSegments(slice, startSec, sceneDurSec, fallbackText) {
  const list = slice
    .map((seg) => {
      const text = cleanCaption(seg?.text || "");
      const atSec = Math.max(0, +(Number(seg?.start ?? startSec) - startSec).toFixed(2));
      const endSec = Math.min(
        sceneDurSec,
        Math.max(atSec + 0.7, +(Number(seg?.end ?? startSec + atSec + 2) - startSec).toFixed(2))
      );
      return { atSec, endSec, text };
    })
    .filter((s) => s.text.length > 0);

  if (list.length > 0) return list;
  const cleaned = cleanCaption(fallbackText || "");
  return cleaned ? [{ atSec: 0, endSec: sceneDurSec, text: cleaned }] : [];
}

function ensureMinimumScenes(rawScenes, segments, minCount = 5) {
  if (rawScenes.length >= minCount) return rawScenes;
  const list = [...rawScenes];

  if (list.length === 0 && segments.length > 0) {
    const targetCount = Math.min(8, Math.max(minCount, Math.ceil(segments.length / 4)));
    const chunkSize = Math.ceil(segments.length / targetCount);
    for (let i = 0; i < targetCount; i++) {
      const part = segments.slice(i * chunkSize, (i + 1) * chunkSize);
      if (part.length === 0) continue;
      const text = cleanCaption(part.map((s) => s.text || "").join(" "));
      list.push({ id: i + 1, narration: text, subtitle: text });
    }
    return list;
  }

  let cursor = 0;
  while (list.length < minCount) {
    const base = list[cursor % Math.max(1, list.length)] || { narration: "Melanjutkan pembahasan" };
    list.push({
      ...base,
      id: list.length + 1,
      layoutType: undefined,
    });
    cursor += 1;
  }
  return list;
}

function findSplitCuts(scenes, segments, totalSec) {
  const count = scenes.length;
  const cuts = [0];

  for (let i = 1; i < count; i++) {
    const ratioSec = (totalSec * i) / count;
    const sc = scenes[i];
    const hintWords = cleanCaption(`${sc.title || ""} ${sc.narration || sc.subtitle || ""}`)
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 5)
      .slice(0, 4);

    let bestStart = null;
    if (hintWords.length > 0 && segments.length > 0) {
      const hit = segments.find((seg) => {
        const st = Number(seg?.start ?? 0);
        if (st <= cuts[i - 1] + 4 || st >= totalSec - (count - i) * 4) return false;
        const sText = String(seg?.text || "").toLowerCase();
        return hintWords.some((hw) => sText.includes(hw));
      });
      if (hit && Number.isFinite(Number(hit.start))) {
        bestStart = Number(hit.start);
      }
    }

    cuts.push(bestStart ?? ratioSec);
  }

  cuts.push(totalSec);
  return cuts;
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
    ? segments.reduce((m, s) => Math.max(m, Number(s?.end ?? s?.start ?? 0) || 0), 0)
    : 0;

  const audioSec = getAudioDurationSec(manifest.audioFile);
  const totalSec = Math.max(
    20,
    audioSec ?? (timingMaxSec > 0 ? timingMaxSec : Number(manifest.durationSeconds || 90))
  );

  const rawScenes = Array.isArray(manifest.scenes) ? manifest.scenes : [];
  const allText = [
    manifest.title || "",
    ...rawScenes.map((s) => `${s.title || ""} ${s.narration || s.subtitle || ""}`),
    ...(Array.isArray(segments) ? segments.map((s) => s.text || "") : []),
  ].join(" ");

  const theme = detectTheme(manifest, allText);
  const palette = THEME_PALETTES[theme];
  const minScenes = totalSec >= 120 ? 6 : 5;
  const scenes = ensureMinimumScenes(rawScenes, Array.isArray(segments) ? segments : [], minScenes);
  const cuts = findSplitCuts(scenes, Array.isArray(segments) ? segments : [], totalSec);

  const totalFrames = Math.round(totalSec * fps);
  const minSceneFrames = fps * 4;
  const refined = [];
  let cursorFrame = 0;

  for (let idx = 0; idx < scenes.length; idx++) {
    const sc = scenes[idx];
    const remaining = scenes.length - idx - 1;
    const maxEnd = totalFrames - remaining * minSceneFrames;
    const targetEndFrame = idx === scenes.length - 1 ? totalFrames : Math.round(cuts[idx + 1] * fps);
    const endFrame =
      idx === scenes.length - 1
        ? totalFrames
        : Math.max(cursorFrame + minSceneFrames, Math.min(targetEndFrame, maxEnd));

    const durationInFrames = Math.max(minSceneFrames, endFrame - cursorFrame);
    const startSec = +(cursorFrame / fps).toFixed(2);
    const endSec = +((cursorFrame + durationInFrames) / fps).toFixed(2);
    const durSec = +(durationInFrames / fps).toFixed(2);

    const slice = Array.isArray(segments)
      ? segments.filter((s) => Number(s?.start ?? 0) >= startSec && Number(s?.start ?? 0) < endSec)
      : [];
    const sliceText = cleanCaption(slice.map((s) => s?.text || "").join(" "));
    const baseText = sliceText || cleanCaption(sc.narration || sc.subtitle || sc.title || "");

    const layoutType = autoLayoutType(sc, baseText, idx, scenes.length, theme);
    const cardAnimation = sc.cardAnimation || PRESET_10[idx % PRESET_10.length];
    const title = extractTitle(sc, baseText, idx);
    const subtitleSegments = buildSubtitleSegments(slice, startSec, durSec, baseText);

    const autoSteps = buildAutoSteps(baseText);
    const autoMetrics = layoutType === "metric-chart" ? buildAutoMetrics(baseText) : undefined;
    const STOPWORDS = new Set([
      "yang", "untuk", "dengan", "pada", "dari", "dalam", "sebuah", "karena",
      "setiap", "selalu", "pernah", "bukan", "kalau", "suatu", "seolah", "tapi",
      "namun", "ketika", "begitu", "semua", "jadi", "cuma", "bisa", "akan",
      "sini", "situ", "tadi", "siapa", "mereka", "bilang", "sedang", "padahal",
    ]);

    const stackWords = [...new Set(
      baseText
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 4 && !STOPWORDS.has(w))
    )]
      .slice(0, 3)
      .map((w) => w.toUpperCase());

    refined.push({
      ...sc,
      id: idx + 1,
      chapterLabel: sc.chapterLabel || `${String(idx + 1).padStart(2, "0")} • ${palette.label}`,
      title,
      archetype: layoutType,
      layoutType,
      cardAnimation,
      startFrame: cursorFrame,
      endFrame: cursorFrame + durationInFrames,
      durationInFrames,
      durationInSeconds: durSec,
      startSec,
      endSec,
      subtitle: subtitleSegments[0]?.text || baseText.slice(0, 96),
      narration: baseText,
      subtitleSegments,
      visualData: {
        ...(sc.visualData || {}),
        cardAnimation,
        highlightWord: sc.visualData?.highlightWord || title,
        kicker: sc.visualData?.kicker || subtitleSegments[0]?.text || "",
        eyebrow: sc.visualData?.eyebrow || palette.label,
        steps: sc.visualData?.steps?.length ? sc.visualData.steps : autoSteps,
        metrics: sc.visualData?.metrics?.length ? sc.visualData.metrics : autoMetrics,
        stackWords:
          sc.visualData?.stackWords?.length
            ? sc.visualData.stackWords
            : stackWords.length >= 3
            ? stackWords
            : ["POIN 1", "POIN 2", "POIN 3"],
      },
    });

    cursorFrame += durationInFrames;
  }

  const finalFrames = refined.reduce((acc, s) => acc + s.durationInFrames, 0);
  const updated = {
    ...manifest,
    theme,
    bgColor: palette.bgColor,
    accentColor: palette.accentColor,
    width: 1080,
    height: 1920,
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
    lock.width = 1080;
    lock.height = 1920;
    lock.audioFile = updated.audioFile || lock.audioFile;
    lock.manifest = updated;
    fs.writeFileSync(LOCK_PATH, JSON.stringify(lock, null, 2), "utf8");
  }

  console.log(
    `[SMART AUTO OK] theme=${theme} | ${refined.length} scenes | ${updated.durationSeconds}s (${finalFrames} frames).`
  );
}

main();
