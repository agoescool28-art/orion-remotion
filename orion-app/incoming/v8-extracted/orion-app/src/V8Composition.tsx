import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { v8Project, V8Metadata } from "./v8Project";
import { V8StoryScene } from "./V8StoryScene";

const fps = v8Project.fps;

export const V8Composition: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#F4EBD9" }}>
    {v8Project.scenes.map((scene, index) => (
      <Sequence
        key={`v8-${scene.id}`}
        from={Math.round(scene.start * fps)}
        durationInFrames={Math.round(scene.duration * fps)}
      >
        <V8StoryScene scene={scene} index={index} total={v8Project.scenes.length} />
      </Sequence>
    ))}
    {v8Project.voiceoverSrc ? (
      <Audio src={staticFile(v8Project.voiceoverSrc)} volume={1} />
    ) : null}
    {v8Project.musicSrc ? (
      <Audio src={staticFile(v8Project.musicSrc)} volume={0.1} />
    ) : null}
  </AbsoluteFill>
);

export { V8Metadata };
