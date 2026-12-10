export type VisualEventAction = "reveal" | "move" | "pulse" | "transform";

export interface VisualEvent {
  id: string;
  startFrame: number;
  durationFrames: number;
  target: string;
  action: VisualEventAction;
  from?: {x?: number; y?: number; scale?: number; opacity?: number; rotate?: number};
  to?: {x?: number; y?: number; scale?: number; opacity?: number; rotate?: number};
  easing?: "linear" | "smooth";
}

export const getEventProgress = (frame: number, event: VisualEvent): number => {
  const raw = Math.max(0, Math.min(1, (frame - event.startFrame) / Math.max(1, event.durationFrames)));
  if (event.easing === "linear") return raw;
  return raw * raw * (3 - 2 * raw);
};
