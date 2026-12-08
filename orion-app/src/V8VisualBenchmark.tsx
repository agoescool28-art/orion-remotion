import React from "react";
import {
  AbsoluteFill,
  Composition,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { v7Project, type V7Scene } from "./v7Project";
import { V7VisualEngine, type V7VisualStyle } from "./V7VisualEngine";

const FPS = 30;
const FRAMES_PER_STYLE = 60;
const STYLES: V7VisualStyle[] = [
  "kinetic",
  "infographic",
  "flat-2d",
  "isometric",
  "whiteboard",
  "character",
  "paper-cutout",
  "3d",
  "mixed-media",
  "abstract",
];

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

type BenchmarkSceneData = V7Scene & { visualStyle: V7VisualStyle };

const BenchmarkScene: React.FC<{
  scene: BenchmarkSceneData;
  index: number;
}> = ({ scene, index }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, FRAMES_PER_STYLE - 1], [0, 1], clamp);
  const scale = interpolate(frame, [0, FRAMES_PER_STYLE - 1], [0.96, 1.04], clamp);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#101B18",
        color: "#F7F1E5",
        fontFamily: "Arial, Helvetica, sans-serif",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 64,
          right: 64,
          top: 58,
          display: "flex",
          justifyContent: "space-between",
          color: "#D6D9CF",
          fontSize: 17,
          fontWeight: 800,
          letterSpacing: 3,
        }}
      >
        <span>ORION V8 / VISUAL LAB</span>
        <span>{String(index + 1).padStart(2, "0")} / 10</span>
      </div>

      <div
        style={{
          position: "absolute",
          left: 64,
          right: 64,
          top: 112,
          height: 4,
          background: "#FFFFFF30",
          borderRadius: 4,
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: "100%",
            background: scene.accent,
            borderRadius: 4,
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 190,
          height: 1080,
          transform: `scale(${scale})`,
          transformOrigin: "center center",
        }}
      >
        <V7VisualEngine scene={scene} frame={frame} progress={progress} />
      </div>

      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          bottom: 170,
        }}
      >
        <div
          style={{
            color: scene.accent,
            fontSize: 19,
            fontWeight: 900,
            letterSpacing: 4,
            marginBottom: 16,
          }}
        >
          {scene.chapter}
        </div>
        <div
          style={{
            fontSize: 54,
            lineHeight: 1.02,
            fontWeight: 900,
            letterSpacing: -1.8,
          }}
        >
          {scene.visualStyle.toUpperCase().replace("-", " ")}
        </div>
        <div
          style={{
            marginTop: 14,
            color: "#D6D9CF",
            fontSize: 23,
            lineHeight: 1.3,
          }}
        >
          {scene.title}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          bottom: 72,
          display: "flex",
          justifyContent: "space-between",
          color: "#AAB6AD",
          fontSize: 14,
          letterSpacing: 2,
        }}
      >
        <span>ADAPTIVE VISUAL SYSTEM TEST</span>
        <span>30 FPS • 1080 × 1920</span>
      </div>
    </AbsoluteFill>
  );
};

export const V8VisualBenchmark: React.FC = () => (
  <AbsoluteFill>
    {STYLES.map((visualStyle, index) => {
      const sourceScene = v7Project.scenes[index % v7Project.scenes.length];
      const scene: BenchmarkSceneData = { ...sourceScene, visualStyle };

      return (
        <Sequence
          key={visualStyle}
          from={index * FRAMES_PER_STYLE}
          durationInFrames={FRAMES_PER_STYLE}
        >
          <BenchmarkScene scene={scene} index={index} />
        </Sequence>
      );
    })}
  </AbsoluteFill>
);

export const V8VisualBenchmarkMetadata = {
  id: "ORION-V8-VISUAL-BENCHMARK",
  durationInFrames: STYLES.length * FRAMES_PER_STYLE,
  fps: FPS,
  width: 1080,
  height: 1920,
};

export const V8VisualBenchmarkRegistration: React.FC = () => (
  <Composition
    id={V8VisualBenchmarkMetadata.id}
    component={V8VisualBenchmark}
    durationInFrames={V8VisualBenchmarkMetadata.durationInFrames}
    fps={V8VisualBenchmarkMetadata.fps}
    width={V8VisualBenchmarkMetadata.width}
    height={V8VisualBenchmarkMetadata.height}
  />
);
