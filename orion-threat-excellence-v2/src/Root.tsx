import React from "react";
import { Composition, CalculateMetadataFunction } from "remotion";
import { DynamicMotionVideo, DynamicMotionVideoProps } from "./DynamicMotionVideo";
import defaultInputProps from "./input-props.json";

const FPS = 30;

const calculateDynamicMetadata: CalculateMetadataFunction<DynamicMotionVideoProps> = ({
  props
}) => {
  const scenes = Array.isArray(props.scenes) ? props.scenes : [];

  const computedFrames = scenes.reduce((acc, scene) => {
    const frames = scene.durationInFrames || 90;
    return acc + Math.max(15, frames);
  }, 0);

  const finalDuration =
    props.durationInFrames && props.durationInFrames > 0
      ? props.durationInFrames
      : props.totalDurationInFrames && props.totalDurationInFrames > 0
      ? props.totalDurationInFrames
      : computedFrames > 0
      ? computedFrames
      : 180;

  return {
    durationInFrames: finalDuration,
    fps: props.fps || FPS,
    width: props.width || 1080,
    height: props.height || 1920
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DynamicMotionVideo"
        component={DynamicMotionVideo}
        durationInFrames={180}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={defaultInputProps as unknown as DynamicMotionVideoProps}
        calculateMetadata={calculateDynamicMetadata}
      />
    </>
  );
};

export default RemotionRoot;
