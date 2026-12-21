import React from "react";
import {
  Img,
  Video,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type CardAnimationPreset =
  | "slide-in"
  | "scale-pop"
  | "stagger-reveal"
  | "flip-card"
  | "floating-card"
  | "stack-build"
  | "split-reveal"
  | "orbit-card"
  | "morph-card"
  | "parallax-card";

export interface CueItem {
  atSec: number;
  type?: "month" | "date" | "bar" | "kpi" | "shift" | "focus";
  target?: string | number;
  label?: string;
  badge?: string;
  color?: string;
}

export interface CalendarHighlight {
  month: number; // 1..12
  day?: number;
  label: string;
  tag?: "FD" | "SO" | "LN" | "CB" | string;
}

export interface ShiftRuleItem {
  group: string;
  window: string;
  note: string;
}

export interface CalendarDomainData {
  totalDays?: number;
  holidays?: number;
  collectiveLeaves?: number;
  workingDays?: number;
  monthlyDays?: number[];
  highlights?: CalendarHighlight[];
  shiftRules?: ShiftRuleItem[];
}

export interface VisualStep {
  title: string;
  detail?: string;
  icon?: string;
  strike?: boolean;
  checked?: boolean;
  month?: number;
}

export interface VisualData {
  leftSide?: {
    label: string;
    points: string[];
    isPositive?: boolean;
  };
  rightSide?: {
    label: string;
    points: string[];
    isPositive?: boolean;
  };
  steps?: VisualStep[];
  highlightStat?: string;
  metrics?: { label: string; value: number; unit?: string }[];
  activeMonth?: number;
  calloutDates?: string[];
  monthlyDays?: number[];
  beats?: { atSec: number; focus: string }[];
  cues?: CueItem[];
  calendarData?: CalendarDomainData;
  cardAnimation?: CardAnimationPreset;
  enableConveyor?: boolean;
}

interface VisualStageProps {
  layoutType: string;
  theme?: "editorial-paper" | "dark-glass";
  accentColor: string;
  imageUrl?: string;
  videoUrl?: string;
  mediaFile?: string;
  visualData?: VisualData;
  sceneDurationInFrames: number;
  cardAnimation?: CardAnimationPreset;
}

const MONTHS = [
  "JAN", "FEB", "MAR", "APR", "MEI", "JUN",
  "JUL", "AGU", "SEP", "OKT", "NOV", "DES",
];

const MONTHS_FULL = [
  "JANUARI", "FEBRUARI", "MARET", "APRIL", "MEI", "JUNI",
  "JULI", "AGUSTUS", "SEPTEMBER", "OKTOBER", "NOVEMBER", "DESEMBER",
];

const WEEKDAYS = ["SEN", "SEL", "RAB", "KAM", "JUM", "SAB", "MIN"];

// Kalender 2027 (1 Jan 2027 = Jumat -> offset index 4 pada grid SEN=0)
const MONTH_META_2027: { days: number; startOffset: number }[] = [
  { days: 31, startOffset: 4 }, // Jan
  { days: 28, startOffset: 0 }, // Feb
  { days: 31, startOffset: 0 }, // Mar
  { days: 30, startOffset: 3 }, // Apr
  { days: 31, startOffset: 5 }, // Mei
  { days: 30, startOffset: 1 }, // Jun
  { days: 31, startOffset: 3 }, // Jul
  { days: 31, startOffset: 6 }, // Agu
  { days: 30, startOffset: 2 }, // Sep
  { days: 31, startOffset: 4 }, // Okt
  { days: 30, startOffset: 0 }, // Nov
  { days: 31, startOffset: 2 }, // Des
];

// Diselaraskan dengan VO Kalender Kerja PT Aisin Indonesia 2027
const KEY_DATES_2027: Record<number, { days: number[]; label: string; tag: string }> = {
  1: { days: [1, 4, 5], label: "Tahun Baru, Cuti Bersama & Isra Mikraj", tag: "LN" },
  2: { days: [6], label: "Libur Imlek & Stabilisasi", tag: "LN" },
  3: {
    days: [8, 10, 11, 12, 16, 17, 26, 28],
    label: "Nyepi, Idul Fitri, Cuti Bersama & Paskah",
    tag: "CB",
  },
  4: { days: [], label: "Ritme Penuh 22 Hari Kerja", tag: "OK" },
  5: {
    days: [1, 6, 17, 20],
    label: "Hari Buruh, Kenaikan Yesus & Waisak",
    tag: "LN",
  },
  6: { days: [1, 6], label: "Hari Lahir Pancasila & Target Semester 1", tag: "LN" },
  7: { days: [3], label: "Family Day PT Aisin Indonesia", tag: "FD" },
  8: { days: [15, 17], label: "Maulid Nabi & HUT RI", tag: "LN" },
  9: { days: [29, 30], label: "Pelaksanaan Stock Opname", tag: "SO" },
  10: { days: [], label: "Kapasitas Optimal 21 Hari Kerja", tag: "OK" },
  11: { days: [], label: "Target Puncak 22 Hari Kerja", tag: "OK" },
  12: {
    days: [20, 25, 26, 31],
    label: "SO (20), Natal (25), Isra Mikraj (26) & CB (31)",
    tag: "SO",
  },
};

const DEFAULT_MONTHLY_DAYS = [
  18, 20.5, 13.5, 22, 19.5, 21.5, 22, 21, 22, 21, 22, 22,
];

const DEFAULT_PRESET_CYCLE: CardAnimationPreset[] = [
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

const ICONS: Record<string, string> = {
  shield: "🛡️",
  bolt: "⚡",
  check: "✅",
  alert: "⚠️",
  chart: "📊",
  gear: "⚙️",
  book: "📖",
  fire: "🔥",
  brain: "🧠",
  moon: "🌙",
};

const isVideoAsset = (src?: string) =>
  Boolean(src && /\.(mp4|webm|mov)(\?.*)?$/i.test(src));

const safeStaticFile = (file?: string) => {
  const trimmed = (file || "").trim().replace(/^\/+/, "");
  if (!trimmed) return undefined;
  try {
    return staticFile(trimmed);
  } catch {
    return undefined;
  }
};

function getCardMotionStyle(
  preset: CardAnimationPreset,
  index: number,
  frame: number,
  fps: number,
  sceneDurationInFrames: number
): React.CSSProperties {
  const delay = index * 5;
  const f = Math.max(0, frame - delay);
  const p = spring({ frame: f, fps, config: { damping: 15, stiffness: 145 } });
  const t = frame / Math.max(1, fps);
  const progress = Math.min(
    1,
    Math.max(0, frame / Math.max(1, sceneDurationInFrames))
  );

  switch (preset) {
    case "slide-in": {
      const dir = index % 2 === 0 ? -1 : 1;
      return {
        opacity: p,
        transform: `translateX(${(1 - p) * 72 * dir}px)`,
      };
    }
    case "scale-pop":
      return {
        opacity: p,
        transform: `scale(${interpolate(p, [0, 1], [0.8, 1])})`,
      };
    case "stagger-reveal":
      return {
        opacity: p,
        transform: `translateY(${(1 - p) * 28}px) scale(${interpolate(p, [0, 1], [0.96, 1])})`,
      };
    case "flip-card": {
      const deg = interpolate(p, [0, 1], [54, 0]);
      return {
        opacity: p,
        transform: `perspective(1200px) rotateY(${deg}deg)`,
      };
    }
    case "floating-card": {
      const floatY = Math.sin(t * 2.1 + index * 0.85) * 4;
      return {
        opacity: p,
        transform: `translateY(${(1 - p) * 18 + floatY}px)`,
      };
    }
    case "stack-build": {
      const depth = Math.max(0, 2 - (index % 3));
      return {
        opacity: interpolate(p, [0, 1], [0.4, 1]),
        transform: `translateY(${(1 - p) * 30 - depth * 3}px) scale(${1 - depth * 0.02 + p * 0.02})`,
        zIndex: 10 + index,
      };
    }
    case "split-reveal": {
      const insetPct = interpolate(p, [0, 1], [32, 0]);
      return {
        opacity: p,
        clipPath: `inset(0% ${insetPct}% 0% ${insetPct}% round 20px)`,
      };
    }
    case "orbit-card": {
      const angle = t * 1.2 + index * 1.05;
      const r = (1 - p) * 20 + 2.5;
      return {
        opacity: p,
        transform: `translate(${Math.cos(angle) * r}px, ${Math.sin(angle) * r}px)`,
      };
    }
    case "morph-card": {
      const radius = interpolate(p, [0, 1], [48, 20]);
      return {
        opacity: p,
        borderRadius: radius,
        transform: `scale(${interpolate(p, [0, 1], [0.92, 1])})`,
      };
    }
    case "parallax-card":
    default: {
      const layerOffset = ((index % 3) - 1) * 12 * (progress - 0.5);
      return {
        opacity: p,
        transform: `translateY(${(1 - p) * 22 + layerOffset}px)`,
      };
    }
  }
}

const MiniMonthCalendar: React.FC<{
  month: number;
  workDays: number;
  accentColor: string;
  cardBg: string;
  borderStyle: string;
  textColor: string;
  subTextColor: string;
  frame: number;
  fps: number;
}> = ({
  month,
  workDays,
  accentColor,
  cardBg,
  borderStyle,
  textColor,
  subTextColor,
  frame,
  fps,
}) => {
  const safeMonth = Math.min(12, Math.max(1, month));
  const meta = MONTH_META_2027[safeMonth - 1];
  const keyInfo = KEY_DATES_2027[safeMonth] || { days: [], label: "Operasional Normal", tag: "OK" };
  const pulse = 0.92 + 0.08 * Math.sin((frame / Math.max(1, fps)) * 5.2);

  const cells: (number | null)[] = [];
  for (let i = 0; i < meta.startOffset; i++) cells.push(null);
  for (let d = 1; d <= meta.days; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div
      style={{
        background: cardBg,
        border: borderStyle,
        borderRadius: 24,
        padding: "18px 20px 20px 20px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        flex: 1,
        justifyContent: "space-between",
      }}
    >
      {/* Ring spiral jilid kalender */}
      <div style={{ display: "flex", justifyContent: "space-around", marginTop: -6 }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 12,
              height: 20,
              borderRadius: 999,
              background: "rgba(148,163,184,0.45)",
              border: "2px solid rgba(15,23,42,0.8)",
            }}
          />
        ))}
      </div>

      {/* Header bulan aktif */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 28, fontWeight: 900, color: textColor, letterSpacing: 1 }}>
            {MONTHS_FULL[safeMonth - 1]} 2027
          </div>
          <div style={{ fontSize: 18, fontWeight: 600, color: subTextColor }}>
            {keyInfo.label}
          </div>
        </div>
        <div
          style={{
            background: accentColor,
            color: "#0F172A",
            borderRadius: 14,
            padding: "8px 16px",
            textAlign: "right",
            flexShrink: 0,
          }}
        >
          <div style={{ fontSize: 24, fontWeight: 900, lineHeight: 1 }}>{workDays}</div>
          <div style={{ fontSize: 13, fontWeight: 800 }}>HARI KERJA</div>
        </div>
      </div>

      {/* Baris nama hari */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6 }}>
        {WEEKDAYS.map((wd, idx) => (
          <div
            key={wd}
            style={{
              textAlign: "center",
              fontSize: 15,
              fontWeight: 800,
              color: idx >= 5 ? "#F87171" : subTextColor,
              paddingBottom: 2,
            }}
          >
            {wd}
          </div>
        ))}
      </div>

      {/* Grid tanggal */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, flex: 1 }}>
        {cells.map((day, idx) => {
          if (day === null) {
            return <div key={`empty-${idx}`} />;
          }
          const isWeekend = idx % 7 >= 5;
          const isHighlighted = keyInfo.days.includes(day);
          const bg = isHighlighted
            ? "#FACC15"
            : isWeekend
            ? "rgba(248,113,113,0.14)"
            : "rgba(148,163,184,0.10)";
          const fg = isHighlighted
            ? "#0F172A"
            : isWeekend
            ? "#FCA5A5"
            : textColor;
          return (
            <div
              key={day}
              style={{
                borderRadius: 10,
                background: bg,
                color: fg,
                border: isHighlighted ? "2px solid #FFFFFF" : "1px solid rgba(148,163,184,0.12)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
                fontWeight: isHighlighted ? 900 : 700,
                minHeight: 40,
                transform: isHighlighted ? `scale(${pulse})` : "scale(1)",
                boxShadow: isHighlighted ? "0 0 14px rgba(250,204,21,0.5)" : "none",
              }}
            >
              <span>{day}</span>
              {isHighlighted && keyInfo.tag !== "OK" && (
                <span style={{ fontSize: 10, fontWeight: 900, lineHeight: 1 }}>
                  {keyInfo.tag}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const VisualStage: React.FC<VisualStageProps> = ({
  layoutType,
  theme = "dark-glass",
  accentColor,
  imageUrl,
  videoUrl,
  mediaFile,
  visualData,
  sceneDurationInFrames,
  cardAnimation,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / Math.max(1, fps);

  const resolvedMedia = safeStaticFile(mediaFile);
  const resolvedVideo =
    videoUrl || (isVideoAsset(mediaFile) ? resolvedMedia : undefined);
  const resolvedImage =
    imageUrl || (!isVideoAsset(mediaFile) ? resolvedMedia : undefined);

  const isPaper = theme === "editorial-paper";
  const cardBg = isPaper ? "#FFFFFF" : "rgba(15, 23, 42, 0.88)";
  const textColor = isPaper ? "#0F172A" : "#F8FAFC";
  const subTextColor = isPaper ? "#475569" : "#CBD5E1";
  const borderStyle = isPaper
    ? "3px solid #0F172A"
    : "1.5px solid rgba(255, 255, 255, 0.16)";
  const shadowStyle = isPaper
    ? "8px 8px 0px #0F172A"
    : "0 18px 40px rgba(0, 0, 0, 0.45)";

  const cues = visualData?.cues || [];
  const activeCue = cues
    .slice()
    .reverse()
    .find((c) => currentSec >= Number(c.atSec || 0));

  const cueMonth =
    (activeCue?.type === "month" || activeCue?.type === "bar") &&
    Number(activeCue.target) >= 1 &&
    Number(activeCue.target) <= 12
      ? Number(activeCue.target)
      : undefined;

  const activeMonth = cueMonth ?? visualData?.activeMonth ?? 1;

  const monthlyDays =
    visualData?.calendarData?.monthlyDays?.length === 12
      ? visualData.calendarData.monthlyDays
      : visualData?.monthlyDays?.length === 12
      ? visualData.monthlyDays
      : DEFAULT_MONTHLY_DAYS;

  const mediaScale = interpolate(
    frame,
    [0, Math.max(1, sceneDurationInFrames)],
    [1.02, 1.1],
    { extrapolateRight: "clamp" }
  );

  const resolvePreset = (index: number): CardAnimationPreset =>
    cardAnimation ||
    visualData?.cardAnimation ||
    DEFAULT_PRESET_CYCLE[index % DEFAULT_PRESET_CYCLE.length];

  const renderConveyorFooter = () => {
    if (!visualData?.enableConveyor) return null;
    const offset = -((frame * 2.4) % 260);
    return (
      <div
        style={{
          height: 46,
          borderRadius: 12,
          background: "rgba(2, 6, 23, 0.78)",
          border: "1px solid rgba(148, 163, 184, 0.25)",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 28,
            transform: `translateX(${offset}px)`,
            whiteSpace: "nowrap",
            fontSize: 17,
            fontWeight: 800,
            color: accentColor,
            letterSpacing: 1.5,
          }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i}>
              ⚙️ AISIN 2027 • 245 HARI • FD 3 JUL • SO SEP & DES •
            </span>
          ))}
        </div>
      </div>
    );
  };

  const renderBottomStrip = () => {
    const progressPct = Math.min(
      100,
      Math.max(0, (frame / Math.max(1, sceneDurationInFrames)) * 100)
    );
    const pulse = 0.88 + 0.12 * Math.sin((frame / Math.max(1, fps)) * 5);

    return (
      <div
        style={{
          marginTop: "auto",
          paddingTop: 10,
          borderTop: "1px solid rgba(148,163,184,0.22)",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        {renderConveyorFooter()}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: 5 }}>
          {MONTHS.map((label, i) => {
            const active = activeMonth === i + 1;
            return (
              <div
                key={label}
                style={{
                  textAlign: "center",
                  fontSize: 15,
                  fontWeight: active ? 900 : 600,
                  padding: "6px 0",
                  borderRadius: 8,
                  background: active ? accentColor : "rgba(148,163,184,0.12)",
                  color: active ? "#0F172A" : subTextColor,
                  transform: active ? `scale(${pulse})` : "scale(1)",
                }}
              >
                {label}
              </div>
            );
          })}
        </div>
        <div
          style={{
            width: "100%",
            height: 6,
            borderRadius: 999,
            background: "rgba(148,163,184,0.2)",
            overflow: "hidden",
          }}
        >
          <div style={{ width: `${progressPct}%`, height: "100%", background: accentColor }} />
        </div>
      </div>
    );
  };

  const renderBackdropStage = (children: React.ReactNode) => (
    <div
      style={{
        width: "100%",
        flex: 1,
        minHeight: 0,
        borderRadius: 28,
        overflow: "hidden",
        position: "relative",
        border: borderStyle,
        boxShadow: shadowStyle,
        background: isPaper ? "#F8FAFC" : "#0B1222",
        padding: 24,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {(resolvedVideo || resolvedImage) && (
        <div style={{ position: "absolute", inset: 0, opacity: 0.18 }}>
          {resolvedVideo ? (
            <Video
              src={resolvedVideo}
              muted
              loop
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${mediaScale})`,
              }}
            />
          ) : (
            <Img
              src={resolvedImage!}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${mediaScale})`,
              }}
            />
          )}
        </div>
      )}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {children}
        {renderBottomStrip()}
      </div>
    </div>
  );

  // 1. DOT-MATRIX 365 PENUH + RADIAL RING + 4 KPI
  if (layoutType === "metric-chart" && visualData?.metrics?.length) {
    const totalDots = visualData.calendarData?.totalDays || 365;
    const targetWorking = visualData.calendarData?.workingDays || 245;
    const filledDots = Math.round(
      interpolate(
        frame,
        [0, Math.min(sceneDurationInFrames, fps * 14)],
        [0, targetWorking],
        { extrapolateRight: "clamp" }
      )
    );
    const ringPct = Math.round((filledDots / Math.max(1, totalDots)) * 100);
    const ringAngle = Math.round((filledDots / Math.max(1, totalDots)) * 360);

    return renderBackdropStage(
      <>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 14 }}>
          {visualData.metrics.map((m, idx) => {
            const motionStyle = getCardMotionStyle(
              resolvePreset(idx),
              idx,
              frame,
              fps,
              sceneDurationInFrames
            );
            return (
              <div
                key={`${m.label}-${idx}`}
                style={{
                  background: cardBg,
                  border: borderStyle,
                  borderRadius: 20,
                  padding: "20px 22px",
                  ...motionStyle,
                }}
              >
                <div
                  style={{
                    fontSize: 64,
                    fontWeight: 900,
                    color: accentColor,
                    fontVariantNumeric: "tabular-nums",
                    lineHeight: 1,
                  }}
                >
                  {m.value}
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, color: textColor, marginTop: 6 }}>
                  {m.label}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            background: cardBg,
            border: borderStyle,
            borderRadius: 24,
            padding: 20,
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 16,
            ...getCardMotionStyle(resolvePreset(4), 4, frame, fps, sceneDurationInFrames),
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <div>
              <div style={{ fontSize: 24, fontWeight: 900, color: textColor }}>
                DOT MATRIX {totalDots} HARI
              </div>
              <div style={{ fontSize: 18, fontWeight: 600, color: subTextColor, marginTop: 4 }}>
                Biru: {filledDots} Hari Kerja • Merah: 18 Libur Nasional
              </div>
            </div>
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: "50%",
                background: `conic-gradient(${accentColor} ${ringAngle}deg, rgba(148,163,184,0.2) 0deg)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: "50%",
                  background: "#0B1222",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span style={{ fontSize: 22, fontWeight: 900, color: textColor, lineHeight: 1 }}>
                  {ringPct}%
                </span>
                <span style={{ fontSize: 11, fontWeight: 700, color: subTextColor }}>EFEKTIF</span>
              </div>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(25, 1fr)",
              gap: 6,
              flex: 1,
              alignContent: "stretch",
            }}
          >
            {Array.from({ length: totalDots }).map((_, i) => {
              const isHoliday = i >= 347 && i < 365;
              return (
                <div
                  key={i}
                  style={{
                    borderRadius: 5,
                    minHeight: 18,
                    background: isHoliday
                      ? "#F87171"
                      : i < filledDots
                      ? accentColor
                      : "rgba(148,163,184,0.20)",
                  }}
                />
              );
            })}
          </div>
        </div>
      </>
    );
  }

  // 2. REKAP 12 BULAN + GHOST BAR RACE + CLOSING LOCKUP
  if (layoutType === "cycle-loop") {
    const maxVal = Math.max(...monthlyDays, 24);
    const activeBarIdx = Math.max(0, Math.min(11, activeMonth - 1));
    const showClosingLockup = currentSec >= Math.max(0, sceneDurationInFrames / fps - 5.2);

    return renderBackdropStage(
      <>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 10 }}>
          {monthlyDays.map((days, idx) => {
            const isActive = idx === activeBarIdx;
            const hl = visualData?.calendarData?.highlights?.find((h) => h.month === idx + 1);
            return (
              <div
                key={MONTHS[idx]}
                style={{
                  background: isActive ? accentColor : cardBg,
                  color: isActive ? "#0F172A" : textColor,
                  border: borderStyle,
                  borderRadius: 16,
                  padding: "12px 14px",
                  ...getCardMotionStyle(resolvePreset(idx), idx, frame, fps, sceneDurationInFrames),
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17, fontWeight: 800 }}>
                  <span>{MONTHS[idx]}</span>
                  {hl?.tag ? <span>{hl.tag}</span> : null}
                </div>
                <div style={{ fontSize: 32, fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>
                  {days}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            background: showClosingLockup
              ? "linear-gradient(90deg, rgba(14,165,233,0.28), rgba(52,211,153,0.28))"
              : "rgba(15,23,42,0.92)",
            border: `1.5px solid ${accentColor}`,
            borderRadius: 18,
            padding: "14px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {showClosingLockup ? (
            <div style={{ width: "100%", textAlign: "center" }}>
              <div style={{ fontSize: 24, fontWeight: 900, color: "#FFFFFF", letterSpacing: 1.4 }}>
                SATU TAHUN • SATU RITME • SATU TUJUAN
              </div>
              <div style={{ fontSize: 17, fontWeight: 700, color: accentColor, marginTop: 2 }}>
                PT AISIN INDONESIA • KALENDER KERJA 2027
              </div>
            </div>
          ) : (
            <>
              <span style={{ fontSize: 20, fontWeight: 800, color: textColor }}>
                FOKUS BULAN: {MONTHS_FULL[activeBarIdx]}
              </span>
              <span style={{ fontSize: 22, fontWeight: 900, color: "#FACC15" }}>
                {monthlyDays[activeBarIdx]} HARI KERJA
              </span>
            </>
          )}
        </div>

        <div
          style={{
            background: cardBg,
            border: borderStyle,
            borderRadius: 22,
            padding: "22px 18px 18px 18px",
            flex: 1,
            display: "flex",
            alignItems: "flex-end",
            gap: 10,
          }}
        >
          {monthlyDays.map((days, idx) => {
            const isActive = idx === activeBarIdx;
            const barDelay = idx * 4;
            const barGrow = spring({
              frame: Math.max(0, frame - barDelay),
              fps,
              config: { damping: 160 },
            });
            const hPct = (days / maxVal) * 100 * barGrow;
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span style={{ fontSize: 16, fontWeight: 800, color: isActive ? "#FACC15" : textColor }}>
                  {days}
                </span>
                <div
                  style={{
                    width: "100%",
                    height: `${hPct}%`,
                    borderRadius: 8,
                    background: isActive ? "#FACC15" : accentColor,
                    boxShadow: isActive ? "0 0 18px rgba(250,204,21,0.65)" : "none",
                  }}
                />
                <span style={{ fontSize: 13, fontWeight: 700, color: subTextColor }}>
                  {MONTHS[idx]}
                </span>
              </div>
            );
          })}
        </div>
      </>
    );
  }

  // 3. OPERASIONAL SHIFT + LEGENDA KODE KALENDER DIPADATKAN (06)
  if (layoutType === "split-comparison" && visualData) {
    const shiftRules = visualData.calendarData?.shiftRules;
    if (shiftRules?.length) {
      const legends = [
        { code: "LN", color: "#F87171", title: "Libur Nasional", desc: "18 hari resmi pemerintah" },
        { code: "CB", color: "#FB923C", title: "Cuti Bersama", desc: "5 hari ketetapan bersama" },
        { code: "FD", color: "#38BDF8", title: "Family Day", desc: "3 Juli 2027 (kebersamaan)" },
        { code: "SO", color: "#FACC15", title: "Stock Opname", desc: "29–30 Sep & 20 Des 2027" },
      ];
      return renderBackdropStage(
        <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
          {shiftRules.map((rule, idx) => (
            <div
              key={`${rule.group}-${idx}`}
              style={{
                background: cardBg,
                border: borderStyle,
                borderRadius: 22,
                padding: "22px 24px",
                display: "flex",
                flexDirection: "column",
                gap: 8,
                ...getCardMotionStyle(resolvePreset(idx), idx, frame, fps, sceneDurationInFrames),
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 32, fontWeight: 900, color: accentColor }}>
                  {rule.group}
                </span>
                <span
                  style={{
                    fontSize: 19,
                    fontWeight: 800,
                    padding: "6px 16px",
                    borderRadius: 999,
                    background: "rgba(148,163,184,0.18)",
                    color: textColor,
                  }}
                >
                  {rule.window}
                </span>
              </div>
              <div style={{ fontSize: 24, fontWeight: 600, color: textColor }}>{rule.note}</div>
            </div>
          ))}

          {/* Panel Legenda & Kode: padat, tanpa ruang kosong tinggi */}
          <div
            style={{
              background: "rgba(15,23,42,0.92)",
              border: borderStyle,
              borderRadius: 22,
              padding: 22,
              marginTop: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div style={{ fontSize: 21, fontWeight: 900, color: accentColor, letterSpacing: 1.2 }}>
              LEGENDA & ACUAN OPERASIONAL 2027
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14 }}>
              {legends.map((item) => (
                <div
                  key={item.code}
                  style={{
                    background: "rgba(30,41,59,0.82)",
                    borderRadius: 18,
                    padding: "18px 18px",
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    border: "1px solid rgba(148,163,184,0.18)",
                  }}
                >
                  <div
                    style={{
                      width: 58,
                      height: 58,
                      borderRadius: 16,
                      background: item.color,
                      color: "#0F172A",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 22,
                      fontWeight: 900,
                      flexShrink: 0,
                    }}
                  >
                    {item.code}
                  </div>
                  <div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: textColor }}>{item.title}</div>
                    <div style={{ fontSize: 17, fontWeight: 600, color: subTextColor }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <div
              style={{
                borderTop: "1px solid rgba(148,163,184,0.22)",
                paddingTop: 12,
                textAlign: "center",
                fontSize: 18,
                fontWeight: 700,
                color: "#FACC15",
              }}
            >
              Wajib cek jadwal shift & cut-off masing-masing grup sebelum penutupan bulan
            </div>
          </div>
        </div>
      );
    }

    const sides = [visualData.leftSide, visualData.rightSide].filter(Boolean);
    return renderBackdropStage(
      <div style={{ display: "flex", flexDirection: "column", gap: 18, flex: 1 }}>
        {sides.map((side, idx) => (
          <div
            key={idx}
            style={{
              flex: 1,
              background: cardBg,
              border: borderStyle,
              borderRadius: 24,
              padding: 24,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 12,
              ...getCardMotionStyle(resolvePreset(idx + 1), idx, frame, fps, sceneDurationInFrames),
            }}
          >
            <div
              style={{
                alignSelf: "flex-start",
                background: side!.isPositive ? "#16A34A" : "#DC2626",
                color: "#FFFFFF",
                fontSize: 22,
                fontWeight: 900,
                padding: "8px 16px",
                borderRadius: 12,
              }}
            >
              {side!.label}
            </div>
            {side!.points.map((pt, i) => (
              <div key={i} style={{ fontSize: 28, fontWeight: 800, color: textColor, lineHeight: 1.25 }}>
                • {pt}
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  // 4. KUARTAL 1–4 (02–05): 3 KARTU ATAS + MINI MONTH CALENDAR 2027
  const steps = visualData?.steps || [];
  const highlights = visualData?.calendarData?.highlights || [];

  return renderBackdropStage(
    <>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        {(visualData?.calloutDates || highlights.map((h) => `${MONTHS[h.month - 1]} • ${h.label}`)).map(
          (d, i) => {
            const isCueMatch =
              activeCue?.label && d.toLowerCase().includes(activeCue.label.toLowerCase());
            return (
              <span
                key={i}
                style={{
                  background: isCueMatch ? "#FACC15" : accentColor,
                  color: "#0F172A",
                  fontWeight: 900,
                  fontSize: 19,
                  padding: "7px 14px",
                  borderRadius: 999,
                }}
              >
                {d}
              </span>
            );
          }
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {steps.map((step, index) => {
          const isHighlighted =
            (step.month && activeMonth === step.month) ||
            (activeCue?.label &&
              step.title.toLowerCase().includes(activeCue.label.toLowerCase()));
          const iconChar = ICONS[step.icon || "check"] || "✦";
          return (
            <div
              key={index}
              style={{
                background: isHighlighted ? "rgba(30, 41, 59, 0.98)" : cardBg,
                border: isHighlighted ? `2.5px solid ${accentColor}` : borderStyle,
                borderRadius: 20,
                padding: "16px 20px",
                display: "flex",
                alignItems: "center",
                gap: 16,
                ...getCardMotionStyle(resolvePreset(index), index, frame, fps, sceneDurationInFrames),
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: accentColor,
                  color: "#0F172A",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 24,
                  fontWeight: 900,
                  flexShrink: 0,
                }}
              >
                {iconChar}
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: 28,
                    fontWeight: 900,
                    color: textColor,
                    textDecoration: step.strike ? "line-through #DC2626 4px" : "none",
                  }}
                >
                  {step.title}
                </div>
                {step.detail && (
                  <div style={{ fontSize: 21, fontWeight: 600, color: subTextColor, marginTop: 2 }}>
                    {step.detail}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <MiniMonthCalendar
        month={activeMonth}
        workDays={monthlyDays[Math.max(0, Math.min(11, activeMonth - 1))] ?? 20}
        accentColor={accentColor}
        cardBg={cardBg}
        borderStyle={borderStyle}
        textColor={textColor}
        subTextColor={subTextColor}
        frame={frame}
        fps={fps}
      />
    </>
  );
};
