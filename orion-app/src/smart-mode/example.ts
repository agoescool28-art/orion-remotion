import { createSmartModePlan } from "./planner";
import type { SmartModeRequest } from "./types";

/** Example request for a manufacturing explainer. */
export const manufacturingInsightRequest: SmartModeRequest = {
  title: "Manufacturing Insight — Bottleneck & Kaizen",
  fps: 30,
  width: 1080,
  height: 1920,
  renderer: "remotion",
  allowExternalRenderers: false,
  scenes: [
    {
      id: "problem",
      title: "Bottleneck",
      summary: "Show material accumulating at a constrained production station.",
      durationFrames: 210,
      tags: ["industrial-visualization", "data-visualization", "hud"]
    },
    {
      id: "analysis",
      title: "Process Analysis",
      summary: "Trace the flow of material and reveal the constraint.",
      durationFrames: 240,
      tags: ["data-visualization", "transitions", "3d"]
    },
    {
      id: "solution",
      title: "Kaizen",
      summary: "Animate the improved flow and show the measurable result.",
      durationFrames: 240,
      tags: ["industrial-visualization", "data-visualization", "kinetic-typography"]
    }
  ]
};

export const manufacturingInsightPlan = createSmartModePlan(manufacturingInsightRequest);
