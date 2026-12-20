import React from "react";
import {
  Img,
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
  checked?: boolean;
  month?: number;
}

export interface VisualData {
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
  highlightStat?: string;
  metrics?: { label: string; value: number; unit?: string }[];
  activeMonth?: number;
  calloutDates?: string[];
  monthlyDays?: number[];
  beats?: { atSec: number; focus: string }[];
}

interface VisualStageProps {
  layoutType: string;
  theme?: "editorial-paper" | "dark-glass";
  accentColor: string;
  imageUrl?: string;
  videoUrl?: string;
  mediaFile?: string;
  visualData?: VisualData;
  sceneDurationInFrames: number;
}

const MONTHS = [
  "JAN", "FEB", "MAR", "APR", "MEI", "JUN",
  "JUL", "AGU", "SEP", "OKT", "NOV", "DES",
];

const isVideoAsset = (src?: string) =>
  Boolean(src && /\.(mp4|webm|mov)(\?.*)?$/i.test(src));

const safeStaticFile = (file?: string) => {
  const trimmed = (file || "").trim().replace(/^\/+/, "");
  if (!trimmed) return undefined;
  try {
    return staticFile(trimmed);
  } catch {
    return undefined;
  }
};

export const VisualStage: React.FC<VisualStageProps> = ({
  layoutType,
  theme = "dark-glass",
  accentColor,
  imageUrl,
  videoUrl,
  mediaFile,
  visualData,
  sceneDurationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedMedia = safeStaticFile(mediaFile);
  const resolvedVideo =
    videoUrl || (isVideoAsset(mediaFile) ? resolvedMedia : undefined);
  const resolvedImage =
    imageUrl || (!isVideoAsset(mediaFile) ? resolvedMedia : undefined);

  const isPaper = theme === "editorial-paper";
  const cardBg = isPaper ? "#FFFFFF" : "rgba(15, 23, 42, 0.86)";
  const textColor = isPaper ? "#0F172A" : "#F8FAFC";
  const subTextColor = isPaper ? "#475569" : "#CBD5E1";
  const borderStyle = isPaper
    ? "3px solid #0F172A"
    : "1.5px solid rgba(255, 255, 255, 0.16)";
  const shadowStyle = isPaper
    ? "8px 8px 0px #0F172A"
    : "0 18px 40px rgba(0, 0, 0, 0.45)";

  const currentSec = frame / Math.max(1, fps);
  const activeBeat = visualData?.beats
    ?.slice()
    .reverse()
    .find((b) => currentSec >= b.atSec);

  const mediaScale = interpolate(
    frame,
    [0, Math.max(1, sceneDurationInFrames)],
    [1.02, 1.12],
    { extrapolateRight: "clamp" }
  );

  const renderBackdropStage = (children: React.ReactNode) => (
    <div
      style={{
        width: "100%",
        minHeight: 1080,
        borderRadius: 28,
        overflow: "hidden",
        position: "relative",
        border: borderStyle,
        boxShadow: shadowStyle,
        background: isPaper ? "#F8FAFC" : "#0B1222",
        padding: 32,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {(resolvedVideo || resolvedImage) && (
        <div style={{ position: "absolute", inset: 0, opacity: 0.22 }}>
          {resolvedVideo ? (
            <Video
              src={resolvedVideo}
              muted
              loop
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${mediaScale})`,
              }}
            />
          ) : (
            <Img
              src={resolvedImage!}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${mediaScale})`,
              }}
            />
          )}
        </div>
      )}
      <div style={{ position: "relative", zIndex: 2, height: "100%", display: "flex", flexDirection: "column", gap: 24 }}>
        {children}
      </div>
    </div>
  );

  // 1. KPI + Dot-Matrix 365 Hari (mengisi tengah secara padat)
  if (layoutType === "metric-chart" && visualData?.metrics?.length) {
    const totalDots = 365;
    const filledDots = Math.round(
      interpolate(frame, [0, Math.min(sceneDurationInFrames, fps * 3)], [0, 245], {
        extrapolateRight: "clamp",
      })
    );

    return renderBackdropStage(
      <>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 20,
          }}
        >
          {visualData.metrics.map((m, idx) => {
            const p = spring({ frame: Math.max(0, frame - idx * 6), fps, config: { damping: 14 } });
            return (
              <div
                key={`${m.label}-${idx}`}
                style={{
                  background: cardBg,
                  border: borderStyle,
                  borderRadius: 22,
                  padding: "28px 26px",
                  opacity: p,
                  transform: `translateY(${(1 - p) * 18}px)`,
                }}
              >
                <div style={{ fontSize: 72, fontWeight: 900, color: accentColor, fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
                  {m.value}
                </div>
                <div style={{ fontSize: 28, fontWeight: 700, color: textColor, marginTop: 10 }}>
                  {m.label}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            background: cardBg,
            border: borderStyle,
            borderRadius: 22,
            padding: 26,
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: 28, fontWeight: 800, color: textColor }}>
              PETA 365 HARI • 245 EFEKTIF
            </span>
            <span style={{ fontSize: 24, fontWeight: 700, color: accentColor }}>
              {activeBeat?.focus || visualData.highlightStat || "2027"}
            </span>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(25, 1fr)",
              gap: 6,
              marginTop: 18,
            }}
          >
            {Array.from({ length: totalDots }).map((_, i) => (
              <div
                key={i}
                style={{
                  height: 12,
                  borderRadius: 4,
                  background: i < filledDots ? accentColor : "rgba(148,163,184,0.22)",
                }}
              />
            ))}
          </div>
        </div>
      </>
    );
  }

  // 2. Kalender & Grafik Bulanan (12 bulan + highlight aktif)
  if (layoutType === "cycle-loop" && visualData?.monthlyDays?.length === 12) {
    const maxVal = Math.max(...visualData.monthlyDays, 24);
    return renderBackdropStage(
      <>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 16,
          }}
        >
          {visualData.monthlyDays.map((days, idx) => {
            const monthNum = idx + 1;
            const isActive = visualData.activeMonth === monthNum;
            return (
              <div
                key={MONTHS[idx]}
                style={{
                  background: isActive ? accentColor : cardBg,
                  color: isActive ? "#0F172A" : textColor,
                  border: borderStyle,
                  borderRadius: 18,
                  padding: "18px 20px",
                }}
              >
                <div style={{ fontSize: 22, fontWeight: 800, opacity: 0.85 }}>{MONTHS[idx]}</div>
                <div style={{ fontSize: 44, fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>
                  {days}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            background: cardBg,
            border: borderStyle,
            borderRadius: 22,
            padding: 24,
            height: 300,
            display: "flex",
            alignItems: "flex-end",
            gap: 12,
          }}
        >
          {visualData.monthlyDays.map((days, idx) => {
            const isActive = visualData.activeMonth === idx + 1;
            const hPct = (days / maxVal) * 100;
            return (
              <div key={idx} style={{ flex: 1, height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 20, fontWeight: 800, color: textColor }}>{days}</span>
                <div
                  style={{
                    width: "100%",
                    height: `${hPct}%`,
                    borderRadius: 8,
                    background: isActive ? "#FACC15" : accentColor,
                  }}
                />
              </div>
            );
          })}
        </div>
      </>
    );
  }

  // 3. Split Shift / Aturan Operasional
  if (layoutType === "split-comparison" && visualData) {
    const left = visualData.leftSide;
    const right = visualData.rightSide;
    return renderBackdropStage(
      <div style={{ display: "flex", flexDirection: "column", gap: 22, height: "100%" }}>
        {[left, right].filter(Boolean).map((side, idx) => (
          <div
            key={idx}
            style={{
              flex: 1,
              background: cardBg,
              border: borderStyle,
              borderRadius: 24,
              padding: 30,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 16,
            }}
          >
            <div
              style={{
                alignSelf: "flex-start",
                background: side!.isPositive ? "#16A34A" : "#DC2626",
                color: "#FFFFFF",
                fontSize: 26,
                fontWeight: 900,
                padding: "8px 18px",
                borderRadius: 12,
              }}
            >
              {side!.label}
            </div>
            {side!.points.map((pt, i) => (
              <div key={i} style={{ fontSize: 36, fontWeight: 800, color: textColor, lineHeight: 1.25 }}>
                • {pt}
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  // 4. Default Steps / Kuartal & Callout Dates
  const steps = visualData?.steps || [];
  return renderBackdropStage(
    <>
      {visualData?.calloutDates?.length ? (
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {visualData.calloutDates.map((d, i) => (
            <span
              key={i}
              style={{
                background: accentColor,
                color: "#0F172A",
                fontWeight: 900,
                fontSize: 24,
                padding: "8px 18px",
                borderRadius: 999,
              }}
            >
              {d}
            </span>
          ))}
        </div>
      ) : null}
      <div style={{ display: "flex", flexDirection: "column", gap: 18, flex: 1 }}>
        {steps.map((step, index) => {
          const pop = spring({ frame: Math.max(0, frame - index * 8), fps, config: { damping: 13 } });
          return (
            <div
              key={index}
              style={{
                background: cardBg,
                border: borderStyle,
                borderRadius: 22,
                padding: "26px 28px",
                opacity: pop,
                transform: `translateY(${(1 - pop) * 20}px)`,
              }}
            >
              <div
                style={{
                  fontSize: 38,
                  fontWeight: 900,
                  color: textColor,
                  textDecoration: step.strike ? "line-through #DC2626 4px" : "none",
                }}
              >
                {step.title}
              </div>
              {step.detail && (
                <div style={{ fontSize: 28, fontWeight: 600, color: subTextColor, marginTop: 8 }}>
                  {step.detail}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
};
