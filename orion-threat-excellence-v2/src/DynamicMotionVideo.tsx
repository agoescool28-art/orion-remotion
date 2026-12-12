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
  customSvg?: string;
  pixabayQuery?: string;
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
      ...safeScenes.slice(0, 5).map((s) => `${s.badge || ""} ${s.title || ""} ${s.narration || ""}`),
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
      /\b(sejarah|biografi|kisah|legenda|filosofi|buku|cerita|tokoh|budaya|kerajaan|majapahit|pajajaran|klender|batavia|kolonial|kemerdekaan|perjuangan|asal-usul|nusantara|stasiun)\b/.test(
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
        defaultAccent: "#D97706",
        secondaryGlow: "#2563EB",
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
  customSvg?: string;
  accentColor: string;
  secondaryGlow: string;
  isLightBg?: boolean;
  compact?: boolean;
}> = ({
  type = "sanad-chain",
  customSvg,
  accentColor,
  secondaryGlow,
  isLightBg = false,
  compact = false,
}) => {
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

  const boxHeight = compact ? 255 : 325;
  const stageBg = isLightBg
    ? "linear-gradient(135deg, #1E293B, #0F172A)"
    : "linear-gradient(135deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03))";
  const stageBorder = isLightBg ? "4px solid #18181B" : `3px solid ${accentColor}99`;
  const stageShadow = isLightBg
    ? "10px 10px 0px #18181B"
    : `0 16px 40px rgba(0,0,0,0.35), inset 0 0 32px ${accentColor}22`;

  if (customSvg && customSvg.trim().startsWith("<svg")) {
    const svgDataUri = `data:image/svg+xml;utf8,${encodeURIComponent(customSvg.trim())}`;
    return (
      <div
        style={{
          width: "100%",
          height: boxHeight,
          borderRadius: 30,
          background: stageBg,
          border: stageBorder,
          boxShadow: stageShadow,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
          padding: 18,
          transform: `translateY(${floatY}px) scale(${pop})`,
          opacity: pop,
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 320,
            height: 320,
            borderRadius: "50%",
            background: accentColor,
            opacity: pulseGlow,
            filter: "blur(50px)",
          }}
        />
        <Img
          src={svgDataUri}
          style={{
            width: "92%",
            height: "92%",
            objectFit: "contain",
            zIndex: 2,
          }}
        />
      </div>
    );
  }

  if (type === "map-journey") {
    return (
      <div
        style={{
          width: "100%",
          height: boxHeight,
          borderRadius: 30,
          background: stageBg,
          border: stageBorder,
          boxShadow: stageShadow,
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
          background: stageBg,
          border: stageBorder,
          boxShadow: stageShadow,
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
          background: stageBg,
          border: stageBorder,
          boxShadow: stageShadow,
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
          background: stageBg,
          border: stageBorder,
          boxShadow: stageShadow,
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
        background: stageBg,
        border: stageBorder,
        boxShadow: stageShadow,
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
  name = "sparkles",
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
    case "train":
      return (
        <svg {...props}>
          <rect x="4" y="3" width="16" height="14" rx="3" />
          <path d="M4 11h16" />
          <path d="M12 3v8" />
          <path d="m8 19-2 3" />
          <path d="m18 22-2-3" />
          <circle cx="8" cy="14" r="1" />
          <circle cx="16" cy="14" r="1" />
        </svg>
      );
    case "landmark":
      return (
        <svg {...props}>
          <line x1="3" y1="22" x2="21" y2="22" />
          <line x1="6" y1="18" x2="6" y2="11" />
          <line x1="10" y1="18" x2="10" y2="11" />
          <line x1="14" y1="18" x2="14" y2="11" />
          <line x1="18" y1="18" x2="18" y2="11" />
          <polygon points="12 2 20 7 4 7" />
        </svg>
      );
    case "woodcraft":
      return (
        <svg {...props}>
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      );
    case "compass":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
      );
    case "history":
      return (
        <svg {...props}>
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
          <path d="M12 7v5l4 2" />
        </svg>
      );
    case "users":
      return (
        <svg {...props}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "heart":
      return (
        <svg {...props}>
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      );
    case "warning":
      return (
        <svg {...props}>
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
    case "gear":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
    case "globe":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
    case "award":
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="6" />
          <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
        </svg>
      );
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
  sceneTitle?: string;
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
  sceneTitle,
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
    const kenBurns = interpolate(frame, [0, sceneDurationInFrames], [1.0, 1.08], {
      extrapolateRight: "clamp",
    });
    return (
      <div
        style={{
          width: "100%",
          height,
          borderRadius: 26,
          overflow: "hidden",
          border: borderStyle,
          boxShadow: shadowStyle,
          marginBottom: 12,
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
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${kenBurns})`,
            }}
          />
        )}
      </div>
    );
  };

  // =========================================================================
  // 1. BAR-CHART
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
        shownLabel: b.displayValue ? String(b.displayValue) : `${num}`,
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
                  {bar.shownLabel}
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
  // 2. FORMULA-BUILDER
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
  // 3. BALANCE-SCALE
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
            background: isLight ? "#1E293B" : "rgba(255,255,255,0.06)",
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
              <rect x="-410" y="20" width="300" height="104" rx="20" fill="#EF4444" stroke="#FFFFFF" strokeWidth="3.5" />
              <text x="-260" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900">
                {visualData.leftPan?.title || "SISI PERTAMA"}
              </text>
              <text x="-260" y="98" textAnchor="middle" fill="#FEE2E2" fontSize="19" fontWeight="800">
                {visualData.leftPan?.sub || "Poin Pembanding 1"}
              </text>
              <rect x="110" y="20" width="300" height="104" rx="20" fill="#10B981" stroke="#FFFFFF" strokeWidth="3.5" />
              <text x="260" y="64" textAnchor="middle" fill="#0F172A" fontSize="22" fontWeight="900">
                {visualData.rightPan?.title || "SISI KEDUA"}
              </text>
              <text x="260" y="98" textAnchor="middle" fill="#064E3B" fontSize="19" fontWeight="800">
                {visualData.rightPan?.sub || "Poin Pembanding 2"}
              </text>
            </g>
          </svg>

          {visualData.scaleRuleText && (
            <div
              style={{
                fontSize: 34,
                fontWeight: 800,
                color: "#FFFFFF",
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
              <VectorIcon name="shield" color="#FFFFFF" size={50} />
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
  // 4. CHECKLIST-GRID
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

  // 0. ILLUSTRATED HERO (+ Custom SVG / Foto Pixabay + Kartu Detail)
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
          renderInlineMedia(hasSteps ? 265 : 340)
        ) : (
          <SceneIllustration
            type={visualData?.illustration}
            customSvg={visualData?.customSvg}
            accentColor={accentColor}
            secondaryGlow={themeConfig.secondaryGlow}
            isLightBg={isLight}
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
                <VectorIcon name={step.icon || "sparkles"} color="#0F172A" size={36} />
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

  // 1. RELATION DIAGRAM (Anti-boolean "true" & sanitasi teks)
  if (layoutType === "relation-diagram" && visualData) {
    const nodePop = spring({ frame, fps, config: springCfg });
    const cleanRelText = (val: unknown): string => {
      if (typeof val !== "string") return "";
      const trimmed = val.trim();
      if (!trimmed || trimmed.toLowerCase() === "true" || trimmed.toLowerCase() === "false") {
        return "";
      }
      return trimmed;
    };

    const relA = cleanRelText(visualData.relationPositive) || cleanRelText(visualData.quoteBox);
    const relB = cleanRelText(visualData.relationNegative);
    const hasSecondPhase = Boolean(relB);
    const midFrame = Math.floor(sceneDurationInFrames * 0.5);
    const isPhaseTwo = hasSecondPhase && frame >= midFrame;

    const badgePop = spring({
      frame: isPhaseTwo ? Math.max(0, frame - midFrame) : Math.max(0, frame - 8),
      fps,
      config: springCfg,
    });

    const activeRelationText = isPhaseTwo ? relB : relA || "MENGHUBUNGKAN";
    const activeBadgeText = isPhaseTwo
      ? cleanRelText(visualData.relationBadgeB) || "KONDISI KEDUA"
      : cleanRelText(visualData.relationBadgeA) || "HUBUNGAN UTAMA";

    return (
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 26 }}>
        {/* Node A */}
        <div
          style={{
            background: "#FFFFFF",
            border: borderStyle,
            boxShadow: shadowStyle,
            borderRadius: 28,
            padding: "28px 32px",
            transform: `translateY(${interpolate(nodePop, [0, 1], [-24, 0])}px)`,
            opacity: nodePop,
          }}
        >
          {visualData.nodeALabel && (
            <div style={{ fontSize: 23, fontWeight: 900, color: "#64748B", letterSpacing: 1 }}>
              {visualData.nodeALabel}
            </div>
          )}
          <div style={{ fontSize: 40, fontWeight: 900, color: "#0F172A", marginTop: 4 }}>
            {visualData.nodeA || "ELEMEN A"}
          </div>
        </div>

        {/* Penghubung & Badge Relasi */}
        <div
          style={{
            alignSelf: "center",
            background: isPhaseTwo ? "#EF4444" : accentColor,
            color: isPhaseTwo ? "#FFFFFF" : "#0F172A",
            border: "4px solid #0F172A",
            boxShadow: shadowStyle,
            borderRadius: 24,
            padding: "18px 32px",
            textAlign: "center",
            maxWidth: "92%",
            transform: `scale(${interpolate(badgePop, [0, 1], [0.75, 1])})`,
            opacity: badgePop,
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 900, opacity: 0.9, letterSpacing: 1.2 }}>
            {activeBadgeText}
          </div>
          <div style={{ fontSize: 34, fontWeight: 900, marginTop: 6, lineHeight: 1.25 }}>
            {activeRelationText}
          </div>
        </div>

        {/* Node B */}
        <div
          style={{
            background: "#FFFFFF",
            border: `5px solid ${isPhaseTwo ? "#EF4444" : accentColor}`,
            boxShadow: shadowStyle,
            borderRadius: 28,
            padding: "28px 32px",
            transform: `translateY(${interpolate(nodePop, [0, 1], [24, 0])}px)`,
            opacity: nodePop,
          }}
        >
          {visualData.nodeBLabel && (
            <div style={{ fontSize: 23, fontWeight: 900, color: "#64748B", letterSpacing: 1 }}>
              {visualData.nodeBLabel}
            </div>
          )}
          <div style={{ fontSize: 40, fontWeight: 900, color: "#0F172A", marginTop: 4 }}>
            {visualData.nodeB || "ELEMEN B"}
          </div>
        </div>
      </div>
    );
  }

  // 2. MORPH WORDS (Kata Kunci Dinamis Bergantian)
  if (
    layoutType === "morph-words" &&
    Array.isArray(visualData?.morphWords) &&
    visualData!.morphWords!.length > 0
  ) {
    const items = visualData!.morphWords!;
    const slot = Math.max(1, Math.floor(sceneDurationInFrames / items.length));
    const currentIdx = Math.min(items.length - 1, Math.floor(frame / slot));
    const localFrame = frame - currentIdx * slot;
    const pop = spring({ frame: localFrame, fps, config: springCfg });
    const current = items[currentIdx];

    return (
      <div
        style={{
          width: "100%",
          minHeight: 540,
          background: isLight ? "#FFFFFF" : "rgba(255,255,255,0.06)",
          border: borderStyle,
          boxShadow: shadowStyle,
          borderRadius: 36,
          padding: "48px 36px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          gap: 24,
        }}
      >
        <div
          style={{
            fontSize: 82,
            fontWeight: 900,
            lineHeight: 1.1,
            color: current.color || accentColor,
            transform: `scale(${interpolate(pop, [0, 1], [0.7, 1])}) translateY(${interpolate(
              pop,
              [0, 1],
              [26, 0]
            )}px)`,
            opacity: pop,
          }}
        >
          {current.word}
        </div>
        {current.sub && (
          <div
            style={{
              fontSize: 36,
              fontWeight: 700,
              lineHeight: 1.38,
              color: primaryText,
              maxWidth: "90%",
              opacity: pop,
            }}
          >
            {current.sub}
          </div>
        )}
        <div style={{ display: "flex", gap: 12, marginTop: 18 }}>
          {items.map((_, idx) => (
            <div
              key={idx}
              style={{
                width: idx === currentIdx ? 42 : 14,
                height: 14,
                borderRadius: 99,
                background: idx === currentIdx ? accentColor : "rgba(148,163,184,0.45)",
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  // 3. SPLIT COMPARISON
  if (layoutType === "split-comparison" && visualData) {
    const leftPoints = toSafeStringArray(visualData.leftSide?.points);
    const rightPoints = toSafeStringArray(visualData.rightSide?.points);
    const enter = spring({ frame, fps, config: springCfg });

    const renderColumn = (
      side: { label?: string; isPositive?: boolean } | undefined,
      points: string[],
      fallbackLabel: string,
      defaultPositive: boolean,
      slideFrom: number
    ) => {
      const isPos = side?.isPositive ?? defaultPositive;
      const headerBg = isPos ? "#16A34A" : "#DC2626";
      return (
        <div
          style={{
            flex: 1,
            background: "#FFFFFF",
            border: borderStyle,
            boxShadow: shadowStyle,
            borderRadius: 28,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            transform: `translateX(${interpolate(enter, [0, 1], [slideFrom, 0])}px)`,
            opacity: enter,
          }}
        >
          <div
            style={{
              background: headerBg,
              color: "#FFFFFF",
              padding: "20px 22px",
              fontSize: 30,
              fontWeight: 900,
              textAlign: "center",
            }}
          >
            {side?.label || fallbackLabel}
          </div>
          <div style={{ padding: "24px 22px", display: "flex", flexDirection: "column", gap: 16 }}>
            {points.map((pt, i) => (
              <div
                key={i}
                style={{
                  fontSize: 28,
                  fontWeight: 800,
                  color: "#0F172A",
                  lineHeight: 1.3,
                  paddingBottom: 12,
                  borderBottom: i < points.length - 1 ? "2px solid #E2E8F0" : "none",
                }}
              >
                {isPos ? "✓ " : "✕ "}
                {pt}
              </div>
            ))}
          </div>
        </div>
      );
    };

    return (
      <div style={{ width: "100%", display: "flex", gap: 20, alignItems: "stretch" }}>
        {renderColumn(visualData.leftSide, leftPoints, "SEBELUM / SALAH", false, -30)}
        {renderColumn(visualData.rightSide, rightPoints, "SESUDAH / BENAR", true, 30)}
      </div>
    );
  }

  // 4. BIG STAT / HIGHLIGHT QUOTE
  if (layoutType === "big-stat" && visualData) {
    const pop = spring({ frame, fps, config: springCfg });
    return (
      <div
        style={{
          width: "100%",
          background: isLight ? "#FFFFFF" : "rgba(255,255,255,0.07)",
          border: `5px solid ${accentColor}`,
          boxShadow: shadowStyle,
          borderRadius: 36,
          padding: "48px 36px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 22,
          transform: `scale(${interpolate(pop, [0, 1], [0.82, 1])})`,
          opacity: pop,
        }}
      >
        {visualData.arabicText && (
          <div
            dir="rtl"
            style={{
              fontSize: 52,
              fontWeight: 800,
              color: accentColor,
              lineHeight: 1.6,
              marginBottom: 8,
            }}
          >
            {visualData.arabicText}
          </div>
        )}
        <div
          style={{
            fontSize: 96,
            fontWeight: 900,
            color: isLight ? "#D97706" : accentColor,
            lineHeight: 1.05,
          }}
        >
          {visualData.bigStat || "100%"}
        </div>
        {visualData.bigStatSub && (
          <div style={{ fontSize: 38, fontWeight: 900, color: primaryText, lineHeight: 1.25 }}>
            {visualData.bigStatSub}
          </div>
        )}
        {visualData.quoteBox && (
          <div
            style={{
              background: "#FFFFFF",
              color: "#0F172A",
              borderRadius: 22,
              padding: "22px 26px",
              fontSize: 31,
              fontWeight: 800,
              lineHeight: 1.35,
              marginTop: 8,
            }}
          >
            {visualData.quoteBox}
          </div>
        )}
      </div>
    );
  }

  // 5. TREE DIAGRAM / HIERARCHY
  if (layoutType === "tree-diagram" && safeSteps.length > 0) {
    const rootPop = spring({ frame, fps, config: springCfg });
    const stepTriggers = computeSequentialTriggers(
      safeSteps.map((st) => st.triggerWord),
      sceneStartSec,
      sceneDurationInFrames,
      wordTimings,
      fps
    );

    return (
      <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <div
          style={{
            background: accentColor,
            color: "#0F172A",
            border: borderStyle,
            boxShadow: shadowStyle,
            borderRadius: 26,
            padding: "24px 38px",
            fontSize: 40,
            fontWeight: 900,
            textAlign: "center",
            transform: `scale(${rootPop})`,
            opacity: rootPop,
          }}
        >
          {visualData?.rootLabel || "KONSEP UTAMA"}
        </div>

        <div style={{ width: 6, height: 26, background: accentColor, borderRadius: 99 }} />

        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 18 }}>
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
                  padding: "24px 28px",
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  transform: `translateY(${interpolate(pop, [0, 1], [24, 0])}px)`,
                  opacity: pop,
                }}
              >
                <div
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: 16,
                    background: iconTintBg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 30,
                    fontWeight: 900,
                    color: "#0F172A",
                    flexShrink: 0,
                  }}
                >
                  {idx + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 35, fontWeight: 900, color: "#0F172A" }}>
                    {step.title}
                  </div>
                  {step.detail && (
                    <div style={{ fontSize: 27, fontWeight: 700, color: "#475569", marginTop: 4 }}>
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

  // 6. DEFAULT / PROCESS-FLOW / BULLET-CARDS / CYCLE-LOOP (Auto-isi visual jika sepi)
  const fallbackSteps: VisualStep[] =
    safeSteps.length > 0
      ? safeSteps
      : visualData?.quoteBox
      ? [{ title: visualData.quoteBox, icon: "sparkles" }]
      : [{ title: sceneTitle || "Sorotan Utama", icon: "sparkles" }];

  const stepTriggers = computeSequentialTriggers(
    fallbackSteps.map((st) => st.triggerWord),
    sceneStartSec,
    sceneDurationInFrames,
    wordTimings,
    fps
  );

  const isCompact = fallbackSteps.length >= 4;
  const needsAutoIllustration =
    !mediaFile && !visualData?.arabicText && fallbackSteps.length <= 2;

  const autoIllustrationType =
    visualData?.illustration ||
    (themeConfig.id === "editorial-paper"
      ? "map-journey"
      : themeConfig.id === "islamic-emerald"
      ? "open-kitab"
      : themeConfig.id === "industrial-carbon"
      ? "industrial-gears"
      : "sanad-chain");

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: isCompact ? 18 : 24 }}>
      {mediaFile ? (
        renderInlineMedia(275)
      ) : needsAutoIllustration ? (
        <SceneIllustration
          type={autoIllustrationType}
          customSvg={visualData?.customSvg}
          accentColor={accentColor}
          secondaryGlow={themeConfig.secondaryGlow}
          isLightBg={isLight}
          compact={true}
        />
      ) : null}

      {visualData?.arabicText && (
        <div
          dir="rtl"
          style={{
            background: "rgba(255,255,255,0.08)",
            border: `3px solid ${accentColor}`,
            borderRadius: 24,
            padding: "20px 28px",
            fontSize: 46,
            fontWeight: 800,
            color: accentColor,
            textAlign: "center",
            lineHeight: 1.65,
          }}
        >
          {visualData.arabicText}
        </div>
      )}

      {fallbackSteps.map((step, idx) => {
        const appear = stepTriggers[idx];
        const pop = spring({
          frame: Math.max(0, frame - appear),
          fps,
          config: springCfg,
        });
        const isCurrent =
          frame >= appear &&
          (idx === fallbackSteps.length - 1 || frame < stepTriggers[idx + 1]);

        return (
          <React.Fragment key={idx}>
            <div
              style={{
                background: "#FFFFFF",
                border: isCurrent
                  ? `5px solid ${isLight ? "#18181B" : accentColor}`
                  : borderStyle,
                boxShadow: isCurrent ? shadowStyle : "none",
                borderRadius: 26,
                padding: isCompact ? "22px 26px" : "30px 32px",
                display: "flex",
                alignItems: "center",
                gap: 22,
                transform: `translateY(${interpolate(pop, [0, 1], [28, 0])}px) scale(${
                  isCurrent ? 1.02 : 0.98
                })`,
                opacity: pop * (isCurrent ? 1 : 0.85),
              }}
            >
              <div
                style={{
                  width: isCompact ? 68 : 82,
                  height: isCompact ? 68 : 82,
                  borderRadius: 20,
                  background: isCurrent ? accentColor : iconTintBg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <VectorIcon
                  name={step.icon || (layoutType === "cycle-loop" ? "history" : "sparkles")}
                  color="#0F172A"
                  size={isCompact ? 38 : 44}
                />
              </div>

              <div style={{ flex: 1 }}>
                {step.tag && (
                  <div
                    style={{
                      display: "inline-block",
                      background: "#0F172A",
                      color: accentColor,
                      fontSize: 20,
                      fontWeight: 900,
                      padding: "3px 14px",
                      borderRadius: 99,
                      marginBottom: 6,
                    }}
                  >
                    {step.tag}
                  </div>
                )}
                <div
                  style={{
                    fontSize: isCompact ? 36 : 42,
                    fontWeight: 900,
                    color: "#0F172A",
                    lineHeight: 1.18,
                    textDecoration: step.strike ? "line-through" : "none",
                  }}
                >
                  {step.title}
                </div>
                {step.detail && (
                  <div
                    style={{
                      fontSize: isCompact ? 27 : 31,
                      fontWeight: 700,
                      color: "#334155",
                      marginTop: 6,
                      lineHeight: 1.32,
                    }}
                  >
                    {step.detail}
                  </div>
                )}
              </div>
            </div>

            {layoutType === "process-flow" && idx < fallbackSteps.length - 1 && (
              <div
                style={{
                  alignSelf: "center",
                  fontSize: 32,
                  fontWeight: 900,
                  color: accentColor,
                  lineHeight: 1,
                  opacity: pop,
                }}
              >
                ↓
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
// ===========================================================================
// KOMPONEN UTAMA: DynamicMotionVideo (9:16 Vertical 1080x1920)
// ===========================================================================
const SceneCanvas: React.FC<{
  scene: SceneItem;
  sceneIndex: number;
  totalScenes: number;
  themeConfig: ResolvedThemeConfig;
  globalAccent: string;
  globalPresenter?: string;
  sceneDurationInFrames: number;
  sceneStartSec: number;
}> = ({
  scene,
  sceneIndex,
  totalScenes,
  themeConfig,
  globalAccent,
  globalPresenter,
  sceneDurationInFrames,
  sceneStartSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const accent = scene.accentColor || globalAccent;
  const bgColor =
    scene.bgOverride ||
    themeConfig.palettes[sceneIndex % themeConfig.palettes.length];
  const isLight = themeConfig.isLightBg;
  const textPrimary = isLight ? "#18181B" : "#FFFFFF";
  const textMuted = isLight ? "#475569" : "#CBD5E1";

  const headerEnter = spring({ frame, fps, config: themeConfig.springConfig });
  const currentAbsSec = sceneStartSec + frame / fps;

  const presenterSrc = scene.presenterFile || globalPresenter;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
        overflow: "hidden",
      }}
    >
      {/* Pola Latar Belakang Tematik */}
      <AbsoluteFill
        style={{
          opacity: isLight ? 0.14 : 0.12,
          backgroundImage:
            themeConfig.patternType === "paper-dots"
              ? "radial-gradient(#18181B 2px, transparent 2px)"
              : "linear-gradient(to right, rgba(255,255,255,0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.25) 1px, transparent 1px)",
          backgroundSize:
            themeConfig.patternType === "paper-dots" ? "32px 32px" : "64px 64px",
        }}
      />

      {/* Glow Dekoratif */}
      <div
        style={{
          position: "absolute",
          top: -160,
          right: -140,
          width: 560,
          height: 560,
          borderRadius: "50%",
          background: themeConfig.secondaryGlow,
          opacity: isLight ? 0.12 : 0.16,
          filter: "blur(120px)",
        }}
      />

      {/* Top Progress Bar */}
      <div
        style={{
          position: "absolute",
          top: 34,
          left: 48,
          right: 48,
          display: "flex",
          gap: 10,
          zIndex: 30,
        }}
      >
        {Array.from({ length: totalScenes }).map((_, i) => {
          const fillPct =
            i < sceneIndex
              ? 100
              : i > sceneIndex
              ? 0
              : Math.min(100, Math.round((frame / Math.max(1, sceneDurationInFrames)) * 100));
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: 8,
                borderRadius: 99,
                background: isLight ? "rgba(24,24,27,0.18)" : "rgba(255,255,255,0.2)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${fillPct}%`,
                  height: "100%",
                  background: accent,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Header Section (Badge & Judul Scene) */}
      <div
        style={{
          position: "absolute",
          top: 76,
          left: 56,
          right: 56,
          zIndex: 20,
          transform: `translateY(${interpolate(headerEnter, [0, 1], [-20, 0])}px)`,
          opacity: headerEnter,
        }}
      >
        <div
          style={{
            display: "inline-block",
            background: accent,
            color: "#0F172A",
            fontSize: 25,
            fontWeight: 900,
            padding: "8px 22px",
            borderRadius: 99,
            border: isLight ? "3px solid #18181B" : "none",
            letterSpacing: 1.2,
            marginBottom: 16,
          }}
        >
          {scene.badge || `BAGIAN ${sceneIndex + 1}`}
        </div>

        <div
          style={{
            fontSize: 54,
            fontWeight: 900,
            color: textPrimary,
            lineHeight: 1.15,
            letterSpacing: -0.5,
          }}
        >
          {scene.title}
        </div>
      </div>

      {/* Main Visual Stage */}
      <div
        style={{
          position: "absolute",
          top: 330,
          left: 56,
          right: 56,
          bottom: 340,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 15,
        }}
      >
        <VisualStage
          layoutType={scene.layoutType}
          sceneTitle={scene.title}
          themeConfig={themeConfig}
          accentColor={accent}
          mediaFile={scene.mediaFile}
          presenterSrc={presenterSrc}
          visualData={scene.visualData}
          sceneDurationInFrames={sceneDurationInFrames}
          sceneStartSec={sceneStartSec}
          wordTimings={scene.wordTimings}
        />
      </div>

      {/* Bottom Note (Jika Ada) */}
      {scene.visualData?.bottomNote && (
        <div
          style={{
            position: "absolute",
            bottom: 265,
            left: 56,
            right: 56,
            textAlign: "center",
            fontSize: 26,
            fontWeight: 800,
            color: textMuted,
            zIndex: 20,
          }}
        >
          {scene.visualData.bottomNote}
        </div>
      )}

      {/* Presenter PiP (Jika Ada) */}
      {presenterSrc && (
        <div
          style={{
            position: "absolute",
            right: 48,
            bottom: 260,
            width: 170,
            height: 170,
            borderRadius: "50%",
            overflow: "hidden",
            border: `5px solid ${accent}`,
            boxShadow: "0 12px 30px rgba(0,0,0,0.45)",
            zIndex: 25,
          }}
        >
          {/\.(mp4|webm|mov)$/i.test(presenterSrc) ? (
            <Video
              src={staticFile(presenterSrc)}
              muted
              loop
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <Img
              src={staticFile(presenterSrc)}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          )}
        </div>
      )}

      {/* Subtitle / Caption Sinkronisasi Narasi */}
      {scene.narration && (
        <div
          style={{
            position: "absolute",
            bottom: 72,
            left: 48,
            right: 48,
            background: "rgba(15, 23, 42, 0.9)",
            border: `3px solid ${accent}`,
            borderRadius: 24,
            padding: "20px 28px",
            textAlign: "center",
            zIndex: 30,
          }}
        >
          {Array.isArray(scene.wordTimings) && scene.wordTimings.length > 0 ? (
            <div style={{ fontSize: 31, fontWeight: 800, lineHeight: 1.38, color: "#F8FAFC" }}>
              {scene.wordTimings.map((wt, idx) => {
                const isSpoken = currentAbsSec >= wt.start;
                const isActive = currentAbsSec >= wt.start && currentAbsSec <= wt.end + 0.15;
                return (
                  <span
                    key={idx}
                    style={{
                      color: isActive ? accent : isSpoken ? "#FFFFFF" : "rgba(255,255,255,0.45)",
                      backgroundColor: isActive ? "rgba(255,255,255,0.12)" : "transparent",
                      borderRadius: 6,
                      padding: "0 3px",
                    }}
                  >
                    {wt.word}{" "}
                  </span>
                );
              })}
            </div>
          ) : (
            <div style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.38, color: "#FFFFFF" }}>
              {scene.narration}
            </div>
          )}
        </div>
      )}

      {/* Audio Per-Scene (Jika Ada) */}
      {scene.audioFile && <Audio src={staticFile(scene.audioFile)} />}
    </AbsoluteFill>
  );
};

export const DynamicMotionVideo: React.FC<VideoProps> = ({
  title = "Motion Graphic Video",
  audioFile,
  bgmFile,
  presenterFile,
  theme = "auto",
  accentColor,
  scenes = [],
}) => {
  const { fps } = useVideoConfig();
  const safeScenes = Array.isArray(scenes) ? scenes : [];
  const themeConfig = resolveThemeConfig(theme, title, safeScenes);
  const resolvedAccent = accentColor || themeConfig.defaultAccent;

  let cursorFrames = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: themeConfig.palettes[0] }}>
      {audioFile && <Audio src={staticFile(audioFile)} />}
      {bgmFile && <Audio src={staticFile(bgmFile)} volume={0.16} loop />}

      {safeScenes.map((scene, index) => {
        const startFrame =
          typeof scene.startTimeInSeconds === "number"
            ? Math.round(scene.startTimeInSeconds * fps)
            : cursorFrames;
        const durationFrames = Math.max(
          15,
          Math.round((scene.durationInSeconds || 4) * fps)
        );
        const startSec = startFrame / fps;
        cursorFrames = startFrame + durationFrames;

        return (
          <Sequence
            key={scene.id ?? index}
            from={startFrame}
            durationInFrames={durationFrames}
          >
            <SceneCanvas
              scene={scene}
              sceneIndex={index}
              totalScenes={safeScenes.length}
              themeConfig={themeConfig}
              globalAccent={resolvedAccent}
              globalPresenter={presenterFile}
              sceneDurationInFrames={durationFrames}
              sceneStartSec={startSec}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

export default DynamicMotionVideo;
