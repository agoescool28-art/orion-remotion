import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const progressAt = (frame: number, start: number, duration: number) =>
  interpolate(frame, [start, start + Math.max(1, duration)], [0, 1], clamp);

const springAt = (frame: number, fps: number, delay: number) =>
  spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 14, stiffness: 135, mass: 0.55 },
  });

export type NumberRingProps = {
  value: number;
  max?: number;
  suffix?: string;
  label: string;
  startFrame?: number;
  durationFrames?: number;
  accent?: string;
  trackColor?: string;
  textColor?: string;
};

export const NumberRing: React.FC<NumberRingProps> = ({
  value,
  max = 100,
  suffix = "%",
  label,
  startFrame = 0,
  durationFrames = 36,
  accent = "#F2C230",
  trackColor = "rgba(255,255,255,.16)",
  textColor = "#FFFDF7",
}) => {
  const frame = useCurrentFrame();
  const p = progressAt(frame, startFrame, durationFrames);
  const amount = Math.max(0, Math.min(1, value / Math.max(1, max))) * p;
  const shown = Math.round(value * p);
  const radius = 132;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - amount);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
      <svg width={330} height={330} viewBox="0 0 330 330">
        <circle cx="165" cy="165" r={radius} fill="none" stroke={trackColor} strokeWidth="17" />
        <circle
          cx="165"
          cy="165"
          r={radius}
          fill="none"
          stroke={accent}
          strokeWidth="17"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 165 165)"
        />
        <circle cx="165" cy="165" r="106" fill="rgba(255,255,255,.035)" />
        <text x="165" y="178" textAnchor="middle" fill={textColor} fontSize="66" fontWeight="900">
          {shown}{suffix}
        </text>
      </svg>
      <div style={{ color: textColor, fontSize: 27, fontWeight: 800, letterSpacing: 1.5, textAlign: "center" }}>
        {label}
      </div>
    </div>
  );
};

export type ProgressiveListItem = {
  id: string;
  title: string;
  detail?: string;
  startFrame: number;
};

export type ProgressiveListProps = {
  items: ProgressiveListItem[];
  accent?: string;
  textColor?: string;
  mutedColor?: string;
  rowGap?: number;
};

export const ProgressiveList: React.FC<ProgressiveListProps> = ({
  items,
  accent = "#F2C230",
  textColor = "#FFFDF7",
  mutedColor = "rgba(255,255,255,.62)",
  rowGap = 24,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: rowGap, width: "100%" }}>
      {items.map((item, index) => {
        const p = springAt(frame, fps, item.startFrame);
        const visible = frame >= item.startFrame;
        return (
          <div
            key={item.id}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 22,
              opacity: visible ? p : 0,
              transform: `translateX(${(1 - p) * 54}px) scale(${0.96 + p * 0.04})`,
              padding: "22px 25px",
              borderLeft: `8px solid ${accent}`,
              background: "rgba(255,255,255,.055)",
            }}
          >
            <div style={{
              flex: "0 0 48px",
              height: 48,
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
              background: accent,
              color: "#171717",
              fontSize: 23,
              fontWeight: 950,
            }}>{String(index + 1).padStart(2, "0")}</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ color: textColor, fontSize: 30, lineHeight: 1.12, fontWeight: 900 }}>{item.title}</div>
              {item.detail ? (
                <div style={{ marginTop: 8, color: mutedColor, fontSize: 21, lineHeight: 1.25, fontWeight: 550 }}>{item.detail}</div>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export type DotMatrixComparisonProps = {
  before: number;
  after: number;
  totalDots?: number;
  beforeLabel?: string;
  afterLabel?: string;
  accentBefore?: string;
  accentAfter?: string;
  startFrame?: number;
  durationFrames?: number;
};

export const DotMatrixComparison: React.FC<DotMatrixComparisonProps> = ({
  before,
  after,
  totalDots = 100,
  beforeLabel = "SEBELUM",
  afterLabel = "SESUDAH",
  accentBefore = "#F08A65",
  accentAfter = "#A8D99A",
  startFrame = 0,
  durationFrames = 42,
}) => {
  const frame = useCurrentFrame();
  const p = progressAt(frame, startFrame, durationFrames);
  const countBefore = Math.round(Math.max(0, Math.min(100, before)) / 100 * totalDots);
  const countAfter = Math.round(Math.max(0, Math.min(100, after)) / 100 * totalDots);
  const dots = (count: number, color: string) =>
    Array.from({ length: totalDots }, (_, i) => (
      <circle
        key={i}
        cx={10 + (i % 10) * 18}
        cy={10 + Math.floor(i / 10) * 18}
        r="5.5"
        fill={i < Math.round(count * p) ? color : "rgba(255,255,255,.13)"}
      />
    ));

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 35, width: "100%" }}>
      <div>
        <div style={{ color: accentBefore, fontSize: 23, fontWeight: 900, letterSpacing: 2, marginBottom: 15 }}>{beforeLabel}</div>
        <svg viewBox="0 0 190 190" width="100%">
          {dots(countBefore, accentBefore)}
        </svg>
        <div style={{ color: "#FFFDF7", fontSize: 42, fontWeight: 950, marginTop: 12 }}>{Math.round(before * p)}%</div>
      </div>
      <div>
        <div style={{ color: accentAfter, fontSize: 23, fontWeight: 900, letterSpacing: 2, marginBottom: 15 }}>{afterLabel}</div>
        <svg viewBox="0 0 190 190" width="100%">
          {dots(countAfter, accentAfter)}
        </svg>
        <div style={{ color: "#FFFDF7", fontSize: 42, fontWeight: 950, marginTop: 12 }}>{Math.round(after * p)}%</div>
      </div>
    </div>
  );
};

export type MetricCard = {
  id: string;
  value: string;
  label: string;
  detail?: string;
};

export type MetricCardGridProps = {
  metrics: MetricCard[];
  columns?: 2 | 3;
  accent?: string;
  startFrame?: number;
  textColor?: string;
};

export const MetricCardGrid: React.FC<MetricCardGridProps> = ({
  metrics,
  columns = 2,
  accent = "#F2C230",
  startFrame = 0,
  textColor = "#FFFDF7",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gap: 18, width: "100%" }}>
      {metrics.map((metric, index) => {
        const p = springAt(frame, fps, startFrame + index * 7);
        return (
          <div key={metric.id} style={{
            minHeight: 190,
            padding: "24px 22px",
            background: "rgba(255,255,255,.07)",
            border: "1px solid rgba(255,255,255,.16)",
            borderTop: `7px solid ${accent}`,
            opacity: p,
            transform: `translateY(${(1 - p) * 38}px) scale(${0.94 + p * 0.06})`,
          }}>
            <div style={{ color: accent, fontSize: 46, lineHeight: 1, fontWeight: 950 }}>{metric.value}</div>
            <div style={{ color: textColor, fontSize: 23, lineHeight: 1.15, fontWeight: 850, marginTop: 15 }}>{metric.label}</div>
            {metric.detail ? <div style={{ color: "rgba(255,255,255,.62)", fontSize: 17, lineHeight: 1.2, marginTop: 8 }}>{metric.detail}</div> : null}
          </div>
        );
      })}
    </div>
  );
};

export type BeforeAfterBar = {
  label: string;
  before: number;
  after: number;
  unit?: string;
};

export type BeforeAfterBarsProps = {
  rows: BeforeAfterBar[];
  maxValue?: number;
  beforeColor?: string;
  afterColor?: string;
  startFrame?: number;
  rowDurationFrames?: number;
};

export const BeforeAfterBars: React.FC<BeforeAfterBarsProps> = ({
  rows,
  maxValue,
  beforeColor = "#F08A65",
  afterColor = "#A8D99A",
  startFrame = 0,
  rowDurationFrames = 34,
}) => {
  const frame = useCurrentFrame();
  const max = maxValue ?? Math.max(1, rows.reduce((largest, row) => Math.max(largest, row.before, row.after), 0));
  const widthAt = (value: number, start: number) =>
    interpolate(progressAt(frame, start, rowDurationFrames), [0, 1], [0, Math.max(0, value / max) * 100], clamp);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 27, width: "100%" }}>
      {rows.map((row, index) => {
        const rowStart = startFrame + index * 9;
        return (
          <div key={row.label}>
            <div style={{ color: "#FFFDF7", fontSize: 23, fontWeight: 850, marginBottom: 12 }}>{row.label}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 82, color: beforeColor, fontSize: 16, fontWeight: 900 }}>AWAL</div>
                <div style={{ flex: 1, height: 17, background: "rgba(255,255,255,.12)", overflow: "hidden" }}>
                  <div style={{ width: `${widthAt(row.before, rowStart)}%`, height: "100%", background: beforeColor }} />
                </div>
                <div style={{ width: 75, color: "#FFFDF7", textAlign: "right", fontSize: 17, fontWeight: 800 }}>{row.before}{row.unit ?? ""}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 82, color: afterColor, fontSize: 16, fontWeight: 900 }}>AKHIR</div>
                <div style={{ flex: 1, height: 17, background: "rgba(255,255,255,.12)", overflow: "hidden" }}>
                  <div style={{ width: `${widthAt(row.after, rowStart + 5)}%`, height: "100%", background: afterColor }} />
                </div>
                <div style={{ width: 75, color: "#FFFDF7", textAlign: "right", fontSize: 17, fontWeight: 800 }}>{row.after}{row.unit ?? ""}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export type ChapterColorWipeProps = {
  color: string;
  label: string;
  startFrame?: number;
  durationFrames?: number;
  textColor?: string;
};

export const ChapterColorWipe: React.FC<ChapterColorWipeProps> = ({
  color,
  label,
  startFrame = 0,
  durationFrames = 24,
  textColor = "#171717",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = springAt(frame, fps, startFrame);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", overflow: "hidden", pointerEvents: "none" }}>
      <div style={{
        position: "absolute",
        inset: 0,
        background: color,
        clipPath: `inset(0 ${(1 - progressAt(frame, startFrame, durationFrames)) * 100}% 0 0)`,
      }} />
      <div style={{
        position: "relative",
        color: textColor,
        fontSize: 58,
        lineHeight: 1,
        fontWeight: 950,
        letterSpacing: 3,
        opacity: p,
        transform: `translateY(${(1 - p) * 34}px)`,
      }}>{label}</div>
    </AbsoluteFill>
  );
};
