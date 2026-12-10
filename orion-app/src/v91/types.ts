export type VisualMode = "diorama" | "kinetic" | "diagram";
export type NarrativeIntent = "cause-effect" | "process" | "relationship";
export type MotionAction = "reveal" | "connect" | "transform";

export interface NarrativeBeat {
  id: string;
  startFrame: number;
  durationFrames: number;
  narration: string;
  intent: NarrativeIntent;
  visualMode: VisualMode;
  action: MotionAction;
  objects: string[];
  emphasis: string[];
}

export interface V91Project {
  title: string;
  fps: number;
  width: number;
  height: number;
  beats: NarrativeBeat[];
}
