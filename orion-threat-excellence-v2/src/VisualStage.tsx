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
        transform: `scale(${interpolate(p, [0, 1], [0.78, 1])})`,
      };
    case "stagger-reveal":
      return {
        opacity: p,
        transform: `translateY(${(1 - p) * 28}px) scale(${interpolate(p, [0, 1], [0.96, 1])})`,
      };
    case "flip-card": {
      const deg = interpolate(p, [0, 1], [58, 0]);
      return {
        opacity: p,
        transform: `perspective(1200px) rotateY(${deg}deg)`,
      };
    }
    case "floating-card": {
      const floatY = Math.sin(t * 2.1 + index * 0.85) * 5;
      return {
        opacity: p,
        transform: `translateY(${(1 - p) * 20 + floatY}px)`,
      };
    }
    case "stack-build": {
      const depth = Math.max(0, 2 - (index % 3));
      return {
        opacity: interpolate(p, [0, 1], [0.4, 1]),
        transform: `translateY(${(1 - p) * 34 - depth * 4}px) scale(${1 - depth * 0.025 + p * 0.025})`,
        zIndex: 10 + index,
      };
    }
    case "split-reveal": {
      const insetPct = interpolate(p, [0, 1], [36, 0]);
      return {
        opacity: p,
        clipPath: `inset(0% ${insetPct}% 0% ${insetPct}% round 20px)`,
      };
    }
    case "orbit-card": {
      const angle = t * 1.2 + index * 1.05;
      const r = (1 - p) * 24 + 3;
      return {
        opacity: p,
        transform: `translate(${Math.cos(angle) * r}px, ${Math.sin(angle) * r}px)`,
      };
    }
    case "morph-card": {
      const radius = interpolate(p, [0, 1], [56, 20]);
      return {
        opacity: p,
        borderRadius: radius,
        transform: `scale(${interpolate(p, [0, 1], [0.9, 1])})`,
      };
    }
    case "parallax-card":
    default: {
      const layerOffset = (index % 3 - 1) * 14 * (progress - 0.5);
      return {
        opacity: p,
        transform: `translateY(${(1 - p) * 24 + layerOffset}px)`,
      };
    }
  }
}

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

  // Resolve cue aktif berdasarkan detik narasi
  const cues = visualData?.cues || [];
  const activeCue = cues
    .slice()
    .reverse()
    .find((c) => currentSec >= Number(c.atSec || 0));

  const cueMonth =
    activeCue?.type === "month" && Number(activeCue.target) >= 1 && Number(activeCue.target) <= 12
      ? Number(activeCue.target)
      : undefined;

  const activeMonth = cueMonth ?? visualData?.activeMonth;

  const activeBeat =
    activeCue?.label ||
    visualData?.beats
      ?.slice()
      .reverse()
      .find((b) => currentSec >= b.atSec)?.focus;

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
    const offset = -((frame * 2.4) % 240);
    return (
      <div
        style={{
          height: 54,
          borderRadius: 14,
          background: "rgba(2, 6, 23, 0.72)",
          border: "1px solid rgba(148, 163, 184, 0.25)",
          overflow: "hidden",
          position: "relative",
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
            fontSize: 18,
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
    const pulse = 0.85 + 0.15 * Math.sin((frame / Math.max(1, fps)) * 5);

    return (
      <div
        style={{
          marginTop: "auto",
          paddingTop: 12,
          borderTop: "1px solid rgba(148,163,184,0.22)",
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {renderConveyorFooter()}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(12, 1fr)",
            gap: 6,
          }}
        >
          {MONTHS.map((label, i) => {
            const active = activeMonth === i + 1;
            return (
              <div
                key={label}
                style={{
                  textAlign: "center",
                  fontSize: 16,
                  fontWeight: active ? 900 : 600,
                  padding: "6px 0",
                  borderRadius: 8,
                  background: active
                    ? accentColor
                    : "rgba(148,163,184,0.12)",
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
          <div
            style={{
              width: `${progressPct}%`,
              height: "100%",
              background: accentColor,
            }}
          />
        </div>
      </div>
    );
  };

  const renderBackdropStage = (children: React.ReactNode) => (
    <div
      style={{
        width: "100%",
        flex: 1,
        minHeight: 860,
        borderRadius: 28,
        overflow: "hidden",
        position: "relative",
        border: borderStyle,
        boxShadow: shadowStyle,
        background: isPaper ? "#F8FAFC" : "#0B1222",
        padding: 28,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {(resolvedVideo || resolvedImage) && (
        <div style={{ position: "absolute", inset: 0, opacity: 0.2 }}>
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
          gap: 18,
        }}
      >
        {children}
        {renderBottomStrip()}
      </div>
    </div>
  );

  // 1. DotMatrix365 + KPI + Radial Progress
  if (layoutType === "metric-chart" && visualData?.metrics?.length) {
    const totalDots = visualData.calendarData?.totalDays || 365;
    const targetWorking = visualData.calendarData?.workingDays || 245;
    const filledDots = Math.round(
      interpolate(
        frame,
        [0, Math.min(sceneDurationInFrames, fps * 3.5)],
        [0, targetWorking],
        { extrapolateRight: "clamp" }
      )
    );
    const ringPct = Math.round((filledDots / Math.max(1, totalDots)) * 100);

    return renderBackdropStage(
      <>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 16,
          }}
        >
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
                  padding: "22px 24px",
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
                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 700,
                    color: textColor,
                    marginTop: 8,
                  }}
                >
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
            borderRadius: 22,
            padding: 22,
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            ...getCardMotionStyle(
              resolvePreset(4),
              4,
              frame,
              fps,
              sceneDurationInFrames
            ),
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: 24, fontWeight: 800, color: textColor }}>
              DOT MATRIX {totalDots} HARI • {ringPct}%
            </span>
            <span style={{ fontSize: 22, fontWeight: 800, color: accentColor }}>
              {activeBeat || visualData.highlightStat || "245 EFEKTIF"}
            </span>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(25, 1fr)",
              gap: 5,
              marginTop: 14,
            }}
          >
            {Array.from({ length: totalDots }).map((_, i) => {
              const isHoliday = i >= 347 && i < 365;
              return (
                <div
                  key={i}
                  style={{
                    height: 11,
                    borderRadius: 4,
                    background: isHoliday
                      ? "#F87171"
                      : i < filledDots
                      ? accentColor
                      : "rgba(148,163,184,0.22)",
                  }}
                />
              );
            })}
          </div>
        </div>
      </>
    );
  }

  // 2. GhostBarRace12M + YearGridSummary
  if (layoutType === "cycle-loop") {
    const maxVal = Math.max(...monthlyDays, 24);
    const activeBarIdx =
      activeCue?.type === "bar" && Number(activeCue.target) >= 1 && Number(activeCue.target) <= 12
        ? Number(activeCue.target) - 1
        : typeof activeMonth === "number"
        ? activeMonth - 1
        : 11;

    return renderBackdropStage(
      <>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
            gap: 12,
          }}
        >
          {monthlyDays.map((days, idx) => {
            const isActive = idx === activeBarIdx;
            const hl = visualData?.calendarData?.highlights?.find(
              (h) => h.month === idx + 1
            );
            const motionStyle = getCardMotionStyle(
              resolvePreset(idx),
              idx,
              frame,
              fps,
              sceneDurationInFrames
            );
            return (
              <div
                key={MONTHS[idx]}
                style={{
                  background: isActive ? accentColor : cardBg,
                  color: isActive ? "#0F172A" : textColor,
                  border: borderStyle,
                  borderRadius: 16,
                  padding: "14px 16px",
                  ...motionStyle,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 18,
                    fontWeight: 800,
                  }}
                >
                  <span>{MONTHS[idx]}</span>
                  {hl?.tag ? <span>{hl.tag}</span> : null}
                </div>
                <div
                  style={{
                    fontSize: 34,
                    fontWeight: 900,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {days}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            background: cardBg,
            border: borderStyle,
            borderRadius: 22,
            padding: 22,
            height: 290,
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
                <span style={{ fontSize: 17, fontWeight: 800, color: textColor }}>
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
              </div>
            );
          })}
        </div>
      </>
    );
  }

  // 3. ShiftRuleMatrix / Split Comparison
  if (layoutType === "split-comparison" && visualData) {
    const shiftRules = visualData.calendarData?.shiftRules;
    if (shiftRules?.length) {
      return renderBackdropStage(
        <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
          {shiftRules.map((rule, idx) => (
            <div
              key={`${rule.group}-${idx}`}
              style={{
                background: cardBg,
                border: borderStyle,
                borderRadius: 22,
                padding: "24px 26px",
                display: "flex",
                flexDirection: "column",
                gap: 8,
                ...getCardMotionStyle(
                  resolvePreset(idx),
                  idx,
                  frame,
                  fps,
                  sceneDurationInFrames
                ),
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 32, fontWeight: 900, color: accentColor }}>
                  {rule.group}
                </span>
                <span
                  style={{
                    fontSize: 20,
                    fontWeight: 800,
                    padding: "6px 14px",
                    borderRadius: 999,
                    background: "rgba(148,163,184,0.18)",
                    color: textColor,
                  }}
                >
                  {rule.window}
                </span>
              </div>
              <div style={{ fontSize: 26, fontWeight: 600, color: textColor }}>
                {rule.note}
              </div>
            </div>
          ))}
        </div>
      );
    }

    const sides = [visualData.leftSide, visualData.rightSide].filter(Boolean);
    return renderBackdropStage(
      <div style={{ display: "flex", flexDirection: "column", gap: 20, flex: 1 }}>
        {sides.map((side, idx) => (
          <div
            key={idx}
            style={{
              flex: 1,
              background: cardBg,
              border: borderStyle,
              borderRadius: 24,
              padding: 28,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 14,
              ...getCardMotionStyle(
                resolvePreset(idx + 1),
                idx,
                frame,
                fps,
                sceneDurationInFrames
              ),
            }}
          >
            <div
              style={{
                alignSelf: "flex-start",
                background: side!.isPositive ? "#16A34A" : "#DC2626",
                color: "#FFFFFF",
                fontSize: 24,
                fontWeight: 900,
                padding: "8px 18px",
                borderRadius: 12,
              }}
            >
              {side!.label}
            </div>
            {side!.points.map((pt, i) => (
              <div
                key={i}
                style={{ fontSize: 32, fontWeight: 800, color: textColor, lineHeight: 1.25 }}
              >
                • {pt}
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  // 4. MonthCalendarStage / Callout Dates & Steps
  const steps = visualData?.steps || [];
  const highlights = visualData?.calendarData?.highlights || [];

  return renderBackdropStage(
    <>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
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
                  fontSize: 22,
                  padding: "8px 16px",
                  borderRadius: 999,
                }}
              >
                {d}
              </span>
            );
          }
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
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
                borderRadius: 22,
                padding: "24px 26px",
                display: "flex",
                alignItems: "center",
                gap: 20,
                ...getCardMotionStyle(
                  resolvePreset(index),
                  index,
                  frame,
                  fps,
                  sceneDurationInFrames
                ),
              }}
            >
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 16,
                  background: accentColor,
                  color: "#0F172A",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 26,
                  fontWeight: 900,
                  flexShrink: 0,
                }}
              >
                {iconChar}
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: 34,
                    fontWeight: 900,
                    color: textColor,
                    textDecoration: step.strike ? "line-through #DC2626 4px" : "none",
                  }}
                >
                  {step.title}
                </div>
                {step.detail && (
                  <div style={{ fontSize: 25, fontWeight: 600, color: subTextColor, marginTop: 6 }}>
                    {step.detail}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};
