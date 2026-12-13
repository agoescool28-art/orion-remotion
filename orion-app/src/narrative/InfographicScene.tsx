import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import {
  BeforeAfterBars,
  ChapterColorWipe,
  DotMatrixComparison,
  MetricCardGrid,
  NumberRing,
  ProgressiveList,
  type BeforeAfterBar,
  type MetricCard,
  type ProgressiveListItem,
} from "./InfographicModules";

type BaseScene = {
  eyebrow: string;
  title: string;
  takeaway: string;
  accent?: string;
};

export type InfographicSceneData =
  | (BaseScene & {
      kind: "number";
      value: number;
      max?: number;
      suffix?: string;
      metricLabel: string;
    })
  | (BaseScene & {
      kind: "list";
      items: ProgressiveListItem[];
    })
  | (BaseScene & {
      kind: "comparison";
      before: number;
      after: number;
      beforeLabel?: string;
      afterLabel?: string;
    })
  | (BaseScene & {
      kind: "metrics";
      metrics: MetricCard[];
      columns?: 2 | 3;
    })
  | (BaseScene & {
      kind: "bars";
      rows: BeforeAfterBar[];
      maxValue?: number;
    });

export type InfographicSceneProps = {
  scene: InfographicSceneData;
  chapterWipe?: boolean;
};

const C = {
  background: "#081521",
  panel: "#102333",
  white: "#F6F4ED",
  muted: "#A8B5BE",
  gold: "#E9BD54",
};

export const InfographicScene: React.FC<InfographicSceneProps> = ({
  scene,
  chapterWipe = false,
}) => {
  const frame = useCurrentFrame();
  const accent = scene.accent ?? C.gold;
  const titleProgress = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{
      background: C.background,
      color: C.white,
      fontFamily: "Arial, Helvetica, sans-serif",
      padding: "90px 66px 100px",
      overflow: "hidden",
    }}>
      <AbsoluteFill style={{
        opacity: 0.14,
        backgroundImage: "linear-gradient(rgba(255,255,255,.11) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.11) 1px, transparent 1px)",
        backgroundSize: "44px 44px",
      }} />
      <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ color: accent, fontSize: 19, fontWeight: 900, letterSpacing: 5, opacity: titleProgress }}>
          {scene.eyebrow}
        </div>
        <div style={{
          marginTop: 22,
          fontSize: scene.title.length > 22 ? 58 : 72,
          lineHeight: 0.98,
          fontWeight: 950,
          letterSpacing: -2,
          maxWidth: 900,
          opacity: titleProgress,
          transform: `translateY(${(1 - titleProgress) * 30}px)`,
        }}>
          {scene.title}
        </div>
        <div style={{
          marginTop: 28,
          height: 5,
          width: 190,
          background: accent,
          transform: `scaleX(${titleProgress})`,
          transformOrigin: "left",
        }} />

        <div style={{
          position: "relative",
          flex: 1,
          minHeight: 0,
          marginTop: 46,
          marginBottom: 32,
          padding: "34px 28px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: C.panel,
          border: "1px solid rgba(255,255,255,.15)",
          boxShadow: "0 28px 70px rgba(0,0,0,.24)",
        }}>
          {scene.kind === "number" ? (
            <NumberRing
              value={scene.value}
              max={scene.max}
              suffix={scene.suffix}
              label={scene.metricLabel}
              accent={accent}
            />
          ) : null}
          {scene.kind === "list" ? (
            <ProgressiveList items={scene.items} accent={accent} />
          ) : null}
          {scene.kind === "comparison" ? (
            <DotMatrixComparison
              before={scene.before}
              after={scene.after}
              beforeLabel={scene.beforeLabel}
              afterLabel={scene.afterLabel}
              accentAfter={accent}
            />
          ) : null}
          {scene.kind === "metrics" ? (
            <MetricCardGrid metrics={scene.metrics} columns={scene.columns} accent={accent} />
          ) : null}
          {scene.kind === "bars" ? (
            <BeforeAfterBars rows={scene.rows} maxValue={scene.maxValue} afterColor={accent} />
          ) : null}
        </div>

        <div style={{
          padding: "24px 26px",
          borderLeft: `8px solid ${accent}`,
          background: "rgba(255,255,255,.055)",
          color: C.white,
          fontSize: 26,
          lineHeight: 1.2,
          fontWeight: 800,
        }}>
          {scene.takeaway}
        </div>
        <div style={{
          marginTop: 24,
          display: "flex",
          justifyContent: "space-between",
          color: C.muted,
          fontSize: 15,
          fontWeight: 800,
          letterSpacing: 3,
        }}>
          <span>ORION V9 / ADAPTIVE INFOGRAPHIC</span>
          <span>{scene.kind.toUpperCase()}</span>
        </div>
      </div>
      {chapterWipe ? (
        <ChapterColorWipe color={accent} label={scene.eyebrow} startFrame={0} durationFrames={20} />
      ) : null}
    </AbsoluteFill>
  );
};
