import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

/** Frame-based motion wrapper: eased entrance, spring overshoot, squash/stretch, float, and directional trail. */
export const MotionVisual: React.FC<{
  children: React.ReactNode;
  delay?: number;
  floatAmplitude?: number;
  floatPeriod?: number;
  trail?: boolean;
  squash?: boolean;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, floatAmplitude = 7, floatPeriod = 72, trail = true, squash = true, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - delay);
  const eased = interpolate(local, [0, 24], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const pop = spring({ frame: local, fps, config: { damping: 13, stiffness: 150, mass: 0.55 } });
  const floatY = Math.sin((frame / floatPeriod) * Math.PI * 2) * floatAmplitude;
  const impact = Math.exp(-Math.max(0, local - 18) / 8) * Math.sin(Math.max(0, local - 18) * 0.72);
  const sx = squash ? 1 + impact * 0.055 : 1;
  const sy = squash ? 1 - impact * 0.075 : 1;
  const scale = 0.94 + eased * 0.06 + Math.max(0, pop - 1) * 0.025;
  const transform = `translate3d(0,${floatY + (1 - eased) * 38}px,0) scale(${scale * sx},${scale * sy})`;
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", transform, transformOrigin: "50% 60%", willChange: "transform, opacity", opacity: eased, ...style }}>
      {trail && local > 2 ? (
        <>
          <div aria-hidden style={{ position: "absolute", inset: 0, transform: "translate(-10px, 5px)", opacity: 0.09, filter: "blur(2px)", pointerEvents: "none" }}>{children}</div>
          <div aria-hidden style={{ position: "absolute", inset: 0, transform: "translate(-5px, 2px)", opacity: 0.13, filter: "blur(1px)", pointerEvents: "none" }}>{children}</div>
        </>
      ) : null}
      <div style={{ position: "relative", width: "100%", height: "100%" }}>{children}</div>
    </div>
  );
};

/** Staggered reveal for cards, labels, and timeline items. */
export const MotionStagger: React.FC<{
  children: React.ReactNode;
  index: number;
  step?: number;
  distance?: number;
}> = ({ children, index, step = 7, distance = 22 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - index * step;
  const value = spring({ frame: Math.max(0, local), fps, config: { damping: 16, stiffness: 175, mass: 0.48 } });
  const opacity = interpolate(local, [0, 7], [0, 1], clamp);
  return <div style={{ opacity, transform: `translate3d(0,${(1 - value) * distance}px,0) scale(${0.96 + value * 0.04})` }}>{children}</div>;
};

/** Sprite-sheet style frame stepping. Supply actual frame components/assets; no synthetic frame timing is guessed. */
export const SpriteSequence: React.FC<{
  frames: React.ReactNode[];
  frameDuration?: number;
  loop?: boolean;
}> = ({ frames, frameDuration = 3, loop = true }) => {
  const frame = useCurrentFrame();
  if (!frames.length) return null;
  const raw = Math.floor(frame / Math.max(1, frameDuration));
  const index = loop ? raw % frames.length : Math.min(frames.length - 1, raw);
  return <>{frames[index]}</>;
};

/** Secondary motion lags behind the main action, then settles with a soft spring. */
export const MotionFollowThrough: React.FC<{
  children: React.ReactNode;
  delay?: number;
  distance?: number;
}> = ({ children, delay = 5, distance = 12 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const settle = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 9, stiffness: 85, mass: 0.7 } });
  const sway = Math.sin(Math.max(0, frame - delay) * 0.22) * (1 - Math.min(1, settle)) * distance;
  return <div style={{ position: "absolute", inset: 0, transform: `translate3d(${sway}px,0,0) rotate(${sway * 0.035}deg)`, transformOrigin: "center", pointerEvents: "none" }}>{children}</div>;
};
