import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneItem } from "./DynamicMotionVideo";

export const GeneratedScenes: React.FC<{
  scenes: SceneItem[];
  theme: string;
}> = () => {
  return <AbsoluteFill style={{ backgroundColor: "#061410" }} />;
};

export default GeneratedScenes;
