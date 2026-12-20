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
  useVideoConfig
} from "remotion";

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
  layoutType?: string;
  archetype?: string;
  cameraMove?: string;
  accentVariant?: "cyan" | "amber" | "emerald" | "indigo";
  title?: string;
  subtitle?: string;
  bullets?: string[];
  kpiCards?: MetricCardItem[];
  monthlyBreakdown?: MonthlyBarItem[];
  operationalCards?: ShiftCardItem[];
}

export interface DynamicMotionVideoProps {
  title?: string;
  theme?: string;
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
  { month: "Mar", days: 21, tag: "SO" },
  { month: "Apr", days: 20 },
  { month: "May", days: 19 },
  { month: "Jun", days: 20, tag: "SO" },
  { month: "Jul", days: 21, tag: "FD" },
  { month: "Aug", days: 21 },
  { month: "Sep", days: 21, tag: "SO" },
  { month: "Oct", days: 21 },
  { month: "Nov", days: 21 },
  { month: "Dec", days: 21, tag: "SO" }
];

function safeInterpolate(
  frame: number,
  inputRange: number[],
  outputRange: number[]
) {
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
    extrapolateRight: "clamp"
  });
}

function sanitizeCaption(raw = "") {
  const s = String(raw ?? "");
  if (/^\s*[\{\[]\s*"(?:title|scenes)"/.test(s)) return "";
  return s
    .replace(/\{[\s\S]*?"(?:title|scenes|kpiCards|monthlyBreakdown|operationalCards)"[\s\S]*?\}/g, " ")
    .replace(/\b0\s+0\b/g, " ")
    .replace(/["{}\[\]]/g, " ")
    .replace(/,\s*\d+\s*\.?$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const ACCENT_MAP = {
  cyan: { primary: "#0284C7", glow: "#38BDF8", pillBg: "rgba(7, 29, 44, 0.78)" },
  amber: { primary: "#D97706", glow: "#FBBF24", pillBg: "rgba(38, 24, 6, 0.78)" },
  emerald: { primary: "#059669", glow: "#34D399", pillBg: "rgba(6, 34, 27, 0.78)" },
  indigo: { primary: "#4F46E5", glow: "#818CF8", pillBg: "rgba(18, 20, 48, 0.78)" }
};

const ClaudeMetricCardGrid: React.FC<{
  scene: SmartSceneItem;
  fps: number;
}> = ({ scene, fps }) => {
  const frame = useCurrentFrame();
  const palette = ACCENT_MAP[scene.accentVariant || "cyan"];
  const cards =
    scene.kpiCards && scene.kpiCards.length > 0
      ? scene.kpiCards
      : [
          { value: "365", label: "HARI" },
          { value: "18", label: "LIBUR" },
          { value: "5", label: "CUTI" },
          { value: "245", label: "HARI KERJA" }
        ];

  const headerP = spring({ frame, fps, config: { damping: 200, stiffness: 120 } });
  const pillStart = 12 + cards.length * 10;
  const pillP = spring({
    frame: Math.max(0, frame - pillStart),
    fps,
    config: { damping: 180, stiffness: 140 }
  });

  const safeTitle = sanitizeCaption(scene.title || "") || "365 HARI";
  const safeChapter = sanitizeCaption(scene.chapterLabel || "") || "CHAPTER 02";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 26, width: "100%" }}>
      <div style={{ opacity: headerP, transform: `translateY(${(1 - headerP) * -18}px)` }}>
        <div
          style={{
            height: 6,
            borderRadius: 999,
            backgroundColor: palette.glow,
            marginBottom: 18
          }}
        />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            color: "#E2E8F0",
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: 1.5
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
            marginTop: 18
          }}
        >
          {safeChapter}
        </div>
        <div
          style={{
            color: "#FFFFFF",
            fontSize: 54,
            fontWeight: 800,
            lineHeight: 1.08,
            marginTop: 6
          }}
        >
          {safeTitle}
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
          boxShadow: "0 24px 60px rgba(0,0,0,0.32)"
        }}
      >
        {cards.map((card, idx) => {
          const delay = 10 + idx * 11;
          const p = spring({
            frame: Math.max(0, frame - delay),
            fps,
            config: { damping: 16, stiffness: 150, mass: 0.85 }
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
                boxShadow: "0 10px 24px rgba(15, 23, 42, 0.08)"
              }}
            >
              <div
                style={{
                  fontSize: 62,
                  fontWeight: 800,
                  lineHeight: 1,
                  color: card.accent || palette.primary
                }}
              >
                {sanitizeCaption(card.value)}
              </div>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  letterSpacing: 1.4,
                  color: "#0F172A"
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
          transform: `translateY(${(1 - pillP) * 16}px)`
        }}
      >
        245 HARI KERJA EFEKTIF · KALENDER AII 2027
      </div>
    </div>
  );
};

const MonthlyBarStage: React.FC<{ scene: SmartSceneItem; fps: number }> = ({
  scene,
  fps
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
          letterSpacing: 2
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
          gap: 18
        }}
      >
        {items.map((item, i) => {
          const delay = i * 4;
          const p = spring({
            frame: Math.max(0, frame - delay),
            fps,
            config: { damping: 180 }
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
                opacity: p
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  color: "#CBD5E1",
                  fontSize: 20,
                  fontWeight: 700
                }}
              >
                <span>{item.month}</span>
                {item.tag ? <span style={{ color: palette.glow }}>{item.tag}</span> : null}
              </div>
              <div
                style={{
                  color: "#FFFFFF",
                  fontSize: 34,
                  fontWeight: 800,
                  marginTop: 8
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
                  overflow: "hidden"
                }}
              >
                <div
                  style={{
                    width: `${pct * p}%`,
                    height: "100%",
                    backgroundColor: palette.glow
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

const ShiftMatrixStage: React.FC<{ scene: SmartSceneItem; fps: number }> = ({
  scene,
  fps
}) => {
  const frame = useCurrentFrame();
  const palette = ACCENT_MAP[scene.accentVariant || "indigo"];
  const cards = scene.operationalCards || [
    { title: "SHIFT 1", detail: "07:15 – 16:00 WIB", badge: "PAGI" },
    { title: "SHIFT 2", detail: "16:00 – 00:30 WIB", badge: "SORE" },
    { title: "SHIFT 3", detail: "00:30 – 07:15 WIB", badge: "MALAM" }
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22, width: "100%" }}>
      <div
        style={{
          color: palette.glow,
          fontSize: 24,
          fontWeight: 700,
          letterSpacing: 2
        }}
      >
        PENGATURAN OPERASIONAL
      </div>
      <div style={{ color: "#FFFFFF", fontSize: 44, fontWeight: 800 }}>
        POLA SHIFT & WAKTU KERJA
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {cards.map((c, idx) => {
          const p = spring({
            frame: Math.max(0, frame - idx * 10),
            fps,
            config: { damping: 170 }
          });
          return (
            <div
              key={c.title}
              style={{
                backgroundColor: "#F8FAFC",
                color: "#0F172A",
                borderRadius: 24,
                padding: "26px 30px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                opacity: p,
                transform: `translateX(${(1 - p) * 28}px)`
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 800,
                    color: palette.primary
                  }}
                >
                  {sanitizeCaption(c.badge)}
                </div>
                <div style={{ fontSize: 34, fontWeight: 800 }}>{sanitizeCaption(c.title)}</div>
                <div style={{ fontSize: 24, color: "#475569", marginTop: 4 }}>
                  {sanitizeCaption(c.detail)}
                </div>
              </div>
              <div
                style={{
                  width: 14,
                  height: 74,
                  borderRadius: 999,
                  backgroundColor: palette.glow
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

const SceneBody: React.FC<{ scene: SmartSceneItem; fps: number }> = ({
  scene,
  fps
}) => {
  const frame = useCurrentFrame();
  const palette = ACCENT_MAP[scene.accentVariant || "cyan"];
  const arch = scene.archetype || scene.layoutType || "callout-split";

  const camScale =
    scene.cameraMove === "zoom-in-soft"
      ? safeInterpolate(frame, [0, 180], [1, 1.045])
      : scene.cameraMove === "breath-center"
      ? 1 + Math.sin(frame / 32) * 0.012
      : 1;

  const camX =
    scene.cameraMove === "pan-left-subtle"
      ? safeInterpolate(frame, [0, 180], [14, -14])
      : scene.cameraMove === "pan-right-subtle"
      ? safeInterpolate(frame, [0, 180], [-14, 14])
      : 0;

  const title = sanitizeCaption(scene.title || "") || "PT AISIN INDONESIA 2027";
  const chapter = sanitizeCaption(scene.chapterLabel || "") || "SMART AUTO";
  const bullets = Array.isArray(scene.bullets)
    ? scene.bullets.map((b) => sanitizeCaption(b)).filter(Boolean)
    : [];
  const caption = sanitizeCaption(scene.subtitle || "");
  const showCaption = frame >= 4 && caption.length > 0;

  return (
    <AbsoluteFill
      style={{
        padding: "86px 52px 170px 52px",
        justifyContent: "space-between",
        transform: `scale(${camScale}) translateX(${camX}px)`
      }}
    >
      <div>
        {arch === "kpi-stagger" ? (
          <ClaudeMetricCardGrid scene={scene} fps={fps} />
        ) : arch === "bar-race" ? (
          <MonthlyBarStage scene={scene} fps={fps} />
        ) : arch === "shift-matrix" ? (
          <ShiftMatrixStage scene={scene} fps={fps} />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div
              style={{
                color: palette.glow,
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: 2
              }}
            >
              {chapter}
            </div>
            <div
              style={{
                color: "#FFFFFF",
                fontSize: 58,
                fontWeight: 800,
                lineHeight: 1.12
              }}
            >
              {title}
            </div>
            {bullets.length > 0 ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                  marginTop: 12
                }}
              >
                {bullets.map((b, i) => {
                  const p = spring({
                    frame: Math.max(0, frame - i * 9),
                    fps,
                    config: { damping: 180 }
                  });
                  return (
                    <div
                      key={`${b}-${i}`}
                      style={{
                        backgroundColor: "rgba(255,255,255,0.08)",
                        borderLeft: `6px solid ${palette.glow}`,
                        borderRadius: 16,
                        padding: "20px 24px",
                        color: "#F8FAFC",
                        fontSize: 28,
                        opacity: p
                      }}
                    >
                      {b}
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        )}
      </div>

      {showCaption ? (
        <div
          style={{
            backgroundColor: "rgba(2, 6, 23, 0.82)",
            border: "1px solid rgba(148, 163, 184, 0.35)",
            borderRadius: 20,
            padding: "18px 24px",
            color: "#F8FAFC",
            fontSize: 26,
            lineHeight: 1.38
          }}
        >
          {caption}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const DynamicMotionVideo: React.FC<DynamicMotionVideoProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: configDuration } = useVideoConfig();
  const totalFrames = Math.max(
    180,
    Number(props.durationInFrames) || Number(configDuration) || 180
  );
  const audioFile = (props.audioFile || "").trim();
  const ambientAudioFile = (props.ambientAudioFile || "sfx/ambient_bed.wav").trim();
  const enableAmbientBed = Boolean(props.enableAmbientBed);
  const scenes = Array.isArray(props.scenes) ? props.scenes : [];

  const fadeInEnd = Math.min(30, Math.max(1, totalFrames - 1));
  const fadeOutStart = Math.max(fadeInEnd + 1, totalFrames - 45);
  const ambientVolume =
    totalFrames <= 2
      ? 0.11
      : safeInterpolate(
          frame,
          [0, fadeInEnd, fadeOutStart, totalFrames],
          [0, 0.11, 0.11, 0]
        );

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 20% 10%, #0E3A54 0%, #061420 65%, #030A11 100%)"
      }}
    >
      {audioFile ? <Audio src={staticFile(audioFile)} volume={1} /> : null}
      {enableAmbientBed && ambientVolume > 0 ? (
        <Loop durationInFrames={360}>
          <Audio src={staticFile(ambientAudioFile)} volume={ambientVolume} />
        </Loop>
      ) : null}

      {scenes.map((scene, idx) => {
        const from = Math.max(0, Math.round(scene.startFrame ?? idx * 180));
        const duration = Math.max(90, Math.round(scene.durationInFrames ?? 180));
        return (
          <Sequence key={scene.id ?? idx} from={from} durationInFrames={duration}>
            <SceneBody scene={scene} fps={fps} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
