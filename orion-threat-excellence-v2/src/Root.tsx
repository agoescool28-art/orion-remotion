import React from 'react';
import { Composition, CalculateMetadataFunction } from 'remotion';
import { DynamicMotionVideo, DynamicMotionVideoProps } from './DynamicMotionVideo';
import defaultInputProps from './input-props.json';

const FPS = 30;

// Menghitung total durasi video secara otomatis dari array scenes / totalDurationInFrames
const calculateDynamicMetadata: CalculateMetadataFunction<DynamicMotionVideoProps> = ({
  props,
}) => {
  const scenes = Array.isArray(props.scenes) ? props.scenes : [];

  const computedFrames = scenes.reduce((acc, scene) => {
    const frames =
      scene.durationInFrames ||
      Math.round((scene.durationInSeconds || 4) * FPS);
    return acc + Math.max(15, frames);
  }, 0);

  const finalDuration =
    props.totalDurationInFrames && props.totalDurationInFrames > 0
      ? props.totalDurationInFrames
      : computedFrames > 0
      ? computedFrames
      : 180; // Fallback 6 detik jika kosong

  return {
    durationInFrames: finalDuration,
    fps: FPS,
    width: 1080,
    height: 1920,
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
        defaultProps={defaultInputProps as DynamicMotionVideoProps}
        calculateMetadata={calculateDynamicMetadata}
      />
    </>
  );
};

export default RemotionRoot;
