import React from "react";
import { Img, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneLayoutType, SmartBeat, VisualCueGraphic } from "./VisualCueGraphic";
import {
  SPRING_PRESETS,
  clampedInterpolate,
  resolvePublicAsset,
} from "./motionPresets";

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
  statusLabel?: string;
  highlightWord?: string;
  tags?: string[];
  steps?: VisualStep[];
  metrics?: { label: string; value: number }[];
  stackWords?: string[];
  cardAnimation?: CardAnimationPreset;
  visualCue?: string;
  metricBadge?: string;
  opacityRange?: [number, number, number];
}

interface VisualStageProps {
  layoutType: string;
  theme?: "editorial-paper" | "dark-glass" | "warm-noir" | "claude-blueprint" | string;
  accentColor: string;
  visualData?: VisualData;
  smartBeat?: SmartBeat;
  sceneDurationInFrames: number;
  cardAnimation?: CardAnimationPreset;
}

const CUE_META: Record<string, { index: string; status: string }> = {
  "radar-pulse": { index: "01", status: "HOOK" },
  "node-mesh": { index: "02", status: "MAP" },
  "shield-lock": { index: "03", status: "PROOF" },
  "audit-timeline": { index: "04", status: "STEPS" },
  "assembly-conveyor": { index: "02", status: "FLOW" },
  "mifc-map": { index: "02", status: "MAP" },
};

const LAYOUT_ROTATION: SceneLayoutType[] = [
  "hero-statement",
  "diagram-focus",
  "split-compare",
  "metric-grid",
];

/**
 * Animated Hero Radar & 3-Node Flow Strip (pure SVG, zero external deps).
 * Fills empty blueprint space on `hero-statement` beats with living motion.
 */
const HeroVisualMotif: React.FC<{
  frame: number;
  fps: number;
  progress: number;
  accentColor: string;
  textColor: string;
  metricText: string;
  isClosing: boolean;
}> = ({ frame, fps, progress, accentColor, textColor, metricText, isClosing }) => {
  const pulse = 0.5 + 0.5 * Math.sin((frame / Math.max(1, fps)) * Math.PI * 1.4);
  const ringRotate = (frame * 0.9) % 360;
  const counterRotate = -(frame * 0.6) % 360;
  const travel = ((frame % 90) / 90);
  const dotX = 92 + travel * 416;

  const nodes = isClosing
    ? ["PETA", "AKAR", "FLOW"]
    : ["SUPP", "PROSES", "CUST"];

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30, width: "100%" }}>
      {/* Concentric Blueprint Radar Ring behind Metric */}
      <div
        style={{
          position: "relative",
          width: 460,
          height: 460,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg
          width="460"
          height="460"
          viewBox="0 0 460 460"
          style={{ position: "absolute", inset: 0, overflow: "visible" }}
        >
          <defs>
            <radialGradient id="heroGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={accentColor} stopOpacity={0.28 + pulse * 0.14} />
              <stop offset="65%" stopColor={accentColor} stopOpacity="0.06" />
              <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft breathing core glow */}
          <circle cx="230" cy="230" r={175 + pulse * 18} fill="url(#heroGlow)" />

          {/* Outer rotating dashed ring */}
          <g transform={`rotate(${ringRotate} 230 230)`}>
            <circle
              cx="230"
              cy="230"
              r="205"
              fill="none"
              stroke={accentColor}
              strokeOpacity="0.35"
              strokeWidth="2.5"
              strokeDasharray="16 14"
            />
            <circle cx="230" cy="25" r="7" fill={accentColor} />
            <circle cx="435" cy="230" r="5" fill="#F59E0B" />
          </g>

          {/* Inner counter-rotating precision ring */}
          <g transform={`rotate(${counterRotate} 230 230)`}>
            <circle
              cx="230"
              cy="230"
              r="158"
              fill="none"
              stroke={accentColor}
              strokeOpacity="0.55"
              strokeWidth="2"
              strokeDasharray="6 10"
            />
            <circle cx="230" cy="72" r="5.5" fill={textColor} fillOpacity="0.9" />
          </g>

          {/* Crosshair ticks */}
          <line x1="230" y1="8" x2="230" y2="38" stroke={accentColor} strokeWidth="2.5" strokeOpacity="0.6" />
          <line x1="230" y1="422" x2="230" y2="452" stroke={accentColor} strokeWidth="2.5" strokeOpacity="0.6" />
          <line x1="8" y1="230" x2="38" y2="230" stroke={accentColor} strokeWidth="2.5" strokeOpacity="0.6" />
          <line x1="422" y1="230" x2="452" y2="230" stroke={accentColor} strokeWidth="2.5" strokeOpacity="0.6" />

          {/* Solid inner badge frame */}
          <circle
            cx="230"
            cy="230"
            r="128"
            fill="rgba(8,17,30,0.72)"
            stroke={accentColor}
            strokeWidth="2.5"
            strokeOpacity="0.85"
          />
        </svg>

        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            padding: "0 24px",
            textAlign: "center",
          }}
        >
          {metricText && (
            <div
              style={{
                fontSize: metricText.length > 7 ? 42 : 78,
                fontWeight: 900,
                color: accentColor,
                lineHeight: 1.02,
                letterSpacing: -1.5,
              }}
            >
              {metricText}
            </div>
          )}
          <div
            style={{
              width: 72,
              height: 4,
              borderRadius: 99,
              background: accentColor,
              opacity: 0.75 + pulse * 0.25,
            }}
          />
        </div>
      </div>

      {/* Animated 3-Node Flow Strip */}
      <svg width="600" height="106" viewBox="0 0 600 106" style={{ maxWidth: "100%" }}>
        {/* Connecting base line */}
        <line
          x1="92"
          y1="44"
          x2="508"
          y2="44"
          stroke={accentColor}
          strokeOpacity="0.32"
          strokeWidth="4"
          strokeDasharray="10 8"
        />
        {/* Active progress bar */}
        <line
          x1="92"
          y1="44"
          x2={92 + progress * 416}
          y2="44"
          stroke={accentColor}
          strokeWidth="4"
        />
        {/* Travelling light pulse */}
        <circle cx={dotX} cy="44" r="9" fill="#F59E0B" />
        <circle cx={dotX} cy="44" r="16" fill="#F59E0B" fillOpacity="0.24" />

        {nodes.map((label, idx) => {
          const cx = 92 + idx * 208;
          const active = progress >= idx * 0.33;
          return (
            <g key={label}>
              <rect
                x={cx - 64}
                y="16"
                width="128"
                height="56"
                rx="16"
                fill={active ? "rgba(8,17,30,0.95)" : "rgba(15,23,42,0.72)"}
                stroke={active ? accentColor : "rgba(148,163,184,0.45)"}
                strokeWidth="2.5"
              />
              <text
                x={cx}
                y="50"
                textAnchor="middle"
                fill={active ? "#FFFFFF" : "#94A3B8"}
                fontSize="20"
                fontWeight="800"
                letterSpacing="2"
                fontFamily="Inter, system-ui, sans-serif"
              >
                {label}
              </text>
            </g>
          );
        })}

        <text
          x="300"
          y="98"
          textAnchor="middle"
          fill={accentColor}
          fontSize="16"
          fontWeight="700"
          letterSpacing="2.4"
          fontFamily="Inter, system-ui, sans-serif"
          opacity="0.85"
        >
          {isClosing ? "ALIRAN MATERIAL & INFORMASI TERUKUR" : "PEMETAAN END-TO-END • MATERIAL & INFO"}
        </text>
      </svg>
    </div>
  );
};

/**
 * Animated Flow Bar for `split-compare` cards.
 * Top card emphasizes physical material stages; bottom card emphasizes synchronized info flow.
 */
const CompareFlowTrack: React.FC<{
  frame: number;
  accentColor: string;
  isHighlight: boolean;
}> = ({ frame, accentColor, isHighlight }) => {
  const color = isHighlight ? accentColor : "#F59E0B";
  const travel = (frame % 75) / 75;
  const packetX = isHighlight ? 520 - travel * 480 : 40 + travel * 480;

  return (
    <svg width="100%" height="58" viewBox="0 0 560 58" style={{ marginTop: 18, display: "block" }}>
      <line
        x1="28"
        y1="29"
        x2="532"
        y2="29"
        stroke={color}
        strokeOpacity="0.3"
        strokeWidth="4"
        strokeDasharray={isHighlight ? "10 8" : "none"}
      />
      {[0, 1, 2, 3].map((idx) => {
        const x = 40 + idx * 155;
        return (
          <g key={idx}>
            <rect
              x={x - 16}
              y="13"
              width="32"
              height="32"
              rx={isHighlight ? "16" : "6"}
              fill="rgba(8,17,30,0.95)"
              stroke={color}
              strokeWidth="2.5"
            />
            {isHighlight ? (
              <circle cx={x} cy="29" r="5" fill={color} />
            ) : (
              <rect x={x - 6} y="23" width="12" height="12" rx="2" fill={color} />
            )}
          </g>
        );
      })}
      {/* Moving flow packet */}
      <circle cx={packetX} cy="29" r="8" fill={color} />
      <circle cx={packetX} cy="29" r="15" fill={color} fillOpacity="0.22" />
    </svg>
  );
};

/**
 * Animated Segmented Progress Bar + Mini Rising Bars for `metric-grid`.
 */
const MetricVisualBar: React.FC<{
  frame: number;
  fps: number;
  idx: number;
  accentColor: string;
}> = ({ frame, fps, idx, accentColor }) => {
  const fillProgress = spring({
    frame: Math.max(0, frame - idx * 8),
    fps,
    config: SPRING_PRESETS.heavy,
  });
  const totalSegments = 10;
  const targetFilled = idx === 0 ? 9 : 8;
  const filledCount = Math.round(fillProgress * targetFilled);
  const barHeights = idx === 0 ? [38, 52, 44, 68, 86] : [28, 46, 58, 72, 92];

  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 20, marginTop: 18 }}>
      <div style={{ display: "flex", gap: 8, flex: 1 }}>
        {Array.from({ length: totalSegments }).map((_, sIdx) => {
          const isActive = sIdx < filledCount;
          return (
            <div
              key={sIdx}
              style={{
                flex: 1,
                height: 18,
                borderRadius: 5,
                background: isActive ? accentColor : "rgba(148,163,184,0.18)",
                boxShadow: isActive ? `0 0 10px ${accentColor}55` : "none",
              }}
            />
          );
        })}
      </div>

      {/* Mini rising spark bar chart */}
      <svg width="110" height="44" viewBox="0 0 110 44" style={{ flexShrink: 0 }}>
        {barHeights.map((hPct, bIdx) => {
          const barH = Math.max(4, (hPct / 100) * 38 * fillProgress);
          const x = bIdx * 22 + 2;
          return (
            <rect
              key={bIdx}
              x={x}
              y={42 - barH}
              width="14"
              height={barH}
              rx="4"
              fill={bIdx === barHeights.length - 1 ? accentColor : `${accentColor}66`}
            />
          );
        })}
      </svg>
    </div>
  );
};

export const VisualStage: React.FC<VisualStageProps> = ({
  theme = "claude-blueprint",
  accentColor,
  visualData,
  smartBeat,
  sceneDurationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const safeDuration = Math.max(1, sceneDurationInFrames);
  const progress = Math.min(1, Math.max(0, frame / safeDuration));
  const activeAccent = smartBeat?.accentColor || accentColor;

  const opacityRange = smartBeat?.opacityRange || visualData?.opacityRange;
  const stageOpacity = opacityRange
    ? (() => {
        const [minOp, maxOp, rawFade] = opacityRange;
        const fade = Math.max(1, Math.min(rawFade, Math.floor(safeDuration / 2) - 1));
        const fadeIn = clampedInterpolate(frame, [0, fade], [minOp, maxOp]);
        const fadeOut = clampedInterpolate(
          frame,
          [Math.max(fade + 1, safeDuration - fade), safeDuration],
          [maxOp, minOp]
        );
        return frame < safeDuration / 2 ? fadeIn : fadeOut;
      })()
    : 1;

  const isPaper = theme === "editorial-paper" || theme === "industrial-slate";
  const isNoir = theme === "warm-noir";
  const isBlueprint = theme === "claude-blueprint";

  const stageBg =
    theme === "industrial-slate"
      ? "#F4F6F9"
      : isPaper
      ? "#FFFFFF"
      : isNoir
      ? "radial-gradient(circle at 50% 42%, rgba(255,106,26,0.16) 0%, #171A21 48%, #0D0E12 100%)"
      : isBlueprint
      ? "#08111E"
      : "radial-gradient(circle at 50% 25%, rgba(56,189,248,0.14) 0%, #0F172A 60%, #070B14 100%)";

  const cardBg = isPaper
    ? "#F8F5EE"
    : isNoir
    ? "rgba(13,14,18,0.82)"
    : isBlueprint
    ? "rgba(11,18,32,0.88)"
    : "rgba(15,23,42,0.88)";
  const textColor = isPaper ? "#0F172A" : isNoir ? "#E6D5B8" : "#F8FAFC";
  const subTextColor = isPaper ? "#475569" : isNoir ? "rgba(230,213,184,0.75)" : "#CBD5E1";
  const borderStyle = isPaper
    ? "2.5px solid #0F172A"
    : isNoir
    ? "1.5px solid rgba(230,213,184,0.20)"
    : `1.5px solid ${activeAccent}55`;

  const wrapStyle: React.CSSProperties = {
    width: "100%",
    flex: 1,
    minHeight: 0,
    borderRadius: 28,
    overflow: "hidden",
    background: stageBg,
    ...(isBlueprint
      ? {
          backgroundImage: `linear-gradient(${activeAccent}14 1px, transparent 1px), linear-gradient(90deg, ${activeAccent}14 1px, transparent 1px)`,
          backgroundSize: "36px 36px",
        }
      : {}),
    border: borderStyle,
    padding: 30,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: 18,
    opacity: stageOpacity,
  };

  const progressBar = (
    <div
      style={{
        width: "100%",
        height: 5,
        borderRadius: 99,
        background: "rgba(148,163,184,0.22)",
        overflow: "hidden",
      }}
    >
      <div style={{ width: `${progress * 100}%`, height: "100%", background: activeAccent }} />
    </div>
  );

  const cueKey = smartBeat?.visualCue || visualData?.visualCue || "radar-pulse";
  const cueMeta = CUE_META[cueKey] || { index: "01", status: "ACTIVE" };
  const statusPill = smartBeat?.status || visualData?.statusLabel || cueMeta.status;
  const beatNumber = (() => {
    const match = String(smartBeat?.id || "").match(/\d+/);
    return match ? match[0].padStart(2, "0") : cueMeta.index;
  })();
  const layoutMode: SceneLayoutType =
    smartBeat?.sceneLayout ||
    LAYOUT_ROTATION[(Math.max(1, Number(beatNumber)) - 1) % LAYOUT_ROTATION.length];

  const enterPop = spring({ frame, fps, config: SPRING_PRESETS.snappy });
  const topBar = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
      <div style={{ fontSize: 20, fontWeight: 800, color: activeAccent, letterSpacing: 2.2 }}>
        {`BEAT ${beatNumber} • ${layoutMode.toUpperCase()}`}
      </div>
      <div
        style={{
          fontSize: 18,
          fontWeight: 900,
          color: "#08111E",
          background: activeAccent,
          padding: "7px 16px",
          borderRadius: 999,
          letterSpacing: 1.4,
        }}
      >
        {statusPill}
      </div>
    </div>
  );

  const metricText = smartBeat?.metric || visualData?.metricBadge || "";
  const detailText =
    smartBeat?.subheadline || smartBeat?.subtitle || visualData?.kicker || "";

  if (layoutMode === "hero-statement") {
    const isClosing = statusPill.toUpperCase() === "SUMMARY" || Number(beatNumber) >= 6;
    return (
      <div style={wrapStyle}>
        {topBar}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            gap: 24,
            transform: `translateY(${(1 - enterPop) * 28}px)`,
          }}
        >
          <HeroVisualMotif
            frame={frame}
            fps={fps}
            progress={progress}
            accentColor={activeAccent}
            textColor={textColor}
            metricText={metricText}
            isClosing={isClosing}
          />
          <div
            style={{
              fontSize: 28,
              fontWeight: 700,
              color: textColor,
              lineHeight: 1.35,
              maxWidth: 780,
              opacity: 0.92,
            }}
          >
            {detailText}
          </div>
        </div>
        {progressBar}
      </div>
    );
  }

  if (layoutMode === "split-compare") {
    const left = smartBeat?.compareLeft || {
      label: "SEBELUM",
      points: ["Proses manual lambat", "Konteks terpecah"],
    };
    const right = smartBeat?.compareRight || {
      label: "SESUDAH",
      points: [metricText || "Alur otomatis penuh", detailText || "Keputusan terukur"],
    };
    const columns = [
      { data: left, highlight: false },
      { data: right, highlight: true },
    ];
    return (
      <div style={wrapStyle}>
        {topBar}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 24 }}>
          {columns.map((col, colIdx) => {
            const p = spring({
              frame: Math.max(0, frame - colIdx * 7),
              fps,
              config: SPRING_PRESETS.snappy,
            });
            const badgeColor = col.highlight ? activeAccent : "#F59E0B";
            return (
              <div
                key={col.data.label}
                style={{
                  background: col.highlight ? `${activeAccent}16` : cardBg,
                  border: col.highlight ? `2.5px solid ${activeAccent}` : `1.5px solid #F59E0B66`,
                  borderRadius: 24,
                  padding: "28px 32px",
                  opacity: p,
                  transform: `translateX(${(1 - p) * (colIdx === 0 ? -40 : 40)}px)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                  <div
                    style={{
                      fontSize: 22,
                      fontWeight: 900,
                      color: badgeColor,
                      letterSpacing: 2,
                    }}
                  >
                    {col.data.label}
                  </div>
                  <div
                    style={{
                      padding: "4px 12px",
                      borderRadius: 99,
                      background: `${badgeColor}22`,
                      color: badgeColor,
                      fontSize: 15,
                      fontWeight: 800,
                      letterSpacing: 1.4,
                    }}
                  >
                    {col.highlight ? "INFO FLOW ◄" : "MATERIAL ►"}
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {col.data.points.map((pt, i) => (
                    <div
                      key={`${pt}-${i}`}
                      style={{
                        fontSize: 26,
                        fontWeight: 700,
                        color: textColor,
                        lineHeight: 1.28,
                      }}
                    >
                      {`${i + 1}. ${pt}`}
                    </div>
                  ))}
                </div>
                <CompareFlowTrack frame={frame} accentColor={activeAccent} isHighlight={col.highlight} />
              </div>
            );
          })}
        </div>
        {progressBar}
      </div>
    );
  }

  if (layoutMode === "metric-grid") {
    const items =
      Array.isArray(smartBeat?.highlights) && smartBeat.highlights.length > 0
        ? smartBeat.highlights
        : [
            { label: "DAMPAK UTAMA", value: metricText || "TERUKUR" },
            { label: "RINGKASAN", value: statusPill },
          ];
    return (
      <div style={wrapStyle}>
        {topBar}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 22 }}>
          {items.map((item, idx) => {
            const p = spring({
              frame: Math.max(0, frame - idx * 6),
              fps,
              config: SPRING_PRESETS.snappy,
            });
            const scaleVal = clampedInterpolate(p, [0, 1], [0.92, 1]);
            const cardAccent = idx === 0 ? activeAccent : "#10B981";
            return (
              <div
                key={`${item.label}-${idx}`}
                style={{
                  background: cardBg,
                  border: `1.5px solid ${cardAccent}66`,
                  borderRadius: 24,
                  padding: "28px 32px",
                  opacity: p,
                  transform: `scale(${scaleVal})`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ fontSize: 19, fontWeight: 800, color: subTextColor, letterSpacing: 1.8 }}>
                    {item.label}
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 900,
                      color: cardAccent,
                      letterSpacing: 1.2,
                    }}
                  >
                    {idx === 0 ? "▲ EFISIENSI" : "● VISIBILITAS"}
                  </div>
                </div>
                <div style={{ fontSize: 44, fontWeight: 900, color: cardAccent, marginTop: 8, lineHeight: 1.08 }}>
                  {item.value}
                </div>
                <MetricVisualBar frame={frame} fps={fps} idx={idx} accentColor={cardAccent} />
              </div>
            );
          })}
          {detailText && (
            <div style={{ fontSize: 24, fontWeight: 600, color: textColor, lineHeight: 1.35, paddingTop: 4, opacity: 0.9 }}>
              {detailText}
            </div>
          )}
        </div>
        {progressBar}
      </div>
    );
  }

  return (
    <div style={wrapStyle}>
      {topBar}
      {smartBeat?.mediaFile ? (
        <div
          style={{
            flex: 1,
            borderRadius: 22,
            overflow: "hidden",
            border: borderStyle,
            minHeight: 0,
            position: "relative",
          }}
        >
          <Img
            src={resolvePublicAsset(smartBeat.mediaFile)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${clampedInterpolate(progress, [0, 1], [1.02, 1.12])}) translateY(${clampedInterpolate(progress, [0, 1], [0, -14])}px)`,
            }}
          />
        </div>
      ) : (
        <div
          style={{
            flex: 1,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: 0,
          }}
        >
          <div
            style={{
              transform: `scale(${2.45 + Math.sin(frame / 18) * 0.04})`,
              transformOrigin: "center",
              color: textColor,
            }}
          >
            <VisualCueGraphic
              cue={cueKey}
              accentColor={activeAccent}
              cueLabels={smartBeat?.cueLabels}
            />
          </div>
        </div>
      )}

      <div
        style={{
          background: cardBg,
          border: borderStyle,
          borderRadius: 24,
          padding: "26px 30px",
          display: "flex",
          alignItems: "center",
          gap: 22,
          opacity: enterPop,
          transform: `translateY(${(1 - enterPop) * 24}px)`,
        }}
      >
        <div
          style={{
            width: 68,
            height: 68,
            borderRadius: 18,
            background: activeAccent,
            color: "#08111E",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 28,
            fontWeight: 900,
            flexShrink: 0,
          }}
        >
          {beatNumber}
        </div>
        <div style={{ flex: 1 }}>
          {metricText && (
            <div style={{ fontSize: 40, fontWeight: 900, color: activeAccent, lineHeight: 1.05 }}>
              {metricText}
            </div>
          )}
          {detailText && (
            <div style={{ fontSize: 24, fontWeight: 600, color: textColor, marginTop: 8, lineHeight: 1.32 }}>
              {detailText}
            </div>
          )}
        </div>
      </div>
      {progressBar}
    </div>
  );
};
