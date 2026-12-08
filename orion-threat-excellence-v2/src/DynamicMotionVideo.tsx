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
}

export interface VisualData {
  arabicText?: string;
  quoteBox?: string;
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
}

export interface SceneItem {
  id: number;
  badge: string;
  title: string;
  narration: string;
  layoutType: string;
  imageKeyword?: string;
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
  accentColor?: string;
  scenes: SceneItem[];
}

const ICONS: Record<string, string> = {
  shield: "🛡️",
  bolt: "⚡",
  check: "✅",
  alert: "⚠️",
  chart: "📊",
  book: "📖",
  fire: "🔥",
  brain: "🧠",
  scale: "⚖️",
  spark: "✨",
};

const EDITORIAL_PALETTES = ["#F4F0E4", "#DCE6D9", "#F1E4BC", "#E4ECF7"];
const DARK_PALETTES = ["#090D16", "#0F172A", "#131126", "#0A192F"];

export const VisualStage: React.FC<{
  layoutType: string;
  theme?: "editorial-paper" | "dark-glass";
  accentColor: string;
  mediaFile?: string;
  visualData?: VisualData;
  sceneDurationInFrames: number;
}> = ({
  layoutType,
  theme = "editorial-paper",
  accentColor,
  mediaFile,
  visualData,
  sceneDurationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isPaper = theme === "editorial-paper";
  const cardBg = isPaper ? "#FFFFFF" : "rgba(255, 255, 255, 0.08)";
  const textColor = isPaper ? "#18181B" : "#F8FAFC";
  const subTextColor = isPaper ? "#3F3F46" : "#CBD5E1";
  const borderStyle = isPaper
    ? "3.5px solid #18181B"
    : "1.5px solid rgba(255, 255, 255, 0.2)";
  const shadowStyle = isPaper
    ? "8px 8px 0px #18181B"
    : "0 14px 36px rgba(0, 0, 0, 0.45)";

  // Hanya tampilkan media jika ada file lokal eksplisit (mediaFile)
  const isLocalVideo =
    Boolean(mediaFile) && /\.(mp4|webm|mov)$/i.test(mediaFile || "");
  const isLocalImage =
    Boolean(mediaFile) && !/\.(mp4|webm|mov)$/i.test(mediaFile || "");

  const renderLocalMedia = (height = 380) => {
    if (!mediaFile) return null;
    const enter = spring({ frame, fps, config: { damping: 14 } });
    return (
      <div
        style={{
          width: "100%",
          height,
          borderRadius: 20,
          overflow: "hidden",
          border: borderStyle,
          boxShadow: shadowStyle,
          marginBottom: 26,
          opacity: enter,
        }}
      >
        {isLocalVideo ? (
          <Video
            src={staticFile(mediaFile)}
            muted
            loop
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : isLocalImage ? (
          <Img
            src={staticFile(mediaFile)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : null}
      </div>
    );
  };

  // 1. HERO HOOK / ARABIC QUOTE CARD
  if (layoutType === "hero-hook") {
    const quoteEnter = spring({ frame: 4, fps, config: { damping: 14 } });
    return (
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        {renderLocalMedia(420)}

        {(visualData?.arabicText || visualData?.quoteBox) && (
          <div
            style={{
              background: cardBg,
              border: borderStyle,
              boxShadow: shadowStyle,
              borderRadius: 24,
              padding: "36px 32px",
              transform: `scale(${interpolate(quoteEnter, [0, 1], [0.92, 1])})`,
              opacity: quoteEnter,
            }}
          >
            {visualData.arabicText && (
              <div
                dir="rtl"
                style={{
                  fontSize: 46,
                  fontWeight: 800,
                  lineHeight: 1.7,
                  color: textColor,
                  textAlign: "center",
                  marginBottom: visualData.quoteBox ? 22 : 0,
                }}
              >
                {visualData.arabicText}
              </div>
            )}
            {visualData.quoteBox && (
              <div
                style={{
                  fontSize: 30,
                  fontWeight: 700,
                  lineHeight: 1.45,
                  color: subTextColor,
                  textAlign: "center",
                  borderTop: visualData.arabicText
                    ? "2px dashed rgba(120,120,120,0.35)"
                    : "none",
                  paddingTop: visualData.arabicText ? 20 : 0,
                }}
              >
                {visualData.quoteBox}
              </div>
            )}
          </div>
        )}

        {visualData?.steps && visualData.steps.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {visualData.steps.map((step, idx) => {
              const startFrame = Math.floor(
                (idx / visualData.steps!.length) * (sceneDurationInFrames * 0.55)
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
                    background: idx === 0 ? accentColor : cardBg,
                    color: idx === 0 && isPaper ? "#18181B" : textColor,
                    border: borderStyle,
                    boxShadow: shadowStyle,
                    borderRadius: 20,
                    padding: "24px 28px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    transform: `translateY(${interpolate(pop, [0, 1], [24, 0])}px)`,
                    opacity: pop,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 900, fontSize: 34 }}>
                      {step.title}
                    </div>
                    {step.detail && (
                      <div
                        style={{
                          fontSize: 25,
                          fontWeight: 600,
                          marginTop: 6,
                          opacity: 0.85,
                        }}
                      >
                        {step.detail}
                      </div>
                    )}
                  </div>
                  <div style={{ fontSize: 36 }}>
                    {ICONS[step.icon || "spark"] || "✦"}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // 2. SPLIT COMPARISON (2 Kartu Besar Kontras)
  if (layoutType === "split-comparison" && visualData) {
    const left = visualData.leftSide;
    const right = visualData.rightSide;
    const midPoint = Math.floor(sceneDurationInFrames * 0.38);

    const leftPop = spring({ frame, fps, config: { damping: 14 } });
    const rightPop = spring({
      frame: Math.max(0, frame - midPoint),
      fps,
      config: { damping: 14 },
    });

    return (
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 28,
        }}
      >
        {left && (
          <div
            style={{
              background: cardBg,
              border: borderStyle,
              boxShadow: shadowStyle,
              borderRadius: 24,
              padding: "30px 32px",
              transform: `translateX(${interpolate(leftPop, [0, 1], [-50, 0])}px)`,
              opacity: leftPop,
            }}
          >
            <div
              style={{
                display: "inline-block",
                background: left.isPositive ? "#16A34A" : "#DC2626",
                color: "#FFFFFF",
                fontWeight: 900,
                fontSize: 26,
                padding: "8px 20px",
                borderRadius: 12,
                marginBottom: 18,
              }}
            >
              {left.isPositive ? "✓ " : "✕ "}
              {left.label}
            </div>
            {left.points.map((pt, i) => {
              const ptDelay = i * 16 + 6;
              const ptVis = spring({
                frame: Math.max(0, frame - ptDelay),
                fps,
              });
              return (
                <div
                  key={i}
                  style={{
                    fontSize: 33,
                    fontWeight: 700,
                    color: textColor,
                    marginTop: 12,
                    lineHeight: 1.35,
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
              background: isPaper ? "#ECFDF5" : "rgba(16, 185, 129, 0.16)",
              border: borderStyle,
              boxShadow: shadowStyle,
              borderRadius: 24,
              padding: "30px 32px",
              transform: `translateX(${interpolate(rightPop, [0, 1], [50, 0])}px)`,
              opacity: rightPop,
            }}
          >
            <div
              style={{
                display: "inline-block",
                background: right.isPositive ? "#16A34A" : "#DC2626",
                color: "#FFFFFF",
                fontWeight: 900,
                fontSize: 26,
                padding: "8px 20px",
                borderRadius: 12,
                marginBottom: 18,
              }}
            >
              {right.isPositive ? "✓ " : "✕ "}
              {right.label}
            </div>
            {right.points.map((pt, i) => {
              const ptDelay = midPoint + i * 16 + 6;
              const ptVis = spring({
                frame: Math.max(0, frame - ptDelay),
                fps,
              });
              return (
                <div
                  key={i}
                  style={{
                    fontSize: 33,
                    fontWeight: 700,
                    color: textColor,
                    marginTop: 12,
                    lineHeight: 1.35,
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
    );
  }

  // 3. BULLET CARDS / PROCESS FLOW (Kartu Bertahap Besar)
  const steps = visualData?.steps || [];
  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 24,
      }}
    >
      {steps.map((step, index) => {
        const stepStart = Math.floor(
          (index / Math.max(steps.length, 1)) * (sceneDurationInFrames * 0.62)
        );
        const pop = spring({
          frame: Math.max(0, frame - stepStart),
          fps,
          config: { damping: 13 },
        });

        const actionProgress = interpolate(
          frame - (stepStart + 20),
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
              borderRadius: 22,
              padding: "28px 28px",
              display: "flex",
              alignItems: "center",
              gap: 22,
              position: "relative",
              transform: `translateY(${interpolate(pop, [0, 1], [28, 0])}px) scale(${interpolate(pop, [0, 1], [0.95, 1])})`,
              opacity: pop,
            }}
          >
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: 16,
                background: accentColor,
                color: "#18181B",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 34,
                fontWeight: 900,
                flexShrink: 0,
                border: isPaper ? "2.5px solid #18181B" : "none",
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
                  lineHeight: 1.25,
                }}
              >
                {step.title}
              </div>
              {step.detail && (
                <div
                  style={{
                    fontSize: 26,
                    fontWeight: 600,
                    color: subTextColor,
                    marginTop: 8,
                    lineHeight: 1.35,
                  }}
                >
                  {step.detail}
                </div>
              )}
            </div>

            <div
              style={{
                fontSize: 36,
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
                  left: 24,
                  right: 24,
                  top: "50%",
                  height: 6,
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
    [durationInFrames - 8, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const highlightSweep = interpolate(frame, [8, 22], [0, 1], {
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
        padding: "68px 56px 150px 56px",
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
          bottom: 110,
          fontSize: 460,
          fontWeight: 900,
          lineHeight: 0.85,
          color: isPaper ? "rgba(24,24,27,0.05)" : "rgba(255,255,255,0.04)",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        {String(index + 1).padStart(2, "0")}
      </div>

      <div
        style={{
          transform: `translateY(${interpolate(enter, [0, 1], [-24, 0])}px)`,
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
            fontSize: 25,
            letterSpacing: 1.5,
            padding: "8px 20px",
            borderRadius: 999,
            marginBottom: 18,
          }}
        >
          {scene.badge} • {index + 1}/{totalScenes}
        </div>

        <div
          style={{
            fontSize: 58,
            fontWeight: 900,
            lineHeight: 1.15,
            color: primaryText,
          }}
        >
          <span>{scene.title}</span>
          <div
            style={{
              height: 14,
              width: "48%",
              background: "#FACC15",
              borderRadius: 4,
              marginTop: 10,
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
          marginTop: 24,
          marginBottom: 24,
        }}
      >
        <VisualStage
          layoutType={scene.layoutType}
          theme={theme}
          accentColor={accent}
          mediaFile={scene.mediaFile}
          visualData={scene.visualData}
          sceneDurationInFrames={durationInFrames}
        />
      </div>

      {activeSubtitle && (
        <div
          style={{
            position: "absolute",
            bottom: 54,
            left: 48,
            right: 48,
            textAlign: "center",
            zIndex: 5,
          }}
        >
          <span
            style={{
              display: "inline-block",
              background: isPaper ? "#18181B" : "rgba(9, 13, 22, 0.88)",
              color: "#FFFFFF",
              fontSize: 31,
              fontWeight: 700,
              padding: "14px 28px",
              borderRadius: 16,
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
