import React from "react";
import {
  AbsoluteFill,
  Audio,
  Loop,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CalendarDomainData,
  CardAnimationPreset,
  CueItem,
  VisualData,
  VisualStage,
} from "./VisualStage";

export interface MetricCardItem {
  value: string;
  label: string;
  accent?: string;
}

export interface MonthlyBarItem {
  month: string;
  days: number;
  tag?: string;
}

export interface ShiftCardItem {
  title: string;
  detail: string;
  badge: string;
}

export interface SmartSceneItem {
  id: number | string;
  chapterLabel?: string;
  startFrame?: number;
  endFrame?: number;
  durationInFrames?: number;
  durationInSeconds?: number;
  layoutType?: string;
  archetype?: string;
  cardAnimation?: CardAnimationPreset;
  accentVariant?: "cyan" | "amber" | "emerald" | "indigo";
  accentColor?: string;
  title?: string;
  subtitle?: string;
  narration?: string;
  kpiCards?: MetricCardItem[];
  monthlyBreakdown?: MonthlyBarItem[];
  operationalCards?: ShiftCardItem[];
  cues?: CueItem[];
  calendarData?: CalendarDomainData;
  imageUrl?: string;
  videoUrl?: string;
  mediaFile?: string;
  visualData?: VisualData;
}

export interface DynamicMotionVideoProps {
  title?: string;
  theme?: "editorial-paper" | "dark-glass";
  bgColor?: string;
  accentColor?: string;
  fps?: number;
  width?: number;
  height?: number;
  durationInFrames?: number;
  audioFile?: string;
  enableAmbientBed?: boolean;
  ambientAudioFile?: string;
  scenes?: SmartSceneItem[];
}

const DEFAULT_MONTHLY_DAYS = [18, 20.5, 13.5, 22, 19.5, 21.5, 22, 21, 22, 21, 22, 22];

const DEFAULT_METRICS = [
  { label: "HARI", value: 365 },
  { label: "LIBUR NASIONAL", value: 18 },
  { label: "CUTI BERSAMA", value: 5 },
  { label: "HARI KERJA", value: 245 },
];

const DEFAULT_SHIFT_RULES = [
  { group: "NS & S1", window: "SHIFT", note: "Koordinasi pergantian shift & handover" },
  { group: "S2 & S3", window: "GRUP", note: "Kepatuhan jadwal grup & lembur" },
  { group: "CUT-OFF SO", window: "OPNAME", note: "Penutupan stok opname sesuai jadwal" },
];

const ACCENT_MAP = {
  cyan: { glow: "#38BDF8" },
  amber: { glow: "#FBBF24" },
  emerald: { glow: "#34D399" },
  indigo: { glow: "#818CF8" },
};

function sanitizeCaption(raw = "") {
  return String(raw ?? "")
    .replace(/\b(?:Icin|Isin|Aysin|Ishin)\b/gi, "Aisin")
    .replace(/\bMay\b/g, "Mei")
    .replace(/(\d{1,2})\.30\b/g, "$1,5 hari")
    .replace(/["{}\[\]]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const LiveKaraokeCaption: React.FC<{
  text: string;
  frame: number;
  durationInFrames: number;
  accentColor: string;
}> = ({ text, frame, durationInFrames, accentColor }) => {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  const progress = Math.min(
    0.999,
    Math.max(0, frame / Math.max(1, durationInFrames))
  );
  const activeWordIdx = Math.floor(progress * words.length);
  const windowSize = 6;
  const windowStart = Math.floor(activeWordIdx / windowSize) * windowSize;
  const visibleWords = words.slice(windowStart, windowStart + windowSize);

  return (
    <div
      style={{
        marginTop: 12,
        flexShrink: 0,
        backgroundColor: "rgba(2, 6, 23, 0.92)",
        border: "1px solid rgba(148, 163, 184, 0.30)",
        borderRadius: 18,
        padding: "14px 20px",
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "6px 10px",
        minHeight: 68,
      }}
    >
      {visibleWords.map((word, idx) => {
        const globalIdx = windowStart + idx;
        const isActive = globalIdx === activeWordIdx;
        const isPast = globalIdx < activeWordIdx;
        return (
          <span
            key={`${globalIdx}-${word}`}
            style={{
              fontSize: 27,
              fontWeight: isActive ? 900 : 700,
              lineHeight: 1.25,
              padding: isActive ? "2px 10px" : "2px 2px",
              borderRadius: 10,
              backgroundColor: isActive ? accentColor : "transparent",
              color: isActive ? "#0F172A" : isPast ? "#F8FAFC" : "#94A3B8",
              transform: isActive ? "scale(1.06)" : "scale(1)",
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

const SceneBody: React.FC<{
  scene: SmartSceneItem;
  durationInFrames: number;
}> = ({ scene, durationInFrames }) => {
  const frame = useCurrentFrame();
  const palette = ACCENT_MAP[scene.accentVariant || "cyan"];
  const arch = scene.archetype || scene.layoutType || "bullet-cards";

  const effectiveLayoutType =
    arch === "hero-kinetic" || arch === "kpi-stagger"
      ? "metric-chart"
      : arch === "shift-matrix"
      ? "split-comparison"
      : arch === "bar-race" || arch === "closing-thesis"
      ? "cycle-loop"
      : scene.layoutType || "bullet-cards";

  const metrics = scene.visualData?.metrics?.length
    ? scene.visualData.metrics
    : scene.kpiCards?.length
    ? scene.kpiCards.map((k) => ({ label: k.label, value: Number(k.value) || 0 }))
    : effectiveLayoutType === "metric-chart"
    ? DEFAULT_METRICS
    : undefined;

  const shiftRules = scene.visualData?.calendarData?.shiftRules?.length
    ? scene.visualData.calendarData.shiftRules
    : scene.calendarData?.shiftRules?.length
    ? scene.calendarData.shiftRules
    : effectiveLayoutType === "split-comparison"
    ? DEFAULT_SHIFT_RULES
    : undefined;

  const mergedVisualData: VisualData = {
    ...(scene.visualData || {}),
    cardAnimation: scene.cardAnimation || scene.visualData?.cardAnimation,
    cues: scene.cues || scene.visualData?.cues,
    metrics,
    monthlyDays:
      scene.visualData?.monthlyDays ||
      scene.calendarData?.monthlyDays ||
      scene.monthlyBreakdown?.map((m) => m.days) ||
      DEFAULT_MONTHLY_DAYS,
    enableConveyor:
      scene.visualData?.enableConveyor ??
      (arch === "hero-kinetic" || arch === "bar-race" || arch === "closing-thesis"),
    calendarData: {
      totalDays: 365,
      holidays: 18,
      collectiveLeaves: 5,
      workingDays: 245,
      monthlyDays: DEFAULT_MONTHLY_DAYS,
      highlights: [
        { month: 7, day: 3, label: "Family Day", tag: "FD" },
        { month: 9, label: "Stock Opname", tag: "SO" },
        { month: 12, label: "Stock Opname", tag: "SO" },
      ],
      ...(scene.calendarData || {}),
      ...(scene.visualData?.calendarData || {}),
      shiftRules,
    },
  };

  const chapter = sanitizeCaption(scene.chapterLabel || "KALENDER 2027");
  const title = sanitizeCaption(scene.title || "PT AISIN INDONESIA 2027");
  const { fps } = useVideoConfig();
const currentSec = frame / Math.max(1, fps);
const activeSubSeg = Array.isArray((scene as any).subtitleSegments)
  ? (scene as any).subtitleSegments.find(
      (s: { atSec: number; endSec: number; text: string }) =>
        currentSec >= s.atSec && currentSec <= s.endSec
    )
  : undefined;
const caption = sanitizeCaption(
  activeSubSeg?.text || scene.narration || scene.subtitle || ""
);
  const showCaption = frame >= 4 && caption.length > 0;

  return (
    <AbsoluteFill
      style={{
        padding: "56px 38px 92px 38px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1, minHeight: 0 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid rgba(148,163,184,0.22)",
            paddingBottom: 8,
          }}
        >
          <span style={{ color: palette.glow, fontSize: 21, fontWeight: 800, letterSpacing: 1.6 }}>
            {chapter}
          </span>
          <span style={{ color: "#E2E8F0", fontSize: 19, fontWeight: 700, letterSpacing: 1.2 }}>
            PT AISIN INDONESIA
          </span>
        </div>

        <div style={{ color: "#FFFFFF", fontSize: 44, fontWeight: 900, lineHeight: 1.06 }}>
          {title}
        </div>

        <VisualStage
          layoutType={effectiveLayoutType}
          theme="dark-glass"
          accentColor={scene.accentColor || palette.glow}
          cardAnimation={mergedVisualData.cardAnimation}
          imageUrl={scene.imageUrl}
          videoUrl={scene.videoUrl}
          mediaFile={scene.mediaFile}
          visualData={mergedVisualData}
          sceneDurationInFrames={durationInFrames}
        />
      </div>

      {showCaption && (
        <LiveKaraokeCaption
          text={caption}
          frame={frame}
          durationInFrames={durationInFrames}
          accentColor={scene.accentColor || palette.glow}
        />
      )}
    </AbsoluteFill>
  );
};

export const DynamicMotionVideo: React.FC<DynamicMotionVideoProps> = ({
  bgColor = "#0A0F1C",
  audioFile,
  enableAmbientBed = false,
  ambientAudioFile = "sfx/ambient_bed.wav",
  scenes = [],
}) => {
  const { fps } = useVideoConfig();

  let cursor = 0;
  const timedScenes = scenes.map((scene, idx) => {
    const dur =
      scene.durationInFrames ?? Math.max(30, Math.round((scene.durationInSeconds ?? 15) * fps));
    const from = scene.startFrame ?? cursor;
    cursor = from + dur;
    return { scene, from, dur, key: scene.id ?? idx };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, fontFamily: "Inter, system-ui, sans-serif" }}>
      {audioFile && <Audio src={staticFile(audioFile)} />}
      {enableAmbientBed && ambientAudioFile && (
        <Loop durationInFrames={fps * 12}>
          <Audio src={staticFile(ambientAudioFile)} volume={0.1} />
        </Loop>
      )}
      {timedScenes.map(({ scene, from, dur, key }) => (
        <Sequence key={key} from={from} durationInFrames={dur}>
          <SceneBody scene={scene} durationInFrames={dur} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
