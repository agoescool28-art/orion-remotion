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
import { CardAnimationPreset, VisualData, VisualStage } from "./VisualStage";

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
  if (inputRange.length < 2 || outputRange.length < 2) {
    return outputRange[0] ?? 0;
  }
  const x: number[] = [Number(inputRange[0]) || 0];
  const y: number[] = [Number(outputRange[0]) ?? 0];
  for (let i = 1; i < inputRange.length; i++) {
    const prev = x[x.length - 1];
    const nextRaw = Number(inputRange[i]);
    const next = Number.isFinite(nextRaw) && nextRaw > prev ? nextRaw : prev + 1;
    x.push(next);
    y.push(Number(outputRange[i] ?? outputRange[outputRange.length - 1] ?? 0));
  }
  return interpolate(frame, x, y, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

function sanitizeCaption(raw = "") {
  const s = String(raw ?? "");
  if (/^\s*[\{\[]\s*"(?:title|scenes)"/.test(s)) return "";
  return s
    .replace(
      /\{[\s\S]*?"(?:title|scenes|kpiCards|monthlyBreakdown|operationalCards)"[\s\S]*?\}/g,
      " "
    )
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

const ClaudeMetricCardGrid: React.FC<{ scene: SmartSceneItem; fps: number }> = ({
  scene,
  fps,
}) => {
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
  const pillStart = 12 + cards.length * 10;
  const pillP = spring({
    frame: Math.max(0, frame - pillStart),
    fps,
    config: { damping: 180, stiffness: 140 },
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 26, width: "100%" }}>
      <div
        style={{
          opacity: headerP,
          transform: `translateY(${(1 - headerP) * -18}px)`,
        }}
      >
        <div
          style={{
            height: 6,
            borderRadius: 999,
            backgroundColor: palette.glow,
            marginBottom: 18,
          }}
        />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            color: "#E2E8F0",
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: 1.5,
          }}
        >
          <span>PT AISIN INDONESIA</span>
          <span style={{ color: palette.glow }}>2027</span>
        </div>
        <div
          style={{
            color: palette.glow,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 2,
            marginTop: 18,
          }}
        >
          {sanitizeCaption(scene.chapterLabel || "") || "RINGKASAN TAHUNAN"}
        </div>
        <div
          style={{
            color: "#FFFFFF",
            fontSize: 54,
            fontWeight: 800,
            lineHeight: 1.08,
            marginTop: 6,
          }}
        >
          {sanitizeCaption(scene.title || "") || "245 HARI KERJA"}
        </div>
      </div>

      <div
        style={{
          backgroundColor: "#EBF3F7",
          borderRadius: 36,
          padding: 30,
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: 22,
          boxShadow: "0 24px 60px rgba(0,0,0,0.32)",
        }}
      >
        {cards.map((card, idx) => {
          const delay = 10 + idx * 11;
          const p = spring({
            frame: Math.max(0, frame - delay),
            fps,
            config: { damping: 16, stiffness: 150, mass: 0.85 },
          });
          return (
            <div
              key={`${card.label}-${idx}`}
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 24,
                padding: "28px 26px",
                minHeight: 180,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                opacity: safeInterpolate(frame, [delay, delay + 8], [0, 1]),
                transform: `translateY(${(1 - p) * 34}px) scale(${0.92 + p * 0.08})`,
                boxShadow: "0 10px 24px rgba(15, 23, 42, 0.08)",
              }}
            >
              <div
                style={{
                  fontSize: 62,
                  fontWeight: 800,
                  lineHeight: 1,
                  color: card.accent || palette.primary,
                }}
              >
                {sanitizeCaption(card.value)}
              </div>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  letterSpacing: 1.4,
                  color: "#0F172A",
                }}
              >
                {sanitizeCaption(card.label)}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          border: `2px solid ${palette.glow}88`,
          backgroundColor: palette.pillBg,
          borderRadius: 24,
          padding: "22px 28px",
          color: "#F8FAFC",
          fontSize: 28,
          fontWeight: 700,
          opacity: pillP,
          transform: `translateY(${(1 - pillP) * 16}px)`,
        }}
      >
        245 HARI KERJA EFEKTIF · KALENDER AII 2027
      </div>
    </div>
  );
};

const MonthlyBarStage: React.FC<{ scene: SmartSceneItem; fps: number }> = ({
  scene,
  fps,
}) => {
  const frame = useCurrentFrame();
  const palette = ACCENT_MAP[scene.accentVariant || "cyan"];
  const items =
    scene.monthlyBreakdown && scene.monthlyBreakdown.length > 0
      ? scene.monthlyBreakdown
      : DEFAULT_MONTHLY_BREAKDOWN;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22, width: "100%" }}>
      <div
        style={{
          color: palette.glow,
          fontSize: 24,
          fontWeight: 700,
          letterSpacing: 2,
        }}
      >
        {sanitizeCaption(scene.chapterLabel || "") || "DISTRIBUSI BULANAN"}
      </div>
      <div style={{ color: "#FFFFFF", fontSize: 44, fontWeight: 800 }}>
        HARI KERJA PER BULAN · 2027
      </div>
      <div
        style={{
          backgroundColor: "rgba(255,255,255,0.06)",
          borderRadius: 28,
          padding: 28,
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: 18,
        }}
      >
        {items.map((item, i) => {
          const p = spring({
            frame: Math.max(0, frame - i * 4),
            fps,
            config: { damping: 180 },
          });
          const pct = Math.min(100, (item.days / 23) * 100);
          return (
            <div
              key={item.month}
              style={{
                backgroundColor: "rgba(15, 23, 42, 0.72)",
                border: "1px solid rgba(148, 163, 184, 0.25)",
                borderRadius: 18,
                padding: 18,
                opacity: p,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  color: "#CBD5E1",
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                <span>{item.month}</span>
                {item.tag ? (
                  <span style={{ color: palette.glow }}>{item.tag}</span>
                ) : null}
              </div>
              <div
                style={{
                  color: "#FFFFFF",
                  fontSize: 34,
                  fontWeight: 800,
                  marginTop: 8,
                }}
              >
                {item.days}
              </div>
              <div
                style={{
                  height: 8,
                  backgroundColor: "rgba(255,255,255,0.12)",
                  borderRadius: 999,
                  marginTop: 10,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${pct * p}%`,
                    height: "100%",
                    backgroundColor: palette.glow,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const SceneBody: React.FC<{
  scene: SmartSceneItem;
  fps: number;
  durationInFrames: number;
}> = ({ scene, fps, durationInFrames }) => {
  const frame = useCurrentFrame();
  const palette = ACCENT_MAP[scene.accentVariant || "cyan"];
  const arch = scene.archetype || scene.layoutType || "bullet-cards";
  const preset: CardAnimationPreset | undefined =
    scene.cardAnimation || scene.visualData?.cardAnimation;

  const title = sanitizeCaption(scene.title || "") || "PT AISIN INDONESIA 2027";
  const chapter = sanitizeCaption(scene.chapterLabel || "") || "KALENDER 2027";
  const bullets = Array.isArray(scene.bullets)
    ? scene.bullets.map((b) => sanitizeCaption(b)).filter(Boolean)
    : [];
  const caption = sanitizeCaption(scene.subtitle || scene.narration || "");
  const showCaption = frame >= 4 && caption.length > 0;

  const effectiveLayoutType =
    arch === "shift-matrix"
      ? "split-comparison"
      : scene.layoutType || "bullet-cards";

  const shiftFallbackVisualData: Partial<VisualData> =
    arch === "shift-matrix" &&
    !scene.visualData?.leftSide &&
    !scene.visualData?.rightSide &&
    scene.operationalCards?.length
      ? {
          leftSide: {
            label: scene.operationalCards[0]?.badge || "SHIFT 1–2",
            points: scene.operationalCards
              .slice(0, 2)
              .map((c) => `${c.title}: ${c.detail}`),
            isPositive: false,
          },
          rightSide: {
            label: scene.operationalCards[2]?.badge || "SHIFT 3 & OPNAME",
            points: scene.operationalCards
              .slice(2)
              .map((c) => `${c.title}: ${c.detail}`),
            isPositive: true,
          },
        }
      : {};

  const mergedVisualData: VisualData = {
    ...(scene.visualData || {}),
    ...shiftFallbackVisualData,
    cardAnimation: preset,
    monthlyDays:
      scene.visualData?.monthlyDays ||
      scene.monthlyBreakdown?.map((m) => m.days),
    metrics:
      scene.visualData?.metrics ||
      scene.kpiCards?.map((k) => ({
        label: k.label,
        value: Number(k.value) || 0,
      })),
  };

  return (
    <AbsoluteFill
      style={{
        padding: "76px 48px 136px 48px",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 20,
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
        }}
      >
        {arch === "kpi-stagger" ? (
          <ClaudeMetricCardGrid scene={scene} fps={fps} />
        ) : arch === "bar-race" ? (
          <MonthlyBarStage scene={scene} fps={fps} />
        ) : (
          <>
            <div
              style={{
                color: palette.glow,
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: 2,
              }}
            >
              {chapter}
            </div>
            <div
              style={{
                color: "#FFFFFF",
                fontSize: 52,
                fontWeight: 800,
                lineHeight: 1.08,
              }}
            >
              {title}
            </div>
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
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {bullets.map((b, idx) => (
                  <div
                    key={idx}
                    style={{ color: "#E2E8F0", fontSize: 26, fontWeight: 600 }}
                  >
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
            marginTop: 18,
            flexShrink: 0,
            backgroundColor: "rgba(2, 6, 23, 0.86)",
            border: "1px solid rgba(148, 163, 184, 0.3)",
            borderRadius: 20,
            padding: "18px 24px",
            color: "#F8FAFC",
            fontSize: 26,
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
    const dur =
      scene.durationInFrames ??
      Math.max(30, Math.round((scene.durationInSeconds ?? 15) * fps));
    const from = scene.startFrame ?? cursor;
    cursor = from + dur;
    return { scene, from, dur, key: scene.id ?? idx };
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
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
