import type {VisualEvent} from "./visualEvents";
import {ObjectMotionController} from "./ObjectMotionController";

/** Resolves deterministic frame-based visual events for Remotion compositions. */
export class VisualEventEngine {
  private readonly controller: ObjectMotionController;

  constructor(events: VisualEvent[]) {
    this.controller = new ObjectMotionController(events);
  }

  activeAt(frame: number): VisualEvent[] {
    return this.controller.getEventsAt(frame);
  }

  forObject(target: string): VisualEvent[] {
    return this.controller.getEventsFor(target);
  }
}
