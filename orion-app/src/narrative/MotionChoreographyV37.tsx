import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

type CueMode = "activity" | "knowledge" | "reading" | "closing";

type NarrativeMotionCueProps = {
  mode: CueMode;
  accent?: string;
  delay?: number;
};

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const ROUTES: Record<CueMode, { path: string; points: [number, number][] }> = {
  activity: {
    path: "M250 1390 C370 1240 430 1080 560 930 M250 1390 C470 1240 650 1080 835 930 M250 1390 C420 1390 470 1260 560 1120",
    points: [[250, 1390], [560, 930], [835, 930], [560, 1120]],
  },
  knowledge: {
    path: "M540 880 C480 1010 430 1110 350 1210 M540 880 C650 1010 760 1110 850 1210 M540 880 C470 1110 430 1290 350 1420 M540 880 C680 1110 770 1290 850 1420",
    points: [[540, 880], [350, 1210], [850, 1210], [350, 1420], [850, 1420]],
  },
  reading: {
    path: "M540 920 C650 940 740 1010 820 1100",
    points: [[540, 920], [820, 1100]],
  },
  closing: {
    path: "M540 1020 C440 1120 360 1220 270 1320 M540 1020 C640 1120 720 1220 810 1320",
    points: [[540, 1020], [270, 1320], [810, 1320]],
  },
};

export const NarrativeMotionCue: React.FC<NarrativeMotionCueProps> = ({
  mode,
  accent = "#D8B878",
  delay = 20,
}) => {
  const frame = useCurrentFrame();
  const route = ROUTES[mode];
  const progress = interpolate(frame, [delay, delay + 42], [0, 1], clamp);
  const pulse = 0.55 + Math.sin(Math.max(0, frame - delay) * 0.18) * 0.2;
  const segment = Math.min(
    route.points.length - 2,
    Math.floor(progress * (route.points.length - 1)),
  );
  const segmentProgress = progress >= 1 ? 1 : progress * (route.points.length - 1) - segment;
  const from = route.points[segment];
  const to = route.points[segment + 1];
  const x = interpolate(segmentProgress, [0, 1], [from[0], to[0]], clamp);
  const y = interpolate(segmentProgress, [0, 1], [from[1], to[1]], clamp);

  return (
    <svg
      viewBox="0 0 1080 1920"
      width="100%"
      height="100%"
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}
    >
      <path
        d={route.path}
        fill="none"
        stroke={accent}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="8 15"
        strokeDashoffset={Math.max(0, 680 - progress * 680)}
        opacity={0.34}
      />
      <circle cx={x} cy={y} r="17" fill={accent} opacity={pulse * progress * 0.2} />
      <circle cx={x} cy={y} r="6" fill={accent} opacity={progress} />
      {route.points.slice(1).map(([px, py], index) => (
        <g key={index} opacity={interpolate(frame, [delay + 12 + index * 7, delay + 25 + index * 7], [0, 0.72], clamp)}>
          <circle cx={px} cy={py} r="11" fill="none" stroke={accent} strokeWidth="2" />
          <circle cx={px} cy={py} r="3" fill={accent} />
        </g>
      ))}
    </svg>
  );
};

type ObjectFocusPulseProps = {
  x: number;
  y: number;
  frameOffset?: number;
  color?: string;
};

export const ObjectFocusPulse: React.FC<ObjectFocusPulseProps> = ({
  x,
  y,
  frameOffset = 0,
  color = "#D8B878",
}) => {
  const frame = useCurrentFrame() - frameOffset;
  const scale = interpolate(Math.max(0, frame % 48), [0, 48], [0.72, 1.28], clamp);
  const opacity = interpolate(Math.max(0, frame % 48), [0, 8, 40, 48], [0, 0.42, 0.16, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: x - 42,
        top: y - 42,
        width: 84,
        height: 84,
        border: `2px solid ${color}`,
        borderRadius: "50%",
        opacity,
        transform: `scale(${scale})`,
        pointerEvents: "none",
      }}
    />
  );
};
