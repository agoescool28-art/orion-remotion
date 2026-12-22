import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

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

export interface VisualStep {
  title: string;
  detail?: string;
  icon?: string;
}

export interface VisualData {
  eyebrow?: string;
  kicker?: string;
  highlightWord?: string;
  tags?: string[];
  steps?: VisualStep[];
  metrics?: { label: string; value: number }[];
  leftSide?: { label: string; points: string[]; isPositive?: boolean };
  rightSide?: { label: string; points: string[]; isPositive?: boolean };
  stackWords?: string[];
  subNotes?: string[];
  closingLine?: string;
  cardAnimation?: CardAnimationPreset;
}

interface VisualStageProps {
  layoutType: string;
  theme?: "editorial-paper" | "dark-glass" | "warm-noir" | string;
  accentColor: string;
  visualData?: VisualData;
  sceneDurationInFrames: number;
  cardAnimation?: CardAnimationPreset;
}

const ICONS: Record<string, string> = {
  shield: "🛡️",
  bolt: "⚡",
  check: "✅",
  alert: "⚠️",
  chart: "📊",
  gear: "⚙️",
  fire: "🔥",
};

const PRESET_10: CardAnimationPreset[] = [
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

function getCardMotionStyle(
  preset: CardAnimationPreset,
  index: number,
  frame: number,
  fps: number,
  sceneDurationInFrames: number
): React.CSSProperties {
  const f = Math.max(0, frame - index * 2);
  const p = spring({ frame: f, fps, config: { damping: 15, stiffness: 140 } });
  const t = frame / Math.max(1, fps);
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, sceneDurationInFrames)));

  switch (preset) {
    case "slide-in":
      return { opacity: p, transform: `translateX(${(1 - p) * 64 * (index % 2 === 0 ? -1 : 1)}px)` };
    case "scale-pop":
      return { opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.82, 1])})` };
    case "stagger-reveal":
      return { opacity: p, transform: `translateY(${(1 - p) * 26}px)` };
    case "flip-card":
      return { opacity: p, transform: `perspective(1100px) rotateY(${interpolate(p, [0, 1], [48, 0])}deg)` };
    case "floating-card":
      return { opacity: p, transform: `translateY(${(1 - p) * 16 + Math.sin(t * 2.1 + index) * 4}px)` };
    case "stack-build":
      return { opacity: p, transform: `translateY(${(1 - p) * 28}px) scale(${0.96 + p * 0.04})` };
    case "split-reveal":
      return { opacity: p, clipPath: `inset(0% ${interpolate(p, [0, 1], [30, 0])}% 0% ${interpolate(p, [0, 1], [30, 0])}% round 20px)` };
    case "orbit-card":
      return { opacity: p, transform: `translate(${Math.cos(t + index) * 3}px, ${Math.sin(t + index) * 3}px)` };
    case "morph-card":
      return { opacity: p, borderRadius: interpolate(p, [0, 1], [44, 22]), transform: `scale(${0.93 + p * 0.07})` };
    case "parallax-card":
    default:
      return { opacity: p, transform: `translateY(${(1 - p) * 20 + ((index % 3) - 1) * 10 * (progress - 0.5)}px)` };
  }
}

export const VisualStage: React.FC<VisualStageProps> = ({
  layoutType,
  theme = "dark-glass",
  accentColor,
  visualData,
  sceneDurationInFrames,
  cardAnimation,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const progress = Math.min(1, Math.max(0, frame / Math.max(1, sceneDurationInFrames)));
  const pulse = 0.88 + 0.12 * Math.sin(t * 3.5);

  const isPaper = theme === "editorial-paper";
  const isNoir = theme === "warm-noir";

  const stageBg = isPaper
    ? "#FFFFFF"
    : isNoir
    ? "radial-gradient(circle at 50% 42%, rgba(255,106,26,0.16) 0%, #171A21 48%, #0D0E12 100%)"
    : "radial-gradient(circle at 50% 25%, rgba(56,189,248,0.14) 0%, #0F172A 60%, #070B14 100%)";

  const cardBg = isPaper ? "#F8F5EE" : isNoir ? "rgba(13,14,18,0.82)" : "rgba(15,23,42,0.88)";
  const textColor = isPaper ? "#0F172A" : isNoir ? "#E6D5B8" : "#F8FAFC";
  const subTextColor = isPaper ? "#475569" : isNoir ? "rgba(230,213,184,0.75)" : "#CBD5E1";
  const borderStyle = isPaper
    ? "2.5px solid #0F172A"
    : isNoir
    ? "1.5px solid rgba(230,213,184,0.20)"
    : "1.5px solid rgba(255,255,255,0.16)";

  const resolvePreset = (i: number): CardAnimationPreset =>
    cardAnimation || visualData?.cardAnimation || PRESET_10[i % PRESET_10.length];

  const wrapStyle: React.CSSProperties = {
    width: "100%",
    flex: 1,
    minHeight: 0,
    borderRadius: 28,
    overflow: "hidden",
    background: stageBg,
    border: borderStyle,
    padding: 28,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: 16,
  };

  const progressBar = (
    <div style={{ width: "100%", height: 5, borderRadius: 99, background: "rgba(148,163,184,0.22)", overflow: "hidden" }}>
      <div style={{ width: `${progress * 100}%`, height: "100%", background: accentColor }} />
    </div>
  );

  // 1. Noir Hero / Closing Ember
  if (layoutType === "noir-hero" || layoutType === "noir-ember") {
    const isEnd = layoutType === "noir-ember";
    return (
      <div style={wrapStyle}>
        <div style={{ fontSize: 19, fontWeight: 800, color: accentColor, letterSpacing: 2.2 }}>
          {visualData?.eyebrow || "SOROTAN"}
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 32, textAlign: "center" }}>
          <div
            style={{
              width: isEnd ? 36 : 150,
              height: isEnd ? 36 : 150,
              borderRadius: "50%",
              background: `radial-gradient(circle, #FFD28A 0%, ${accentColor} 55%, rgba(255,106,26,0) 78%)`,
              boxShadow: `0 0 ${64 * pulse}px ${isEnd ? 22 : 12}px rgba(255,106,26,0.52)`,
              transform: `scale(${0.92 + 0.14 * pulse})`,
            }}
          />
          <div style={{ fontSize: 54, fontWeight: 900, color: textColor, letterSpacing: isEnd ? 4 : 1.5, lineHeight: 1.08 }}>
            {visualData?.highlightWord || "SOROTAN UTAMA"}
          </div>
          {visualData?.kicker && (
            <div style={{ fontSize: 24, color: subTextColor, maxWidth: 820, lineHeight: 1.35 }}>
              {visualData.kicker}
            </div>
          )}
        </div>
        {progressBar}
      </div>
    );
  }

  // 2. Noir Spark / Stack
  if (layoutType === "noir-spark" || layoutType === "noir-stack") {
    const words = visualData?.stackWords || ["FOKUS", "PROSES", "MAKNA"];
    const activeIdx = Math.min(words.length - 1, Math.floor(progress * words.length));
    return (
      <div style={wrapStyle}>
        <div style={{ fontSize: 19, fontWeight: 800, color: accentColor, letterSpacing: 2 }}>
          {visualData?.eyebrow || "ALUR UTAMA"}
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }}>
          {words.map((word, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div
                key={`${word}-${idx}`}
                style={{
                  background: isActive ? "rgba(255,106,26,0.16)" : cardBg,
                  border: isActive ? `2.5px solid ${accentColor}` : borderStyle,
                  borderRadius: 22,
                  padding: "24px 28px",
                  ...getCardMotionStyle(resolvePreset(idx), idx, frame, fps, sceneDurationInFrames),
                }}
              >
                <div style={{ fontSize: 52, fontWeight: 900, color: isActive ? accentColor : textColor, letterSpacing: 2 }}>
                  {word}
                </div>
              </div>
            );
          })}
        </div>
        {progressBar}
      </div>
    );
  }

  // 3. Metric Chart (universal)
  if (layoutType === "metric-chart" && visualData?.metrics?.length) {
    return (
      <div style={wrapStyle}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 16, flex: 1, alignContent: "center" }}>
          {visualData.metrics.map((m, idx) => (
            <div
              key={`${m.label}-${idx}`}
              style={{
                background: cardBg,
                border: borderStyle,
                borderRadius: 24,
                padding: 28,
                ...getCardMotionStyle(resolvePreset(idx), idx, frame, fps, sceneDurationInFrames),
              }}
            >
              <div style={{ fontSize: 64, fontWeight: 900, color: accentColor, lineHeight: 1 }}>
                {m.value}
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: textColor, marginTop: 10 }}>
                {m.label}
              </div>
            </div>
          ))}
        </div>
        {progressBar}
      </div>
    );
  }

  // 4. Split Comparison / Cycle Loop / Bullet Cards (universal)
  const steps = visualData?.steps || [];
  return (
    <div style={wrapStyle}>
      <div style={{ fontSize: 19, fontWeight: 800, color: accentColor, letterSpacing: 2 }}>
        {visualData?.eyebrow || "RINGKASAN"}
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18 }}>
        {(steps.length > 0 ? steps : [{ title: visualData?.highlightWord || "POIN UTAMA", detail: visualData?.kicker }]).map(
          (step, idx) => (
            <div
              key={`${step.title}-${idx}`}
              style={{
                background: cardBg,
                border: borderStyle,
                borderRadius: 22,
                padding: "22px 24px",
                display: "flex",
                alignItems: "center",
                gap: 18,
                ...getCardMotionStyle(resolvePreset(idx), idx, frame, fps, sceneDurationInFrames),
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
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
                {ICONS[step.icon || "check"] || "✦"}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 28, fontWeight: 900, color: textColor }}>{step.title}</div>
                {step.detail && (
                  <div style={{ fontSize: 21, fontWeight: 600, color: subTextColor, marginTop: 4, lineHeight: 1.3 }}>
                    {step.detail}
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </div>
      {progressBar}
    </div>
  );
};
