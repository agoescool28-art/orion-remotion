import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { v7Project } from "./v7Project";
import { V8StoryScene } from "./V8StoryScene";

const fps = v7Project.fps;
const totalFrames = Math.round(v7Project.durationSeconds * fps);

export const V7Composition: React.FC = () => (
  <AbsoluteFill style={{ background: "#F4EBD9" }}>
    {v7Project.scenes.map((scene, index) => (
      <Sequence
        key={scene.id}
        from={Math.round(scene.start * fps)}
        durationInFrames={Math.round(scene.duration * fps)}
      >
        <V8StoryScene
  scene={scene}
  index={index}
  total={v7Project.scenes.length}
/>
      </Sequence>
    ))}
    {v7Project.voiceoverSrc ? (
      <Audio src={staticFile(v7Project.voiceoverSrc)} volume={1} />
    ) : null}
    {v7Project.musicSrc ? (
      <Audio src={staticFile(v7Project.musicSrc)} volume={0.13} />
    ) : null}
  </AbsoluteFill>
);

export const V7Metadata = {
  id: "ORION-V7-ADAB-BERTETANGGA",
  durationInFrames: totalFrames,
  fps,
  width: v7Project.width,
  height: v7Project.height,
};
