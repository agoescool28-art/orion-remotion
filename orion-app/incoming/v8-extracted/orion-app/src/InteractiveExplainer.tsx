import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type Point = { x: number; y: number };

export type InteractionCue = {
  id: string;
  startFrame: number;
  endFrame: number;
  from: Point;
  to: Point;
  label?: string;
  clickFrame?: number;
  highlight?: "ring" | "box" | "none";
  arrow?: boolean;
  cameraScale?: number;
};

type Props = {
  cues: InteractionCue[];
  children: React.ReactNode;
  cursorSize?: number;
  ambientMotion?: boolean;
};

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/**
 * Deterministic interaction layer for Remotion.
 * All movement is frame-driven so preview and render stay in sync.
 */
export const InteractiveExplainerStage: React.FC<Props> = ({
  cues,
  children,
  cursorSize = 42,
  ambientMotion = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const active = cues.find(
    (cue) => frame >= cue.startFrame && frame <= cue.endFrame
  );

  const cameraCue = [...cues]
    .reverse()
    .find(
      (cue) =>
        frame >= cue.startFrame &&
        frame <= cue.endFrame &&
        cue.cameraScale &&
        cue.cameraScale > 1
    );

  // A restrained camera drift keeps long explanatory beats visually alive.
  const ambientX = ambientMotion ? Math.sin(frame / 92) * 7 : 0;
  const ambientY = ambientMotion ? Math.cos(frame / 118) * 9 : 0;
  const ambientScale = ambientMotion ? 1.012 + Math.sin(frame / 145) * 0.006 : 1;

  const cameraProgress = cameraCue
    ? interpolate(
        frame,
        [
          cameraCue.startFrame,
          cameraCue.startFrame + 12,
          Math.max(cameraCue.startFrame + 13, cameraCue.endFrame - 8),
          cameraCue.endFrame,
        ],
        [0, 1, 1, 0],
        clamp
      )
    : 0;

  const cueScale = cameraCue
    ? 1 + ((cameraCue.cameraScale ?? 1) - 1) * cameraProgress
    : 1;

  const cameraScale = ambientScale * cueScale;
  const cameraOrigin = cameraCue
    ? `${cameraCue.to.x}px ${cameraCue.to.y}px`
    : "center center";

  const pointerSpring = active
    ? spring({
        frame: Math.max(0, frame - active.startFrame),
        fps,
        config: { damping: 20, stiffness: 90, mass: 0.8 },
      })
    : 0;

  const cursorX = active ? mix(active.from.x, active.to.x, pointerSpring) : 0;
  const cursorY = active ? mix(active.from.y, active.to.y, pointerSpring) : 0;

  const clickScale =
    active?.clickFrame !== undefined
      ? interpolate(
          frame,
          [active.clickFrame - 2, active.clickFrame, active.clickFrame + 4, active.clickFrame + 10],
          [1, 1, 0.72, 1],
          clamp
        )
      : 1;

  const arrowPath = active
    ? `M ${active.from.x} ${active.from.y} Q ${(active.from.x + active.to.x) / 2} ${Math.min(active.from.y, active.to.y) - 65} ${active.to.x} ${active.to.y}`
    : "";

  const arrowProgress = active
    ? interpolate(frame, [active.startFrame, active.startFrame + 16], [0, 1], clamp)
    : 0;

  const timelineProgress = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 100],
    clamp
  );

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate3d(${ambientX}px, ${ambientY}px, 0) scale(${cameraScale})`,
          transformOrigin: cameraOrigin,
          willChange: "transform",
        }}
      >
        {children}

        {active && (
          <svg
            viewBox="0 0 1080 1920"
            width="100%"
            height="100%"
            style={{
              position: "absolute",
              inset: 0,
              overflow: "visible",
              pointerEvents: "none",
            }}
          >
            <defs>
              <filter id="orion-pointer-glow">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <marker
                id="orion-arrow-head"
                markerWidth="12"
                markerHeight="12"
                refX="9"
                refY="5"
                orient="auto"
              >
                <path d="M0 0 L10 5 L0 10 Z" fill="#FFD166" />
              </marker>
            </defs>

            {active.arrow !== false && (
              <path
                d={arrowPath}
                pathLength={1}
                fill="none"
                stroke="#FFD166"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray="1"
                strokeDashoffset={1 - arrowProgress}
                markerEnd="url(#orion-arrow-head)"
                opacity={0.95}
                filter="url(#orion-pointer-glow)"
              />
            )}

            {active.highlight !== "none" && (
              <>
                {active.highlight === "box" ? (
                  <rect
                    x={active.to.x - 115}
                    y={active.to.y - 48}
                    width="230"
                    height="96"
                    rx="18"
                    fill="none"
                    stroke="#FFD166"
                    strokeWidth="5"
                    opacity={0.48 + Math.sin(frame * 0.2) * 0.16}
                  />
                ) : (
                  <circle
                    cx={active.to.x}
                    cy={active.to.y}
                    r={54 + Math.sin(frame * 0.2) * 5}
                    fill="none"
                    stroke="#FFD166"
                    strokeWidth="5"
                    opacity={0.9}
                  />
                )}
                <circle
                  cx={active.to.x}
                  cy={active.to.y}
                  r="13"
                  fill="#FFD166"
                  opacity="0.22"
                />
              </>
            )}

            {active.label && (
              <g
                transform={`translate(${Math.min(active.to.x + 42, 780)} ${Math.max(100, active.to.y - 160)})`}
                opacity={arrowProgress}
              >
                <rect
                  width="250"
                  height="54"
                  rx="15"
                  fill="#101827"
                  stroke="#FFD166"
                  strokeWidth="2"
                />
                <text x="18" y="35" fill="#FFFFFF" fontSize="22" fontWeight="800">
                  {active.label}
                </text>
              </g>
            )}

            <g
              transform={`translate(${cursorX} ${cursorY}) scale(${clickScale})`}
              filter="url(#orion-pointer-glow)"
            >
              <path
                d={`M0 0 L0 ${cursorSize} L${cursorSize * 0.28} ${cursorSize * 0.72} L${cursorSize * 0.52} ${cursorSize * 1.18} L${cursorSize * 0.78} ${cursorSize * 1.06} L${cursorSize * 0.54} ${cursorSize * 0.58} L${cursorSize} ${cursorSize * 0.55} Z`}
                fill="#FFFFFF"
                stroke="#101827"
                strokeWidth="5"
                strokeLinejoin="round"
              />
            </g>

            {active.clickFrame !== undefined &&
              frame >= active.clickFrame &&
              frame <= active.clickFrame + 18 && (
                <circle
                  cx={active.to.x}
                  cy={active.to.y}
                  r={interpolate(
                    frame,
                    [active.clickFrame, active.clickFrame + 18],
                    [12, 58],
                    clamp
                  )}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                  opacity={interpolate(
                    frame,
                    [active.clickFrame, active.clickFrame + 18],
                    [0.9, 0],
                    clamp
                  )}
                />
              )}
          </svg>
        )}
      </div>

      {/* A quiet progress rail adds continuity without competing with the lesson. */}
      <div
        style={{
          position: "absolute",
          left: 70,
          right: 70,
          bottom: 74,
          height: 5,
          borderRadius: 10,
          background: "rgba(255,255,255,0.18)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${timelineProgress}%`,
            height: "100%",
            borderRadius: 10,
            background: "#FCD34D",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
