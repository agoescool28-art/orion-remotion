
import React from "react";
import { Composition } from "remotion";

import { project } from "./project";
import { FullNarrative } from "./FullNarrative";

import {
  V7Composition,
  V7Metadata,
} from "./V7Composition";
import { V8VisualBenchmarkRegistration } from "./V8VisualBenchmark";
import { V8ChoreographyRegistration } from "./V8ChoreographyBenchmark";
import { V8EditorialRegistration } from "./V8EditorialBenchmark";
import { V8HybridRegistration } from "./V8HybridDesignSystem";
import { V84Registration } from "./V84CinematicInteraction";
import { V86Registration } from "./V86AdaptiveMotion";
import { V87Registration } from "./V87ClaudeInspiredMotion";

const TOTAL_FRAMES = project.scenes.reduce(
  (total, scene) => total + scene.durationFrames,
  0
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* ORIGINAL ORION ENGINE */}
      <Composition
        id="ORION-FULL-NARRATIVE"
        component={FullNarrative}
        durationInFrames={TOTAL_FRAMES}
        fps={project.fps}
        width={project.width}
        height={project.height}
      />

      {/* ORION V7 STORYTELLING ENGINE */}
      <Composition
        id={V7Metadata.id}
        component={V7Composition}
        durationInFrames={V7Metadata.durationInFrames}
        fps={V7Metadata.fps}
        width={V7Metadata.width}
        height={V7Metadata.height}
      />

      {/* ISOLATED ORION V8 VISUAL BENCHMARK — DOES NOT REPLACE V7 */}
      <V8VisualBenchmarkRegistration />

      {/* ISOLATED ORION V8 MOTION CHOREOGRAPHY BENCHMARK — V8.1 */}
      <V8ChoreographyRegistration />

      {/* ORION V8.2 EDITORIAL MOTION DESIGN BENCHMARK */}
      <V8EditorialRegistration />

      {/* ORION V8.3 HYBRID EDITORIAL + CINEMATIC + CHARACTER SYSTEM */}
      <V8HybridRegistration />

      {/* ORION V8.4 CINEMATIC CHARACTER + OBJECT INTERACTION ENGINE */}
      <V84Registration />

      {/* ORION V8.6 ADAPTIVE 2D MOTION GRAPHIC ENGINE */}
      <V86Registration />

      {/* ORION V8.7 CLAUDE-INSPIRED UI MOTION STORYTELLING */}
      <V87Registration />
    </>
  );
};
