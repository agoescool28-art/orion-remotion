import React from "react";
import { Composition } from "remotion";
import { project } from "./project";
import { FullNarrative } from "./FullNarrative";
import {
  InfographicShowcase,
  INFOGRAPHIC_SHOWCASE_DURATION,
} from "./narrative/InfographicShowcase";
import {
  AdaptiveDirectorShowcase,
  ADAPTIVE_DIRECTOR_DURATION,
} from "./narrative/AdaptiveDirectorShowcase";
import { ProductionQcShowcase, PRODUCTION_QC_DURATION } from "./narrative/ProductionQcShowcase";
import { AdaptiveVisualRendererShowcase, ADAPTIVE_VISUAL_RENDERER_DURATION } from "./narrative/AdaptiveVisualRenderer";
import {
  KitabShalatEpisode01,
  KITAB_SHALAT_EPISODE_01_DURATION,
} from "./narrative/KitabShalatEpisode01";
import {
  InteractiveMotionUpgrade,
  INTERACTIVE_MOTION_DURATION,
} from "./narrative/InteractiveMotionUpgrade";
import { AisinIndonesiaFilm, AISIN_DURATION } from "./narrative/AisinIndonesiaFilm";
import { CraneStabilityEpisode01, CRANE_STABILITY_DURATION } from "./narrative/CraneStabilityEpisode01";

const TOTAL_FRAMES = project.scenes.reduce(
  (total, scene) => total + scene.durationFrames,
  0
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ORION-FULL-NARRATIVE"
        component={FullNarrative}
        durationInFrames={TOTAL_FRAMES}
        fps={project.fps}
        width={project.width}
        height={project.height}
      />
      <Composition
        id="ORION-V9-ADAPTIVE-DIRECTOR"
        component={AdaptiveDirectorShowcase}
        durationInFrames={ADAPTIVE_DIRECTOR_DURATION}
        fps={project.fps}
        width={project.width}
        height={project.height}
      />
      <Composition
        id="ORION-V9-ADAPTIVE-RENDERER"
        component={AdaptiveVisualRendererShowcase}
        durationInFrames={ADAPTIVE_VISUAL_RENDERER_DURATION}
        fps={project.fps}
        width={project.width}
        height={project.height}
      />
      <Composition
        id="ORION-V9-1-INTERACTIVE-MOTION"
        component={InteractiveMotionUpgrade}
        durationInFrames={INTERACTIVE_MOTION_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ORION-AISIN-INDONESIA"
        component={AisinIndonesiaFilm}
        durationInFrames={AISIN_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ORION-V9-INFOGRAPHIC-SHOWCASE"
        component={InfographicShowcase}
        durationInFrames={INFOGRAPHIC_SHOWCASE_DURATION}
        fps={project.fps}
        width={project.width}
        height={project.height}
      />
      <Composition
        id="ORION-V9-PRODUCTION-QC"
        component={ProductionQcShowcase}
        durationInFrames={PRODUCTION_QC_DURATION}
        fps={project.fps}
        width={project.width}
        height={project.height}
      />
      <Composition
        id="RUBU-IBADAT-KITAB-SHALAT-EP01"
        component={KitabShalatEpisode01}
        durationInFrames={KITAB_SHALAT_EPISODE_01_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ORION-CRANE-STABILITY-EP01"
        component={CraneStabilityEpisode01}
        durationInFrames={CRANE_STABILITY_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
