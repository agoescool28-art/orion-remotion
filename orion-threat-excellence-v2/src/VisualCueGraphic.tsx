import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type VisualCueType = "radar-pulse" | "node-mesh" | "shield-lock";

export interface SmartBeat {
  id: string;
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
  badge?: string;
  kicker?: string;
  headline?: string;
  title?: string;
  subheadline?: string;
  subtitle?: string;
  metric?: string;
  visualCue?: VisualCueType | string;
  opacityRange?: [number, number, number]; // [minOpacity, maxOpacity, fadeFrames]
}

export const VisualCueGraphic: React.FC<{
  cue?: string;
  accentColor: string;
}> = ({ cue = "radar-pulse", accentColor }) => {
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

  if (cue === "node-mesh") {
    const nodes = [
      { cx: 52, cy: 56, label: "EP" },
      { cx: 168, cy: 48, label: "ID" },
      { cx: 110, cy: 158, label: "NET" },
      { cx: 110, cy: 96, label: "CORE" },
    ];
    return (
      <svg width={220} height={220} viewBox="0 0 220 220">
        {nodes.slice(0, 3).map((n, i) => (
          <line
            key={i}
            x1={n.cx}
            y1={n.cy}
            x2={110}
            y2={96}
            stroke={accentColor}
            strokeWidth={2}
            strokeDasharray="6 6"
            strokeDashoffset={-frame * 1.4}
            opacity={0.75}
          />
        ))}
        {nodes.map((n, i) => {
          const pop = spring({
            frame: Math.max(0, frame - i * 5),
            fps,
            config: { damping: 14, stiffness: 130 },
          });
          return (
            <g key={n.label} transform={`translate(${n.cx}, ${n.cy}) scale(${pop})`}>
              <circle r={i === 3 ? 24 : 18} fill="#0B1220" stroke={accentColor} strokeWidth={2.5} />
              <text
                textAnchor="middle"
                dy="5"
                fill="#F8FAFC"
                fontSize={i === 3 ? 11 : 10}
                fontWeight={800}
              >
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  if (cue === "shield-lock") {
    const lockPop = spring({
      frame: Math.max(0, frame - 8),
      fps,
      config: { damping: 13, stiffness: 150 },
    });
    return (
      <svg width={220} height={220} viewBox="0 0 220 220">
        <circle
          cx={110}
          cy={110}
          r={82}
          fill="none"
          stroke={accentColor}
          strokeWidth={1.5}
          strokeDasharray="8 8"
          transform={`rotate(${t * 24} 110 110)`}
          opacity={0.5}
        />
        <g transform={`translate(110 110) scale(${0.85 + 0.15 * lockPop}) translate(-110 -110)`}>
          <path
            d="M110 38 L168 62 V112 C168 150 142 174 110 186 C78 174 52 150 52 112 V62 Z"
            fill="rgba(56,189,248,0.12)"
            stroke={accentColor}
            strokeWidth={3}
          />
          <path
            d="M86 112 L103 129 L137 93"
            fill="none"
            stroke="#F8FAFC"
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={80}
            strokeDashoffset={interpolate(lockPop, [0, 1], [80, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          />
        </g>
      </svg>
    );
  }

  // Default: radar-pulse
  return (
    <svg width={220} height={220} viewBox="0 0 220 220">
      {[34, 62, 90].map((r) => (
        <circle key={r} cx={110} cy={110} r={r} fill="none" stroke={accentColor} strokeOpacity={0.28} strokeWidth={1.5} />
      ))}
      <circle
        cx={110}
        cy={110}
        r={84 * ringScale}
        fill="none"
        stroke={accentColor}
        strokeWidth={2.5}
        opacity={ringOpacity}
      />
      <line
        x1={110}
        y1={110}
        x2={110}
        y2={20}
        stroke={accentColor}
        strokeWidth={3}
        strokeLinecap="round"
        transform={`rotate(${sweepDeg} 110 110)`}
      />
      <circle cx={110} cy={110} r={6} fill={accentColor} />
    </svg>
  );
};
