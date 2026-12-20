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

export interface VisualStep {
  title: string;
  detail?: string;
  icon?: string;
  strike?: boolean;
  checked?: boolean;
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
}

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

export const VisualStage: React.FC<VisualStageProps> = ({
  layoutType,
  theme = "editorial-paper",
  accentColor,
  imageUrl,
  videoUrl,
  mediaFile,
  visualData,
  sceneDurationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedMedia = safeStaticFile(mediaFile);
  const resolvedVideo =
    videoUrl || (isVideoAsset(mediaFile) ? resolvedMedia : undefined);
  const resolvedImage =
    imageUrl || (!isVideoAsset(mediaFile) ? resolvedMedia : undefined);

  const isPaper = theme === "editorial-paper";
  const cardBg = isPaper ? "#FFFFFF" : "rgba(255, 255, 255, 0.07)";
  const textColor = isPaper ? "#18181B" : "#F8FAFC";
  const subTextColor = isPaper ? "#52525B" : "#CBD5E1";
  const borderStyle = isPaper
    ? "3px solid #18181B"
    : "1.5px solid rgba(255, 255, 255, 0.18)";
  const shadowStyle = isPaper
    ? "6px 6px 0px #18181B"
    : "0 12px 32px rgba(0, 0, 0, 0.45)";

  const mediaScale = interpolate(
    frame,
    [0, Math.max(1, sceneDurationInFrames)],
    [1.0, 1.12],
    { extrapolateRight: "clamp" }
  );

  const hasMedia = Boolean(resolvedVideo || resolvedImage);

  const renderMediaBanner = (height = 340) => {
    if (!hasMedia) return null;
    const enter = spring({ frame, fps, config: { damping: 14 } });
    return (
      <div
        style={{
          width: "100%",
          height,
          borderRadius: isPaper ? 18 : 24,
          overflow: "hidden",
          border: borderStyle,
          boxShadow: shadowStyle,
          marginBottom: 24,
          position: "relative",
          transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
          opacity: enter,
        }}
      >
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
        ) : resolvedImage ? (
          <Img
            src={resolvedImage}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${mediaScale})`,
            }}
          />
        ) : null}
        {!isPaper && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(9,13,22,0.1) 0%, rgba(9,13,22,0.75) 100%)",
            }}
          />
        )}
      </div>
    );
  };

  if (layoutType === "metric-chart" && visualData?.metrics?.length) {
    return (
      <div style={{ width: "100%", display: "flex", flexDirection: "column" }}>
        {renderMediaBanner(300)}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 18,
          }}
        >
          {visualData.metrics.map((metric, idx) => {
            const p = spring({
              frame: Math.max(0, frame - idx * 8),
              fps,
              config: { damping: 14 },
            });
            return (
              <div
                key={`${metric.label}-${idx}`}
                style={{
                  background: cardBg,
                  border: borderStyle,
                  boxShadow: shadowStyle,
                  borderRadius: 20,
                  padding: "24px 22px",
                  opacity: p,
                  transform: `translateY(${(1 - p) * 20}px)`,
                }}
              >
                <div style={{ fontSize: 52, fontWeight: 900, color: accentColor }}>
                  {metric.value}
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, color: textColor }}>
                  {metric.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (layoutType === "hero-hook") {
    return (
      <div style={{ width: "100%", display: "flex", flexDirection: "column" }}>
        {renderMediaBanner(560)}
        {visualData?.steps && visualData.steps.length > 0 && (
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            {visualData.steps.map((step, idx) => {
              const startFrame = Math.floor(
                (idx / visualData.steps!.length) * (sceneDurationInFrames * 0.65)
              );
              const pop = spring({
                frame: Math.max(0, frame - startFrame),
                fps,
                config: { damping: 12 },
              });
              return (
                <div
                  key={idx}
                  style={{
                    flex: "1 1 30%",
                    background: idx === 0 ? accentColor : cardBg,
                    color: idx === 0 && isPaper ? "#18181B" : textColor,
                    border: borderStyle,
                    boxShadow: shadowStyle,
                    borderRadius: 16,
                    padding: "18px 20px",
                    textAlign: "center",
                    fontWeight: 800,
                    fontSize: 28,
                    transform: `scale(${pop})`,
                    opacity: pop,
                  }}
                >
                  {step.title}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (layoutType === "split-comparison" && visualData) {
    const left = visualData.leftSide;
    const right = visualData.rightSide;
    const midPoint = Math.floor(sceneDurationInFrames * 0.35);

    const leftPop = spring({ frame, fps, config: { damping: 14 } });
    const rightPop = spring({
      frame: Math.max(0, frame - midPoint),
      fps,
      config: { damping: 14 },
    });

    return (
      <div style={{ width: "100%", display: "flex", flexDirection: "column" }}>
        {renderMediaBanner(300)}
        <div style={{ display: "flex", flexDirection: "column", gap: 22, width: "100%" }}>
          {left && (
            <div
              style={{
                background: cardBg,
                border: borderStyle,
                boxShadow: shadowStyle,
                borderRadius: 20,
                padding: "24px 28px",
                transform: `translateX(${interpolate(leftPop, [0, 1], [-60, 0])}px)`,
                opacity: leftPop,
              }}
            >
              <div
                style={{
                  display: "inline-block",
                  background: left.isPositive ? "#16A34A" : "#DC2626",
                  color: "#FFFFFF",
                  fontWeight: 800,
                  fontSize: 24,
                  padding: "6px 16px",
                  borderRadius: 10,
                  marginBottom: 14,
                }}
              >
                {left.isPositive ? "✓ " : "✕ "}
                {left.label}
              </div>
              {left.points.map((pt, i) => {
                const ptDelay = i * 18 + 8;
                const ptVis = spring({ frame: Math.max(0, frame - ptDelay), fps });
                return (
                  <div
                    key={i}
                    style={{
                      fontSize: 30,
                      fontWeight: 700,
                      color: textColor,
                      marginTop: 8,
                      opacity: ptVis,
                      transform: `translateY(${interpolate(ptVis, [0, 1], [12, 0])}px)`,
                    }}
                  >
                    - {pt}
                  </div>
                );
              })}
            </div>
          )}

          {right && (
            <div
              style={{
                background: isPaper ? "#ECFDF5" : "rgba(16, 185, 129, 0.14)",
                border: borderStyle,
                boxShadow: shadowStyle,
                borderRadius: 20,
                padding: "24px 28px",
                transform: `translateX(${interpolate(rightPop, [0, 1], [60, 0])}px)`,
                opacity: rightPop,
              }}
            >
              <div
                style={{
                  display: "inline-block",
                  background: right.isPositive ? "#16A34A" : "#DC2626",
                  color: "#FFFFFF",
                  fontWeight: 800,
                  fontSize: 24,
                  padding: "6px 16px",
                  borderRadius: 10,
                  marginBottom: 14,
                }}
              >
                {right.isPositive ? "✓ " : "✕ "}
                {right.label}
              </div>
              {right.points.map((pt, i) => {
                const ptDelay = midPoint + i * 18 + 8;
                const ptVis = spring({ frame: Math.max(0, frame - ptDelay), fps });
                return (
                  <div
                    key={i}
                    style={{
                      fontSize: 30,
                      fontWeight: 700,
                      color: textColor,
                      marginTop: 8,
                      opacity: ptVis,
                      transform: `translateY(${interpolate(ptVis, [0, 1], [12, 0])}px)`,
                    }}
                  >
                    - {pt}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  const steps = visualData?.steps || [];
  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column" }}>
      {renderMediaBanner(280)}
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {steps.map((step, index) => {
          const stepStart = Math.floor(
            (index / Math.max(steps.length, 1)) * (sceneDurationInFrames * 0.7)
          );
          const pop = spring({
            frame: Math.max(0, frame - stepStart),
            fps,
            config: { damping: 13 },
          });
          const actionProgress = interpolate(
            frame - (stepStart + 25),
            [0, 12],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          const iconChar = ICONS[step.icon || "check"] || "✦";

          return (
            <div
              key={index}
              style={{
                background: cardBg,
                border: borderStyle,
                boxShadow: shadowStyle,
                borderRadius: 18,
                padding: "20px 24px",
                display: "flex",
                alignItems: "center",
                gap: 18,
                position: "relative",
                transform: `translateY(${interpolate(pop, [0, 1], [28, 0])}px) scale(${interpolate(pop, [0, 1], [0.95, 1])})`,
                opacity: pop,
              }}
            >
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 14,
                  background: accentColor,
                  color: "#18181B",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 28,
                  fontWeight: 900,
                  flexShrink: 0,
                  border: isPaper ? "2px solid #18181B" : "none",
                }}
              >
                {iconChar}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 30, fontWeight: 800, color: textColor, lineHeight: 1.2 }}>
                  {step.title}
                </div>
                {step.detail && (
                  <div style={{ fontSize: 24, fontWeight: 500, color: subTextColor, marginTop: 6 }}>
                    {step.detail}
                  </div>
                )}
              </div>
              <div
                style={{
                  fontSize: 32,
                  fontWeight: 900,
                  color: step.strike ? "#DC2626" : "#16A34A",
                  transform: `scale(${actionProgress})`,
                  opacity: actionProgress,
                }}
              >
                {step.strike ? "✕" : "✓"}
              </div>
              {step.strike && (
                <div
                  style={{
                    position: "absolute",
                    left: 20,
                    right: 20,
                    top: "50%",
                    height: 5,
                    background: "#DC2626",
                    borderRadius: 4,
                    transform: `scaleX(${actionProgress})`,
                    transformOrigin: "left center",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
