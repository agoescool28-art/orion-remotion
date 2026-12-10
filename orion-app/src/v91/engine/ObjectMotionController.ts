import type {VisualEvent} from "./visualEvents";

export class ObjectMotionController {
  private readonly events: VisualEvent[];

  constructor(events: VisualEvent[]) {
    this.events = [...events].sort((a,b)=>a.startFrame-b.startFrame);
  }

  getEventsAt(frame: number): VisualEvent[] {
    return this.events.filter((event)=>frame>=event.startFrame && frame<=event.startFrame+event.durationFrames);
  }

  getEventsFor(target: string): VisualEvent[] {
    return this.events.filter((event)=>event.target===target);
  }
}
