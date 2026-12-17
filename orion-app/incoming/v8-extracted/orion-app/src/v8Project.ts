import { v7Project } from "./v7Project";

export const v8Project = {
  ...v7Project,
  title: "ORION V8 — EDITORIAL STORY ENGINE",
  scenes: v7Project.scenes,
} as const;

export const V8Metadata = {
  id: "ORION-V8-EDITORIAL-STORY",
  fps: v8Project.fps,
  width: v8Project.width,
  height: v8Project.height,
  durationInFrames: Math.round(v8Project.durationSeconds * v8Project.fps),
};
