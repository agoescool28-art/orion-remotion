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
  bottomNote?: string;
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
  highlightWord?: string;
  narration: string;
  layoutType: string;
  mediaFile?: string;
  presenterFile?: string;
  durationInSeconds: number;
  accentColor?: string;
  bgOverride?: string;
  visualData?: VisualData;
}

export interface VideoProps {
  title: string;
  audioFile?: string;
  presenterFile?: string;
  theme?: "claude-blueprint" | "editorial-paper" | "dark-glass";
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

const BLUEPRINT_PALETTES = ["#0F2347", "#112852", "#0D1E3D", "#142D5C"];
const EDITORIAL_PALETTES = ["#F4F0E4", "#DCE6D9", "#F1E4BC", "#E4ECF7"];
const DARK_PALETTES = ["#090D16", "#0F172A", "#131126", "#0A192F"];

const CONFETTI_ITEMS = [
  { x: 12, y: 18, color: "#E88D67", size: 16, rot: 25 },
  { x: 86, y: 15, color: "#38BDF8", size: 18, rot: -20 },
  { x: 18, y: 74, color: "#FACC15", size: 15, rot: 40 },
  { x: 84, y: 70, color: "#34D399", size: 17, rot: -35 },
  { x: 50, y: 12, color: "#F472B6", size: 14, rot: 15 },
  { x: 90, y: 44, color: "#E88D67", size: 14, rot: 55 },
  { x: 8, y: 46, color: "#38BDF8", size: 15, rot: -45 },
];

const PresenterCapsule: React.FC<{
  src: string;
  isHero: boolean;
  accentColor: string;
}> = ({ src, isHero, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 13, stiffness: 110 },
  });

  const floatY = Math.sin(frame / 14) * 6;
  const width = isHero ? 360 : 210;
  const height = isHero ? 440 : 240;

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        marginTop: isHero ? 16 : 18,
        marginBottom: isHero ? 12 : 0,
        transform: `scale(${interpolate(pop, [0, 1], [0.85, 1])}) translateY(${floatY}px)`,
        opacity: pop,
        position: "relative",
        zIndex: 3,
      }}
    >
      {isHero && (
        <>
          <div
            style={{
              position: "absolute",
              left: "14%",
              top: -18,
              fontSize: 42,
              color: accentColor,
              transform: `rotate(${Math.sin(frame / 10) * 15}deg)`,
            }}
          >
            ✦
          </div>
          <div
            style={{
              position: "absolute",
              right: "14%",
              bottom: -14,
              fontSize: 38,
              color: "#38BDF8",
              transform: `rotate(${-Math.sin(frame / 10) * 15}deg)`,
            }}
          >
            ✦
          </div>
        </>
      )}

      <div
        style={{
          width,
          height,
          borderRadius: isHero ? 44 : 32,
          overflow: "hidden",
          border: `4px solid ${accentColor}`,
          boxShadow: `10px 10px 0px rgba(232, 141, 103, 0.45)`,
          backgroundColor: "#1E293B",
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>
    </div>
  );
};

export const VisualStage: React.FC<{
  layoutType: string;
  theme: "claude-blueprint" | "editorial-paper" | "dark-glass";
  accentColor: string;
  mediaFile?: string;
  presenterSrc?: string;
  visualData?: VisualData;
  sceneDurationInFrames: number;
}> = ({
  layoutType,
  theme,
  accentColor,
  mediaFile,
  presenterSrc,
  visualData,
  sceneDurationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isBlueprint = theme === "claude-blueprint";
  const isPaper = theme === "editorial-paper";

  const cardBg =
    isBlueprint || isPaper ? "#FFFFFF" : "rgba(255, 255, 255, 0.08)";
  const textColor = isBlueprint || isPaper ? "#0F172A" : "#F8FAFC";
  const subTextColor = isBlueprint || isPaper ? "#475569" : "#CBD5E1";
  const borderStyle = isBlueprint
    ? "3px solid rgba(255, 255, 255, 0.9)"
    : isPaper
    ? "3.5px solid #18181B"
    : "1.5px solid rgba(255, 255, 255, 0.2)";
  const shadowStyle = isBlueprint
    ? "0 16px 38px rgba(4, 10, 26, 0.55)"
    : isPaper
    ? "8px 8px 0px #18181B"
    : "0 14px 36px rgba(0, 0, 0, 0.45)";

  const isLocalVideo =
    Boolean(mediaFile) && /\.(mp4|webm|mov)$/i.test(mediaFile || "");
  const isLocalImage =
    Boolean(mediaFile) && !/\.(mp4|webm|mov)$/i.test(mediaFile || "");

  const renderLocalMedia = (height = 340) => {
    if (!mediaFile) return null;
    const enter = spring({ frame, fps, config: { damping: 14 } });
    return (
      <div
        style={{
          width: "100%",
          height,
          borderRadius: 24,
          overflow: "hidden",
          border: borderStyle,
          boxShadow: shadowStyle,
          marginBottom: 20,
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
          gap: 22,
        }}
      >
        {presenterSrc && (
          <PresenterCapsule
            src={presenterSrc}
            isHero={true}
            accentColor={accentColor}
          />
        )}

        {renderLocalMedia(360)}

        {(visualData?.arabicText || visualData?.quoteBox) && (
          <div
            style={{
              background: cardBg,
              border: borderStyle,
              boxShadow: shadowStyle,
              borderRadius: 26,
              padding: "38px 32px",
              transform: `scale(${interpolate(quoteEnter, [0, 1], [0.92, 1])})`,
              opacity: quoteEnter,
            }}
          >
            {visualData.arabicText && (
              <div
                dir="rtl"
                style={{
                  fontSize: 54,
                  fontWeight: 800,
                  lineHeight: 1.75,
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
                  fontSize: 31,
                  fontWeight: 700,
                  lineHeight: 1.45,
                  color: subTextColor,
                  textAlign: "center",
                  borderTop: visualData.arabicText
                    ? "2px dashed rgba(100,116,139,0.35)"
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
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {visualData.steps.map((step, idx) => {
              const startFrame = Math.floor(
                (idx / visualData.steps!.length) * (sceneDurationInFrames * 0.52)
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
                    color: idx === 0 ? "#0F172A" : textColor,
                    border: borderStyle,
                    boxShadow: shadowStyle,
                    borderRadius: 22,
                    padding: "22px 26px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    transform: `translateY(${interpolate(pop, [0, 1], [24, 0])}px)`,
                    opacity: pop,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 900, fontSize: 32 }}>
                      {step.title}
                    </div>
                    {step.detail && (
                      <div
                        style={{
                          fontSize: 24,
                          fontWeight: 600,
                          marginTop: 4,
                          opacity: 0.85,
                        }}
                      >
                        {step.detail}
                      </div>
                    )}
                  </div>
                  <div style={{ fontSize: 42, lineHeight: 1 }}>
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

  // 2. SPLIT COMPARISON
  if (layoutType === "split-comparison" && visualData) {
    const left = visualData.leftSide;
    const right = visualData.rightSide;
    const midPoint = Math.floor(sceneDurationInFrames * 0.34);
    const latePoint = Math.floor(sceneDurationInFrames * 0.68);

    const leftPop = spring({ frame, fps, config: { damping: 14 } });
    const rightPop = spring({
      frame: Math.max(0, frame - midPoint),
      fps,
      config: { damping: 14 },
    });
    const notePop = spring({
      frame: Math.max(0, frame - latePoint),
      fps,
      config: { damping: 14 },
    });

    return (
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        {left && (
          <div
            style={{
              background: cardBg,
              border: borderStyle,
              boxShadow: shadowStyle,
              borderRadius: 24,
              padding: "24px 28px",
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
                fontSize: 23,
                padding: "6px 18px",
                borderRadius: 999,
                marginBottom: 12,
              }}
            >
              {left.isPositive ? "✓ " : "✕ "}
              {left.label}
            </div>
            {left.points.map((pt, i) => {
              const ptDelay = i * 15 + 6;
              const ptVis = spring({
                frame: Math.max(0, frame - ptDelay),
                fps,
              });
              return (
                <div
                  key={i}
                  style={{
                    fontSize: 29,
                    fontWeight: 700,
                    color: textColor,
                    marginTop: 8,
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
              background: isBlueprint || isPaper ? "#ECFDF5" : cardBg,
              border: borderStyle,
              boxShadow: shadowStyle,
              borderRadius: 24,
              padding: "24px 28px",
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
                fontSize: 23,
                padding: "6px 18px",
                borderRadius: 999,
                marginBottom: 12,
              }}
            >
              {right.isPositive ? "✓ " : "✕ "}
              {right.label}
            </div>
            {right.points.map((pt, i) => {
              const ptDelay = midPoint + i * 15 + 6;
              const ptVis = spring({
                frame: Math.max(0, frame - ptDelay),
                fps,
              });
              return (
                <div
                  key={i}
                  style={{
                    fontSize: 29,
                    fontWeight: 700,
                    color: textColor,
                    marginTop: 8,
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

        {visualData.bottomNote && (
          <div
            style={{
              background: accentColor,
              color: "#0F172A",
              borderRadius: 20,
              padding: "20px 24px",
              fontSize: 27,
              fontWeight: 900,
              textAlign: "center",
              boxShadow: shadowStyle,
              transform: `scale(${interpolate(notePop, [0, 1], [0.9, 1])})`,
              opacity: notePop,
            }}
          >
            🛡️ {visualData.bottomNote}
          </div>
        )}

        {presenterSrc && (
          <PresenterCapsule
            src={presenterSrc}
            isHero={false}
            accentColor={accentColor}
          />
        )}
      </div>
    );
  }

  // 3. BULLET CARDS / PROCESS FLOW (Kartu Putih + Pill Badge + Green Check)
  const steps = visualData?.steps || [];
  return (
    <div
      style={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      {steps.map((step, index) => {
        const stepStart = Math.floor(
          (index / Math.max(steps.length, 1)) * (sceneDurationInFrames * 0.6)
        );
        const pop = spring({
          frame: Math.max(0, frame - stepStart),
          fps,
          config: { damping: 13 },
        });

        const actionProgress = interpolate(
          frame - (stepStart + 18),
          [0, 12],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );

        const iconChar = ICONS[step.icon || "check"] || "✦";

        return (
          <div
            key={index}
            style={{
              background:
                step.strike && (isBlueprint || isPaper) ? "#FEF2F2" : cardBg,
              border: borderStyle,
              boxShadow: shadowStyle,
              borderRadius: 24,
              padding: "24px 26px",
              display: "flex",
              alignItems: "center",
              gap: 20,
              position: "relative",
              transform: `translateY(${interpolate(pop, [0, 1], [28, 0])}px) scale(${interpolate(pop, [0, 1], [0.95, 1])})`,
              opacity: pop,
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 18,
                background: isBlueprint
                  ? "rgba(232, 141, 103, 0.2)"
                  : accentColor,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 44,
                lineHeight: 1,
                flexShrink: 0,
              }}
            >
              {iconChar}
            </div>

            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: 31,
                  fontWeight: 900,
                  color: textColor,
                  lineHeight: 1.25,
                  position: "relative",
                  display: "inline-block",
                }}
              >
                <span>{step.title}</span>
                {step.strike && (
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      top: "52%",
                      height: 4,
                      background: "#DC2626",
                      opacity: 0.85,
                      borderRadius: 4,
                      transform: `scaleX(${actionProgress})`,
                      transformOrigin: "left center",
                    }}
                  />
                )}
              </div>
              {step.detail && (
                <div
                  style={{
                    fontSize: 25,
                    fontWeight: 600,
                    color: subTextColor,
                    marginTop: 6,
                    lineHeight: 1.35,
                  }}
                >
                  {step.detail}
                </div>
              )}
            </div>

            {/* Badge lingkaran hijau/merah seperti video referensi */}
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: step.strike ? "#DC2626" : "#16A34A",
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 26,
                fontWeight: 900,
                flexShrink: 0,
                transform: `scale(${actionProgress})`,
                opacity: actionProgress,
              }}
            >
              {step.strike ? "✕" : "✓"}
            </div>
          </div>
        );
      })}

      {presenterSrc && (
        <PresenterCapsule
          src={presenterSrc}
          isHero={false}
          accentColor={accentColor}
        />
      )}
    </div>
  );
};

const SceneView: React.FC<{
  scene: SceneItem;
  index: number;
  totalScenes: number;
  theme: "claude-blueprint" | "editorial-paper" | "dark-glass";
  defaultAccent: string;
  globalPresenter?: string;
}> = ({
  scene,
  index,
  totalScenes,
  theme,
  defaultAccent,
  globalPresenter,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const isBlueprint = theme === "claude-blueprint";
  const isPaper = theme === "editorial-paper";

  const paletteList = isBlueprint
    ? BLUEPRINT_PALETTES
    : isPaper
    ? EDITORIAL_PALETTES
    : DARK_PALETTES;
  const bgColor = scene.bgOverride || paletteList[index % paletteList.length];
  const accent = scene.accentColor || defaultAccent;
  const primaryText = isPaper ? "#18181B" : "#FFFFFF";
  const presenterSrc = scene.presenterFile || globalPresenter;

  const enter = spring({ frame, fps, config: { damping: 15 } });
  const exitOpacity = interpolate(
    frame,
    [durationInFrames - 8, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Transisi Diagonal Wipe Coral pada awal scene
  const wipeProgress = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Judul dua warna: separuh awal putih, kata-kata akhir berwarna koral/emas
  const titleWords = (scene.title || "").split(" ");
  const splitIdx = Math.max(1, Math.ceil(titleWords.length * 0.55));
  const titleFirstPart = titleWords.slice(0, splitIdx).join(" ");
  const titleAccentPart = titleWords.slice(splitIdx).join(" ");

  // Word-by-Word Karaoke Subtitle (6 kata per layar, kata aktif disorot koral)
  const words = (scene.narration || "").split(" ").filter(Boolean);
  const chunkSize = 6;
  const chunks: string[][] = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize));
  }
  const totalWords = Math.max(words.length, 1);
  const currentWordGlobalIdx = Math.min(
    totalWords - 1,
    Math.floor((frame / Math.max(durationInFrames, 1)) * totalWords)
  );
  const activeChunkIdx = Math.floor(currentWordGlobalIdx / chunkSize);
  const activeWordInChunk = currentWordGlobalIdx % chunkSize;
  const currentChunkWords = chunks[activeChunkIdx] || [];

  const sceneProgress = interpolate(
    frame,
    [0, durationInFrames],
    [0, 100],
    { extrapolateRight: "clamp" }
  );

  const bokehShift = Math.sin(frame / 28) * 28;
  const isHeroOrOutro =
    scene.layoutType === "hero-hook" &&
    (!scene.visualData?.steps || scene.visualData.steps.length === 0);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        opacity: exitOpacity,
        padding: "64px 54px 150px 54px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Blueprint Grid Background ala video referensi */}
      {isBlueprint && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.06) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(255,255,255,0.06) 1.5px, transparent 1.5px)",
            backgroundSize: "72px 72px",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Floating Bokeh Circles */}
      {(isBlueprint || !isPaper) && (
        <>
          <div
            style={{
              position: "absolute",
              width: 340,
              height: 340,
              borderRadius: "50%",
              background: accent,
              opacity: 0.16,
              filter: "blur(70px)",
              top: 120 + bokehShift,
              left: -80,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 380,
              height: 380,
              borderRadius: "50%",
              background: "#38BDF8",
              opacity: 0.14,
              filter: "blur(80px)",
              bottom: 180 - bokehShift,
              right: -90,
              pointerEvents: "none",
            }}
          />
        </>
      )}

      {/* Confetti untuk Hero / Outro */}
      {isHeroOrOutro &&
        CONFETTI_ITEMS.map((c, idx) => {
          const drop = Math.sin((frame + idx * 9) / 16) * 14;
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: `${c.x}%`,
                top: `${c.y}%`,
                width: c.size,
                height: c.size * 0.6,
                backgroundColor: c.color,
                borderRadius: 4,
                transform: `translateY(${drop}px) rotate(${c.rot + frame * 1.5}deg)`,
                opacity: 0.85,
                pointerEvents: "none",
              }}
            />
          );
        })}

      {/* Giant Watermark Number */}
      <div
        style={{
          position: "absolute",
          right: 20,
          bottom: 110,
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

      {/* Header: Pill Badge + Judul Dua Warna */}
      <div
        style={{
          transform: `translateY(${interpolate(enter, [0, 1], [-24, 0])}px)`,
          opacity: enter,
          zIndex: 3,
        }}
      >
        <div
          style={{
            display: "inline-block",
            background: isPaper ? "#18181B" : "rgba(232, 141, 103, 0.2)",
            color: isPaper ? "#FACC15" : accent,
            border: isPaper ? "none" : `1.5px solid ${accent}`,
            fontWeight: 800,
            fontSize: 24,
            letterSpacing: 1.5,
            padding: "8px 20px",
            borderRadius: 999,
            marginBottom: 16,
          }}
        >
          {scene.badge} • {index + 1}/{totalScenes}
        </div>

        <div
          style={{
            fontSize: 56,
            fontWeight: 900,
            lineHeight: 1.15,
            color: primaryText,
          }}
        >
          <span>{titleFirstPart} </span>
          {titleAccentPart && (
            <span style={{ color: isPaper ? "#D97706" : accent }}>
              {titleAccentPart}
            </span>
          )}
        </div>
      </div>

      {/* Visual Stage Tengah */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 3,
          marginTop: 18,
          marginBottom: 18,
        }}
      >
        <VisualStage
          layoutType={scene.layoutType}
          theme={theme}
          accentColor={accent}
          mediaFile={scene.mediaFile}
          presenterSrc={presenterSrc}
          visualData={scene.visualData}
          sceneDurationInFrames={durationInFrames}
        />
      </div>

      {/* Word-by-Word Karaoke Caption di Bawah */}
      {currentChunkWords.length > 0 && (
        <div
          style={{
            position: "absolute",
            bottom: 48,
            left: 44,
            right: 44,
            textAlign: "center",
            zIndex: 6,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 10,
              background: "rgba(9, 14, 28, 0.92)",
              padding: "14px 26px",
              borderRadius: 18,
              border: "1.5px solid rgba(255,255,255,0.16)",
              boxShadow: "0 10px 28px rgba(0,0,0,0.4)",
            }}
          >
            {currentChunkWords.map((w, wIdx) => {
              const isHighlighted = wIdx === activeWordInChunk;
              return (
                <span
                  key={wIdx}
                  style={{
                    fontSize: 31,
                    fontWeight: 800,
                    color: isHighlighted ? accent : "#FFFFFF",
                    transform: isHighlighted ? "scale(1.06)" : "scale(1)",
                    transition: "color 0.1s",
                  }}
                >
                  {w}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Progress Bar ala video referensi */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 10,
          background: "rgba(255,255,255,0.12)",
          zIndex: 8,
        }}
      >
        <div
          style={{
            width: `${sceneProgress}%`,
            height: "100%",
            background: accent,
          }}
        />
      </div>

      {/* Diagonal Coral Wipe Transition Overlay */}
      {wipeProgress < 1 && (
        <div
          style={{
            position: "absolute",
            inset: -200,
            backgroundColor: accent,
            transform: `translateX(${interpolate(wipeProgress, [0, 1], [0, 1400])}px) rotate(-14deg)`,
            zIndex: 20,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const DynamicMotionVideo: React.FC<VideoProps> = ({
  audioFile,
  presenterFile,
  theme = "claude-blueprint",
  accentColor = "#E88D67",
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
              globalPresenter={presenterFile}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
