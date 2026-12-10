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
  nodeALabel?: string;
  nodeA?: string;
  nodeBLabel?: string;
  nodeB?: string;
  relationBadgeA?: string;
  relationBadgeB?: string;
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
  audioFile?: string;
  durationInSeconds: number;
  accentColor?: string;
  bgOverride?: string;
  visualData?: VisualData;
}

export type ThemePreset =
  | "auto"
  | "islamic-emerald"
  | "industrial-carbon"
  | "editorial-paper"
  | "claude-blueprint"
  | "dark-glass";

export interface VideoProps {
  title: string;
  audioFile?: string;
  bgmFile?: string;
  sfxWhooshFile?: string;
  presenterFile?: string;
  theme?: ThemePreset;
  accentColor?: string;
  scenes: SceneItem[];
}

interface ResolvedThemeConfig {
  id: Exclude<ThemePreset, "auto">;
  palettes: string[];
  defaultAccent: string;
  secondaryGlow: string;
  isLightBg: boolean;
  patternType: "islamic-geo" | "carbon-mesh" | "paper-dots" | "blueprint-grid";
  transitionType: "curtain" | "shutter" | "slide" | "diagonal";
  springConfig: { damping: number; stiffness: number };
}

function resolveThemeConfig(
  requestedTheme: ThemePreset | undefined,
  title: string,
  scenes: SceneItem[]
): ResolvedThemeConfig {
  let chosen: Exclude<ThemePreset, "auto"> = "claude-blueprint";

  if (requestedTheme && requestedTheme !== "auto") {
    chosen = requestedTheme === "dark-glass" ? "claude-blueprint" : requestedTheme;
  } else {
    const sampleText = [
      title,
      ...scenes.slice(0, 4).map((s) => `${s.badge} ${s.title} ${s.narration}`),
    ]
      .join(" ")
      .toLowerCase();

    const hasArabic = scenes.some((s) => Boolean(s.visualData?.arabicText));

    if (
      hasArabic ||
      /\b(tauhid|aqaid|aqidah|fiqih|fikih|islam|allah|nabi|rasul|quran|qur'an|hadits|hadis|salat|sholat|dars|kitab|ulama|mukjizat|syar'i|ibadah|doa|surah|ayat|sanad|tarekat|pesantren)\b/.test(
        sampleText
      )
    ) {
      chosen = "islamic-emerald";
    } else if (
      /\b(tps|kaizen|5s|oee|kanban|yamazumi|jidoka|heijunka|andon|transmisi|mesin|otomotif|pabrik|produksi|cycle time|takt time|manufaktur|quality|defect|gear|kopling|hybrid|motor|mobil)\b/.test(
        sampleText
      )
    ) {
      chosen = "industrial-carbon";
    } else if (
      /\b(sejarah|biografi|kisah|legenda|psikologi|pensiun|filosofi|buku|cerita|tokoh|budaya|kerajaan|majapahit|pajajaran)\b/.test(
        sampleText
      )
    ) {
      chosen = "editorial-paper";
    } else {
      chosen = "claude-blueprint";
    }
  }

  switch (chosen) {
    case "islamic-emerald":
      return {
        id: "islamic-emerald",
        palettes: ["#062C22", "#093B2E", "#05221A", "#0C4A3A"],
        defaultAccent: "#FACC15",
        secondaryGlow: "#34D399",
        isLightBg: false,
        patternType: "islamic-geo",
        transitionType: "curtain",
        springConfig: { damping: 16, stiffness: 105 },
      };

    case "industrial-carbon":
      return {
        id: "industrial-carbon",
        palettes: ["#11141C", "#171C26", "#0D1017", "#1D2330"],
        defaultAccent: "#F59E0B",
        secondaryGlow: "#38BDF8",
        isLightBg: false,
        patternType: "carbon-mesh",
        transitionType: "shutter",
        springConfig: { damping: 12, stiffness: 165 },
      };

    case "editorial-paper":
      return {
        id: "editorial-paper",
        palettes: ["#F4F0E4", "#E6DEC8", "#EFE9D8", "#E2EAD9"],
        defaultAccent: "#FACC15",
        secondaryGlow: "#E88D67",
        isLightBg: true,
        patternType: "paper-dots",
        transitionType: "slide",
        springConfig: { damping: 14, stiffness: 125 },
      };

    case "claude-blueprint":
    default:
      return {
        id: "claude-blueprint",
        palettes: ["#0B1933", "#0F2347", "#09152B", "#122952"],
        defaultAccent: "#E88D67",
        secondaryGlow: "#38BDF8",
        isLightBg: false,
        patternType: "blueprint-grid",
        transitionType: "diagonal",
        springConfig: { damping: 14, stiffness: 125 },
      };
  }
}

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
    case "gear":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
    case "star":
      return (
        <svg {...props}>
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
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
  themeConfig: ResolvedThemeConfig;
  accentColor: string;
  mediaFile?: string;
  presenterSrc?: string;
  visualData?: VisualData;
  sceneDurationInFrames: number;
}> = ({
  layoutType,
  themeConfig,
  accentColor,
  mediaFile,
  presenterSrc,
  visualData,
  sceneDurationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isLight = themeConfig.isLightBg;
  const springCfg = themeConfig.springConfig;

  const borderStyle = isLight ? "4px solid #18181B" : "4px solid #FFFFFF";
  const shadowStyle = isLight
    ? "10px 10px 0px #18181B"
    : "0 22px 48px rgba(3, 8, 22, 0.65)";
  const iconTintBg = isLight ? accentColor : `${accentColor}38`;

  const renderInlineMedia = (height = 290) => {
    if (!mediaFile) return null;
    const pop = spring({ frame, fps, config: springCfg });
    return (
      <div
        style={{
          width: "100%",
          height,
          borderRadius: 26,
          overflow: "hidden",
          border: borderStyle,
          boxShadow: shadowStyle,
          marginBottom: 16,
          transform: `scale(${interpolate(pop, [0, 1], [0.94, 1])})`,
          opacity: pop,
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
    );
  };

  // 1. RELATION DIAGRAM (Dinamis & universal untuk segala topik)
  if (layoutType === "relation-diagram" && visualData) {
    const nodePop = spring({ frame, fps, config: springCfg });
    const hasSecondPhase = Boolean(visualData.relationNegative);
    const midFrame = Math.floor(sceneDurationInFrames * 0.5);
    const isPhaseTwo = hasSecondPhase && frame >= midFrame;

    const badgePop = spring({
      frame: isPhaseTwo ? Math.max(0, frame - midFrame) : Math.max(0, frame - 8),
      fps,
      config: springCfg,
    });

    const activeColor = isPhaseTwo ? "#38BDF8" : "#34D399";
    const activeSymbol = isPhaseTwo
      ? visualData.relationBadgeB || "TAHAP 2"
      : visualData.relationBadgeA || "TRANSMISI ↓";
    const activeDesc = isPhaseTwo
      ? visualData.relationNegative
      : visualData.relationPositive || "Hubungan langsung antar-elemen";

    return (
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 22,
        }}
      >
        <div
          style={{
            width: "90%",
            background: "#FFFFFF",
            border: borderStyle,
            boxShadow: shadowStyle,
            borderRadius: 28,
            padding: "28px 32px",
            textAlign: "center",
            transform: `scale(${nodePop})`,
            opacity: nodePop,
          }}
        >
          <div
            style={{
              fontSize: 22,
              fontWeight: 800,
              color: "#64748B",
              letterSpacing: 1.5,
            }}
          >
            {visualData.nodeALabel || "SUMBER / TITIK AWAL"}
          </div>
          <div
            style={{
              fontSize: 44,
              fontWeight: 900,
              color: "#0F172A",
              marginTop: 6,
            }}
          >
            {visualData.nodeA || "ELEMEN A"}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: 6,
              height: 38,
              background: activeColor,
              borderRadius: 4,
            }}
          />
          <div
            style={{
              background: activeColor,
              color: "#0F172A",
              border: borderStyle,
              boxShadow: shadowStyle,
              borderRadius: 999,
              padding: "16px 40px",
              fontSize: 38,
              fontWeight: 900,
              transform: `scale(${interpolate(badgePop, [0, 1], [0.75, 1])})`,
            }}
          >
            {activeSymbol}
          </div>
          <div
            style={{
              width: 6,
              height: 38,
              background: activeColor,
              borderRadius: 4,
            }}
          />
        </div>

        <div
          style={{
            width: "90%",
            background: "#FFFFFF",
            border: `5px solid ${activeColor}`,
            boxShadow: shadowStyle,
            borderRadius: 28,
            padding: "28px 32px",
            textAlign: "center",
            transform: `scale(${nodePop})`,
            opacity: nodePop,
          }}
        >
          <div
            style={{
              fontSize: 22,
              fontWeight: 800,
              color: "#64748B",
              letterSpacing: 1.5,
            }}
          >
            {visualData.nodeBLabel || "PENERUS / DAMPAK LANJUTAN"}
          </div>
          <div
            style={{
              fontSize: 42,
              fontWeight: 900,
              color: "#0F172A",
              marginTop: 6,
            }}
          >
            {visualData.nodeB || "ELEMEN B"}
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
      config: springCfg,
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
                  i === activeIdx
                    ? pillColor
                    : isLight
                    ? "rgba(24,24,27,0.25)"
                    : "rgba(255,255,255,0.25)",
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
    const rootEnter = spring({ frame, fps, config: springCfg });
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
            fontSize: 42,
            fontWeight: 900,
            padding: "22px 44px",
            borderRadius: 24,
            border: borderStyle,
            boxShadow: shadowStyle,
            textAlign: "center",
            transform: `scale(${rootEnter})`,
            opacity: rootEnter,
            zIndex: 3,
          }}
        >
          {visualData.rootLabel || "AKAR KONSEP"}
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
            stroke={isLight ? "#18181B" : accentColor}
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
              config: springCfg,
            });
            const isFocused = idx === activeIdx;

            return (
              <div
                key={idx}
                style={{
                  background: "#FFFFFF",
                  border: isFocused
                    ? `5px solid ${isLight ? "#18181B" : accentColor}`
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
                    [0.9, isFocused ? 1.03 : 0.98]
                  )})`,
                  opacity: pop * (isFocused ? 1 : 0.78),
                }}
              >
                <div
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: 22,
                    background: isFocused ? accentColor : iconTintBg,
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
                      fontSize: 40,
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
    const statPop = spring({ frame, fps, config: springCfg });
    return (
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        {renderInlineMedia(260)}
        {visualData.bigStat && (
          <div
            style={{
              background: accentColor,
              color: "#0F172A",
              border: borderStyle,
              boxShadow: shadowStyle,
              borderRadius: 32,
              padding: "42px 32px",
              textAlign: "center",
              transform: `scale(${statPop})`,
              opacity: statPop,
            }}
          >
            <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1.05 }}>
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
            config: springCfg,
          });
          return (
            <div
              key={idx}
              style={{
                background: "#FFFFFF",
                border: borderStyle,
                boxShadow: shadowStyle,
                borderRadius: 26,
                padding: "28px 32px",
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
                  background: iconTintBg,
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

  // 5. HERO HOOK / ARABIC QUOTE CARD
  if (layoutType === "hero-hook") {
    const quoteEnter = spring({
      frame: Math.max(0, frame - 4),
      fps,
      config: springCfg,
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

        {renderInlineMedia(360)}

        {(visualData?.arabicText || visualData?.quoteBox) && (
          <div
            style={{
              background: "#FFFFFF",
              border: `5px solid ${isLight ? "#18181B" : accentColor}`,
              boxShadow: shadowStyle,
              borderRadius: 32,
              padding: "48px 36px",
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
                config: springCfg,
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
                    <div style={{ fontWeight: 900, fontSize: 40 }}>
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
    const leftPop = spring({ frame, fps, config: springCfg });
    const rightPop = spring({
      frame: Math.max(0, frame - midPoint),
      fps,
      config: springCfg,
    });
    const notePop = spring({
      frame: Math.max(0, frame - latePoint),
      fps,
      config: springCfg,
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
              )}px) scale(${isRightActive ? 0.97 : 1.02})`,
              opacity: leftPop * (isRightActive ? 0.75 : 1),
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
              border: borderStyle,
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
        gap: 22,
      }}
    >
      {renderInlineMedia(250)}
      {steps.map((step, index) => {
        const stepStart = index * Math.floor(stepSlot * 0.85);
        const pop = spring({
          frame: Math.max(0, frame - stepStart),
          fps,
          config: springCfg,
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
              border: isFocused
                ? `5px solid ${isLight ? "#18181B" : accentColor}`
                : borderStyle,
              boxShadow: shadowStyle,
              borderRadius: 28,
              padding: "30px 30px",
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
                [0.94, isFocused ? 1.03 : 0.98]
              )})`,
              opacity: pop * (isFocused ? 1 : 0.78),
            }}
          >
            <div
              style={{
                width: 86,
                height: 86,
                borderRadius: 22,
                background: isFocused ? accentColor : iconTintBg,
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
                  fontSize: 40,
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
                    fontSize: 30,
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
  themeConfig: ResolvedThemeConfig;
  defaultAccent: string;
  globalPresenter?: string;
}> = ({
  scene,
  index,
  totalScenes,
  themeConfig,
  defaultAccent,
  globalPresenter,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const isLight = themeConfig.isLightBg;
  const bgColor =
    scene.bgOverride ||
    themeConfig.palettes[index % themeConfig.palettes.length];
  const accent = scene.accentColor || defaultAccent;
  const primaryText = isLight ? "#18181B" : "#FFFFFF";
  const presenterSrc = scene.presenterFile || globalPresenter;

  const enter = spring({ frame, fps, config: themeConfig.springConfig });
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

  const patternStyle: React.CSSProperties =
    themeConfig.patternType === "islamic-geo"
      ? {
          backgroundImage:
            "radial-gradient(rgba(250, 204, 21, 0.14) 2px, transparent 2px), radial-gradient(rgba(52, 211, 153, 0.1) 2px, transparent 2px)",
          backgroundSize: "64px 64px",
          backgroundPosition: "0 0, 32px 32px",
        }
      : themeConfig.patternType === "carbon-mesh"
      ? {
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 2px, transparent 2px, transparent 14px)",
        }
      : themeConfig.patternType === "paper-dots"
      ? {
          backgroundImage:
            "radial-gradient(rgba(24, 24, 27, 0.12) 2px, transparent 2px)",
          backgroundSize: "36px 36px",
        }
      : {
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.07) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(255,255,255,0.07) 1.5px, transparent 1.5px)",
          backgroundSize: "76px 76px",
        };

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
      <div
        style={{
          position: "absolute",
          inset: 0,
          ...patternStyle,
          pointerEvents: "none",
        }}
      />

      {!isLight && (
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
              background: themeConfig.secondaryGlow,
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
          color: isLight ? "rgba(24,24,27,0.05)" : "rgba(255,255,255,0.05)",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        {String(index + 1).padStart(2, "0")}
      </div>

      {/* Header */}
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
            background: isLight ? "#18181B" : `${accent}33`,
            color: isLight ? "#FACC15" : accent,
            border: isLight ? "none" : `2px solid ${accent}`,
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
            <span style={{ color: isLight ? "#D97706" : accent }}>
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
          themeConfig={themeConfig}
          accentColor={accent}
          mediaFile={scene.mediaFile}
          presenterSrc={presenterSrc}
          visualData={scene.visualData}
          sceneDurationInFrames={durationInFrames}
        />
      </div>

      {/* Karaoke Subtitle */}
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

      {/* Progress Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 12,
          background: isLight
            ? "rgba(24,24,27,0.14)"
            : "rgba(255,255,255,0.14)",
          zIndex: 8,
        }}
      >
        <div
          style={{
            width: `${sceneProgress}%`,
            height: "100%",
            background: isLight ? "#18181B" : accent,
          }}
        />
      </div>

      {/* Transisi Otomatis Sesuai Tema */}
      {wipeProgress < 1 && themeConfig.transitionType === "curtain" && (
        <>
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              width: "52%",
              backgroundColor: accent,
              transform: `translateX(${interpolate(wipeProgress, [0, 1], [0, -600])}px)`,
              zIndex: 20,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              right: 0,
              width: "52%",
              backgroundColor: accent,
              transform: `translateX(${interpolate(wipeProgress, [0, 1], [0, 600])}px)`,
              zIndex: 20,
              pointerEvents: "none",
            }}
          />
        </>
      )}

      {wipeProgress < 1 && themeConfig.transitionType === "shutter" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: accent,
            transform: `translateY(${interpolate(wipeProgress, [0, 1], [0, -1950])}px)`,
            zIndex: 20,
            pointerEvents: "none",
          }}
        />
      )}

      {wipeProgress < 1 && themeConfig.transitionType === "slide" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#18181B",
            transform: `translateX(${interpolate(wipeProgress, [0, 1], [0, 1120])}px)`,
            zIndex: 20,
            pointerEvents: "none",
          }}
        />
      )}

      {wipeProgress < 1 && themeConfig.transitionType === "diagonal" && (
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
  title = "",
  audioFile,
  bgmFile,
  sfxWhooshFile,
  presenterFile,
  theme = "auto",
  accentColor,
  scenes = [],
}) => {
  const { fps } = useVideoConfig();
  const themeConfig = resolveThemeConfig(theme, title, scenes);
  const effectiveAccent = accentColor || themeConfig.defaultAccent;

  let currentStartFrame = 0;

  return (
    <AbsoluteFill>
      {audioFile && <Audio src={staticFile(audioFile)} volume={1} />}
      {bgmFile && <Audio src={staticFile(bgmFile)} volume={0.14} loop />}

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
            {!audioFile && scene.audioFile && (
              <Audio src={staticFile(scene.audioFile)} volume={1} />
            )}

            {sfxWhooshFile && idx > 0 && (
              <Audio src={staticFile(sfxWhooshFile)} volume={0.28} />
            )}

            <SceneView
              scene={scene}
              index={idx}
              totalScenes={scenes.length}
              themeConfig={themeConfig}
              defaultAccent={effectiveAccent}
              globalPresenter={presenterFile}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
