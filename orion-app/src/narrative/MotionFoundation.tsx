import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export type MotionCurve = "cubic" | "smooth" | "spring" | "back";

export type MotionItemProps = {
  children: React.ReactNode;
  index?: number;
  staggerFrames?: number;
  delayFrames?: number;
  durationFrames?: number;
  distance?: number;
  scaleFrom?: number;
  curve?: MotionCurve;
  style?: React.CSSProperties;
};

/** Deterministic frame-based entrance. No timers, CSS keyframes, or random values. */
export const MotionItem: React.FC<MotionItemProps> = ({
  children,
  index = 0,
  staggerFrames = 7,
  delayFrames = 0,
  durationFrames = 24,
  distance = 34,
  scaleFrom = 0.94,
  curve = "spring",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = delayFrames + index * staggerFrames;
  const local = frame - start;
  const safeDuration = Math.max(1, durationFrames);

  const linear = interpolate(local, [0, safeDuration], [0, 1], clamp);
  const cubic = interpolate(local, [0, safeDuration], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const smooth = interpolate(local, [0, safeDuration], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const back = interpolate(local, [0, safeDuration], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.35)),
  });
  const springValue = spring({
    frame: Math.max(0, local),
    fps,
    config: { damping: 15, stiffness: 150, mass: 0.58 },
  });

  const progress =
    curve === "spring" ? Math.min(1.08, springValue) :
    curve === "back" ? back :
    curve === "smooth" ? smooth : cubic;
  const opacity = interpolate(local, [0, Math.min(9, safeDuration)], [0, 1], clamp);
  const scale = scaleFrom + progress * (1 - scaleFrom);

  return (
    <div
      style={{
        opacity,
        transform: `translate3d(0,${(1 - progress) * distance}px,0) scale(${scale})`,
        transformOrigin: "50% 60%",
        willChange: "transform, opacity",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export type StaggeredStackProps = {
  children: React.ReactNode;
  staggerFrames?: number;
  delayFrames?: number;
  durationFrames?: number;
  distance?: number;
  direction?: "column" | "row";
  gap?: number;
  style?: React.CSSProperties;
};

/** Staggers each direct child in reading order. */
export const StaggeredStack: React.FC<StaggeredStackProps> = ({
  children,
  staggerFrames = 7,
  delayFrames = 0,
  durationFrames = 24,
  distance = 30,
  direction = "column",
  gap = 14,
  style,
}) => {
  const items = React.Children.toArray(children);
  return (
    <div style={{ display: "flex", flexDirection: direction, gap, ...style }}>
      {items.map((child, index) => (
        <MotionItem
          key={index}
          index={index}
          staggerFrames={staggerFrames}
          delayFrames={delayFrames}
          durationFrames={durationFrames}
          distance={distance}
        >
          {child}
        </MotionItem>
      ))}
    </div>
  );
};

export type CueDrivenMotionProps = {
  children: React.ReactNode;
  /** Cue time measured from the beginning of the source voice-over, in seconds. */
  cueStartSeconds: number;
  /** Optional cue end time. When supplied, the element fades out before this time. */
  cueEndSeconds?: number;
  /** Global composition frame at which the current Sequence begins. */
  globalStartFrame?: number;
  enterFrames?: number;
  exitFrames?: number;
  fromX?: number;
  fromY?: number;
  scaleFrom?: number;
  style?: React.CSSProperties;
};

/**
 * Starts a visual action on the actual VO cue timestamp.
 * Seconds are converted with the active composition fps; no estimated word timing is introduced.
 */
export const CueDrivenMotion: React.FC<CueDrivenMotionProps> = ({
  children,
  cueStartSeconds,
  cueEndSeconds,
  globalStartFrame = 0,
  enterFrames = 18,
  exitFrames = 12,
  fromX = 0,
  fromY = 28,
  scaleFrom = 0.92,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absoluteFrame = globalStartFrame + frame;
  const startFrame = Math.round(cueStartSeconds * fps);
  const endFrame =
    cueEndSeconds === undefined ? Number.POSITIVE_INFINITY : Math.round(cueEndSeconds * fps);
  const local = absoluteFrame - startFrame;

  const enter = spring({
    frame: Math.max(0, local),
    fps,
    config: { damping: 15, stiffness: 155, mass: 0.56 },
  });
  const opacityIn = interpolate(local, [0, Math.max(1, Math.min(9, enterFrames))], [0, 1], clamp);
  const exitStart = endFrame - Math.max(1, exitFrames);
  const opacityOut =
    cueEndSeconds === undefined
      ? 1
      : interpolate(absoluteFrame, [exitStart, endFrame], [1, 0], clamp);
  const progress = Math.min(1.08, enter);

  return (
    <div
      style={{
        opacity: opacityIn * opacityOut,
        transform: `translate3d(${(1 - progress) * fromX}px,${(1 - progress) * fromY}px,0) scale(${scaleFrom + progress * (1 - scaleFrom)})`,
        transformOrigin: "center",
        willChange: "transform, opacity",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
