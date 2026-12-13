import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Video,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type TutorialFocus = {
  /** Inclusive start frame, relative to this composition. */
  from: number;
  /** Exclusive end frame. */
  to: number;
  /** Focus point in normalized screen coordinates (0..1). */
  x: number;
  y: number;
  /** Zoom multiplier. 1 means no zoom. */
  zoom?: number;
  /** Optional short instruction shown while this focus is active. */
  label?: string;
  /** Optional callout placed in normalized composition coordinates. */
  callout?: {
    text: string;
    x: number;
    y: number;
    tone?: "lime" | "orange" | "cyan";
  };
};

export type TutorialCursorKeyframe = {
  frame: number;
  x: number;
  y: number;
  click?: boolean;
};

export type ReferenceAdaptiveTutorialProps = {
  /** Public URL or Remotion staticFile path to the genuine screen recording. */
  screenRecordingSrc: string;
  /** Timeline segments aligned to the voice-over. */
  focus: TutorialFocus[];
  /** Cursor positions are normalized to the composition canvas (0..1). */
  cursor?: TutorialCursorKeyframe[];
  /** Optional short phrase-level kinetic typography beats. */
  typography?: Array<{ from: number; to: number; text: string }>;
  /** Optional muted source audio. Use a separate approved VO track in the parent composition. */
  muteSourceAudio?: boolean;
  showCursor?: boolean;
};

const palette = {
  lime: "#D8F36A",
  orange: "#FF8A4C",
  cyan: "#6EE7E0",
  ink: "#102326",
  paper: "#F4F1E8",
};

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const activeAt = <T extends { from: number; to: number }>(
  items: T[],
  frame: number
): T | undefined => items.find((item) => frame >= item.from && frame < item.to);

const getCursorPosition = (
  keys: TutorialCursorKeyframe[],
  frame: number
): { x: number; y: number; click: boolean } | undefined => {
  if (keys.length === 0) return undefined;
  const sorted = [...keys].sort((a, b) => a.frame - b.frame);
  const nextIndex = sorted.findIndex((key) => key.frame > frame);
  const left = nextIndex === -1 ? sorted[sorted.length - 1] : sorted[Math.max(0, nextIndex - 1)];
  const right = nextIndex === -1 ? left : sorted[nextIndex];
  const progress = right.frame === left.frame
    ? 0
    : interpolate(frame, [left.frame, right.frame], [0, 1], clamp);
  return {
    x: interpolate(progress, [0, 1], [left.x, right.x]),
    y: interpolate(progress, [0, 1], [left.y, right.y]),
    click: left.click === true && frame >= left.frame && frame < left.frame + 8,
  };
};

/**
 * Reference-adaptive screen-recording adapter.
 * It intentionally does not synthesize a fake application UI: the supplied
 * recording remains the visual source, while focus, cursor, callouts and
 * typography are explanatory overlays.
 */
export const ReferenceAdaptiveTutorial: React.FC<ReferenceAdaptiveTutorialProps> = ({
  screenRecordingSrc,
  focus,
  cursor = [],
  typography = [],
  muteSourceAudio = true,
  showCursor = true,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const activeFocus = activeAt(focus, frame);
  const activeText = activeAt(typography, frame);
  const pointer = getCursorPosition(cursor, frame);
  const orderedFocus = [...focus].sort((a, b) => a.from - b.from);
  const focusIndex = activeFocus ? orderedFocus.indexOf(activeFocus) : -1;
  const previousFocus = focusIndex > 0 ? orderedFocus[focusIndex - 1] : undefined;
  const cameraProgress = activeFocus
    ? interpolate(
        frame,
        [activeFocus.from, activeFocus.from + 18],
        [0, 1],
        { ...clamp, easing: Easing.out(Easing.cubic) }
      )
    : 0;
  const focusX = activeFocus
    ? interpolate(cameraProgress, [0, 1], [previousFocus?.x ?? 0.5, activeFocus.x])
    : 0.5;
  const focusY = activeFocus
    ? interpolate(cameraProgress, [0, 1], [previousFocus?.y ?? 0.5, activeFocus.y])
    : 0.5;
  const zoom = activeFocus
    ? interpolate(cameraProgress, [0, 1], [previousFocus?.zoom ?? 1, activeFocus.zoom ?? 1])
    : 1;
  const translateX = (0.5 - focusX) * (zoom - 1) * width;
  const translateY = (0.5 - focusY) * (zoom - 1) * height;
  const tone = activeFocus?.callout?.tone ?? "lime";
  const toneColor = palette[tone];
  const callout = activeFocus?.callout;

  return (
    <AbsoluteFill style={{ backgroundColor: "#071317", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${translateX}px, ${translateY}px) scale(${zoom})`,
          transformOrigin: "center center",
          willChange: "transform",
        }}
      >
        <Video
          src={screenRecordingSrc}
          muted={muteSourceAudio}
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />

      {activeFocus && (
        <div
          style={{
            position: "absolute",
            left: `${Math.max(0, activeFocus.x * 100 - 12)}%`,
            top: `${Math.max(0, activeFocus.y * 100 - 8)}%`,
            width: "24%",
            height: "16%",
            border: `4px solid ${toneColor}`,
            borderRadius: 18,
            boxShadow: `0 0 0 9999px rgba(2,10,12,.12), 0 0 28px ${toneColor}66`,
            pointerEvents: "none",
          }}
        />
      )}

      {showCursor && pointer && (
        <div
          style={{
            position: "absolute",
            left: `${pointer.x * 100}%`,
            top: `${pointer.y * 100}%`,
            width: pointer.click ? 62 : 34,
            height: pointer.click ? 62 : 34,
            borderRadius: "50%",
            border: `4px solid ${palette.orange}`,
            background: "rgba(255,138,76,.18)",
            transform: "translate(-50%, -50%)",
            boxShadow: "0 4px 18px rgba(0,0,0,.45)",
            pointerEvents: "none",
          }}
        />
      )}
      </div>

      {callout && (
        <div
          style={{
            position: "absolute",
            left: `${callout.x * 100}%`,
            top: `${callout.y * 100}%`,
            maxWidth: "72%",
            padding: "18px 24px",
            borderRadius: 18,
            color: palette.ink,
            background: toneColor,
            fontSize: Math.max(22, Math.round(width * 0.028)),
            lineHeight: 1.12,
            fontWeight: 900,
            boxShadow: "0 16px 38px rgba(0,0,0,.3)",
            transform: "translate(-8%, -50%)",
          }}
        >
          {callout.text}
        </div>
      )}

      {activeFocus?.label && (
        <div
          style={{
            position: "absolute",
            left: "6%",
            top: "6%",
            padding: "12px 18px",
            borderRadius: 999,
            background: "rgba(7,19,23,.88)",
            border: `1px solid ${toneColor}`,
            color: palette.paper,
            fontSize: Math.max(18, Math.round(width * 0.02)),
            fontWeight: 800,
            letterSpacing: 1,
          }}
        >
          {activeFocus.label}
        </div>
      )}

      {activeText && (
        <div
          style={{
            position: "absolute",
            left: "6%",
            right: "6%",
            bottom: "8%",
            color: palette.paper,
            fontSize: Math.max(34, Math.round(width * 0.064)),
            lineHeight: 0.98,
            fontWeight: 950,
            letterSpacing: -1.5,
            textShadow: "0 5px 24px rgba(0,0,0,.8)",
            opacity: interpolate(frame, [activeText.from, activeText.from + 5], [0, 1], clamp),
            transform: `translateY(${interpolate(frame, [activeText.from, activeText.from + 7], [22, 0], { ...clamp, easing: Easing.out(Easing.cubic) })}px)`,
          }}
        >
          {activeText.text}
        </div>
      )}
    </AbsoluteFill>
  );
};
