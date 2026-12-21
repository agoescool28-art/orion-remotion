import React from "react";
import {
  AbsoluteFill,
  Audio,
  Loop,
  Sequence,
  interpolate,
  spring,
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
  cameraMove?: string;
  accentVariant?: "cyan" | "amber" | "emerald" | "indigo";
  accentColor?: string;
  title?: string;
  subtitle?: string;
  narration?: string;
  bullets?: string[];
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

const DEFAULT_MONTHLY_BREAKDOWN: MonthlyBarItem[] = [
  { month: "Jan", days: 18 },
  { month: "Feb", days: 20.5 },
  { month: "Mar", days: 13.5 },
  { month: "Apr", days: 22 },
  { month: "May", days: 19.5 },
  { month: "Jun", days: 21.5 },
  { month: "Jul", days: 22, tag: "FD" },
  { month: "Aug", days: 21 },
  { month: "Sep", days: 22, tag: "SO" },
  { month: "Oct", days: 21 },
  { month: "Nov", days: 22 },
  { month: "Dec", days: 22, tag: "SO" },
];

function safeInterpolate(frame: number, inputRange: number[], outputRange: number[]) {
  if (inputRange.length < 2 || outputRange.length < 2) return outputRange[0] ?? 0;
  const x: number[] = [Number(inputRange[0]) || 0];
  const y: number[] = [Number(outputRange[0]) ?? 0];
  for (let i = 1; i < inputRange.length; i++) {
    const prev = x[x.length - 1];
    const nextRaw = Number(inputRange[i]);
    const next = Number.isFinite(nextRaw) && nextRaw > prev ? nextRaw : prev + 1;
    x.push(next);
    y.push(Number(outputRange[i] ?? outputRange[outputRange.length - 1] ?? 0));
  }
  return interpolate(frame, x, y, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
}

function sanitizeCaption(raw = "") {
  const s = String(raw ?? "");
  if (/^\s*[\{\[]\s*"(?:title|scenes)"/.test(s)) return "";
  return s
    .replace(/\{[\s\S]*?"(?:title|scenes|kpiCards|monthlyBreakdown|operationalCards)"[\s\S]*?\}/g, " ")
    .replace(/\b0\s+0\b/g, " ")
    .replace(/\bIcin\b/gi, "Aisin")
    .replace(/["{}\[\]]/g, " ")
    .replace(/,\s*\d+\s*\.?$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const ACCENT_MAP = {
  cyan: { primary: "#0284C7", glow: "#38BDF8", pillBg: "rgba(7, 29, 44, 0.78)" },
  amber: { primary: "#D97706", glow: "#FBBF24", pillBg: "rgba(38, 24, 6, 0.78)" },
  emerald: { primary: "#059669", glow: "#34D399", pillBg: "rgba(6, 34, 27, 0.78)" },
  indigo: { primary: "#4F46E5", glow: "#818CF8", pillBg: "rgba(18, 20, 48, 0.78)" },
};

const ClaudeMetricCardGrid: React.FC<{ scene: SmartSceneItem; fps: number }> = ({ scene, fps }) => {
  const frame = useCurrentFrame();
  const palette = ACCENT_MAP[scene.accentVariant || "cyan"];
  const cards =
    scene.kpiCards && scene.kpiCards.length > 0
      ? scene.kpiCards
      : [
          { value: "365", label: "HARI" },
          { value: "18", label: "LIBUR" },
          { value: "5", label: "CUTI" },
          { value: "245", label: "HARI KERJA" },
        ];

  const headerP = spring({ frame, fps, config: { damping: 200, stiffness: 120 } });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22, width: "100%" }}>
      <div style={{ opacity: headerP, transform: `translateY(${(1 - headerP) * -18}px)` }}>
        <div style={{ height: 6, borderRadius: 999, backgroundColor: palette.glow, marginBottom: 14 }} />
        <div style={{ display: "flex", justifyContent: "space-between", color: "#E2E8F0", fontSize: 24, fontWeight: 700, letterSpacing: 1.5 }}>
          <span>PT AISIN INDONESIA</span>
          <span style={{ color: palette.glow }}>2027</span>
        </div>
        <div style={{ color: palette.glow, fontSize: 22, fontWeight: 700, letterSpacing: 2, marginTop: 12 }}>
          {sanitizeCaption(scene.chapterLabel || "") || "RINGKASAN TAHUNAN"}
        </div>
        <div style={{ color: "#FFFFFF", fontSize: 50, fontWeight: 800, lineHeight: 1.08, marginTop: 4 }}>
          {sanitizeCaption(scene.title || "") || "245 HARI KERJA"}
        </div>
      </div>

      <div
        style={{
          backgroundColor: "#EBF3F7",
          borderRadius: 32,
          padding: 26,
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: 18,
        }}
      >
        {cards.map((card, idx) => {
          const delay = 8 + idx * 10;
          const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 16, stiffness: 150 } });
          return (
            <div
              key={`${card.label}-${idx}`}
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 22,
                padding: "24px 22px",
                minHeight: 164,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                opacity: safeInterpolate(frame, [delay, delay + 8], [0, 1]),
                transform: `translateY(${(1 - p) * 28}px) scale(${0.92 + p * 0.08})`,
              }}
            >
              <div style={{ fontSize: 58, fontWeight: 800, lineHeight: 1, color: card.accent || palette.primary }}>
                {sanitizeCaption(card.value)}
              </div>
              <div style={{ fontSize: 21, fontWeight: 700, letterSpacing: 1.2, color: "#0F172A" }}>
                {sanitizeCaption(card.label)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const MonthlyBarStage: React.FC<{ scene: SmartSceneItem; fps: number }> = ({ scene, fps }) => {
  const frame = useCurrentFrame();
  const palette = ACCENT_MAP[scene.accentVariant || "cyan"];
  const items = scene.monthlyBreakdown?.length ? scene.monthlyBreakdown : DEFAULT_MONTHLY_BREAKDOWN;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18, width: "100%" }}>
      <div style={{ color: palette.glow, fontSize: 22, fontWeight: 700, letterSpacing: 2 }}>
        {sanitizeCaption(scene.chapterLabel || "") || "DISTRIBUSI BULANAN"}
      </div>
      <div style={{ color: "#FFFFFF", fontSize: 42, fontWeight: 800 }}>
        HARI KERJA PER BULAN · 2027
      </div>
      <div
        style={{
          backgroundColor: "rgba(255,255,255,0.06)",
          borderRadius: 26,
          padding: 24,
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: 14,
        }}
      >
        {items.map((item, i) => {
          const p = spring({ frame: Math.max(0, frame - i * 4), fps, config: { damping: 180 } });
          const pct = Math.min(100, (item.days / 23) * 100);
          return (
            <div
              key={item.month}
              style={{
                backgroundColor: "rgba(15, 23, 42, 0.72)",
                border: "1px solid rgba(148, 163, 184, 0.25)",
                borderRadius: 16,
                padding: 16,
                opacity: p,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", color: "#CBD5E1", fontSize: 19, fontWeight: 700 }}>
                <span>{item.month}</span>
                {item.tag ? <span style={{ color: palette.glow }}>{item.tag}</span> : null}
              </div>
              <div style={{ color: "#FFFFFF", fontSize: 32, fontWeight: 800, marginTop: 6 }}>{item.days}</div>
              <div style={{ height: 7, backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 999, marginTop: 8, overflow: "hidden" }}>
                <div style={{ width: `${pct * p}%`, height: "100%", backgroundColor: palette.glow }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const SceneBody: React.FC<{ scene: SmartSceneItem; fps: number; durationInFrames: number }> = ({
  scene,
  fps,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const palette = ACCENT_MAP[scene.accentVariant || "cyan"];
  const arch = scene.archetype || scene.layoutType || "bullet-cards";
  const preset: CardAnimationPreset | undefined = scene.cardAnimation || scene.visualData?.cardAnimation;

  const title = sanitizeCaption(scene.title || "") || "PT AISIN INDONESIA 2027";
  const chapter = sanitizeCaption(scene.chapterLabel || "") || "KALENDER 2027";
  const bullets = Array.isArray(scene.bullets) ? scene.bullets.map((b) => sanitizeCaption(b)).filter(Boolean) : [];
  const caption = sanitizeCaption(scene.subtitle || scene.narration || "");
  const showCaption = frame >= 4 && caption.length > 0;

  const effectiveLayoutType =
    arch === "shift-matrix" ? "split-comparison" : scene.layoutType || "bullet-cards";

  const mergedVisualData: VisualData = {
    ...(scene.visualData || {}),
    cardAnimation: preset,
    cues: scene.cues || scene.visualData?.cues,
    calendarData: {
      totalDays: 365,
      holidays: 18,
      collectiveLeaves: 5,
      workingDays: 245,
      monthlyDays: DEFAULT_MONTHLY_BREAKDOWN.map((m) => m.days),
      highlights: [
        { month: 7, day: 3, label: "Family Day", tag: "FD" },
        { month: 9, label: "Stock Opname", tag: "SO" },
        { month: 12, label: "Stock Opname", tag: "SO" },
      ],
      shiftRules: scene.operationalCards?.map((c) => ({
        group: c.title,
        window: c.badge,
        note: c.detail,
      })),
      ...(scene.calendarData || {}),
      ...(scene.visualData?.calendarData || {}),
    },
    monthlyDays:
      scene.visualData?.monthlyDays ||
      scene.calendarData?.monthlyDays ||
      scene.monthlyBreakdown?.map((m) => m.days),
    metrics:
      scene.visualData?.metrics ||
      scene.kpiCards?.map((k) => ({ label: k.label, value: Number(k.value) || 0 })),
    enableConveyor:
      scene.visualData?.enableConveyor ??
      (arch === "hero-kinetic" || arch === "closing-thesis"),
  };

  return (
    <AbsoluteFill style={{ padding: "72px 44px 128px 44px", justifyContent: "space-between", overflow: "hidden" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 18, flex: 1, minHeight: 0, overflow: "hidden" }}>
        {arch === "kpi-stagger" ? (
          <ClaudeMetricCardGrid scene={scene} fps={fps} />
        ) : arch === "bar-race" ? (
          <MonthlyBarStage scene={scene} fps={fps} />
        ) : (
          <>
            <div style={{ color: palette.glow, fontSize: 22, fontWeight: 700, letterSpacing: 2 }}>{chapter}</div>
            <div style={{ color: "#FFFFFF", fontSize: 48, fontWeight: 800, lineHeight: 1.08 }}>{title}</div>
            <VisualStage
              layoutType={effectiveLayoutType}
              theme="dark-glass"
              accentColor={scene.accentColor || palette.glow}
              cardAnimation={preset}
              imageUrl={scene.imageUrl}
              videoUrl={scene.videoUrl}
              mediaFile={scene.mediaFile}
              visualData={mergedVisualData}
              sceneDurationInFrames={durationInFrames}
            />
            {bullets.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {bullets.map((b, idx) => (
                  <div key={idx} style={{ color: "#E2E8F0", fontSize: 24, fontWeight: 600 }}>
                    - {b}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {showCaption && (
        <div
          style={{
            marginTop: 16,
            flexShrink: 0,
            backgroundColor: "rgba(2, 6, 23, 0.88)",
            border: "1px solid rgba(148, 163, 184, 0.3)",
            borderRadius: 18,
            padding: "16px 22px",
            color: "#F8FAFC",
            fontSize: 25,
            fontWeight: 600,
            lineHeight: 1.35,
          }}
        >
          {caption}
        </div>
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
    const dur = scene.durationInFrames ?? Math.max(30, Math.round((scene.durationInSeconds ?? 15) * fps));
    const from = scene.startFrame ?? cursor;
    cursor = from + dur;
    return { scene, from, dur, key: scene.id ?? idx };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, fontFamily: "Inter, system-ui, sans-serif" }}>
      {audioFile && <Audio src={staticFile(audioFile)} />}
      {enableAmbientBed && ambientAudioFile && (
        <Loop durationInFrames={fps * 12}>
          <Audio src={staticFile(ambientAudioFile)} volume={0.12} />
        </Loop>
      )}
      {timedScenes.map(({ scene, from, dur, key }) => (
        <Sequence key={key} from={from} durationInFrames={dur}>
          <SceneBody scene={scene} fps={fps} durationInFrames={dur} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
