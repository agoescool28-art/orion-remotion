import type { AudioWordCue } from "../audio/types";
import type { SceneData } from "../project";

export type TimelineEventKind = "vo_word" | "graphic_reveal" | "graphic_exit" | "visual_action" | "sfx";
export type TimelineEvent = {
  id: string;
  kind: TimelineEventKind;
  startFrame: number;
  endFrame: number;
  sceneIndex?: number;
  cueText?: string;
  target?: string;
  asset?: string;
  gain?: number;
  source: "word_alignment" | "scene_beat" | "editor";
};

export type TimelineIssue = {
  code: "INVALID_SCENE_DURATION" | "BEAT_OUTSIDE_SCENE" | "DUPLICATE_EVENT_ID" | "INVALID_EVENT_RANGE" | "MISSING_SFX_ASSET" | "EVENT_AFTER_PROJECT";
  message: string;
  eventId?: string;
};

export type UnifiedTimeline = {
  fps: number;
  durationFrames: number;
  events: TimelineEvent[];
  issues: TimelineIssue[];
};

const uniqueById = (events: TimelineEvent[]) => {
  const seen = new Set<string>();
  return events.filter((event) => {
    if (seen.has(event.id)) return false;
    seen.add(event.id);
    return true;
  });
};

/**
 * Builds a frame-based event schedule. Word alignment is authoritative for VO.
 * Scene beats are local-frame editorial triggers and are never silently shifted.
 */
export const buildUnifiedTimeline = (
  scenes: SceneData[],
  words: AudioWordCue[],
  fps: number,
): UnifiedTimeline => {
  const issues: TimelineIssue[] = [];
  let cursor = 0;
  const events: TimelineEvent[] = [];

  scenes.forEach((scene, sceneIndex) => {
    if (!Number.isInteger(scene.durationFrames) || scene.durationFrames < 1) {
      issues.push({ code: "INVALID_SCENE_DURATION", message: `Scene ${sceneIndex + 1} has an invalid duration.` });
      return;
    }

    scene.beats.forEach((beat, beatIndex) => {
      const start = beat.start;
      const end = beat.start + beat.duration;
      const id = `scene-${sceneIndex + 1}-beat-${beatIndex + 1}`;
      if (!Number.isInteger(start) || !Number.isInteger(beat.duration) || start < 0 || beat.duration < 1 || end > scene.durationFrames) {
        issues.push({
          code: "BEAT_OUTSIDE_SCENE",
          eventId: id,
          message: `Beat "${beat.text}" spans local frames ${start}–${end}; scene duration is ${scene.durationFrames} frames. Timing was not auto-corrected.`,
        });
      }
      const safeStart = Math.max(0, start);
      const safeEnd = Math.max(safeStart + 1, end);
      events.push({
        id,
        kind: "graphic_reveal",
        startFrame: cursor + safeStart,
        endFrame: cursor + safeEnd,
        sceneIndex,
        cueText: beat.text,
        target: "kinetic graphic / text",
        source: "scene_beat",
      });
    });
    cursor += scene.durationFrames;
  });

  words.forEach((word, index) => {
    const startFrame = Math.round(word.start * fps);
    const endFrame = Math.max(startFrame + 1, Math.round(word.end * fps));
    events.push({
      id: `vo-word-${index + 1}`,
      kind: "vo_word",
      startFrame,
      endFrame,
      cueText: word.text,
      source: "word_alignment",
    });
  });

  const durationFrames = cursor;
  const sorted = uniqueById(events).sort((a, b) => a.startFrame - b.startFrame);
  const seen = new Set<string>();
  for (const event of events) {
    if (seen.has(event.id)) issues.push({ code: "DUPLICATE_EVENT_ID", eventId: event.id, message: `Duplicate event id: ${event.id}` });
    seen.add(event.id);
    if (event.startFrame < 0 || event.endFrame <= event.startFrame) {
      issues.push({ code: "INVALID_EVENT_RANGE", eventId: event.id, message: `Invalid frame range for ${event.id}.` });
    }
    if (event.kind === "sfx" && !event.asset) {
      issues.push({ code: "MISSING_SFX_ASSET", eventId: event.id, message: `SFX event ${event.id} has no asset.` });
    }
    if (event.startFrame >= durationFrames && event.kind !== "vo_word") {
      issues.push({ code: "EVENT_AFTER_PROJECT", eventId: event.id, message: `Event ${event.id} starts after the project duration.` });
    }
  }
  return { fps, durationFrames, events: sorted, issues };
};

export const getActiveEvents = (timeline: UnifiedTimeline, frame: number) =>
  timeline.events.filter((event) => frame >= event.startFrame && frame < event.endFrame);

export const groupWordsIntoPhrases = (words: AudioWordCue[], fps: number, maxGapFrames = 10) => {
  const phrases: Array<{ id: string; text: string; startFrame: number; endFrame: number }> = [];
  let current: typeof phrases[number] | undefined;
  words.forEach((word, index) => {
    const startFrame = Math.round(word.start * fps);
    const endFrame = Math.max(startFrame + 1, Math.round(word.end * fps));
    if (!current || startFrame - current.endFrame > maxGapFrames) {
      current = { id: `phrase-${phrases.length + 1}`, text: word.text, startFrame, endFrame };
      phrases.push(current);
    } else {
      current.text += ` ${word.text}`;
      current.endFrame = Math.max(current.endFrame, endFrame);
    }
  });
  return phrases;
};
