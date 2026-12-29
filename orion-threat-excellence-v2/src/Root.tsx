import React from "react";
import { CalculateMetadataFunction, Composition } from "remotion";
import {
  DynamicMotionVideo,
  DynamicMotionVideoProps,
  SmartSceneItem,
} from "./DynamicMotionVideo";
import defaultInputProps from "./input-props.json";
import customSmartBeats from "../custom-smart-beats.json";

const DEFAULT_FPS = 30;
const DEFAULT_WIDTH = 1080;
const DEFAULT_HEIGHT = 1920;
const MIN_DURATION_FRAMES = 90;

type ExtendedProps = DynamicMotionVideoProps & {
  totalDurationInFrames?: number;
  durationSeconds?: number;
};

function getSceneFrames(scene: SmartSceneItem, fps: number) {
  if (typeof scene?.durationInFrames === "number" && scene.durationInFrames > 0) {
    return Math.max(30, Math.round(scene.durationInFrames));
  }
  if (typeof scene?.durationInSeconds === "number" && scene.durationInSeconds > 0) {
    return Math.max(30, Math.round(scene.durationInSeconds * fps));
  }
  if (
    typeof scene?.startFrame === "number" &&
    typeof scene?.endFrame === "number" &&
    scene.endFrame > scene.startFrame
  ) {
    return Math.max(30, Math.round(scene.endFrame - scene.startFrame));
  }
  return 150;
}

function toSafeSlug(raw: string): string {
  return (
    raw
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "orion-video"
  );
}

const calculateDynamicMetadata: CalculateMetadataFunction<DynamicMotionVideoProps> = ({
  props,
}) => {
  const rawProps = props as ExtendedProps;
  const fps =
    typeof rawProps.fps === "number" && Number.isFinite(rawProps.fps) && rawProps.fps > 0
      ? Math.round(rawProps.fps)
      : DEFAULT_FPS;
  const width =
    typeof rawProps.width === "number" && Number.isFinite(rawProps.width) && rawProps.width > 0
      ? Math.round(rawProps.width)
      : DEFAULT_WIDTH;
  const height =
    typeof rawProps.height === "number" && Number.isFinite(rawProps.height) && rawProps.height > 0
      ? Math.round(rawProps.height)
      : DEFAULT_HEIGHT;

  const scenes = Array.isArray(rawProps.scenes) ? rawProps.scenes : [];
  const smartBeats = Array.isArray(rawProps.smartBeats) ? rawProps.smartBeats : [];
  const summedSceneFrames = scenes.reduce((sum, s) => sum + getSceneFrames(s, fps), 0);
  const summedBeatFrames = smartBeats.reduce(
    (sum, b) =>
      sum +
      (typeof b?.durationInFrames === "number" && b.durationInFrames > 0
        ? Math.round(b.durationInFrames)
        : 150),
    0
  );

  const finalDuration = Math.max(
    summedBeatFrames || summedSceneFrames || MIN_DURATION_FRAMES,
    MIN_DURATION_FRAMES
  );

  const safeOutName = toSafeSlug(String(rawProps.title || "orion-video"));

  return {
    durationInFrames: finalDuration,
    fps,
    width,
    height,
    defaultOutName: `${safeOutName}.mp4`,
  };
};

export const RemotionRoot: React.FC = () => {
  const baseProps = (defaultInputProps || {}) as unknown as ExtendedProps;
  const beatsProps = (customSmartBeats || {}) as unknown as ExtendedProps;
  const fps =
    typeof beatsProps.fps === "number" && beatsProps.fps > 0
      ? Math.round(beatsProps.fps)
      : DEFAULT_FPS;

  let cursor = 0;
  const normalizedBeats = (beatsProps.smartBeats || []).map((beat) => {
    const dur = Math.max(60, Math.round(beat.durationInFrames || 150));
    const startFrame = cursor;
    const endFrame = cursor + dur;
    cursor = endFrame;
    return { ...beat, startFrame, endFrame, durationInFrames: dur };
  });

  const hasCustomBeats = normalizedBeats.length > 0;
  const initialProps: ExtendedProps = {
    ...baseProps,
    ...beatsProps,
    theme: beatsProps.theme || baseProps.theme || "claude-blueprint",
    accentColor: beatsProps.accentColor || baseProps.accentColor || "#38BDF8",
    bgColor: beatsProps.bgColor || baseProps.bgColor || "#0A0F1C",
    scenes: hasCustomBeats ? [] : baseProps.scenes || [],
    smartBeats: hasCustomBeats ? normalizedBeats : baseProps.smartBeats || [],
  };

  return (
    <Composition
      id="DynamicMotionVideo"
      component={DynamicMotionVideo}
      durationInFrames={Math.max(MIN_DURATION_FRAMES, cursor || MIN_DURATION_FRAMES)}
      fps={fps}
      width={DEFAULT_WIDTH}
      height={DEFAULT_HEIGHT}
      defaultProps={initialProps}
      calculateMetadata={calculateDynamicMetadata}
    />
  );
};

export default RemotionRoot;
