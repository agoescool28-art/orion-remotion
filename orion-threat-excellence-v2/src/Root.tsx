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
const MIN_DURATION_FRAMES = 180;

type ExtendedProps = DynamicMotionVideoProps & {
  totalDurationInFrames?: number;
  durationSeconds?: number;
};

function getSceneFrames(scene: SmartSceneItem, fps: number, fallbackIndex: number) {
  if (typeof scene?.durationInFrames === "number" && scene.durationInFrames > 0) {
    return Math.max(15, Math.round(scene.durationInFrames));
  }
  if (typeof scene?.durationInSeconds === "number" && scene.durationInSeconds > 0) {
    return Math.max(15, Math.round(scene.durationInSeconds * fps));
  }
  if (
    typeof scene?.startFrame === "number" &&
    typeof scene?.endFrame === "number" &&
    scene.endFrame > scene.startFrame
  ) {
    return Math.max(15, Math.round(scene.endFrame - scene.startFrame));
  }
  return Math.max(15, fallbackIndex >= 0 ? 90 : 90);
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
  const summedSceneFrames = scenes.reduce(
    (sum, scene, idx) => sum + getSceneFrames(scene, fps, idx),
    0
  );
  const summedBeatFrames = smartBeats.reduce(
    (sum, beat) =>
      sum +
      (typeof beat?.durationInFrames === "number" && beat.durationInFrames > 0
        ? Math.round(beat.durationInFrames)
        : 90),
    0
  );

  const explicitFrames =
    typeof rawProps.durationInFrames === "number" && rawProps.durationInFrames > 0
      ? Math.round(rawProps.durationInFrames)
      : typeof rawProps.totalDurationInFrames === "number" &&
        rawProps.totalDurationInFrames > 0
      ? Math.round(rawProps.totalDurationInFrames)
      : 0;

  const audioFrames =
    typeof rawProps.durationSeconds === "number" && rawProps.durationSeconds > 0
      ? Math.round(rawProps.durationSeconds * fps)
      : 0;

  const finalDuration = Math.max(
    explicitFrames || audioFrames || summedSceneFrames || summedBeatFrames || MIN_DURATION_FRAMES,
    MIN_DURATION_FRAMES
  );

  return {
    durationInFrames: finalDuration,
    fps,
    width,
    height,
  };
};

export const RemotionRoot: React.FC = () => {
  const baseProps = (defaultInputProps || {}) as unknown as ExtendedProps;
  const beatsProps = (customSmartBeats || {}) as unknown as ExtendedProps;
  const hasCustomBeats =
    Array.isArray(beatsProps.smartBeats) && beatsProps.smartBeats.length > 0;

  const initialProps: ExtendedProps = {
    ...baseProps,
    ...beatsProps,
    theme: beatsProps.theme || baseProps.theme || "claude-blueprint",
    accentColor: baseProps.accentColor || "#38BDF8",
    scenes: hasCustomBeats ? [] : baseProps.scenes || [],
    smartBeats: hasCustomBeats ? beatsProps.smartBeats : baseProps.smartBeats || [],
  };

  const initialFps =
    typeof initialProps.fps === "number" && initialProps.fps > 0
      ? Math.round(initialProps.fps)
      : DEFAULT_FPS;
  const initialWidth =
    typeof initialProps.width === "number" && initialProps.width > 0
      ? Math.round(initialProps.width)
      : DEFAULT_WIDTH;
  const initialHeight =
    typeof initialProps.height === "number" && initialProps.height > 0
      ? Math.round(initialProps.height)
      : DEFAULT_HEIGHT;
  const initialDuration =
    typeof initialProps.durationInFrames === "number" &&
    initialProps.durationInFrames > 0
      ? Math.max(MIN_DURATION_FRAMES, Math.round(initialProps.durationInFrames))
      : MIN_DURATION_FRAMES;

  return (
    <Composition
      id="DynamicMotionVideo"
      component={DynamicMotionVideo}
      durationInFrames={initialDuration}
      fps={initialFps}
      width={initialWidth}
      height={initialHeight}
      defaultProps={initialProps}
      calculateMetadata={calculateDynamicMetadata}
    />
  );
};

export default RemotionRoot;
