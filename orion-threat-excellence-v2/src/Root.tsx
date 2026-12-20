import React from "react";
import { Composition, CalculateMetadataFunction } from "remotion";
import { DynamicMotionVideo, DynamicMotionVideoProps } from "./DynamicMotionVideo";
import defaultInputProps from "./input-props.json";

const FPS = 30;

const calculateDynamicMetadata: CalculateMetadataFunction<DynamicMotionVideoProps> = ({
  props
}) => {
  const rawProps = props as DynamicMotionVideoProps & {
    totalDurationInFrames?: number;
    durationSeconds?: number;
  };
  const scenes = Array.isArray(rawProps.scenes) ? rawProps.scenes : [];
  const fps =
    typeof rawProps.fps === "number" && rawProps.fps > 0 ? rawProps.fps : FPS;

  const computedFrames = scenes.reduce((acc, scene) => {
    const frames =
      typeof scene?.durationInFrames === "number" && scene.durationInFrames > 0
        ? scene.durationInFrames
        : typeof scene?.startFrame === "number" &&
          typeof scene?.endFrame === "number" &&
          scene.endFrame > scene.startFrame
        ? scene.endFrame - scene.startFrame
        : 90;
    return acc + Math.max(15, Math.round(frames));
  }, 0);

  const audioFrames =
    typeof rawProps.durationSeconds === "number" && rawProps.durationSeconds > 0
      ? Math.round(rawProps.durationSeconds * fps)
      : 0;

  const finalDuration =
    typeof rawProps.durationInFrames === "number" && rawProps.durationInFrames > 0
      ? Math.round(rawProps.durationInFrames)
      : typeof rawProps.totalDurationInFrames === "number" &&
        rawProps.totalDurationInFrames > 0
      ? Math.round(rawProps.totalDurationInFrames)
      : Math.max(computedFrames, audioFrames, 180);

  return {
    durationInFrames: finalDuration,
    fps,
    width: typeof rawProps.width === "number" && rawProps.width > 0 ? rawProps.width : 1080,
    height:
      typeof rawProps.height === "number" && rawProps.height > 0 ? rawProps.height : 1920
  };
};

export const RemotionRoot: React.FC = () => {
  const initialProps = defaultInputProps as unknown as DynamicMotionVideoProps;
  const initialDuration =
    typeof initialProps.durationInFrames === "number" &&
    initialProps.durationInFrames > 0
      ? Math.round(initialProps.durationInFrames)
      : 180;

  return (
    <>
      <Composition
        id="DynamicMotionVideo"
        component={DynamicMotionVideo}
        durationInFrames={initialDuration}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={initialProps}
        calculateMetadata={calculateDynamicMetadata}
      />
    </>
  );
};

export default RemotionRoot;
