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
  rootLabel?: string;
  bigStat?: string;
  bigStatSub?: string;
  nodeA?: string;
  nodeB?: string;
  relationPositive?: string;
  relationNegative?: string;
  morphWords?: { word: string; sub?: string; color?: string }[];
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

const BLUEPRINT_PALETTES = ["#0B1933", "#0F2347", "#09152B", "#122952"];
const EDITORIAL_PALETTES = ["#F4F0E4", "#DCE6D9", "#F1E4BC", "#E4ECF7"];
const DARK_PALETTES = ["#090D16", "#0F172A", "#131126", "#0A192F"];

const CONFETTI_ITEMS = [
  { x: 10, y: 16, color: "#E88D67", size: 20, rot: 25 },
  { x: 88, y: 14, color: "#38BDF8", size: 22, rot: -20 },
  { x: 14, y: 78, color: "#FACC15", size: 18, rot: 40 },
  { x: 86, y: 74, color: "#34D399", size: 20, rot: -35 },
  { x: 50, y: 10, color: "#F472B6", size: 16, rot: 15 },
];

const VectorIcon: React.FC<{ name?: string; color?: string; size?: number }> = ({
  name = "check",
  color = "#0F172A",
  size = 44,
}) => {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: 2.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (name) {
    case "key":
      return (
        <svg {...props}>
          <circle cx="7.5" cy="15.5" r="4.5" />
          <path d="m21 2-9.6 9.6" />
          <path d="m15.5 7.5 3 3L22 7l-3-3" />
        </svg>
      );
    case "fire":
      return (
        <svg {...props}>
          <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
        </svg>
      );
    case "shield":
      return (
        <svg {...props}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "book":
      return (
        <svg {...props}>
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
      );
    case "brain":
      return (
        <svg {...props}>
          <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-2.54Z" />
          <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-2.54Z" />
        </svg>
      );
    case "scale":
      return (
        <svg {...props}>
          <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
          <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
          <path d="M7 21h10" />
          <path d="M12 3v18" />
          <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...props}>
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );
    case "alert":
      return (
        <svg {...props}>
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
    case "chart":
      return (
        <svg {...props}>
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      );
    case "spark":
      return (
        <svg {...props}>
          <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <polyline points="20 6 9 17 4 12" />
        </svg>
      );
  }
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
    isBlueprint || isPaper ? "#FFFFFF" : "rgba(255, 255, 255, 0.1)";
  const textColor = isBlueprint || isPaper ? "#0F172A" : "#F8FAFC";
  const subTextColor = isBlueprint || isPaper ? "#334155" : "#CBD5E1";
  const borderStyle = isBlueprint
    ? "4px solid #FFFFFF"
    : isPaper
    ? "4px solid #18181B"
    : "2px solid rgba(255, 255, 255, 0.25)";
  const shadowStyle = isBlueprint
    ? "0 22px 48px rgba(3, 8, 22, 0.65)"
    : isPaper
    ? "10px 10px 0px #18181B"
    : "0 16px 40px rgba(0, 0, 0, 0.5)";

  // 1. RELATION DIAGRAM (Visualisasi Hubungan Dua Perkara: Itsbat + & Nafy -)
  if (layoutType === "relation-diagram" && visualData) {
    const nodePop = spring({ frame, fps, config: { damping: 14 } });
    const midFrame = Math.floor(sceneDurationInFrames * 0.48);
    const isNafyPhase = frame >= midFrame;
    const badgePop = spring({
      frame: isNafyPhase ? Math.max(0, frame - midFrame) : Math.max(0, frame - 8),
      fps,
      config: { damping: 12 },
    });

    const activeColor = isNafyPhase ? "#38BDF8" : "#34D399";
    const activeSymbol = isNafyPhase ? "NAFY (-)" : "ITSBAT (+)";
    const activeDesc = isNafyPhase
      ? visualData.relationNegative || "Meniadakan sifat dari perkara"
      : visualData.relationPositive || "Menetapkan sifat bagi perkara";

    return (
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
        }}
      >
        {/* Node A (Subjek) */}
        <div
          style={{
            width: "85%",
            background: "#FFFFFF",
            border: borderStyle,
            boxShadow: shadowStyle,
            borderRadius: 28,
            padding: "30px 32px",
            textAlign: "center",
            transform: `scale(${nodePop})`,
            opacity: nodePop,
          }}
        >
          <div
            style={{
              fontSize: 24,
              fontWeight: 800,
              color: "#64748B",
              letterSpacing: 1.5,
            }}
          >
            PERKARA PERTAMA (SUBJEK)
          </div>
          <div
            style={{
              fontSize: 48,
              fontWeight: 900,
              color: "#0F172A",
              marginTop: 6,
            }}
          >
            {visualData.nodeA || "SUBJEK / BENDA"}
          </div>
        </div>

        {/* Garis Penghubung + Lencana Dinamis (+ / -) */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            position: "relative",
          }}
        >
          <div
            style={{
              width: 6,
              height: 44,
              background: activeColor,
              borderRadius: 4,
            }}
          />
          <div
            style={{
              background: activeColor,
              color: "#0F172A",
              border: "4px solid #FFFFFF",
              boxShadow: shadowStyle,
              borderRadius: 999,
              padding: "18px 44px",
              fontSize: 44,
              fontWeight: 900,
              transform: `scale(${interpolate(badgePop, [0, 1], [0.7, 1])})`,
            }}
          >
            {activeSymbol}
          </div>
          <div
            style={{
              width: 6,
              height: 44,
              background: activeColor,
              borderRadius: 4,
            }}
          />
        </div>

        {/* Node B (Sifat / Predikat) */}
        <div
          style={{
            width: "85%",
            background: "#FFFFFF",
            border: `5px solid ${activeColor}`,
            boxShadow: shadowStyle,
            borderRadius: 28,
            padding: "30px 32px",
            textAlign: "center",
            transform: `scale(${nodePop})`,
            opacity: nodePop,
          }}
        >
          <div
            style={{
              fontSize: 24,
              fontWeight: 800,
              color: "#64748B",
              letterSpacing: 1.5,
            }}
          >
            PERKARA KEDUA (SIFAT / HUKUM)
          </div>
          <div
            style={{
              fontSize: 44,
              fontWeight: 900,
              color: "#0F172A",
              marginTop: 6,
            }}
          >
            {visualData.nodeB || "SIFAT / PREDIKAT"}
          </div>
          <div
            style={{
              fontSize: 30,
              fontWeight: 700,
              color: "#334155",
              marginTop: 12,
            }}
          >
            {activeDesc}
          </div>
        </div>
      </div>
    );
  }

  // 2. KINETIC MORPH
  if (layoutType === "kinetic-morph" && visualData?.morphWords?.length) {
    const items = visualData.morphWords;
    const slotFrames = Math.max(
      1,
      Math.floor(sceneDurationInFrames / items.length)
    );
    const activeIdx = Math.min(
      items.length - 1,
      Math.floor(frame / slotFrames)
    );
    const localFrame = frame - activeIdx * slotFrames;

    const morphIn = spring({
      frame: localFrame,
      fps,
      config: { damping: 12, stiffness: 130 },
    });
    const morphOut = interpolate(
      localFrame,
      [slotFrames - 10, slotFrames],
      [1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );

    const currentItem = items[activeIdx];
    const wordScale = interpolate(morphIn, [0, 1], [0.55, 1]);
    const wordBlur = interpolate(morphIn, [0, 1], [14, 0]);
    const pillColor = currentItem.color || accentColor;

    return (
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 32,
        }}
      >
        <div style={{ display: "flex", gap: 14 }}>
          {items.map((_, i) => (
            <div
              key={i}
              style={{
                width: i === activeIdx ? 54 : 18,
                height: 18,
                borderRadius: 99,
                background:
                  i === activeIdx ? pillColor : "rgba(255,255,255,0.25)",
              }}
            />
          ))}
        </div>

        <div
          style={{
            width: "100%",
            background: "#FFFFFF",
            border: borderStyle,
            boxShadow: shadowStyle,
            borderRadius: 34,
            padding: "64px 36px",
            textAlign: "center",
            transform: `scale(${wordScale})`,
            opacity: morphIn * (activeIdx === items.length - 1 ? 1 : morphOut),
            filter: `blur(${wordBlur}px)`,
          }}
        >
          <div
            style={{
              display: "inline-block",
              background: pillColor,
              color: "#0F172A",
              fontSize: 28,
              fontWeight: 900,
              padding: "10px 26px",
              borderRadius: 999,
              marginBottom: 24,
              letterSpacing: 1.5,
            }}
          >
            POIN {activeIdx + 1} DARI {items.length}
          </div>

          <div
            style={{
              fontSize: 102,
              fontWeight: 900,
              lineHeight: 1.05,
              color: "#0F172A",
              letterSpacing: -1,
              wordBreak: "break-word",
            }}
          >
            {currentItem.word}
          </div>

          {currentItem.sub && (
            <div
              style={{
                fontSize: 38,
                fontWeight: 700,
                color: "#334155",
                marginTop: 24,
                lineHeight: 1.35,
              }}
            >
              {currentItem.sub}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3. TREE DIAGRAM
  if (layoutType === "tree-diagram" && visualData?.steps?.length) {
    const rootEnter = spring({ frame, fps, config: { damping: 14 } });
    const lineDraw = interpolate(frame, [10, 32], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const steps = visualData.steps;
    const slot = Math.floor((sceneDurationInFrames * 0.72) / steps.length);
    const activeIdx = Math.min(
      steps.length - 1,
      Math.floor(frame / Math.max(slot, 1))
    );

    return (
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div
          style={{
            background: accentColor,
            color: "#0F172A",
            fontSize: 44,
            fontWeight: 900,
            padding: "22px 48px",
            borderRadius: 24,
            border: "4px solid #FFFFFF",
            boxShadow: shadowStyle,
            transform: `scale(${rootEnter})`,
            opacity: rootEnter,
            zIndex: 3,
          }}
        >
          {visualData.rootLabel || "SUMBER PENILAIAN"}
        </div>

        <svg
          width="860"
          height="84"
          viewBox="0 0 860 84"
          style={{ overflow: "visible" }}
        >
          <path
            d="M 430 0 L 430 42 M 120 42 L 740 42 M 120 42 L 120 84 M 430 42 L 430 84 M 740 42 L 740 84"
            fill="none"
            stroke={accentColor}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="1200"
            strokeDashoffset={1200 * lineDraw}
          />
        </svg>

        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {steps.map((step, idx) => {
            const appearFrame = 18 + idx * Math.floor(slot * 0.85);
            const pop = spring({
              frame: Math.max(0, frame - appearFrame),
              fps,
              config: { damping: 13 },
            });
            const isFocused = idx === activeIdx;

            return (
              <div
                key={idx}
                style={{
                  background: "#FFFFFF",
                  border: isFocused
                    ? `5px solid ${accentColor}`
                    : borderStyle,
                  boxShadow: shadowStyle,
                  borderRadius: 26,
                  padding: "28px 30px",
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                  transform: `scale(${interpolate(
                    pop,
                    [0, 1],
                    [0.9, isFocused ? 1.03 : 0.97]
                  )})`,
                  opacity: pop * (isFocused ? 1 : 0.72),
                }}
              >
                <div
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: 22,
                    background: isFocused
                      ? accentColor
                      : "rgba(232,141,103,0.22)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <VectorIcon name={step.icon} color="#0F172A" size={46} />
                </div>

                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: 42,
                      fontWeight: 900,
                      color: "#0F172A",
                      lineHeight: 1.15,
                    }}
                  >
                    {step.title}
                  </div>
                  {step.detail && (
                    <div
                      style={{
                        fontSize: 30,
                        fontWeight: 600,
                        color: "#334155",
                        marginTop: 8,
                        lineHeight: 1.3,
                      }}
                    >
                      {step.detail}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. STAT FOCUS
  if (layoutType === "stat-focus" && visualData) {
    const statPop = spring({ frame, fps, config: { damping: 12 } });
    return (
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 28,
        }}
      >
        {visualData.bigStat && (
          <div
            style={{
              background: accentColor,
              color: "#0F172A",
              border: "4px solid #FFFFFF",
              boxShadow: shadowStyle,
              borderRadius: 32,
              padding: "46px 32px",
              textAlign: "center",
              transform: `scale(${statPop})`,
              opacity: statPop,
            }}
          >
            <div style={{ fontSize: 88, fontWeight: 900, lineHeight: 1.05 }}>
              {visualData.bigStat}
            </div>
            {visualData.bigStatSub && (
              <div
                style={{
                  fontSize: 34,
                  fontWeight: 800,
                  marginTop: 14,
                  opacity: 0.9,
                }}
              >
                {visualData.bigStatSub}
              </div>
            )}
          </div>
        )}

        {visualData.steps?.map((step, idx) => {
          const pop = spring({
            frame: Math.max(0, frame - (16 + idx * 24)),
            fps,
            config: { damping: 13 },
          });
          return (
            <div
              key={idx}
              style={{
                background: "#FFFFFF",
                border: borderStyle,
                boxShadow: shadowStyle,
                borderRadius: 26,
                padding: "30px 32px",
                display: "flex",
                alignItems: "center",
                gap: 24,
                transform: `translateY(${interpolate(pop, [0, 1], [30, 0])}px)`,
                opacity: pop,
              }}
            >
              <div
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 20,
                  background: "rgba(232,141,103,0.22)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <VectorIcon name={step.icon} color="#0F172A" size={44} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 40, fontWeight: 900, color: "#0F172A" }}>
                  {step.title}
                </div>
                {step.detail && (
                  <div
                    style={{
                      fontSize: 30,
                      fontWeight: 600,
                      color: "#334155",
                      marginTop: 8,
                    }}
                  >
                    {step.detail}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // 5. HERO HOOK / ARABIC QUOTE CARD (Bug opacity diperbaiki penuh #FFFFFF)
  if (layoutType === "hero-hook") {
    const quoteEnter = spring({
      frame: Math.max(0, frame - 4),
      fps,
      config: { damping: 14 },
    });
    return (
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 26,
        }}
      >
        {presenterSrc && (
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Img
              src={staticFile(presenterSrc)}
              style={{
                width: 340,
                height: 400,
                objectFit: "cover",
                borderRadius: 40,
                border: `4px solid ${accentColor}`,
              }}
            />
          </div>
        )}

        {mediaFile && (
          <div
            style={{
              width: "100%",
              height: 360,
              borderRadius: 26,
              overflow: "hidden",
              border: borderStyle,
            }}
          >
            {/\.(mp4|webm|mov)$/i.test(mediaFile) ? (
              <Video
                src={staticFile(mediaFile)}
                muted
                loop
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <Img
                src={staticFile(mediaFile)}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            )}
          </div>
        )}

        {(visualData?.arabicText || visualData?.quoteBox) && (
          <div
            style={{
              background: "#FFFFFF",
              border: `5px solid ${accentColor}`,
              boxShadow: shadowStyle,
              borderRadius: 32,
              padding: "54px 38px",
              transform: `scale(${interpolate(quoteEnter, [0, 1], [0.92, 1])})`,
              opacity: quoteEnter,
            }}
          >
            {visualData.arabicText && (
              <div
                dir="rtl"
                style={{
                  fontSize: 68,
                  fontWeight: 900,
                  lineHeight: 1.75,
                  color: "#0F172A",
                  textAlign: "center",
                  marginBottom: visualData.quoteBox ? 28 : 0,
                }}
              >
                {visualData.arabicText}
              </div>
            )}
            {visualData.quoteBox && (
              <div
                style={{
                  fontSize: 40,
                  fontWeight: 800,
                  lineHeight: 1.45,
                  color: "#0F172A",
                  textAlign: "center",
                  borderTop: visualData.arabicText
                    ? "3px dashed rgba(100,116,139,0.4)"
                    : "none",
                  paddingTop: visualData.arabicText ? 26 : 0,
                }}
              >
                {visualData.quoteBox}
              </div>
            )}
          </div>
        )}

        {visualData?.steps && visualData.steps.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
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
                    background: idx === 0 ? accentColor : "#FFFFFF",
                    color: "#0F172A",
                    border: borderStyle,
                    boxShadow: shadowStyle,
                    borderRadius: 26,
                    padding: "28px 32px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    transform: `translateY(${interpolate(pop, [0, 1], [24, 0])}px)`,
                    opacity: pop,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 900, fontSize: 42 }}>
                      {step.title}
                    </div>
                    {step.detail && (
                      <div
                        style={{
                          fontSize: 30,
                          fontWeight: 700,
                          marginTop: 6,
                          opacity: 0.85,
                        }}
                      >
                        {step.detail}
                      </div>
                    )}
                  </div>
                  <VectorIcon
                    name={step.icon || "spark"}
                    color="#0F172A"
                    size={48}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // 6. SPLIT COMPARISON
  if (layoutType === "split-comparison" && visualData) {
    const left = visualData.leftSide;
    const right = visualData.rightSide;
    const midPoint = Math.floor(sceneDurationInFrames * 0.42);
    const latePoint = Math.floor(sceneDurationInFrames * 0.74);

    const isRightActive = frame >= midPoint;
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
          gap: 24,
        }}
      >
        {left && (
          <div
            style={{
              background: "#FFFFFF",
              border: borderStyle,
              boxShadow: shadowStyle,
              borderRadius: 28,
              padding: "32px 34px",
              transform: `translateX(${interpolate(
                leftPop,
                [0, 1],
                [-50, 0]
              )}px) scale(${isRightActive ? 0.96 : 1.02})`,
              opacity: leftPop * (isRightActive ? 0.65 : 1),
            }}
          >
            <div
              style={{
                display: "inline-block",
                background: left.isPositive ? "#16A34A" : "#DC2626",
                color: "#FFFFFF",
                fontWeight: 900,
                fontSize: 28,
                padding: "8px 22px",
                borderRadius: 999,
                marginBottom: 16,
              }}
            >
              {left.isPositive ? "✓ " : "✕ "}
              {left.label}
            </div>
            {left.points.map((pt, i) => {
              const ptVis = spring({
                frame: Math.max(0, frame - (i * 15 + 6)),
                fps,
              });
              return (
                <div
                  key={i}
                  style={{
                    fontSize: 38,
                    fontWeight: 800,
                    color: "#0F172A",
                    marginTop: 12,
                    lineHeight: 1.3,
                    opacity: ptVis,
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
              background: "#ECFDF5",
              border: isRightActive ? "5px solid #10B981" : borderStyle,
              boxShadow: shadowStyle,
              borderRadius: 28,
              padding: "32px 34px",
              transform: `translateX(${interpolate(
                rightPop,
                [0, 1],
                [50, 0]
              )}px) scale(${isRightActive ? 1.03 : 0.96})`,
              opacity: rightPop,
            }}
          >
            <div
              style={{
                display: "inline-block",
                background: right.isPositive ? "#16A34A" : "#DC2626",
                color: "#FFFFFF",
                fontWeight: 900,
                fontSize: 28,
                padding: "8px 22px",
                borderRadius: 999,
                marginBottom: 16,
              }}
            >
              {right.isPositive ? "✓ " : "✕ "}
              {right.label}
            </div>
            {right.points.map((pt, i) => {
              const ptVis = spring({
                frame: Math.max(0, frame - (midPoint + i * 15 + 6)),
                fps,
              });
              return (
                <div
                  key={i}
                  style={{
                    fontSize: 38,
                    fontWeight: 800,
                    color: "#0F172A",
                    marginTop: 12,
                    lineHeight: 1.3,
                    opacity: ptVis,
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
              border: "4px solid #FFFFFF",
              borderRadius: 24,
              padding: "26px 28px",
              fontSize: 34,
              fontWeight: 900,
              textAlign: "center",
              boxShadow: shadowStyle,
              transform: `scale(${interpolate(notePop, [0, 1], [0.9, 1])})`,
              opacity: notePop,
            }}
          >
            {visualData.bottomNote}
          </div>
        )}
      </div>
    );
  }

  // 7. BULLET CARDS / PROCESS FLOW
  const steps = visualData?.steps || [];
  const stepSlot = Math.max(
    1,
    Math.floor((sceneDurationInFrames * 0.72) / Math.max(steps.length, 1))
  );
  const focusedStepIdx = Math.min(
    steps.length - 1,
    Math.floor(frame / stepSlot)
  );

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
        const stepStart = index * Math.floor(stepSlot * 0.85);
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

        const isFocused = index === focusedStepIdx;

        return (
          <div
            key={index}
            style={{
              background: step.strike ? "#FEF2F2" : "#FFFFFF",
              border: isFocused ? `5px solid ${accentColor}` : borderStyle,
              boxShadow: shadowStyle,
              borderRadius: 28,
              padding: "32px 30px",
              display: "flex",
              alignItems: "center",
              gap: 24,
              position: "relative",
              transform: `translateY(${interpolate(
                pop,
                [0, 1],
                [32, 0]
              )}px) scale(${interpolate(
                pop,
                [0, 1],
                [0.94, isFocused ? 1.03 : 0.97]
              )})`,
              opacity: pop * (isFocused ? 1 : 0.72),
            }}
          >
            <div
              style={{
                width: 86,
                height: 86,
                borderRadius: 22,
                background: isFocused
                  ? accentColor
                  : "rgba(232, 141, 103, 0.22)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <VectorIcon name={step.icon} color="#0F172A" size={48} />
            </div>

            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: 42,
                  fontWeight: 900,
                  color: "#0F172A",
                  lineHeight: 1.2,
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
                      height: 5,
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
                    fontSize: 31,
                    fontWeight: 700,
                    color: "#334155",
                    marginTop: 8,
                    lineHeight: 1.3,
                  }}
                >
                  {step.detail}
                </div>
              )}
            </div>

            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: step.strike ? "#DC2626" : "#16A34A",
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 30,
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

  const cameraScale = interpolate(
    frame,
    [0, durationInFrames],
    [1.0, 1.035],
    { extrapolateRight: "clamp" }
  );

  const wipeProgress = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const titleWords = (scene.title || "").split(" ");
  const splitIdx = Math.max(1, Math.ceil(titleWords.length * 0.55));
  const titleFirstPart = titleWords.slice(0, splitIdx).join(" ");
  const titleAccentPart = titleWords.slice(splitIdx).join(" ");

  const words = (scene.narration || "").split(" ").filter(Boolean);
  const chunkSize = 5;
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

  const bokehShift = Math.sin(frame / 28) * 32;
  const isHeroOrOutro =
    scene.layoutType === "hero-hook" &&
    (!scene.visualData?.steps || scene.visualData.steps.length === 0);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        opacity: exitOpacity,
        padding: "70px 52px 175px 52px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      {isBlueprint && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.07) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(255,255,255,0.07) 1.5px, transparent 1.5px)",
            backgroundSize: "76px 76px",
            pointerEvents: "none",
          }}
        />
      )}

      {(isBlueprint || !isPaper) && (
        <>
          <div
            style={{
              position: "absolute",
              width: 380,
              height: 380,
              borderRadius: "50%",
              background: accent,
              opacity: 0.18,
              filter: "blur(75px)",
              top: 100 + bokehShift,
              left: -80,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 420,
              height: 420,
              borderRadius: "50%",
              background: "#38BDF8",
              opacity: 0.16,
              filter: "blur(85px)",
              bottom: 160 - bokehShift,
              right: -90,
              pointerEvents: "none",
            }}
          />
        </>
      )}

      {isHeroOrOutro &&
        CONFETTI_ITEMS.map((c, idx) => {
          const drop = Math.sin((frame + idx * 9) / 16) * 16;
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
                opacity: 0.9,
                pointerEvents: "none",
              }}
            />
          );
        })}

      <div
        style={{
          position: "absolute",
          right: 16,
          bottom: 120,
          fontSize: 480,
          fontWeight: 900,
          lineHeight: 0.85,
          color: isPaper ? "rgba(24,24,27,0.05)" : "rgba(255,255,255,0.05)",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        {String(index + 1).padStart(2, "0")}
      </div>

      {/* Header dengan textWrap balance agar tidak ada kata menggantung */}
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
            background: isPaper ? "#18181B" : "rgba(232, 141, 103, 0.24)",
            color: isPaper ? "#FACC15" : accent,
            border: isPaper ? "none" : `2px solid ${accent}`,
            fontWeight: 900,
            fontSize: 28,
            letterSpacing: 1.5,
            padding: "10px 24px",
            borderRadius: 999,
            marginBottom: 18,
          }}
        >
          {scene.badge} • {index + 1}/{totalScenes}
        </div>

        <div
          style={{
            fontSize: 74,
            fontWeight: 900,
            lineHeight: 1.12,
            color: primaryText,
            letterSpacing: -0.5,
            textWrap: "balance",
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

      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 3,
          marginTop: 22,
          marginBottom: 22,
          transform: `scale(${cameraScale})`,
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

      {/* Karaoke Subtitle dengan jarak antar-kata lega (gap: 14) */}
      {currentChunkWords.length > 0 && (
        <div
          style={{
            position: "absolute",
            bottom: 46,
            left: 40,
            right: 40,
            textAlign: "center",
            zIndex: 6,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              flexWrap: "wrap",
              justifyContent: "center",
              columnGap: 15,
              rowGap: 6,
              background: "rgba(7, 11, 24, 0.94)",
              padding: "18px 32px",
              borderRadius: 22,
              border: "2px solid rgba(255,255,255,0.2)",
              boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
            }}
          >
            {currentChunkWords.map((w, wIdx) => {
              const isHighlighted = wIdx === activeWordInChunk;
              return (
                <span
                  key={wIdx}
                  style={{
                    fontSize: 38,
                    fontWeight: 900,
                    color: isHighlighted ? accent : "#FFFFFF",
                    transform: isHighlighted ? "scale(1.02)" : "scale(1)",
                  }}
                >
                  {w}
                </span>
              );
            })}
          </div>
        </div>
      )}

      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 12,
          background: "rgba(255,255,255,0.14)",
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

      {wipeProgress < 1 && (
        <div
          style={{
            position: "absolute",
            inset: -200,
            backgroundColor: accent,
            transform: `translateX(${interpolate(
              wipeProgress,
              [0, 1],
              [0, 1400]
            )}px) rotate(-14deg)`,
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
