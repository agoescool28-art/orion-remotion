import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const SRC_MANIFEST = path.join(ROOT, "src", "materi.json");
const LOCK_PATH = path.join(ROOT, "release", "materi.lock.json");
const TIMING_PATH = path.join(ROOT, "public", "transcript_timing.json");

const MONTHLY_DATA = [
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

const HIGHLIGHTS = [
  { month: 7, day: 3, label: "Family Day", tag: "FD" },
  { month: 9, label: "Stock Opname", tag: "SO" },
  { month: 12, label: "Stock Opname", tag: "SO" },
];

const SHIFT_RULES = [
  { group: "NS & S1", window: "SHIFT", note: "Koordinasi pergantian shift & handover" },
  { group: "S2 & S3", window: "GRUP", note: "Kepatuhan jadwal grup & lembur" },
  { group: "CUT-OFF SO", window: "OPNAME", note: "Penutupan stok opname sesuai jadwal" },
];

const MONTH_MAP = [
  { month: 1, name: "JAN", re: /\bjanuari\b/i },
  { month: 2, name: "FEB", re: /\bfebruari\b/i },
  { month: 3, name: "MAR", re: /\bmaret\b/i },
  { month: 4, name: "APR", re: /\bapril\b/i },
  { month: 5, name: "MEI", re: /\bmei\b|\bmay\b/i },
  { month: 6, name: "JUN", re: /\bjuni\b/i },
  { month: 7, name: "JUL", re: /\bjuli\b/i },
  { month: 8, name: "AGU", re: /\bagustus\b/i },
  { month: 9, name: "SEP", re: /\bseptember\b/i },
  { month: 10, name: "OKT", re: /\boktober\b/i },
  { month: 11, name: "NOV", re: /\bnovember\b/i },
  { month: 12, name: "DES", re: /\bdesember\b/i },
];

const SCENE_BLUEPRINTS = [
  {
    id: 1,
    chapterLabel: "01 • RINGKASAN TAHUNAN",
    title: "245 HARI KERJA 2027",
    archetype: "hero-kinetic",
    layoutType: "metric-chart",
    cardAnimation: "scale-pop",
    accentVariant: "cyan",
    enableConveyor: true,
    defaultMonth: 1,
    metrics: [
      { label: "HARI", value: 365 },
      { label: "LIBUR NASIONAL", value: 18 },
      { label: "CUTI BERSAMA", value: 5 },
      { label: "HARI KERJA", value: 245 },
    ],
    kpiCards: [
      { value: "365", label: "HARI" },
      { value: "18", label: "LIBUR NASIONAL" },
      { value: "5", label: "CUTI BERSAMA" },
      { value: "245", label: "HARI KERJA" },
    ],
    calloutDates: ["365 HARI", "18 LIBUR", "5 CUTI", "245 KERJA"],
  },
  {
    id: 2,
    chapterLabel: "02 • KUARTAL 1",
    title: "JANUARI HINGGA MARET",
    archetype: "calendar-spotlight",
    layoutType: "bullet-cards",
    cardAnimation: "slide-in",
    accentVariant: "indigo",
    enableConveyor: false,
    defaultMonth: 1,
    quarterMonths: [1, 2, 3],
    calloutDates: ["JAN • 18 HR", "FEB • 20,5 HR", "MAR • 13,5 HR"],
    steps: [
      { title: "JANUARI", detail: "Tahun Baru, Cuti Bersama & Isra Mikraj", icon: "check", month: 1 },
      { title: "FEBRUARI", detail: "Libur Imlek & stabilisasi produksi", icon: "bolt", month: 2 },
      { title: "MARET", detail: "Nyepi, Idul Fitri, cuti bersama & Paskah", icon: "moon", month: 3 },
    ],
  },
  {
    id: 3,
    chapterLabel: "03 • KUARTAL 2",
    title: "APRIL HINGGA JUNI",
    archetype: "calendar-spotlight",
    layoutType: "bullet-cards",
    cardAnimation: "flip-card",
    accentVariant: "emerald",
    enableConveyor: false,
    defaultMonth: 4,
    quarterMonths: [4, 5, 6],
    calloutDates: ["APR • 22 HR", "MEI • 19,5 HR", "JUN • 21,5 HR"],
    steps: [
      { title: "APRIL", detail: "Ritme penuh 22 hari kerja efektif", icon: "gear", month: 4 },
      { title: "MEI", detail: "Hari Buruh, Kenaikan Yesus & Waisak", icon: "alert", month: 5 },
      { title: "JUNI", detail: "Hari Lahir Pancasila & target semester 1", icon: "chart", month: 6 },
    ],
  },
  {
    id: 4,
    chapterLabel: "04 • KUARTAL 3",
    title: "JULI HINGGA SEPTEMBER",
    archetype: "calendar-spotlight",
    layoutType: "bullet-cards",
    cardAnimation: "split-reveal",
    accentVariant: "amber",
    enableConveyor: false,
    defaultMonth: 7,
    quarterMonths: [7, 8, 9],
    calloutDates: ["3 JUL • FAMILY DAY", "AGU • 21 HR", "SEP • STOCK OPNAME"],
    steps: [
      { title: "JULI • FAMILY DAY", detail: "Agenda kebersamaan 3 Juli 2027", icon: "fire", month: 7 },
      { title: "AGUSTUS", detail: "Maulid Nabi (15) & HUT RI (17)", icon: "shield", month: 8 },
      { title: "SEPTEMBER • SO", detail: "Persiapan & pelaksanaan Stock Opname", icon: "check", month: 9 },
    ],
  },
  {
    id: 5,
    chapterLabel: "05 • KUARTAL 4",
    title: "OKTOBER HINGGA DESEMBER",
    archetype: "calendar-spotlight",
    layoutType: "bullet-cards",
    cardAnimation: "stack-build",
    accentVariant: "cyan",
    enableConveyor: false,
    defaultMonth: 10,
    quarterMonths: [10, 11, 12],
    calloutDates: ["OKT • 21 HR", "NOV • 22 HR", "DES • SO & NATAL"],
    steps: [
      { title: "OKTOBER", detail: "Kapasitas optimal 21 hari kerja", icon: "gear", month: 10 },
      { title: "NOVEMBER", detail: "Target puncak 22 hari kerja", icon: "chart", month: 11 },
      { title: "DESEMBER • SO", detail: "SO (20), Natal (25), Isra Mikraj (26) & CB (31)", icon: "check", month: 12 },
    ],
  },
  {
    id: 6,
    chapterLabel: "06 • OPERASIONAL SHIFT",
    title: "PERUBAHAN HARI & SHIFT",
    archetype: "shift-matrix",
    layoutType: "split-comparison",
    cardAnimation: "stagger-reveal",
    accentVariant: "amber",
    enableConveyor: false,
    defaultMonth: 12,
    calloutDates: ["NS & S1", "S2 & S3", "CUT-OFF SO"],
    shiftRules: SHIFT_RULES,
  },
  {
    id: 7,
    chapterLabel: "07 • REKAP BULANAN",
    title: "DISTRIBUSI HARI KERJA 2027",
    archetype: "bar-race",
    layoutType: "cycle-loop",
    cardAnimation: "parallax-card",
    accentVariant: "emerald",
    enableConveyor: true,
    defaultMonth: 1,
    monthlyBreakdown: MONTHLY_DATA,
    calloutDates: ["TOTAL 245 HARI KERJA", "FD: 3 JUL", "SO: SEP & DES"],
  },
];

function cleanCaption(text = "") {
  return String(text)
    .replace(/\b(?:Icin|Isin|Izin|IIN|Aysin|Ishin)\b/gi, "Aisin")
    .replace(/\bstock\s+of\s+nama\b/gi, "stock opname")
    .replace(/\bstock\s+of\s+name\b/gi, "stock opname")
    .replace(/\b(\d{1,2})\s+setengah(\s+hari)?\b/gi, "$1,5 hari")
    // Hanya 13.30 / 19.30 / 20.30 / 21.30 (bukan 22) yang diubah ke ,5 hari
    .replace(/\b(13|19|20|21)\.30\b/g, "$1,5 hari")
    .replace(/\b22\.(?:30|00)\b/g, "22 hari")
    .replace(/\b22,5\s+hari\b/gi, "22 hari")
    .replace(/\b(\d{1,2})\.00\b/g, "$1 hari")
    .replace(/\bMay\b/g, "Mei")
    .replace(/\bChristus\b/gi, "Kristus")
    .replace(/\bjatwal(\w*)\b/gi, "jadwal$1")
    .replace(/\bMuhammad\s+(?:Es|S\.?)(?:\s*A\.?W\.?)?(?:\s+Awale)?\b/gi, "Muhammad SAW")
    .replace(/\bSAW\.?\s+Awale\b/gi, "SAW")
    .replace(/\s+/g, " ")
    .trim();
}
function toShortCaption(text = "", maxLen = 112) {
  const cleaned = cleanCaption(text);
  if (!cleaned) return "";
  if (cleaned.length <= maxLen) return cleaned;

  const sentences = cleaned.split(/(?<=[.!?])\s+/);
  const picked = [];
  for (const s of sentences) {
    const candidate = [...picked, s].join(" ");
    if (candidate.length > maxLen && picked.length > 0) break;
    picked.push(s);
  }
  const candidate = picked.join(" ");
  if (candidate.length <= maxLen) return candidate;

  const slice = cleaned.slice(0, maxLen - 3);
  const lastSpace = slice.lastIndexOf(" ");
  const safe = lastSpace > 40 ? slice.slice(0, lastSpace) : slice;
  return `${safe.replace(/[,:;.\-\s]+$/, "").trim()}...`;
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

function findAnchorSec(segments, regex, minSec, maxSec, fallbackSec) {
  const hit = segments.find((seg) => {
    const st = Number(seg?.start ?? 0);
    return st >= minSec && st <= maxSec && regex.test(String(seg?.text || ""));
  });
  return hit && Number.isFinite(Number(hit.start)) ? Number(hit.start) : fallbackSec;
}

function buildSubtitleSegments(slice, startSec, sceneDurSec, fallbackText) {
  const list = slice
    .map((seg) => {
      const text = cleanCaption(seg?.text || "");
      const atSec = Math.max(0, +(Number(seg?.start ?? startSec) - startSec).toFixed(2));
      const endSec = Math.min(
        sceneDurSec,
        Math.max(atSec + 0.8, +(Number(seg?.end ?? startSec + atSec + 2) - startSec).toFixed(2))
      );
      return { atSec, endSec, text };
    })
    .filter((s) => s.text.length > 0);

  if (list.length > 0) return list;
  const cleaned = cleanCaption(fallbackText || "");
  return cleaned ? [{ atSec: 0, endSec: sceneDurSec, text: cleaned }] : [];
}

function buildMonthCues(slice, startSec, sceneDurSec, bp) {
  if (bp.archetype === "bar-race") {
    const foundCues = [];
    for (const seg of slice) {
      const text = cleanCaption(seg?.text || "");
      const relSec = Math.max(0, +(Number(seg?.start ?? 0) - startSec).toFixed(2));
      const matched = MONTH_MAP.filter((m) => m.re.test(text));
      for (const m of matched) {
        if (!foundCues.some((c) => c.target === m.month)) {
          foundCues.push({ atSec: relSec, type: "bar", target: m.month, label: m.name });
        }
      }
    }
    if (foundCues.length >= 6) {
      return foundCues.sort((a, b) => a.atSec - b.atSec);
    }
    // Fallback: 12 bulan dibaca pada ~58% awal durasi babak 07 (sebelum closing)
    const activeSpan = Math.max(12, sceneDurSec * 0.58);
    const step = activeSpan / 12;
    return MONTH_MAP.map((m, idx) => ({
      atSec: +(idx * step).toFixed(2),
      type: "bar",
      target: m.month,
      label: m.name,
    }));
  }

  const cues = [];
  const allowed = bp.quarterMonths || null;

  for (const seg of slice) {
    const text = cleanCaption(seg?.text || "");
    const relSec = Math.max(0, +(Number(seg?.start ?? 0) - startSec).toFixed(2));
    const found = MONTH_MAP.find((m) => m.re.test(text));
    if (found && (!allowed || allowed.includes(found.month))) {
      cues.push({ atSec: relSec, type: "month", target: found.month, label: found.name });
    } else if (/family day/i.test(text) && (!allowed || allowed.includes(7))) {
      cues.push({ atSec: relSec, type: "month", target: 7, label: "FAMILY DAY" });
    } else if (/stock opname|stok opname/i.test(text) && (!allowed || allowed.includes(9))) {
      cues.push({ atSec: relSec, type: "month", target: 9, label: "STOCK OPNAME" });
    }
  }

  if (allowed && allowed.length > 0) {
    const present = new Set(cues.map((c) => Number(c.target)));
    const allPresent = allowed.every((m) => present.has(m));
    if (!allPresent) {
      const step = Math.max(3, sceneDurSec / allowed.length);
      return allowed.map((m, idx) => ({
        atSec: +(idx * step).toFixed(2),
        type: "month",
        target: m,
        label: MONTH_MAP[m - 1]?.name || String(m),
      }));
    }
  }

  if (cues.length === 0) {
    cues.push({
      atSec: 0,
      type: "month",
      target: bp.defaultMonth,
      label: MONTH_MAP[bp.defaultMonth - 1]?.name || "JAN",
    });
  }

  return cues.sort((a, b) => a.atSec - b.atSec);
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
    60,
    audioSec ?? (timingMaxSec > 0 ? timingMaxSec : Number(manifest.durationSeconds || 213.79))
  );

  // Anchor ketat berurutan agar tidak ada babak bocor ke slide berikutnya
  const tQ1 = findAnchorSec(segments, /\bjanuari\b|\bkuartal\s*1\b/i, 16, 40, totalSec * 0.12);
  const tQ2 = findAnchorSec(segments, /\bapril\b|\bkuartal\s*2\b/i, tQ1 + 18, 88, totalSec * 0.30);
  const tQ3 = findAnchorSec(segments, /\bjuli\b|family day/i, tQ2 + 18, 122, totalSec * 0.48);
  const tQ4 = findAnchorSec(segments, /\boktober\b|\bkuartal\s*4\b/i, tQ3 + 16, 152, totalSec * 0.61);
  const tShift = findAnchorSec(
    segments,
    /pengaturan operasional|\bshift\b|ganti hari|cut-off/i,
    tQ4 + 14,
    170,
    totalSec * 0.65
  );
  const tRecap = findAnchorSec(
    segments,
    /jumlah hari kerja|berbeda di setiap bulan|daftar hari kerja|januari\s*18/i,
    tShift + 10,
    totalSec - 18,
    totalSec * 0.74
  );

  const cuts = [0, tQ1, tQ2, tQ3, tQ4, tShift, tRecap, totalSec];
  const totalFrames = Math.round(totalSec * fps);
  const minSceneFrames = fps * 8;

  const refined = [];
  let cursorFrame = 0;

  for (let idx = 0; idx < SCENE_BLUEPRINTS.length; idx++) {
    const bp = SCENE_BLUEPRINTS[idx];
    const remaining = SCENE_BLUEPRINTS.length - idx - 1;
    const maxEnd = totalFrames - remaining * minSceneFrames;

    const endFrame =
      idx === SCENE_BLUEPRINTS.length - 1
        ? totalFrames
        : Math.max(cursorFrame + minSceneFrames, Math.min(Math.round(cuts[idx + 1] * fps), maxEnd));

    const durationInFrames = Math.max(minSceneFrames, endFrame - cursorFrame);
    const startSec = +(cursorFrame / fps).toFixed(2);
    const endSec = +((cursorFrame + durationInFrames) / fps).toFixed(2);
    const durSec = +(durationInFrames / fps).toFixed(2);

    const slice = Array.isArray(segments)
      ? segments.filter((s) => Number(s?.start ?? 0) >= startSec && Number(s?.start ?? 0) < endSec)
      : [];
    const sliceText = cleanCaption(slice.map((s) => s?.text || "").join(" "));
    const shortCaption = toShortCaption(sliceText || bp.title);
    const subtitleSegments = buildSubtitleSegments(slice, startSec, durSec, sliceText || bp.title);
    const cues = buildMonthCues(slice, startSec, durSec, bp);

    refined.push({
      id: bp.id,
      chapterLabel: bp.chapterLabel,
      title: bp.title,
      archetype: bp.archetype,
      layoutType: bp.layoutType,
      cardAnimation: bp.cardAnimation,
      accentVariant: bp.accentVariant,
      startFrame: cursorFrame,
      endFrame: cursorFrame + durationInFrames,
      durationInFrames,
      durationInSeconds: durSec,
      startSec,
      endSec,
      subtitle: shortCaption,
      narration: sliceText || shortCaption,
      subtitleSegments,
      kpiCards: bp.kpiCards,
      monthlyBreakdown: bp.monthlyBreakdown,
      cues,
      calendarData: {
        totalDays: 365,
        holidays: 18,
        collectiveLeaves: 5,
        workingDays: 245,
        monthlyDays: MONTHLY_DATA.map((m) => m.days),
        highlights: HIGHLIGHTS,
        shiftRules: bp.shiftRules,
      },
      visualData: {
        cardAnimation: bp.cardAnimation,
        activeMonth: bp.defaultMonth,
        calloutDates: bp.calloutDates,
        metrics: bp.metrics,
        steps: bp.steps,
        monthlyDays: MONTHLY_DATA.map((m) => m.days),
        enableConveyor: bp.enableConveyor,
        cues,
        calendarData: {
          totalDays: 365,
          holidays: 18,
          collectiveLeaves: 5,
          workingDays: 245,
          monthlyDays: MONTHLY_DATA.map((m) => m.days),
          highlights: HIGHLIGHTS,
          shiftRules: bp.shiftRules,
        },
      },
    });

    cursorFrame += durationInFrames;
  }

  const finalFrames = refined.reduce((acc, s) => acc + s.durationInFrames, 0);
  const updated = {
    ...manifest,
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
    `[PACING OK] 7 scenes terkunci (${updated.durationSeconds}s / ${finalFrames} frames).`
  );
}

main();
