import React from "react";
import { Composition } from "remotion";
import { project } from "./project";
import { AKAL_SEHAT_COPY } from "./narrative/akalSehatCopy";
import { validateAkalSehatEpisode07 } from "./narrative/validateAkalSehatEpisode07";
import { AkalSehatEpisode07, AKAL_SEHAT_EPISODE_07_DURATION } from "./narrative/AkalSehatEpisode07";
import { OrionV39PerformanceDemo, ORION_V39_DEMO_DURATION } from "./narrative/OrionV39PerformanceDemo";
import { OrionV310ActionStoryDemo, ORION_V310_DEMO_DURATION } from "./narrative/OrionV310ActionStoryDemo";
import { OrionV311ActionStoryDemo, ORION_V311_DEMO_DURATION } from "./narrative/OrionV311InteractionDemo";
import { validateCopyFields } from "./narrative/copyQualityGate";
import { validateAdaptiveMotionDirector } from "./narrative/AdaptiveMotionDirector";
import { FullNarrative } from "./FullNarrative";
import { AdaptiveCardShowcase, ADAPTIVE_CARD_SHOWCASE_DURATION } from "./narrative/AdaptiveCardShowcase";
import { KineticTypographyShowcase, KINETIC_TYPOGRAPHY_SHOWCASE_DURATION } from "./narrative/KineticTypographyShowcase";
import { CharacterCardInteraction, CHARACTER_CARD_INTERACTION_DURATION } from "./narrative/CharacterCardInteraction";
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

const episodeValidation = validateAkalSehatEpisode07();
if (!episodeValidation.valid) {
  throw new Error(`Bab 07 production validation failed: ${episodeValidation.issues.map((issue) => `${issue.id}: ${issue.code}`).join(", ")}`);
}

const adaptiveMotionIssues = validateAdaptiveMotionDirector();
if (adaptiveMotionIssues.length > 0) {
  throw new Error("ORION adaptive motion validation failed: " + adaptiveMotionIssues.join(", "));
}

const copyIssues = validateCopyFields(AKAL_SEHAT_COPY);
if (copyIssues.length > 0) {
  throw new Error(`ORION copy quality gate failed: ${copyIssues.map((issue) => `${issue.id}: ${issue.code}`).join(", ")}`);
}

const TOTAL_FRAMES = project.scenes.reduce(
  (total, scene) => total + scene.durationFrames,
  0
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ORION-V3-9-PERFORMANCE-DEMO"
        component={OrionV39PerformanceDemo}
        durationInFrames={ORION_V39_DEMO_DURATION}
        fps={24}
        width={1080}
        height={1920}
      />
      <Composition
        id="ORION-V3-10-ACTION-STORY-DEMO"
        component={OrionV310ActionStoryDemo}
        durationInFrames={ORION_V310_DEMO_DURATION}
        fps={24}
        width={1080}
        height={1920}
      />
      <Composition
        id="ORION-V3-11-INTERACTION-DEMO"
        component={OrionV311ActionStoryDemo}
        durationInFrames={ORION_V311_DEMO_DURATION}
        fps={24}
        width={1080}
        height={1920}
      />
      <Composition
        id="ORION-AKAL-SEHAT-BAB-07"
        component={AkalSehatEpisode07}
        durationInFrames={AKAL_SEHAT_EPISODE_07_DURATION}
        fps={24}
        width={1080}
        height={1920}
      />
      <Composition
        id="ORION-FULL-NARRATIVE"
        component={FullNarrative}
        durationInFrames={TOTAL_FRAMES}
        fps={project.fps}
        width={project.width}
        height={project.height}
      />
      <Composition
        id="ORION-V3-ADAPTIVE-CARD-SHOWCASE"
        component={AdaptiveCardShowcase}
        durationInFrames={ADAPTIVE_CARD_SHOWCASE_DURATION}
        fps={project.fps}
        width={project.width}
        height={project.height}
      />
      <Composition
        id="ORION-V3-2-KINETIC-TYPOGRAPHY-SHOWCASE"
        component={KineticTypographyShowcase}
        durationInFrames={KINETIC_TYPOGRAPHY_SHOWCASE_DURATION}
        fps={project.fps}
        width={project.width}
        height={project.height}
      />
      <Composition
        id="ORION-V3-2-CHARACTER-CARD-INTERACTION"
        component={CharacterCardInteraction}
        durationInFrames={CHARACTER_CARD_INTERACTION_DURATION}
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
    </>
  );
};
