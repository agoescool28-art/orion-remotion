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
  tag?: string;
  triggerWord?: string;
}

export interface BarItem {
  label: string;
  value: number;
  displayValue?: string;
  highlight?: boolean;
  triggerWord?: string;
}

export interface FormulaRow {
  label: string;
  expression?: string;
  value: string;
  operator?: string;
  isTotal?: boolean;
  triggerWord?: string;
}

export interface WordTiming {
  word: string;
  start: number;
  end: number;
}

export interface VisualData {
  illustration?:
    | "map-journey"
    | "open-kitab"
    | "sanad-chain"
    | "spiritual-lantern"
    | "industrial-gears"
    | string;
  arabicText?: string;
  quoteBox?: string;
  bottomNote?: string;
  rootLabel?: string;
  bigStat?: string;
  bigStatSub?: string;
  headlineLines?: { text: string; highlight?: boolean }[];
  centerNode?: string;
  orbitNodes?: { label: string; sub?: string }[];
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
    label?: string;
    points?: string[];
    isPositive?: boolean;
  };
  rightSide?: {
    label?: string;
    points?: string[];
    isPositive?: boolean;
  };
  xAxisLabel?: string;
  yAxisLabel?: string;
  bars?: BarItem[];
  multiplierBadge?: {
    text: string;
    sub?: string;
    triggerWord?: string;
  };
  formulaRows?: FormulaRow[];
  leftPan?: {
    title: string;
    sub?: string;
    isLower?: boolean;
  };
  rightPan?: {
    title: string;
    sub?: string;
    isLower?: boolean;
  };
  scaleRuleText?: string;
  bottomShield?: {
    badge?: string;
    title: string;
    detail?: string;
    triggerWord?: string;
  };
  steps?: VisualStep[];
}

export interface SceneItem {
  id: number;
  badge: string;
  title: string;
  narration: string;
  layoutType: string;
  startTimeInSeconds?: number;
  durationInSeconds: number;
  wordTimings?: WordTiming[];
  mediaFile?: string;
  presenterFile?: string;
  audioFile?: string;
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
  sfxPopFile?: string;
  presenterFile?: string;
  theme?: ThemePreset;
  accentColor?: string;
  totalDurationInFrames?: number;
  scenes: SceneItem[];
}

export type DynamicMotionVideoProps = VideoProps;

interface ResolvedThemeConfig {
  id: Exclude<ThemePreset, "auto">;
  palettes: string[];
  defaultAccent: string;
  secondaryGlow: string;
  isLightBg: boolean;
  patternType: "islamic-geo" | "carbon-mesh" | "paper-dots" | "blueprint-grid";
  springConfig: { damping: number; stiffness: number; mass?: number };
}

function toSafeStringArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.map((v) => String(v ?? "")).filter(Boolean);
  if (typeof val === "string" && val.trim()) return [val.trim()];
  return [];
}

/**
 * Menghitung array frame kemunculan yang dijamin berurutan secara kronologis (monotonic)
 * dan mencocokkan frasa triggerWord secara akurat terhadap transkrip Whisper.
 */
function computeSequentialTriggers(
  triggerWords: (string | undefined)[],
  sceneStartSec: number,
  sceneDurationInFrames: number,
  wordTimings: WordTiming[] | undefined,
  fps: number
): number[] {
  const count = triggerWords.length;
  if (count === 0) return [];

  const cleanTokens = (str: string) =>
    str
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean);

  const normalizedWords = Array.isArray(wordTimings)
    ? wordTimings.map((wt) => ({
        token: wt.word.toLowerCase().replace(/[^a-z0-9]/g, ""),
        start: wt.start,
      }))
    : [];

  const results: number[] = [];
  let minAllowedFrame = 4;
  let searchStartWordIdx = 0;

  for (let idx = 0; idx < count; idx++) {
    const remaining = count - idx;
 const maxAllowedFrame = Math.max(
   minAllowedFrame,
   sceneDurationInFrames - Math.max(42, remaining * 22)
 );
 const fallbackFrame = Math.min(
   maxAllowedFrame,
   Math.max(
     minAllowedFrame,
     Math.floor(((sceneDurationInFrames * 0.65) / count) * idx + 4)
   )
 );

    const rawTrigger = triggerWords[idx];
    const needleTokens = rawTrigger ? cleanTokens(rawTrigger) : [];
    let matchedFrame: number | null = null;

    if (needleTokens.length > 0 && normalizedWords.length > 0) {
      for (let wIdx = searchStartWordIdx; wIdx < normalizedWords.length; wIdx++) {
        let allMatch = true;
        for (let t = 0; t < needleTokens.length; t++) {
          const targetWord = normalizedWords[wIdx + t]?.token || "";
          const needle = needleTokens[t];
          if (!targetWord) {
            allMatch = false;
            break;
          }
          if (needle.length <= 2) {
            if (targetWord !== needle) {
              allMatch = false;
              break;
            }
          } else if (
            targetWord !== needle &&
            !targetWord.startsWith(needle) &&
            !needle.startsWith(targetWord)
          ) {
            allMatch = false;
            break;
          }
        }

        if (allMatch) {
          const relSec = Math.max(0, normalizedWords[wIdx].start - sceneStartSec);
          const candidate = Math.round(relSec * fps);
          if (candidate >= minAllowedFrame && candidate <= maxAllowedFrame) {
            matchedFrame = candidate;
            searchStartWordIdx = wIdx + 1;
          }
          break;
        }
      }
    }

    let chosen = matchedFrame !== null ? matchedFrame : fallbackFrame;
    if (idx === 0 && chosen > Math.min(45, Math.floor(sceneDurationInFrames * 0.14))) {
      chosen = Math.min(24, Math.floor(sceneDurationInFrames * 0.1));
    }

    results.push(chosen);
    minAllowedFrame = chosen + 12;
  }

  return results;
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
    const safeScenes = Array.isArray(scenes) ? scenes : [];
    const sampleText = [
      title,
      ...safeScenes.slice(0, 4).map((s) => `${s.badge || ""} ${s.title || ""} ${s.narration || ""}`),
    ]
      .join(" ")
      .toLowerCase();

    const hasArabic = safeScenes.some((s) => Boolean(s.visualData?.arabicText));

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
      /\b(sejarah|biografi|kisah|legenda|filosofi|buku|cerita|tokoh|budaya|kerajaan|majapahit|pajajaran)\b/.test(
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
        palettes: ["#05261E", "#08362A", "#041E17", "#0B4234"],
        defaultAccent: "#FACC15",
        secondaryGlow: "#34D399",
        isLightBg: false,
        patternType: "islamic-geo",
        springConfig: { damping: 14, stiffness: 150, mass: 0.85 },
      };

    case "industrial-carbon":
      return {
        id: "industrial-carbon",
        palettes: ["#0F1219", "#161B26", "#0B0E14", "#1C2230"],
        defaultAccent: "#F59E0B",
        secondaryGlow: "#38BDF8",
        isLightBg: false,
        patternType: "carbon-mesh",
        springConfig: { damping: 11, stiffness: 190, mass: 0.8 },
      };

    case "editorial-paper":
      return {
        id: "editorial-paper",
        palettes: ["#F5F1E6", "#EAE2CE", "#F0EAD8", "#E3EBDA"],
        defaultAccent: "#E88D67",
        secondaryGlow: "#3B82F6",
        isLightBg: true,
        patternType: "paper-dots",
        springConfig: { damping: 13, stiffness: 155, mass: 0.85 },
      };

    case "claude-blueprint":
    default:
      return {
        id: "claude-blueprint",
        palettes: ["#07193D", "#0B2454", "#061430", "#0E2B63"],
        defaultAccent: "#FFB800",
        secondaryGlow: "#38BDF8",
        isLightBg: false,
        patternType: "blueprint-grid",
        springConfig: { damping: 12, stiffness: 175, mass: 0.82 },
      };
  }
}

const SceneIllustration: React.FC<{
  type?: string;
  accentColor: string;
  secondaryGlow: string;
  compact?: boolean;
}> = ({ type = "sanad-chain", accentColor, secondaryGlow, compact = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
  const floatY = Math.sin(frame / 14) * 7;
  const pulseGlow = 0.16 + Math.sin(frame / 12) * 0.08;
  const drawProg = interpolate(frame, [4, 34], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lineReveal = interpolate(frame, [8, 28], [120, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const boxHeight = compact ? 250 : 320;

  if (type === "map-journey") {
    return (
      <div
        style={{
          width: "100%",
          height: boxHeight,
          borderRadius: 30,
          background: "linear-gradient(135deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03))",
          border: `3px solid ${accentColor}99`,
          boxShadow: `0 16px 40px rgba(0,0,0,0.35), inset 0 0 32px ${accentColor}22`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${pop})`,
          opacity: pop,
        }}
      >
        <svg width="880" height={boxHeight - 20} viewBox="0 0 860 300">
          <line x1="60" y1="75" x2="800" y2="75" stroke="rgba(255,255,255,0.14)" strokeWidth="2.5" />
          <line x1="60" y1="150" x2="800" y2="150" stroke="rgba(255,255,255,0.14)" strokeWidth="2.5" />
          <line x1="60" y1="225" x2="800" y2="225" stroke="rgba(255,255,255,0.14)" strokeWidth="2.5" />
          <path
            d="M 170 210 Q 430 35 690 115"
            fill="none"
            stroke={accentColor}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray="650"
            strokeDashoffset={650 * drawProg}
          />
          <circle cx="170" cy="210" r="20" fill={secondaryGlow} />
          <circle cx="690" cy="115" r="24" fill={accentColor} />
        </svg>
      </div>
    );
  }

  if (type === "open-kitab") {
    return (
      <div
        style={{
          width: "100%",
          height: boxHeight,
          borderRadius: 30,
          background: "linear-gradient(135deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03))",
          border: `3px solid ${accentColor}99`,
          boxShadow: `0 16px 40px rgba(0,0,0,0.35), inset 0 0 36px ${accentColor}22`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
          transform: `translateY(${floatY}px) scale(${pop})`,
          opacity: pop,
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 300,
            height: 300,
            borderRadius: "50%",
            background: accentColor,
            opacity: pulseGlow,
            filter: "blur(45px)",
          }}
        />
        <svg width="480" height={boxHeight - 24} viewBox="0 0 420 260" style={{ zIndex: 2 }}>
          <path
            d="M 210 60 C 165 40, 95 40, 50 60 L 50 215 C 95 195, 165 195, 210 215 Z"
            fill="rgba(255,255,255,0.14)"
            stroke={accentColor}
            strokeWidth="8"
            strokeLinejoin="round"
          />
          <path
            d="M 210 60 C 255 40, 325 40, 370 60 L 370 215 C 325 195, 255 195, 210 215 Z"
            fill="rgba(255,255,255,0.22)"
            stroke={accentColor}
            strokeWidth="8"
            strokeLinejoin="round"
          />
          <line x1="210" y1="60" x2="210" y2="215" stroke={accentColor} strokeWidth="5" />
          <line x1="85" y1="100" x2="180" y2="100" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" strokeDasharray="120" strokeDashoffset={lineReveal} />
          <line x1="85" y1="130" x2="180" y2="130" stroke={secondaryGlow} strokeWidth="7" strokeLinecap="round" strokeDasharray="120" strokeDashoffset={lineReveal} />
          <line x1="85" y1="160" x2="165" y2="160" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" strokeDasharray="120" strokeDashoffset={lineReveal} />
          <line x1="240" y1="100" x2="335" y2="100" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" strokeDasharray="120" strokeDashoffset={lineReveal} />
          <line x1="240" y1="130" x2="335" y2="130" stroke={accentColor} strokeWidth="7" strokeLinecap="round" strokeDasharray="120" strokeDashoffset={lineReveal} />
          <line x1="240" y1="160" x2="320" y2="160" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" strokeDasharray="120" strokeDashoffset={lineReveal} />
        </svg>
      </div>
    );
  }

  if (type === "spiritual-lantern") {
    return (
      <div
        style={{
          width: "100%",
          height: boxHeight,
          borderRadius: 30,
          background: "linear-gradient(135deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03))",
          border: `3px solid ${accentColor}99`,
          boxShadow: `0 16px 40px rgba(0,0,0,0.35), inset 0 0 32px ${accentColor}22`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `translateY(${floatY}px) scale(${pop})`,
          opacity: pop,
        }}
      >
        <svg width="420" height={boxHeight - 20} viewBox="0 0 360 280">
          <circle cx="180" cy="150" r="102" fill={accentColor} opacity={pulseGlow} />
          <line x1="180" y1="15" x2="180" y2="62" stroke={accentColor} strokeWidth="8" />
          <polygon
            points="180,62 235,102 220,210 140,210 125,102"
            fill="rgba(255,255,255,0.16)"
            stroke={accentColor}
            strokeWidth="8"
          />
          <circle cx="180" cy="145" r="28" fill={accentColor} />
          <line x1="120" y1="240" x2="240" y2="240" stroke={secondaryGlow} strokeWidth="8" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (type === "industrial-gears") {
    const rot = frame * 1.4;
    return (
      <div
        style={{
          width: "100%",
          height: boxHeight,
          borderRadius: 30,
          background: "linear-gradient(135deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03))",
          border: `3px solid ${accentColor}99`,
          boxShadow: `0 16px 40px rgba(0,0,0,0.35), inset 0 0 32px ${accentColor}22`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${pop})`,
          opacity: pop,
        }}
      >
        <svg width="485" height={boxHeight - 20} viewBox="0 0 420 260">
          <g transform={`translate(155, 130) rotate(${rot})`}>
            <circle r="56" fill="none" stroke={accentColor} strokeWidth="16" strokeDasharray="24 14" />
            <circle r="26" fill={accentColor} />
          </g>
          <g transform={`translate(268, 130) rotate(${-rot})`}>
            <circle r="46" fill="none" stroke={secondaryGlow} strokeWidth="14" strokeDasharray="20 12" />
            <circle r="20" fill={secondaryGlow} />
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div
      style={{
        width: "100%",
        height: boxHeight,
        borderRadius: 30,
        background: "linear-gradient(135deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03))",
        border: `3px solid ${accentColor}99`,
        boxShadow: `0 16px 40px rgba(0,0,0,0.35), inset 0 0 32px ${accentColor}22`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `translateY(${floatY}px) scale(${pop})`,
        opacity: pop,
      }}
    >
      <svg width="780" height={boxHeight - 40} viewBox="0 0 680 240">
        <rect x="95" y="70" width="190" height="100" rx="50" fill="none" stroke={secondaryGlow} strokeWidth="16" />
        <rect x="245" y="70" width="190" height="100" rx="50" fill="none" stroke={accentColor} strokeWidth="18" />
        <rect x="395" y="70" width="190" height="100" rx="50" fill="none" stroke="#FFFFFF" strokeWidth="16" />
      </svg>
    </div>
  );
};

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
    strokeWidth: 2.6,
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
    case "chart":
      return (
        <svg {...props}>
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      );
    case "star":
      return (
        <svg {...props}>
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
    case "spark":
    case "sparkles":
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
  sceneStartSec: number;
  wordTimings?: WordTiming[];
}> = ({
  layoutType,
  themeConfig,
  accentColor,
  mediaFile,
  presenterSrc,
  visualData,
  sceneDurationInFrames,
  sceneStartSec,
  wordTimings,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isLight = themeConfig.isLightBg;
  const springCfg = themeConfig.springConfig;
  const primaryText = isLight ? "#18181B" : "#FFFFFF";
  const borderStyle = isLight ? "4px solid #18181B" : "3px solid rgba(255,255,255,0.85)";
  const shadowStyle = isLight
    ? "10px 10px 0px #18181B"
    : "0 24px 54px rgba(2, 6, 18, 0.72)";
  const iconTintBg = isLight ? accentColor : `${accentColor}38`;

  const safeSteps: VisualStep[] = Array.isArray(visualData?.steps)
    ? visualData!.steps!.map((s: any) =>
        typeof s === "string"
          ? { title: s }
          : {
              ...s,
              title: String(s?.title ?? s?.headline ?? s?.label ?? s?.text ?? ""),
              detail:
                s?.detail || s?.subtext || s?.sub
                  ? String(s?.detail ?? s?.subtext ?? s?.sub)
                  : undefined,
            }
      )
    : [];

  const renderInlineMedia = (height = 310) => {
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

  // =========================================================================
  // 1. BAR-CHART (Diagram Batang Bertingkat + Kotak Pengali)
  // =========================================================================
  if (layoutType === "bar-chart" && Array.isArray(visualData?.bars) && visualData!.bars!.length > 0) {
    const bars = visualData!.bars!.map((b) => {
      const num =
        typeof b.value === "number" && Number.isFinite(b.value) && b.value > 0
          ? b.value
          : parseFloat(String(b.value ?? b.displayValue ?? "").replace(/[^0-9.]/g, "")) || 1;
      return {
        ...b,
        numericValue: num,
        shownLabel: b.displayValue ? String(b.displayValue) : `${num} Bln`,
      };
    });
    const maxVal = Math.max(...bars.map((b) => b.numericValue), 1);
    const triggers = computeSequentialTriggers(
      [
        ...bars.map((b) => b.triggerWord),
        ...(visualData?.multiplierBadge ? [visualData.multiplierBadge.triggerWord] : []),
      ],
      sceneStartSec,
      sceneDurationInFrames,
      wordTimings,
      fps
    );
    const barTriggers = triggers.slice(0, bars.length);
    const multTrigger = visualData?.multiplierBadge
      ? triggers[bars.length]
      : sceneDurationInFrames + 100;

    const multPop = spring({
      frame: Math.max(0, frame - multTrigger),
      fps,
      config: springCfg,
    });

    return (
      <div
        style={{
          width: "100%",
          background: isLight ? "#FFFFFF" : "rgba(255,255,255,0.06)",
          border: borderStyle,
          boxShadow: shadowStyle,
          borderRadius: 34,
          padding: "40px 32px",
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        {visualData?.multiplierBadge && (
          <div
            style={{
              alignSelf: "center",
              background: accentColor,
              color: "#0F172A",
              border: "4px solid #0F172A",
              borderRadius: 22,
              padding: "16px 34px",
              textAlign: "center",
              transform: `scale(${interpolate(multPop, [0, 1], [0.6, 1])})`,
              opacity: multPop,
            }}
          >
            <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1.1 }}>
              {visualData.multiplierBadge.text}
            </div>
            {visualData.multiplierBadge.sub && (
              <div style={{ fontSize: 24, fontWeight: 800, marginTop: 4 }}>
                {visualData.multiplierBadge.sub}
              </div>
            )}
          </div>
        )}

        {visualData?.yAxisLabel && (
          <div
            style={{
              fontSize: 26,
              fontWeight: 900,
              color: isLight ? "#475569" : accentColor,
              letterSpacing: 1.5,
            }}
          >
            ↑ {visualData.yAxisLabel}
          </div>
        )}

        <div
          style={{
            height: 540,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: bars.length > 6 ? 10 : 18,
            paddingTop: 44,
            paddingBottom: 12,
            borderBottom: `4px solid ${isLight ? "#18181B" : "rgba(255,255,255,0.45)"}`,
          }}
        >
          {bars.map((bar, idx) => {
            const appear = barTriggers[idx];
            const grow = spring({
              frame: Math.max(0, frame - appear),
              fps,
              config: springCfg,
            });
            const isCurrentlyActive =
              frame >= appear &&
              (idx === bars.length - 1 || frame < barTriggers[idx + 1]);

            const heightPct = Math.max(14, Math.round((bar.numericValue / maxVal) * 100));
            const isHighlighted = bar.highlight || isCurrentlyActive;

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
                }}
              >
                <div
                  style={{
                    fontSize: bars.length > 6 ? 30 : 36,
                    fontWeight: 900,
                    color: isHighlighted
                      ? isLight
                        ? "#D97706"
                        : accentColor
                      : primaryText,
                    marginBottom: 8,
                    opacity: grow,
                    transform: `translateY(${interpolate(grow, [0, 1], [12, 0])}px)`,
                  }}
                >
                  {bar.displayValue || bar.value}
                </div>

                <div
                  style={{
                    width: "100%",
                    height: `${heightPct * grow}%`,
                    background: isHighlighted
                      ? accentColor
                      : isLight
                      ? "#CBD5E1"
                      : "rgba(255,255,255,0.28)",
                    borderRadius: "14px 14px 4px 4px",
                    border: isHighlighted
                      ? "3px solid #0F172A"
                      : "2px solid rgba(255,255,255,0.2)",
                    position: "relative",
                    boxShadow: isHighlighted ? `0 0 24px ${accentColor}66` : "none",
                  }}
                >
                  {idx === bars.length - 1 &&
                    visualData?.multiplierBadge &&
                    multPop > 0.05 && (
                      <div
                        style={{
                          position: "absolute",
                          left: -3,
                          right: -3,
                          bottom: "102%",
                          height: `${45 * multPop}%`,
                          border: `4px dashed ${accentColor}`,
                          background: `${accentColor}33`,
                          borderRadius: "14px 14px 4px 4px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 26,
                          fontWeight: 900,
                          color: primaryText,
                        }}
                      >
                        ×2
                      </div>
                    )}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: bars.length > 6 ? 10 : 18,
          }}
        >
          {bars.map((bar, idx) => (
            <div
              key={idx}
              style={{
                flex: 1,
                textAlign: "center",
                fontSize: bars.length > 6 ? 24 : 28,
                fontWeight: 900,
                color: primaryText,
              }}
            >
              {bar.label}
            </div>
          ))}
        </div>

        {visualData?.xAxisLabel && (
          <div
            style={{
              textAlign: "center",
              fontSize: 26,
              fontWeight: 800,
              color: isLight ? "#475569" : "#CBD5E1",
              letterSpacing: 1.5,
            }}
          >
            {visualData.xAxisLabel} →
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 2. FORMULA-BUILDER (Kalkulator Rumus & Simulasi Bertahap)
  // =========================================================================
  if (
    layoutType === "formula-builder" &&
    Array.isArray(visualData?.formulaRows) &&
    visualData!.formulaRows!.length > 0
  ) {
    const rows = visualData!.formulaRows!;
    const rowTriggers = computeSequentialTriggers(
      rows.map((r) => r.triggerWord),
      sceneStartSec,
      sceneDurationInFrames,
      wordTimings,
      fps
    );

    const isSpacious = rows.length <= 3;

    return (
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: isSpacious ? 26 : 18 }}>
        {rows.map((row, idx) => {
          const appear = rowTriggers[idx];
          const pop = spring({
            frame: Math.max(0, frame - appear),
            fps,
            config: springCfg,
          });
          const isCurrent =
            frame >= appear &&
            (idx === rows.length - 1 || frame < rowTriggers[idx + 1]);

          return (
            <React.Fragment key={idx}>
              {row.operator && (
                <div
                  style={{
                    alignSelf: "center",
                    background: accentColor,
                    color: "#0F172A",
                    border: "3px solid #0F172A",
                    borderRadius: 999,
                    padding: "6px 32px",
                    fontSize: 36,
                    fontWeight: 900,
                    transform: `scale(${pop})`,
                    opacity: pop,
                  }}
                >
                  {row.operator}
                </div>
              )}

              <div
                style={{
                  background: row.isTotal ? accentColor : "#FFFFFF",
                  border: row.isTotal
                    ? "5px solid #0F172A"
                    : isCurrent
                    ? `5px solid ${isLight ? "#18181B" : accentColor}`
                    : borderStyle,
                  boxShadow: shadowStyle,
                  borderRadius: 28,
                  padding: isSpacious ? "38px 34px" : "28px 30px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 20,
                  transform: `translateY(${interpolate(pop, [0, 1], [28, 0])}px) scale(${
                    row.isTotal ? 1.03 : isCurrent ? 1.02 : 0.98
                  })`,
                  opacity: pop * (row.isTotal || isCurrent ? 1 : 0.86),
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: isSpacious ? 28 : 25,
                      fontWeight: 900,
                      color: row.isTotal ? "#0F172A" : "#64748B",
                      letterSpacing: 1,
                    }}
                  >
                    {row.label}
                  </div>
                  {row.expression && (
                    <div
                      style={{
                        fontSize: isSpacious ? 38 : 34,
                        fontWeight: 900,
                        color: "#0F172A",
                        marginTop: 6,
                      }}
                    >
                      {row.expression}
                    </div>
                  )}
                </div>

                <div
                  style={{
                    background: row.isTotal ? "#0F172A" : iconTintBg,
                    color: row.isTotal ? accentColor : "#0F172A",
                    fontSize: isSpacious ? 44 : 38,
                    fontWeight: 900,
                    padding: isSpacious ? "18px 28px" : "14px 24px",
                    borderRadius: 20,
                    textAlign: "right",
                    flexShrink: 0,
                  }}
                >
                  {row.value}
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    );
  }

  // =========================================================================
  // 3. BALANCE-SCALE (Neraca Perbandingan / Selisih + Perisai Jaminan)
  // =========================================================================
  if (layoutType === "balance-scale" && visualData) {
    const enter = spring({ frame, fps, config: springCfg });
    const tiltDeg = interpolate(enter, [0, 1], [0, -7]);
    const [shieldTrigger] = computeSequentialTriggers(
      [visualData.bottomShield?.triggerWord],
      sceneStartSec,
      sceneDurationInFrames,
      wordTimings,
      fps
    );
    const shieldPop = spring({
      frame: Math.max(0, frame - Math.max(shieldTrigger, Math.floor(sceneDurationInFrames * 0.35))),
      fps,
      config: springCfg,
    });

    return (
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 28 }}>
        <div
          style={{
            background: isLight ? "#FFFFFF" : "rgba(255,255,255,0.06)",
            border: borderStyle,
            boxShadow: shadowStyle,
            borderRadius: 32,
            padding: "36px 26px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `scale(${enter})`,
            opacity: enter,
          }}
        >
          <svg width="920" height="290" viewBox="0 0 920 290">
            <polygon points="460,95 430,255 490,255" fill={accentColor} />
            <rect x="360" y="250" width="200" height="18" rx="9" fill={accentColor} />
            <g transform={`translate(460, 105) rotate(${tiltDeg})`}>
              <line x1="-295" y1="0" x2="295" y2="0" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" />
              <circle cx="0" cy="0" r="18" fill={accentColor} />
              {/* Piringan Kiri (Merah - Lebih Rendah) */}
              <rect x="-410" y="20" width="300" height="104" rx="20" fill="#EF4444" stroke="#FFFFFF" strokeWidth="3.5" />
              <text x="-260" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900">
                {visualData.leftPan?.title || "MANFAAT PENSIUN"}
              </text>
              <text x="-260" y="98" textAnchor="middle" fill="#FEE2E2" fontSize="19" fontWeight="800">
                {visualData.leftPan?.sub || "Jika Lebih Kecil"}
              </text>
              {/* Piringan Kanan (Hijau - Standar UU) */}
              <rect x="110" y="20" width="300" height="104" rx="20" fill="#10B981" stroke="#FFFFFF" strokeWidth="3.5" />
              <text x="260" y="64" textAnchor="middle" fill="#0F172A" fontSize="22" fontWeight="900">
                {visualData.rightPan?.title || "HAK UNDANG-UNDANG"}
              </text>
              <text x="260" y="98" textAnchor="middle" fill="#064E3B" fontSize="19" fontWeight="800">
                {visualData.rightPan?.sub || "Standar Wajib"}
              </text>
            </g>
          </svg>

          {visualData.scaleRuleText && (
            <div
              style={{
                fontSize: 34,
                fontWeight: 800,
                color: primaryText,
                textAlign: "center",
                lineHeight: 1.38,
                marginTop: 12,
              }}
            >
              {visualData.scaleRuleText}
            </div>
          )}
        </div>

        {visualData.bottomShield && (
          <div
            style={{
              background: "#FFFFFF",
              border: `5px solid ${themeConfig.secondaryGlow}`,
              boxShadow: shadowStyle,
              borderRadius: 30,
              padding: "32px 34px",
              display: "flex",
              alignItems: "center",
              gap: 24,
              transform: `translateY(${interpolate(shieldPop, [0, 1], [30, 0])}px) scale(${shieldPop})`,
              opacity: shieldPop,
            }}
          >
            <div
              style={{
                width: 92,
                height: 92,
                borderRadius: 24,
                background: themeConfig.secondaryGlow,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <VectorIcon name="shield" color="#0F172A" size={50} />
            </div>
            <div style={{ flex: 1 }}>
              {visualData.bottomShield.badge && (
                <div
                  style={{
                    display: "inline-block",
                    background: "#0F172A",
                    color: themeConfig.secondaryGlow,
                    fontSize: 22,
                    fontWeight: 900,
                    padding: "5px 16px",
                    borderRadius: 99,
                    marginBottom: 8,
                  }}
                >
                  {visualData.bottomShield.badge}
                </div>
              )}
              <div style={{ fontSize: 38, fontWeight: 900, color: "#0F172A" }}>
                {visualData.bottomShield.title}
              </div>
              {visualData.bottomShield.detail && (
                <div style={{ fontSize: 30, fontWeight: 700, color: "#334155", marginTop: 6 }}>
                  {visualData.bottomShield.detail}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 4. CHECKLIST-GRID (Daftar 3–6 Langkah Sinkron Monoton)
  // =========================================================================
  if (layoutType === "checklist-grid" && safeSteps.length > 0) {
    const stepTriggers = computeSequentialTriggers(
      safeSteps.map((st) => st.triggerWord),
      sceneStartSec,
      sceneDurationInFrames,
      wordTimings,
      fps
    );

    const isCompact = safeSteps.length >= 5;

    return (
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: isCompact ? 18 : 26 }}>
        {safeSteps.map((step, idx) => {
          const appear = stepTriggers[idx];
          const pop = spring({
            frame: Math.max(0, frame - appear),
            fps,
            config: springCfg,
          });
          const checkDone = frame >= appear + 8;
          const isCurrent =
            frame >= appear &&
            (idx === safeSteps.length - 1 || frame < stepTriggers[idx + 1]);

          return (
            <div
              key={idx}
              style={{
                background: "#FFFFFF",
                border: isCurrent
                  ? `5px solid ${isLight ? "#18181B" : accentColor}`
                  : borderStyle,
                boxShadow: isCurrent ? shadowStyle : "none",
                borderRadius: 24,
                padding: isCompact ? "22px 26px" : "32px 32px",
                display: "flex",
                alignItems: "center",
                gap: 22,
                transform: `translateX(${interpolate(pop, [0, 1], [-30, 0])}px) scale(${
                  isCurrent ? 1.02 : 0.98
                })`,
                opacity: pop * (isCurrent ? 1 : 0.84),
              }}
            >
              <div
                style={{
                  width: isCompact ? 62 : 76,
                  height: isCompact ? 62 : 76,
                  borderRadius: 18,
                  background: checkDone ? "#16A34A" : iconTintBg,
                  color: checkDone ? "#FFFFFF" : "#0F172A",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: isCompact ? 32 : 38,
                  fontWeight: 900,
                  flexShrink: 0,
                }}
              >
                {checkDone ? "✓" : idx + 1}
              </div>

              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: isCompact ? 36 : 42,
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
                      fontSize: isCompact ? 27 : 31,
                      fontWeight: 700,
                      color: "#475569",
                      marginTop: 4,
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

  // 0. ILLUSTRATED HERO (+ Kartu Detail Interaktif di Bawahnya)
  if (layoutType === "illustrated-hero") {
    const quoteEnter = spring({ frame: Math.max(0, frame - 6), fps, config: springCfg });
    const hasSteps = safeSteps.length > 0;
    const stepTriggers = computeSequentialTriggers(
      safeSteps.map((st) => st.triggerWord),
      sceneStartSec,
      sceneDurationInFrames,
      wordTimings,
      fps
    );

    return (
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 20 }}>
        {mediaFile ? (
          renderInlineMedia(hasSteps ? 260 : 330)
        ) : (
          <SceneIllustration
            type={visualData?.illustration}
            accentColor={accentColor}
            secondaryGlow={themeConfig.secondaryGlow}
            compact={hasSteps}
          />
        )}

        {visualData?.quoteBox && (
          <div
            style={{
              background: "rgba(255,255,255,0.97)",
              border: `4px solid ${isLight ? "#18181B" : accentColor}`,
              boxShadow: shadowStyle,
              borderRadius: 26,
              padding: hasSteps ? "24px 28px" : "30px 32px",
              fontSize: hasSteps ? 34 : 38,
              fontWeight: 800,
              lineHeight: 1.36,
              color: "#0F172A",
              transform: `translateY(${interpolate(quoteEnter, [0, 1], [24, 0])}px)`,
              opacity: quoteEnter,
            }}
          >
            {visualData.quoteBox}
          </div>
        )}

        {safeSteps.map((step, idx) => {
          const appear = stepTriggers[idx];
          const pop = spring({
            frame: Math.max(0, frame - appear),
            fps,
            config: springCfg,
          });
          const isFocused =
            frame >= appear &&
            (idx === safeSteps.length - 1 || frame < stepTriggers[idx + 1]);

          return (
            <div
              key={idx}
              style={{
                background: "#FFFFFF",
                border: isFocused
                  ? `5px solid ${isLight ? "#18181B" : accentColor}`
                  : borderStyle,
                boxShadow: isFocused ? shadowStyle : "none",
                borderRadius: 24,
                padding: "20px 26px",
                display: "flex",
                alignItems: "center",
                gap: 20,
                transform: `translateY(${interpolate(pop, [0, 1], [26, 0])}px) scale(${
                  isFocused ? 1.02 : 0.98
                })`,
                opacity: pop * (isFocused ? 1 : 0.85),
              }}
            >
              <div
                style={{
                  width: 66,
                  height: 66,
                  borderRadius: 18,
                  background: isFocused ? accentColor : iconTintBg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <VectorIcon name={step.icon || "book"} color="#0F172A" size={36} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 34, fontWeight: 900, color: "#0F172A", lineHeight: 1.15 }}>
                  {step.title}
                </div>
                {step.detail && (
                  <div style={{ fontSize: 26, fontWeight: 700, color: "#334155", marginTop: 4 }}>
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

  // A. EDITORIAL TYPOGRAPHIC
  if (layoutType === "editorial-typographic") {
    const rawLines = Array.isArray(visualData?.headlineLines)
      ? visualData!.headlineLines!
      : [];
    const lines =
      rawLines.length > 0
        ? rawLines
        : safeSteps.map((s, idx) => ({
            text: s.title || "",
            highlight: idx === 1,
          }));

    const slot = Math.max(
      1,
      Math.floor((sceneDurationInFrames * 0.6) / Math.max(lines.length, 1))
    );

    return (
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 28,
          padding: "8px 6px",
        }}
      >
        {lines.map((line, idx) => {
          const appear = idx * Math.floor(slot * 0.7);
          const pop = spring({
            frame: Math.max(0, frame - appear),
            fps,
            config: springCfg,
          });
          const wipeWidth = interpolate(
            frame - (appear + 6),
            [0, 12],
            [0, 100],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );

          return (
            <div
              key={idx}
              style={{
                position: "relative",
                display: "inline-block",
                alignSelf: "flex-start",
                transform: `translateX(${interpolate(pop, [0, 1], [-40, 0])}px)`,
                opacity: pop,
              }}
            >
              {line.highlight && (
                <div
                  style={{
                    position: "absolute",
                    left: -14,
                    right: -14,
                    top: "10%",
                    bottom: "6%",
                    width: `calc(${wipeWidth}% + 28px)`,
                    backgroundColor: accentColor,
                    borderRadius: 14,
                    zIndex: 0,
                  }}
                />
              )}
              <div
                style={{
                  position: "relative",
                  zIndex: 1,
                  fontSize: 78,
                  fontWeight: 900,
                  lineHeight: 1.12,
                  letterSpacing: -1,
                  color: line.highlight ? "#0F172A" : primaryText,
                  padding: line.highlight ? "4px 12px" : "0",
                }}
              >
                {line.text}
              </div>
            </div>
          );
        })}

        {visualData?.quoteBox && (
          <div
            style={{
              marginTop: 18,
              borderLeft: `8px solid ${accentColor}`,
              paddingLeft: 24,
              fontSize: 36,
              fontWeight: 700,
              lineHeight: 1.4,
              color: isLight ? "#3F3F46" : "#E2E8F0",
              opacity: interpolate(frame, [12, 24], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            {visualData.quoteBox}
          </div>
        )}
      </div>
    );
  }

  // B. NETWORK CONSTELLATION
  if (layoutType === "network-constellation" && visualData) {
    const rawOrbits = Array.isArray(visualData.orbitNodes)
      ? visualData.orbitNodes
      : [];
    const nodes =
      rawOrbits.length > 0
        ? rawOrbits
        : safeSteps.slice(0, 4).map((s) => ({
            label: s.title,
            sub: s.detail,
          }));

    const coords = [
      { x: 220, y: 200 },
      { x: 740, y: 200 },
      { x: 220, y: 740 },
      { x: 740, y: 740 },
    ];

    const slot = Math.max(
      1,
      Math.floor((sceneDurationInFrames * 0.78) / Math.max(nodes.length, 1))
    );
    const activeNodeIdx = Math.min(
      Math.max(0, nodes.length - 1),
      Math.floor(frame / slot)
    );

    const centerPop = spring({ frame, fps, config: springCfg });

    return (
      <div style={{ width: 960, height: 940, position: "relative" }}>
        <svg
          width="960"
          height="940"
          viewBox="0 0 960 940"
          style={{ position: "absolute", inset: 0, zIndex: 1 }}
        >
          {nodes.slice(0, 4).map((_, idx) => {
            const c = coords[idx];
            const isHighlighted = idx === activeNodeIdx;
            return (
              <line
                key={idx}
                x1="480"
                y1="470"
                x2={c.x}
                y2={c.y}
                stroke={
                  isHighlighted
                    ? accentColor
                    : isLight
                    ? "rgba(24,24,27,0.28)"
                    : "rgba(255,255,255,0.25)"
                }
                strokeWidth={isHighlighted ? 7 : 4}
              />
            );
          })}
        </svg>

        <div
          style={{
            position: "absolute",
            left: 480 - 190,
            top: 470 - 95,
            width: 380,
            minHeight: 190,
            background: accentColor,
            color: "#0F172A",
            border: borderStyle,
            boxShadow: shadowStyle,
            borderRadius: 32,
            padding: "24px 28px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            transform: `scale(${centerPop})`,
            zIndex: 10,
          }}
        >
          <div style={{ fontSize: 38, fontWeight: 900, lineHeight: 1.15 }}>
            {visualData.centerNode || visualData.rootLabel || "TITIK SENTRAL"}
          </div>
        </div>

        {nodes.slice(0, 4).map((node, idx) => {
          const c = coords[idx];
          const isHighlighted = idx === activeNodeIdx;
          const pop = spring({
            frame: Math.max(0, frame - (6 + idx * 10)),
            fps,
            config: springCfg,
          });

          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: c.x - 185,
                top: c.y - 90,
                width: 370,
                minHeight: 180,
                background: "#FFFFFF",
                border: isHighlighted
                  ? `6px solid ${isLight ? "#18181B" : accentColor}`
                  : borderStyle,
                boxShadow: shadowStyle,
                borderRadius: 26,
                padding: "20px 24px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                textAlign: "center",
                transform: `scale(${interpolate(
                  pop,
                  [0, 1],
                  [0.7, isHighlighted ? 1.08 : 0.94]
                )})`,
                opacity: pop * (isHighlighted ? 1 : 0.92),
                zIndex: isHighlighted ? 8 : 3,
              }}
            >
              <div style={{ fontSize: 32, fontWeight: 900, color: "#0F172A", lineHeight: 1.15 }}>
                {node.label}
              </div>
              {node.sub && (
                <div style={{ fontSize: 24, fontWeight: 700, color: "#475569", marginTop: 6 }}>
                  {node.sub}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // C. TIMELINE RIBBON
  if (layoutType === "timeline-ribbon" && safeSteps.length > 0) {
    const stepTriggers = computeSequentialTriggers(
      safeSteps.map((st) => st.triggerWord),
      sceneStartSec,
      sceneDurationInFrames,
      wordTimings,
      fps
    );
    const lineHeightPct = interpolate(
      frame,
      [0, sceneDurationInFrames * 0.75],
      [0, 100],
      { extrapolateRight: "clamp" }
    );

    return (
      <div
        style={{
          width: "100%",
          position: "relative",
          paddingLeft: 74,
          display: "flex",
          flexDirection: "column",
          gap: 26,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 28,
            top: 20,
            bottom: 20,
            width: 8,
            borderRadius: 99,
            background: isLight ? "rgba(24,24,27,0.16)" : "rgba(255,255,255,0.16)",
          }}
        >
          <div
            style={{
              width: "100%",
              height: `${lineHeightPct}%`,
              background: accentColor,
              borderRadius: 99,
            }}
          />
        </div>

        {safeSteps.map((step, idx) => {
          const appear = stepTriggers[idx];
          const pop = spring({
            frame: Math.max(0, frame - appear),
            fps,
            config: springCfg,
          });
          const isFocused =
            frame >= appear &&
            (idx === safeSteps.length - 1 || frame < stepTriggers[idx + 1]);

          return (
            <div
              key={idx}
              style={{
                position: "relative",
                background: "#FFFFFF",
                border: isFocused
                  ? `5px solid ${isLight ? "#18181B" : accentColor}`
                  : borderStyle,
                boxShadow: isFocused ? shadowStyle : "none",
                borderRadius: 24,
                padding: "26px 30px",
                transform: `translateX(${interpolate(pop, [0, 1], [40, 0])}px) scale(${
                  isFocused ? 1.02 : 0.97
                })`,
                opacity: pop * (isFocused ? 1 : 0.76),
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: -62,
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: isFocused ? accentColor : "#FFFFFF",
                  border: "5px solid #0F172A",
                }}
              />

              {step.tag && (
                <div
                  style={{
                    display: "inline-block",
                    background: accentColor,
                    color: "#0F172A",
                    fontSize: 22,
                    fontWeight: 900,
                    padding: "4px 16px",
                    borderRadius: 99,
                    marginBottom: 8,
                  }}
                >
                  {step.tag}
                </div>
              )}

              <div style={{ fontSize: 38, fontWeight: 900, color: "#0F172A", lineHeight: 1.2 }}>
                {step.title}
              </div>
              {step.detail && (
                <div style={{ fontSize: 29, fontWeight: 700, color: "#334155", marginTop: 6 }}>
                  {step.detail}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // 1. RELATION DIAGRAM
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
          gap: 24,
        }}
      >
        <div
          style={{
            width: "92%",
            background: "#FFFFFF",
            border: borderStyle,
            boxShadow: shadowStyle,
            borderRadius: 28,
            padding: "32px 34px",
            textAlign: "center",
            transform: `scale(${nodePop})`,
            opacity: nodePop,
          }}
        >
          <div style={{ fontSize: 24, fontWeight: 800, color: "#64748B", letterSpacing: 1.5 }}>
            {visualData.nodeALabel || "SUMBER / TITIK AWAL"}
          </div>
          <div style={{ fontSize: 46, fontWeight: 900, color: "#0F172A", marginTop: 6 }}>
            {visualData.nodeA || "ELEMEN A"}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: 6, height: 42, background: activeColor, borderRadius: 4 }} />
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
          <div style={{ width: 6, height: 42, background: activeColor, borderRadius: 4 }} />
        </div>

        <div
          style={{
            width: "92%",
            background: "#FFFFFF",
            border: `5px solid ${activeColor}`,
            boxShadow: shadowStyle,
            borderRadius: 28,
            padding: "32px 34px",
            textAlign: "center",
            transform: `scale(${nodePop})`,
            opacity: nodePop,
          }}
        >
          <div style={{ fontSize: 24, fontWeight: 800, color: "#64748B", letterSpacing: 1.5 }}>
            {visualData.nodeBLabel || "PENERUS / DAMPAK LANJUTAN"}
          </div>
          <div style={{ fontSize: 44, fontWeight: 900, color: "#0F172A", marginTop: 6 }}>
            {visualData.nodeB || "ELEMEN B"}
          </div>
          <div style={{ fontSize: 32, fontWeight: 700, color: "#334155", marginTop: 12 }}>
            {activeDesc}
          </div>
        </div>
      </div>
    );
  }

  // 2. KINETIC MORPH
  if (
    layoutType === "kinetic-morph" &&
    Array.isArray(visualData?.morphWords) &&
    visualData!.morphWords!.length > 0
  ) {
    const items = visualData!.morphWords!;
    const slotFrames = Math.max(1, Math.floor(sceneDurationInFrames / items.length));
    const activeIdx = Math.min(items.length - 1, Math.floor(frame / slotFrames));
    const localFrame = frame - activeIdx * slotFrames;

    const morphIn = spring({ frame: localFrame, fps, config: springCfg });
    const currentItem = items[activeIdx];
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
        <div
          style={{
            width: "100%",
            background: "#FFFFFF",
            border: borderStyle,
            boxShadow: shadowStyle,
            borderRadius: 34,
            padding: "64px 36px",
            textAlign: "center",
            transform: `scale(${interpolate(morphIn, [0, 1], [0.65, 1])})`,
            opacity: morphIn,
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
            }}
          >
            POIN {activeIdx + 1} DARI {items.length}
          </div>

          <div style={{ fontSize: 92, fontWeight: 900, lineHeight: 1.05, color: "#0F172A" }}>
            {currentItem.word}
          </div>

          {currentItem.sub && (
            <div style={{ fontSize: 38, fontWeight: 700, color: "#334155", marginTop: 24 }}>
              {currentItem.sub}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3. TREE DIAGRAM
  if (layoutType === "tree-diagram" && safeSteps.length > 0) {
    const rootEnter = spring({ frame, fps, config: springCfg });
    const lineDraw = interpolate(frame, [6, 22], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const stepTriggers = computeSequentialTriggers(
      safeSteps.map((st) => st.triggerWord),
      sceneStartSec,
      sceneDurationInFrames,
      wordTimings,
      fps
    );

    return (
      <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div
          style={{
            background: accentColor,
            color: "#0F172A",
            fontSize: 44,
            fontWeight: 900,
            padding: "24px 48px",
            borderRadius: 24,
            border: borderStyle,
            boxShadow: shadowStyle,
            textAlign: "center",
            transform: `scale(${rootEnter})`,
            opacity: rootEnter,
            zIndex: 3,
          }}
        >
          {visualData?.rootLabel || "KOMPONEN UTAMA"}
        </div>

        <svg width="860" height="92" viewBox="0 0 860 92" style={{ overflow: "visible" }}>
          <path
            d="M 430 0 L 430 46 M 120 46 L 740 46 M 120 46 L 120 92 M 430 46 L 430 92 M 740 46 L 740 92"
            fill="none"
            stroke={isLight ? "#18181B" : accentColor}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="1200"
            strokeDashoffset={1200 * lineDraw}
          />
        </svg>

        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 22 }}>
          {safeSteps.map((step, idx) => {
            const appearFrame = stepTriggers[idx];
            const pop = spring({
              frame: Math.max(0, frame - appearFrame),
              fps,
              config: springCfg,
            });
            const isFocused =
              frame >= appearFrame &&
              (idx === safeSteps.length - 1 || frame < stepTriggers[idx + 1]);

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
                  padding: "30px 32px",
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
                    width: 88,
                    height: 88,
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
                  <div style={{ fontSize: 42, fontWeight: 900, color: "#0F172A", lineHeight: 1.15 }}>
                    {step.title}
                  </div>
                  {step.detail && (
                    <div
                      style={{
                        fontSize: 31,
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

  // 4. STAT FOCUS (Ukuran Proporsional Mengisi Ruang Vertikal)
  if (layoutType === "stat-focus" && visualData) {
    const statPop = spring({ frame, fps, config: springCfg });
    const stepTriggers = computeSequentialTriggers(
      safeSteps.map((st) => st.triggerWord),
      sceneStartSec,
      sceneDurationInFrames,
      wordTimings,
      fps
    );

    return (
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 28 }}>
        {renderInlineMedia(260)}
        {visualData.bigStat && (
          <div
            style={{
              background: accentColor,
              color: "#0F172A",
              border: borderStyle,
              boxShadow: shadowStyle,
              borderRadius: 34,
              padding: "56px 36px",
              textAlign: "center",
              transform: `scale(${statPop})`,
              opacity: statPop,
            }}
          >
            <div style={{ fontSize: 94, fontWeight: 900, lineHeight: 1.05 }}>
              {visualData.bigStat}
            </div>
            {visualData.bigStatSub && (
              <div style={{ fontSize: 38, fontWeight: 800, marginTop: 16, opacity: 0.9 }}>
                {visualData.bigStatSub}
              </div>
            )}
          </div>
        )}

        {safeSteps.map((step, idx) => {
          const appear = stepTriggers[idx];
          const pop = spring({
            frame: Math.max(0, frame - appear),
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
                borderRadius: 28,
                padding: "36px 34px",
                display: "flex",
                alignItems: "center",
                gap: 24,
                transform: `translateY(${interpolate(pop, [0, 1], [30, 0])}px)`,
                opacity: pop,
              }}
            >
              <div
                style={{
                  width: 88,
                  height: 88,
                  borderRadius: 22,
                  background: iconTintBg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <VectorIcon name={step.icon} color="#0F172A" size={48} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 44, fontWeight: 900, color: "#0F172A" }}>{step.title}</div>
                {step.detail && (
                  <div style={{ fontSize: 32, fontWeight: 600, color: "#334155", marginTop: 8 }}>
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

  // 5. HERO HOOK / QUOTE CARD (+ Kartu Sorotan Interaktif di Bawahnya)
  if (layoutType === "hero-hook") {
    const quoteEnter = spring({ frame: Math.max(0, frame - 4), fps, config: springCfg });
    const hasSteps = safeSteps.length > 0;
    const stepTriggers = computeSequentialTriggers(
      safeSteps.map((st) => st.triggerWord),
      sceneStartSec,
      sceneDurationInFrames,
      wordTimings,
      fps
    );

    return (
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 22 }}>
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

        {renderInlineMedia(hasSteps ? 260 : 360)}

        {(visualData?.arabicText || visualData?.quoteBox) && (
          <div
            style={{
              background: "#FFFFFF",
              border: `5px solid ${isLight ? "#18181B" : accentColor}`,
              boxShadow: shadowStyle,
              borderRadius: 32,
              padding: hasSteps ? "34px 32px" : "48px 36px",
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
                  fontSize: hasSteps ? 36 : 40,
                  fontWeight: 800,
                  lineHeight: 1.42,
                  color: "#0F172A",
                  textAlign: "center",
                }}
              >
                {visualData.quoteBox}
              </div>
            )}
          </div>
        )}

        {safeSteps.map((step, idx) => {
          const appear = stepTriggers[idx];
          const pop = spring({
            frame: Math.max(0, frame - appear),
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
                borderRadius: 24,
                padding: "22px 28px",
                display: "flex",
                alignItems: "center",
                gap: 20,
                transform: `translateY(${interpolate(pop, [0, 1], [24, 0])}px)`,
                opacity: pop,
              }}
            >
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 18,
                  background: accentColor,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <VectorIcon name={step.icon || "sparkles"} color="#0F172A" size={38} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 34, fontWeight: 900, color: "#0F172A" }}>{step.title}</div>
                {step.detail && (
                  <div style={{ fontSize: 26, fontWeight: 700, color: "#334155", marginTop: 4 }}>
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

  // 6. SPLIT COMPARISON
  if (layoutType === "split-comparison" && visualData) {
    const left = visualData.leftSide;
    const right = visualData.rightSide;
    const leftPoints = toSafeStringArray(left?.points);
    const rightPoints = toSafeStringArray(right?.points);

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
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 24 }}>
        {left && (
          <div
            style={{
              background: "#FFFFFF",
              border: borderStyle,
              boxShadow: shadowStyle,
              borderRadius: 28,
              padding: "32px 34px",
              transform: `translateX(${interpolate(leftPop, [0, 1], [-50, 0])}px) scale(${
                isRightActive ? 0.97 : 1.02
              })`,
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
              {left.label || "SISI A"}
            </div>
            {leftPoints.map((pt, i) => (
              <div
                key={i}
                style={{
                  fontSize: 38,
                  fontWeight: 800,
                  color: "#0F172A",
                  marginTop: 12,
                  lineHeight: 1.3,
                }}
              >
                • {pt}
              </div>
            ))}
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
              transform: `translateX(${interpolate(rightPop, [0, 1], [50, 0])}px) scale(${
                isRightActive ? 1.03 : 0.96
              })`,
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
              {right.label || "SISI B"}
            </div>
            {rightPoints.map((pt, i) => (
              <div
                key={i}
                style={{
                  fontSize: 38,
                  fontWeight: 800,
                  color: "#0F172A",
                  marginTop: 12,
                  lineHeight: 1.3,
                }}
              >
                • {pt}
              </div>
            ))}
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

  // 7. BULLET CARDS / PROCESS FLOW (Sinkron Monoton)
  const stepTriggers = computeSequentialTriggers(
    safeSteps.map((st) => st.triggerWord),
    sceneStartSec,
    sceneDurationInFrames,
    wordTimings,
    fps
  );

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 22 }}>
      {renderInlineMedia(240)}
      {safeSteps.map((step, index) => {
        const stepStart = stepTriggers[index];
        const pop = spring({
          frame: Math.max(0, frame - stepStart),
          fps,
          config: springCfg,
        });

        const actionProgress = interpolate(
          frame - (stepStart + 10),
          [0, 10],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );

        const isFocused =
          frame >= stepStart &&
          (index === safeSteps.length - 1 || frame < stepTriggers[index + 1]);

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
              transform: `translateY(${interpolate(pop, [0, 1], [32, 0])}px) scale(${interpolate(
                pop,
                [0, 1],
                [0.94, isFocused ? 1.03 : 0.98]
              )})`,
              opacity: pop * (isFocused ? 1 : 0.8),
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
  globalStartFrame: number;
  totalVideoFrames: number;
  themeConfig: ResolvedThemeConfig;
  defaultAccent: string;
  globalPresenter?: string;
}> = ({
  scene,
  index,
  totalScenes,
  globalStartFrame,
  totalVideoFrames,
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
  const enterOpacity = interpolate(frame, [0, 5], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitOpacity = interpolate(
    frame,
    [durationInFrames - 5, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const wipeTranslate =
    index > 0
      ? interpolate(frame, [0, 9], [0, 105], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 105;

  const cameraScale = interpolate(
    frame,
    [0, durationInFrames],
    [1.0, 1.035],
    { extrapolateRight: "clamp" }
  );

  const titleWords = String(scene.title || "").split(" ");
  const splitIdx = Math.max(1, Math.ceil(titleWords.length * 0.55));
  const titleFirstPart = titleWords.slice(0, splitIdx).join(" ");
  const titleAccentPart = titleWords.slice(splitIdx).join(" ");

  const hasWordTimings = Array.isArray(scene.wordTimings) && scene.wordTimings.length > 0;
  const sceneStartSec = scene.startTimeInSeconds ?? 0;
  const currentAbsSec = sceneStartSec + frame / fps;

  const wordObjects: { word: string; isHighlighted: boolean }[] = hasWordTimings
    ? scene.wordTimings!.map((wt, i, arr) => {
        const nextStart = arr[i + 1]?.start ?? wt.end + 0.5;
        const active = currentAbsSec >= wt.start - 0.06 && currentAbsSec < nextStart;
        return { word: wt.word, isHighlighted: active };
      })
    : String(scene.narration || "")
        .split(" ")
        .filter(Boolean)
        .map((w, i, arr) => {
          const activeIdx = Math.min(
            arr.length - 1,
            Math.floor((frame / Math.max(durationInFrames, 1)) * arr.length)
          );
          return { word: w, isHighlighted: i === activeIdx };
        });

  const chunkSize = 5;
  const chunks: { word: string; isHighlighted: boolean }[][] = [];
  for (let i = 0; i < wordObjects.length; i += chunkSize) {
    chunks.push(wordObjects.slice(i, i + chunkSize));
  }

  let activeChunkIdx = 0;
  const foundIdx = wordObjects.findIndex((w) => w.isHighlighted);
  if (foundIdx >= 0) {
    activeChunkIdx = Math.floor(foundIdx / chunkSize);
  } else if (hasWordTimings && wordObjects.length > 0) {
    const passedCount = scene.wordTimings!.filter((wt) => currentAbsSec >= wt.start).length;
    activeChunkIdx = Math.min(
      Math.max(0, chunks.length - 1),
      Math.floor(Math.max(0, passedCount - 1) / chunkSize)
    );
  }
  const currentChunkWords = chunks[activeChunkIdx] || [];

  const globalProgress = interpolate(
    globalStartFrame + frame,
    [0, Math.max(totalVideoFrames, 1)],
    [0, 100],
    { extrapolateRight: "clamp" }
  );

  const bokehShift = Math.sin(frame / 24) * 38;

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
        opacity: enterOpacity * exitOpacity,
        padding: "94px 52px 175px 52px",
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
              width: 400,
              height: 400,
              borderRadius: "50%",
              background: accent,
              opacity: 0.2,
              filter: "blur(75px)",
              top: 90 + bokehShift,
              left: -80,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              width: 440,
              height: 440,
              borderRadius: "50%",
              background: themeConfig.secondaryGlow,
              opacity: 0.18,
              filter: "blur(85px)",
              bottom: 150 - bokehShift,
              right: -90,
              pointerEvents: "none",
            }}
          />
        </>
      )}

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
          transform: `translateY(${interpolate(enter, [0, 1], [-20, 0])}px)`,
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
            marginBottom: 16,
          }}
        >
          {scene.badge || "POIN"} • {index + 1}/{totalScenes}
        </div>

        <div
          style={{
            fontSize: 64,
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
          marginTop: 16,
          marginBottom: 16,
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
          sceneStartSec={sceneStartSec}
          wordTimings={scene.wordTimings}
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
            {currentChunkWords.map((item, wIdx) => (
              <span
                key={wIdx}
                style={{
                  fontSize: 38,
                  fontWeight: 900,
                  color: item.isHighlighted ? accent : "#FFFFFF",
                  transform: item.isHighlighted ? "scale(1.04)" : "scale(1)",
                }}
              >
                {item.word}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Global Video Progress Bar */}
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
            width: `${globalProgress}%`,
            height: "100%",
            background: isLight ? "#18181B" : accent,
          }}
        />
      </div>

      {/* Full-Screen Color Wipe Overlay */}
      {wipeTranslate < 100 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: accent,
            transform: `translateX(${wipeTranslate}%)`,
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
  totalDurationInFrames,
  scenes = [],
}) => {
  const { fps } = useVideoConfig();
  const safeScenes = Array.isArray(scenes) ? scenes : [];
  const themeConfig = resolveThemeConfig(theme, title, safeScenes);
  const effectiveAccent = accentColor || themeConfig.defaultAccent;

  const computedTotalFrames =
    totalDurationInFrames ||
    safeScenes.reduce(
      (acc, sc) => acc + Math.max(fps * 2, Math.round((sc.durationInSeconds || 5) * fps)),
      0
    );

  let currentStartFrame = 0;

  return (
    <AbsoluteFill>
      {audioFile && <Audio src={staticFile(audioFile)} volume={1} />}
      {bgmFile && <Audio src={staticFile(bgmFile)} volume={0.14} loop />}

      {safeScenes.map((scene, idx) => {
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
              <Audio src={staticFile(sfxWhooshFile)} volume={0.26} />
            )}

            <SceneView
              scene={scene}
              index={idx}
              totalScenes={safeScenes.length}
              globalStartFrame={from}
              totalVideoFrames={computedTotalFrames}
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
