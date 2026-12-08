import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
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

export interface SceneItem {
  id: number;
  badge: string;
  title: string;
  highlightWord?: string;
  narration: string;
  textAnimation?: string;
  layoutType: string;
  imageKeyword?: string;
  imageUrl?: string;
  videoUrl?: string;
  mediaFile?: string;
  durationInSeconds: number;
  accentColor?: string;
  bgOverride?: string;
  visualData?: VisualData;
}

export interface VideoProps {
  title: string;
  audioFile?: string;
  theme?: "editorial-paper" | "dark-glass";
  bgColor?: string;
  accentColor?: string;
  scenes: SceneItem[];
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

const EDITORIAL_PALETTES = ["#F3EFE2", "#DCE5D8", "#EFE2B8", "#E6EEF8"];
const DARK_PALETTES = ["#090D16", "#0F172A", "#131126", "#0A192F"];

export const VisualStage: React.FC<{
  layoutType: string;
  theme?: "editorial-paper" | "dark-glass";
  accentColor: string;
  imageUrl?: string;
  videoUrl?: string;
  mediaFile?: string;
  visualData?: VisualData;
  sceneDurationInFrames: number;
}> = ({
  layoutType,
  theme = "editorial-paper",
  accentColor,
  imageUrl,
  mediaFile,
  visualData,
  sceneDurationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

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

  // Gerak kamera Ken Burns (Zoom & Pan halus) agar visual selalu hidup
  const mediaScale = interpolate(
    frame,
    [0, sceneDurationInFrames],
    [1.0, 1.15],
    { extrapolateRight: "clamp" }
  );
  const mediaPanX = interpolate(
    frame,
    [0, sceneDurationInFrames],
    [-12, 12],
    { extrapolateRight: "clamp" }
  );

  const isLocalVideo =
    Boolean(mediaFile) && /\.(mp4|webm|mov)$/i.test(mediaFile || "");
  const isLocalImage =
    Boolean(mediaFile) && !/\.(mp4|webm|mov)$/i.test(mediaFile || "");
  const resolvedImage = isLocalImage ? staticFile(mediaFile!) : imageUrl;
  const hasMedia = Boolean(isLocalVideo || resolvedImage);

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
        {isLocalVideo ? (
          <Video
            src={staticFile(mediaFile!)}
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
              transform: `scale(${mediaScale}) translateX(${mediaPanX}px)`,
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
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 22,
            width: "100%",
          }}
        >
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
                const ptVis = spring({
                  frame: Math.max(0, frame - ptDelay),
                  fps,
                });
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
                    • {pt}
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
                const ptVis = spring({
                  frame: Math.max(0, frame - ptDelay),
                  fps,
                });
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
                    • {pt}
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
                <div
                  style={{
                    fontSize: 30,
                    fontWeight: 800,
                    color: textColor,
                    lineHeight: 1.2,
                  }}
                >
                  {step.title}
                </div>
                {step.detail && (
                  <div
                    style={{
                      fontSize: 24,
                      fontWeight: 500,
                      color: subTextColor,
                      marginTop: 6,
                    }}
                  >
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

const SceneView: React.FC<{
  scene: SceneItem;
  index: number;
  totalScenes: number;
  theme: "editorial-paper" | "dark-glass";
  defaultAccent: string;
}> = ({ scene, index, totalScenes, theme, defaultAccent }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const isPaper = theme === "editorial-paper";
  const paletteList = isPaper ? EDITORIAL_PALETTES : DARK_PALETTES;
  const bgColor = scene.bgOverride || paletteList[index % paletteList.length];
  const accent = scene.accentColor || defaultAccent;
  const primaryText = isPaper ? "#18181B" : "#F8FAFC";

  const enter = spring({ frame, fps, config: { damping: 15 } });
  const exitOpacity = interpolate(
    frame,
    [durationInFrames - 10, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const highlightSweep = interpolate(frame, [10, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const words = (scene.narration || "").split(" ").filter(Boolean);
  const chunkSize = 6;
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize).join(" "));
  }
  const activeChunkIndex = Math.min(
    chunks.length - 1,
    Math.floor((frame / Math.max(durationInFrames, 1)) * chunks.length)
  );
  const activeSubtitle = chunks[activeChunkIndex] || "";

  const sceneProgress = interpolate(
    frame,
    [0, durationInFrames],
    [0, 100],
    { extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        opacity: exitOpacity,
        padding: "64px 56px 140px 56px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 28,
          left: 56,
          right: 56,
          height: 8,
          borderRadius: 99,
          background: isPaper ? "rgba(24,24,27,0.12)" : "rgba(255,255,255,0.12)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${sceneProgress}%`,
            height: "100%",
            background: accent,
            borderRadius: 99,
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          right: 20,
          bottom: 120,
          fontSize: 440,
          fontWeight: 900,
          lineHeight: 0.85,
          color: isPaper ? "rgba(24,24,27,0.05)" : "rgba(255,255,255,0.04)",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        {String(index + 1).padStart(2, "0")}
      </div>

      {!isPaper && (
        <div
          style={{
            position: "absolute",
            width: 520,
            height: 520,
            borderRadius: "50%",
            background: accent,
            filter: "blur(160px)",
            opacity: 0.22,
            top: -100,
            right: -120,
            pointerEvents: "none",
          }}
        />
      )}

      <div
        style={{
          transform: `translateY(${interpolate(enter, [0, 1], [-30, 0])}px)`,
          opacity: enter,
          zIndex: 2,
        }}
      >
        <div
          style={{
            display: "inline-block",
            background: isPaper ? "#18181B" : accent,
            color: isPaper ? "#FACC15" : "#090D16",
            fontWeight: 800,
            fontSize: 24,
            letterSpacing: 1.5,
            padding: "8px 18px",
            borderRadius: 999,
            marginBottom: 18,
          }}
        >
          {scene.badge} • {index + 1}/{totalScenes}
        </div>

        <div
          style={{
            fontSize: 54,
            fontWeight: 900,
            lineHeight: 1.15,
            color: primaryText,
            position: "relative",
          }}
        >
          <span>{scene.title}</span>
          <div
            style={{
              height: 12,
              width: "45%",
              background: "#FACC15",
              borderRadius: 4,
              marginTop: 8,
              transform: `scaleX(${highlightSweep})`,
              transformOrigin: "left center",
            }}
          />
        </div>
      </div>

      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 2,
          marginTop: 20,
          marginBottom: 20,
        }}
      >
        <VisualStage
          layoutType={scene.layoutType}
          theme={theme}
          accentColor={accent}
          imageUrl={scene.imageUrl}
          videoUrl={scene.videoUrl}
          mediaFile={scene.mediaFile}
          visualData={scene.visualData}
          sceneDurationInFrames={durationInFrames}
        />
      </div>

      {activeSubtitle && (
        <div
          style={{
            position: "absolute",
            bottom: 52,
            left: 48,
            right: 48,
            textAlign: "center",
            zIndex: 5,
          }}
        >
          <span
            style={{
              display: "inline-block",
              background: isPaper ? "#18181B" : "rgba(9, 13, 22, 0.85)",
              color: "#FFFFFF",
              fontSize: 30,
              fontWeight: 700,
              padding: "12px 26px",
              borderRadius: 14,
              border: isPaper ? "none" : "1px solid rgba(255,255,255,0.2)",
              boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
            }}
          >
            {activeSubtitle}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const DynamicMotionVideo: React.FC<VideoProps> = ({
  audioFile,
  theme = "editorial-paper",
  accentColor = "#FACC15",
  scenes = [],
}) => {
  const { fps } = useVideoConfig();
  let currentStartFrame = 0;

  return (
    <AbsoluteFill>
      {audioFile && <Audio src={staticFile(audioFile)} />}

      {scenes.map((scene, idx) => {
        const durationInFrames = Math.max(
          fps * 2,
          Math.round((scene.durationInSeconds || 5) * fps)
        );
        const from = currentStartFrame;
        currentStartFrame += durationInFrames;

        return (
          <Sequence
            key={scene.id || idx}
            from={from}
            durationInFrames={durationInFrames}
          >
            <SceneView
              scene={scene}
              index={idx}
              totalScenes={scenes.length}
              theme={theme}
              defaultAccent={accentColor}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
