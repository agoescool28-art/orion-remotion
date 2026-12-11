import type {NarrativeIntent, VisualMode} from "./types";

/** A deterministic first-pass visual planner. Later versions can accept AI-authored
 * beat metadata, but rendering stays deterministic and reproducible. */
export const chooseVisualMode = (intent: NarrativeIntent): VisualMode => {
  switch (intent) {
    case "cause-effect":
      return "diagram";
    case "process":
      return "diorama";
    case "relationship":
      return "kinetic";
  }
};

export const visualPrinciple = (mode: VisualMode): string => {
  const principles: Record<VisualMode, string> = {
    diorama: "show a process through physical object movement",
    kinetic: "make the key idea transform and take visual priority",
    diagram: "make cause, effect, and connection explicit",
  };
  return principles[mode];
};


// Narrative-first visual effect planning is kept separate from visual-mode selection.
export {planNarrativeEffects} from "./effects/effectPlanner";
export type {EffectContext, PlannedEffect} from "./effects/effectTypes";
