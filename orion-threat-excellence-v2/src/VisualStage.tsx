import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneLayoutType, SmartBeat, VisualCueGraphic } from "./VisualCueGraphic";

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
};

const LAYOUT_ROTATION: SceneLayoutType[] = [
  "hero-statement",
  "diagram-focus",
  "split-compare",
  "metric-grid",
];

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
        return interpolate(
          frame,
          [0, fade, Math.max(fade + 1, safeDuration - fade), safeDuration],
          [minOp, maxOp, maxOp, minOp],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
      })()
    : 1;

  const isPaper = theme === "editorial-paper";
  const isNoir = theme === "warm-noir";
  const isBlueprint = theme === "claude-blueprint";

  const stageBg = isPaper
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

  const enterPop = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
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
            gap: 28,
            transform: `translateY(${(1 - enterPop) * 32}px)`,
          }}
        >
          {metricText && (
            <div
              style={{
                fontSize: 82,
                fontWeight: 900,
                color: activeAccent,
                lineHeight: 1,
                letterSpacing: -1.5,
              }}
            >
              {metricText}
            </div>
          )}
          <div
            style={{
              width: 110,
              height: 6,
              borderRadius: 99,
              background: activeAccent,
            }}
          />
          <div
            style={{
              fontSize: 34,
              fontWeight: 700,
              color: textColor,
              lineHeight: 1.35,
              maxWidth: 820,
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
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 22 }}>
          {columns.map((col, colIdx) => {
            const p = spring({
              frame: Math.max(0, frame - colIdx * 7),
              fps,
              config: { damping: 14, stiffness: 135 },
            });
            return (
              <div
                key={col.data.label}
                style={{
                  background: col.highlight ? `${activeAccent}18` : cardBg,
                  border: col.highlight ? `2.5px solid ${activeAccent}` : borderStyle,
                  borderRadius: 24,
                  padding: "30px 32px",
                  opacity: p,
                  transform: `translateX(${(1 - p) * (colIdx === 0 ? -40 : 40)}px)`,
                }}
              >
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 900,
                    color: col.highlight ? activeAccent : subTextColor,
                    letterSpacing: 2,
                    marginBottom: 16,
                  }}
                >
                  {col.data.label}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {col.data.points.map((pt, i) => (
                    <div
                      key={`${pt}-${i}`}
                      style={{
                        fontSize: 28,
                        fontWeight: 700,
                        color: textColor,
                        lineHeight: 1.3,
                      }}
                    >
                      {`${i + 1}. ${pt}`}
                    </div>
                  ))}
                </div>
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
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 20 }}>
          {items.map((item, idx) => {
                  {items.map((item, idx) => {
            const p = spring({
              frame: Math.max(0, frame - idx * 6),
              fps,
              config: { damping: 14, stiffness: 140 },
            });
            const scaleVal = interpolate(p, [0, 1], [0.9, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={`${item.label}-${idx}`}
                style={{
                  background: cardBg,
                  border: borderStyle,
                  borderRadius: 24,
                  padding: "28px 32px",
                  opacity: p,
                  transform: `scale(${scaleVal})`,
                }}
              >
                <div
                  style={{
                    fontSize: 19,
                    fontWeight: 800,
                    color: subTextColor,
                    letterSpacing: 1.8,
                  }}
                >
                  {item.label}
                </div>
                <div
                  style={{
                    fontSize: 48,
                    fontWeight: 900,
                    color: activeAccent,
                    marginTop: 8,
                    lineHeight: 1.08,
                  }}
                >
                  {item.value}
                </div>
              </div>
            );
          })}
          {detailText && (
            <div
              style={{
                fontSize: 25,
                fontWeight: 600,
                color: textColor,
                lineHeight: 1.35,
                paddingTop: 6,
              }}
            >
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
            src={staticFile(smartBeat.mediaFile)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${interpolate(progress, [0, 1], [1.02, 1.12], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}) translateY(${interpolate(progress, [0, 1], [0, -14], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })}px)`,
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
          <div style={{ transform: "scale(2.35)", transformOrigin: "center" }}>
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
          padding: "28px 30px",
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
            <div
              style={{
                fontSize: 42,
                fontWeight: 900,
                color: activeAccent,
                lineHeight: 1.05,
              }}
            >
              {metricText}
            </div>
          )}
          {detailText && (
            <div
              style={{
                fontSize: 25,
                fontWeight: 600,
                color: textColor,
                marginTop: 8,
                lineHeight: 1.35,
              }}
            >
              {detailText}
            </div>
          )}
        </div>
      </div>
      {progressBar}
    </div>
  );
};

