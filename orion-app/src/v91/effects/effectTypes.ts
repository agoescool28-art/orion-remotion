export type EffectFamily =
  | "camera"
  | "typography"
  | "spatial"
  | "interface"
  | "data"
  | "transition"
  | "atmosphere"
  | "object";

export type EffectIntensity = "subtle" | "balanced" | "bold";

export interface EffectContext {
  intent: "cause-effect" | "process" | "relationship";
  emphasis: string[];
  hasPresenter: boolean;
  hasData: boolean;
  hasObjects: boolean;
  energy: "calm" | "steady" | "high";
}

export interface OrionEffectPreset {
  id: string;
  family: EffectFamily;
  purpose: string;
  bestFor: string[];
  intensity: EffectIntensity;
  durationSeconds: { min: number; max: number };
  requires: Array<"presenter" | "data" | "objects">;
  avoidWith: string[];
  motionPrinciple: string;
}

export interface PlannedEffect {
  presetId: string;
  reason: string;
  priority: number;
  startOffsetSeconds: number;
  durationSeconds: number;
  intensity: EffectIntensity;
}
