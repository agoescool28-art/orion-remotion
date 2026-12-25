import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type VisualCueType =
  | "radar-pulse"
  | "node-mesh"
  | "shield-lock"
  | "audit-timeline"
  | "assembly-conveyor"
  | "kanban-board"
  | "takt-meter"
  | "growth-curve"
  | "funnel-flow"
  | "cycle-loop"
  | "andon-matrix"
  | "mifc-map";

export type SceneLayoutType =
  | "hero-statement"
  | "diagram-focus"
  | "split-compare"
  | "metric-grid";

export interface CompareColumn {
  label: string;
  points: string[];
}

export interface SmartBeat {
  id: string;
  startFrame?: number;
  endFrame?: number;
  durationInFrames: number;
  sceneLayout?: SceneLayoutType;
  accentColor?: string;
  badge?: string;
  kicker?: string;
  status?: string;
  headline?: string;
  title?: string;
  subheadline?: string;
  subtitle?: string;
  metric?: string;
  visualCue?: VisualCueType | string;
  cueLabels?: string[];
  mediaFile?: string;
  compareLeft?: CompareColumn;
  compareRight?: CompareColumn;
  highlights?: { label: string; value: string }[];
  opacityRange?: [number, number, number];
}

export const VisualCueGraphic: React.FC<{
  cue?: string;
  accentColor: string;
  cueLabels?: string[];
}> = ({ cue = "radar-pulse", accentColor, cueLabels }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const sweepDeg = (frame * 4.5) % 360;
  const ringScale = interpolate(frame % 45, [0, 45], [0.35, 1.15], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ringOpacity = interpolate(frame % 45, [0, 45], [0.75, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const normalizedLabels = Array.isArray(cueLabels)
    ? cueLabels.map((item) => item.toUpperCase())
    : [];
  const shouldForceMifc =
    cue === "mifc-map" ||
    (cue === "node-mesh" &&
      (normalizedLabels.includes("SUPP") ||
        normalizedLabels.includes("PLANT") ||
        normalizedLabels.includes("CUST")));

  if (shouldForceMifc) {
    const stationLabels =
      Array.isArray(cueLabels) && cueLabels.length >= 3
        ? cueLabels.slice(0, 3).map((item) => item.slice(0, 5).toUpperCase())
        : ["STAMP", "WELD", "ASSY"];
    const stationMeta = ["C/T 42s", "C/T 55s", "C/T 38s"];
    const truckX = interpolate(frame % 90, [0, 90], [26, 62], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const infoPulse = (frame % 60) / 60;
    const pulseLeftX = interpolate(infoPulse, [0, 1], [62, 30], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const pulseRightX = interpolate(infoPulse, [0, 1], [190, 158], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const leadDraw = spring({
      frame: Math.max(0, frame - 8),
      fps,
      config: { damping: 16, stiffness: 100 },
    });
    const ladderOffset = interpolate(leadDraw, [0, 1], [260, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <svg width={260} height={220} viewBox="0 0 220 220">
        <defs>
          <filter id="mifc-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect
          x={6}
          y={8}
          width={208}
          height={204}
          rx={10}
          fill="#070D19"
          stroke={accentColor}
          strokeOpacity={0.28}
          strokeWidth={1}
        />

        <rect
          x={62}
          y={18}
          width={96}
          height={28}
          rx={5}
          fill={`${accentColor}28`}
          stroke={accentColor}
          strokeWidth={1.4}
          filter="url(#mifc-glow)"
        />
        <text
          x={110}
          y={31}
          textAnchor="middle"
          fill="#F8FAFC"
          fontSize={6.8}
          fontWeight={900}
          letterSpacing={0.7}
        >
          KONTROL PPIC
        </text>
        <text
          x={110}
          y={40}
          textAnchor="middle"
          fill={accentColor}
          fontSize={4.8}
          fontWeight={800}
          letterSpacing={0.5}
        >
          MRP &amp; JADWAL HARIAN
        </text>

        <polyline
          points="62,32 32,32 37,50 27,55 32,78"
          fill="none"
          stroke={accentColor}
          strokeWidth={1.25}
          strokeDasharray="4 3"
          strokeDashoffset={-frame * 1.2}
        />
        <polyline
          points="190,78 195,55 185,50 190,32 158,32"
          fill="none"
          stroke="#38BDF8"
          strokeWidth={1.25}
          strokeDasharray="4 3"
          strokeDashoffset={-frame * 1.2}
        />
        <circle cx={pulseLeftX} cy={32} r={2.4} fill="#F8FAFC" />
        <circle cx={pulseRightX} cy={32} r={2.4} fill="#38BDF8" />

        <line
          x1={110}
          y1={46}
          x2={110}
          y2={86}
          stroke={accentColor}
          strokeOpacity={0.65}
          strokeWidth={1}
          strokeDasharray="3 3"
          strokeDashoffset={-frame * 0.9}
        />

        <polygon
          points="12,92 21,82 30,92 39,82 48,92 48,120 12,120"
          fill="#0F172A"
          stroke={accentColor}
          strokeWidth={1.25}
        />
        <text
          x={30}
          y={110}
          textAnchor="middle"
          fill="#F8FAFC"
          fontSize={5.8}
          fontWeight={900}
        >
          SUPP
        </text>

        <polygon
          points="172,92 181,82 190,92 199,82 208,92 208,120 172,120"
          fill="#0F172A"
          stroke="#38BDF8"
          strokeWidth={1.25}
        />
        <text
          x={190}
          y={110}
          textAnchor="middle"
          fill="#F8FAFC"
          fontSize={5.8}
          fontWeight={900}
        >
          CUST
        </text>

        <g transform={`translate(${truckX}, 64)`}>
          <rect x={0} y={0} width={14} height={8} rx={1.5} fill={accentColor} />
          <rect x={14} y={2.5} width={5} height={5.5} rx={1} fill="#F8FAFC" />
          <circle cx={4} cy={9.5} r={2} fill="#F8FAFC" />
          <circle cx={15} cy={9.5} r={2} fill="#F8FAFC" />
        </g>

        {[60, 96, 132].map((x, idx) => {
          const pop = spring({
            frame: Math.max(0, frame - idx * 4),
            fps,
            config: { damping: 14, stiffness: 135 },
          });
          return (
            <g key={`${stationLabels[idx]}-${idx}`} opacity={pop}>
              <rect
                x={x}
                y={88}
                width={28}
                height={34}
                rx={3.5}
                fill="#0F172A"
                stroke={accentColor}
                strokeWidth={1.3}
              />
              <rect
                x={x}
                y={88}
                width={28}
                height={10}
                rx={2}
                fill={`${accentColor}38`}
              />
              <text
                x={x + 14}
                y={95.5}
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize={5.2}
                fontWeight={900}
              >
                {stationLabels[idx]}
              </text>
              <text
                x={x + 14}
                y={112}
                textAnchor="middle"
                fill="#CBD5E1"
                fontSize={4.6}
                fontWeight={700}
              >
                {stationMeta[idx]}
              </text>

              {idx < 2 && (
                <>
                  <line
                    x1={x + 28}
                    y1={96}
                    x2={x + 36}
                    y2={96}
                    stroke="#F8FAFC"
                    strokeWidth={2}
                    strokeDasharray="3 2"
                    strokeDashoffset={-frame * 0.8}
                  />
                  <g transform={`translate(${x + 32}, 119)`}>
                    <polygon
                      points="0,-11 6,2 -6,2"
                      fill="#F59E0B"
                      opacity={0.72 + 0.28 * Math.sin(frame * 0.16 + idx * 2)}
                    />
                    <text
                      y={0.6}
                      textAnchor="middle"
                      fill="#0B0F17"
                      fontSize={4.8}
                      fontWeight={900}
                    >
                      I
                    </text>
                  </g>
                </>
              )}
            </g>
          );
        })}

        <line
          x1={160}
          y1={105}
          x2={172}
          y2={105}
          stroke="#F8FAFC"
          strokeWidth={1.6}
          strokeDasharray="3 2"
          strokeDashoffset={-frame * 0.8}
        />

        <polyline
          points="14,152 60,152 60,170 88,170 88,152 96,152 96,170 124,170 124,152 132,152 132,170 160,170 160,152 206,152"
          fill="none"
          stroke={accentColor}
          strokeWidth={1.7}
          strokeDasharray={260}
          strokeDashoffset={ladderOffset}
        />
        <text
          x={74}
          y={163}
          textAnchor="middle"
          fill="#F8FAFC"
          fontSize={4.5}
          fontWeight={800}
        >
          42s
        </text>
        <text
          x={110}
          y={163}
          textAnchor="middle"
          fill="#F8FAFC"
          fontSize={4.5}
          fontWeight={800}
        >
          55s
        </text>
        <text
          x={146}
          y={163}
          textAnchor="middle"
          fill="#F8FAFC"
          fontSize={4.5}
          fontWeight={800}
        >
          38s
        </text>
        <text
          x={110}
          y={189}
          textAnchor="middle"
          fill={accentColor}
          fontSize={6.2}
