import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

/** Controlled entrance and restrained secondary motion. No duplicated ghost layers. */
export const MotionVisual: React.FC<{
  children: React.ReactNode;
  delay?: number;
  floatAmplitude?: number;
  floatPeriod?: number;
  trail?: boolean;
  squash?: boolean;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, floatAmplitude = 1.4, floatPeriod = 150, trail = true, squash = false, style }) => {
  const frame = useCurrentFrame();
  const local = frame - delay;
  const eased = interpolate(local, [0, 28], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const floatY = Math.sin((frame / floatPeriod) * Math.PI * 2) * floatAmplitude;
  const settle = Math.exp(-Math.max(0, local - 20) / 16);
  const microImpact = squash ? Math.sin(Math.max(0, local - 20) * 0.28) * settle * 0.006 : 0;
  const scale = 0.985 + eased * 0.015;
  const transform = `translate3d(0,${floatY + (1 - eased) * 24}px,0) scale(${scale + microImpact},${scale - microImpact})`;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        transform,
        transformOrigin: "50% 60%",
        willChange: "transform, opacity",
        opacity: eased,
        filter: trail && local >= 0 && local < 14 ? "drop-shadow(0 8px 16px rgba(0,0,0,.12))" : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Staggered reveal with a damped spring and a short, consistent travel distance. */
export const MotionStagger: React.FC<{
  children: React.ReactNode;
  index: number;
  step?: number;
  distance?: number;
}> = ({ children, index, step = 9, distance = 14 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - index * step;
  const value = spring({
    frame: Math.max(0, local),
    fps,
    config: { damping: 26, stiffness: 78, mass: 1 },
  });
  const opacity = interpolate(local, [0, 10], [0, 1], clamp);
  return (
    <div style={{
      opacity,
      transform: `translate3d(0,${(1 - value) * distance}px,0) scale(${0.985 + value * 0.015})`,
      willChange: "transform, opacity",
    }}>
      {children}
    </div>
  );
};

/** Frame-based sequence for authored pose or sprite frames. */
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

/** Secondary motion follows the main action and settles without continuous oscillation. */
export const MotionFollowThrough: React.FC<{
  children: React.ReactNode;
  delay?: number;
  distance?: number;
}> = ({ children, delay = 5, distance = 8 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const settle = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 25, stiffness: 76, mass: 1 },
  });
  const residual = Math.sin(Math.max(0, frame - delay) * 0.16) * (1 - Math.min(1, settle)) * distance;
  return (
    <div style={{
      position: "absolute",
      inset: 0,
      transform: `translate3d(${residual}px,0,0) rotate(${residual * 0.025}deg)`,
      transformOrigin: "center",
      pointerEvents: "none",
      willChange: "transform",
    }}>
      {children}
    </div>
  );
};
