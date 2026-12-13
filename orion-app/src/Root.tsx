import React from "react";
import {Composition} from "remotion";
import {project} from "./project";
import {FullNarrative} from "./FullNarrative";
import {MotionInfographic} from "./MotionInfographic";
import {OrionSmartModePrototype} from "./OrionSmartModePrototype";
import {ExcelTutorialAdaptive} from "./compositions/ExcelTutorialAdaptive";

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
        id="ORION-SMART-MODE-PROTOTYPE"
        component={OrionSmartModePrototype}
        durationInFrames={540}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ORION-REFERENCE-ADAPTIVE-TUTORIAL"
        component={ExcelTutorialAdaptive}
        durationInFrames={2400}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ORION-MOTION-INFOGRAPHIC"
        component={MotionInfographic}
        durationInFrames={180}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
