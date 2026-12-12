import React from "react";
import {Composition} from "remotion";
import {project} from "./project";
import {FullNarrative} from "./FullNarrative";
import {V91Composition, V91_CONFIG} from "./v91/V91Composition";
import {V911Composition, V911_CONFIG} from "./v91/V911Composition";
import {V92Composition, V92_CONFIG} from "./v91/V92Composition";
import {RetirementRights70, RETIREMENT_RIGHTS_CONFIG} from "./RetirementRights70";
import {RetirementRightsFull, RETIREMENT_FULL_CONFIG} from "./RetirementRightsFull";

const TOTAL_FRAMES = project.scenes.reduce(
  (total, scene) => total + scene.durationFrames,
  0
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={RETIREMENT_FULL_CONFIG.id}
        component={RetirementRightsFull}
        durationInFrames={RETIREMENT_FULL_CONFIG.durationInFrames}
        fps={RETIREMENT_FULL_CONFIG.fps}
        width={RETIREMENT_FULL_CONFIG.width}
        height={RETIREMENT_FULL_CONFIG.height}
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
        id={V911_CONFIG.id}
        component={V911Composition}
        durationInFrames={V911_CONFIG.durationInFrames}
        fps={V911_CONFIG.fps}
        width={V911_CONFIG.width}
        height={V911_CONFIG.height}
      />
      <Composition
        id={V91_CONFIG.id}
        component={V91Composition}
        durationInFrames={V91_CONFIG.durationInFrames}
        fps={V91_CONFIG.fps}
        width={V91_CONFIG.width}
        height={V91_CONFIG.height}
      />
      <Composition
        id={RETIREMENT_RIGHTS_CONFIG.id}
        component={RetirementRights70}
        durationInFrames={RETIREMENT_RIGHTS_CONFIG.durationInFrames}
        fps={RETIREMENT_RIGHTS_CONFIG.fps}
        width={RETIREMENT_RIGHTS_CONFIG.width}
        height={RETIREMENT_RIGHTS_CONFIG.height}
      />
      <Composition
        id={V92_CONFIG.id}
        component={V92Composition}
        durationInFrames={V92_CONFIG.durationInFrames}
        fps={V92_CONFIG.fps}
        width={V92_CONFIG.width}
        height={V92_CONFIG.height}
      />
    </>
  );
};
