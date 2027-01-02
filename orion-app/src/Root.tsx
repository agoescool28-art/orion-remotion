import React from "react";
import {Composition} from "remotion";
import {KanbanSystemVideo, KANBAN_DURATION} from "./KanbanSystemVideo";
import { KanbanInteractiveLong, KANBAN_INTERACTIVE_DURATION } from "./KanbanInteractiveLong";
import {project} from "./project";
import {FullNarrative} from "./FullNarrative";
import {IndustryEvolution, INDUSTRY_DURATION} from "./IndustryEvolution";
import { InteractiveMotionUpgrade, INTERACTIVE_MOTION_DURATION } from "./narrative/InteractiveMotionUpgrade";
import { InteractiveStorytellingV92, V92_DURATION } from "./narrative/InteractiveStorytellingV92";

const TOTAL_FRAMES = project.scenes.reduce(
  (total, scene) => total + scene.durationFrames,
  0
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ORION-KANBAN-SYSTEM"
        component={KanbanSystemVideo}
        durationInFrames={KANBAN_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ORION-KANBAN-INTERACTIVE-LONG"
        component={KanbanInteractiveLong}
        durationInFrames={KANBAN_INTERACTIVE_DURATION}
        fps={30}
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
        id="ORION-V9-1-INTERACTIVE-MOTION"
        component={InteractiveMotionUpgrade}
        durationInFrames={INTERACTIVE_MOTION_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ORION-V9-2-INTERACTIVE-STORY"
        component={InteractiveStorytellingV92}
        durationInFrames={V92_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="INDUSTRY-EVOLUTION-50"
        component={IndustryEvolution}
        durationInFrames={INDUSTRY_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
