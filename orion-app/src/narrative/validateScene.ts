import {
  VISUAL_ARCHETYPES_BY_INTENT,
  type NarrativeSceneSpec,
} from "./sceneSchema";

export type SceneValidationIssue = {
  code:
    | "MISSING_FOCAL_SUBJECT"
    | "MISSING_ACTION_SUMMARY"
    | "NO_ACTION_BEATS"
    | "DUPLICATE_BEAT_ID"
    | "INVALID_BEAT_RANGE"
    | "BEAT_OUTSIDE_SCENE"
    | "MISSING_BEAT_TARGET"
    | "MISSING_BEAT_ACTION"
    | "ARCHETYPE_INTENT_MISMATCH";
  message: string;
  beatId?: string;
};

export type SceneValidationResult = {
  valid: boolean;
  issues: SceneValidationIssue[];
};

/**
 * Validates narrative timing and semantic fit before a scene is rendered.
 * Frames are local to the scene and use an inclusive start / exclusive end.
 */
export const validateNarrativeScene = (
  spec: NarrativeSceneSpec,
  sceneDurationFrames: number,
): SceneValidationResult => {
  const issues: SceneValidationIssue[] = [];
  const allowed = VISUAL_ARCHETYPES_BY_INTENT[spec.intent];

  if (!spec.focalSubject.trim()) {
    issues.push({
      code: "MISSING_FOCAL_SUBJECT",
      message: "Scene must identify its focal subject.",
    });
  }

  if (!spec.actionSummary.trim()) {
    issues.push({
      code: "MISSING_ACTION_SUMMARY",
      message: "Scene must explain the main visual action.",
    });
  }

  if (!allowed.includes(spec.archetype)) {
    issues.push({
      code: "ARCHETYPE_INTENT_MISMATCH",
      message: `Archetype "${spec.archetype}" is not registered for intent "${spec.intent}".`,
    });
  }

  if (spec.actionBeats.length === 0) {
    issues.push({
      code: "NO_ACTION_BEATS",
      message: "Scene needs at least one meaningful visual action beat.",
    });
  }

  const seenIds = new Set<string>();

  for (const beat of spec.actionBeats) {
    if (seenIds.has(beat.id)) {
      issues.push({
        code: "DUPLICATE_BEAT_ID",
        message: `Action beat id "${beat.id}" is duplicated.`,
        beatId: beat.id,
      });
    }
    seenIds.add(beat.id);

    if (
      !Number.isInteger(beat.startFrame) ||
      !Number.isInteger(beat.endFrame) ||
      beat.startFrame < 0 ||
      beat.endFrame <= beat.startFrame
    ) {
      issues.push({
        code: "INVALID_BEAT_RANGE",
        message: "Beat range must use integer frames and end after start.",
        beatId: beat.id,
      });
    }

    if (
      beat.startFrame < 0 ||
      beat.endFrame > sceneDurationFrames
    ) {
      issues.push({
        code: "BEAT_OUTSIDE_SCENE",
        message: `Beat must fit within the scene duration of ${sceneDurationFrames} frames.`,
        beatId: beat.id,
      });
    }

    if (!beat.target.trim()) {
      issues.push({
        code: "MISSING_BEAT_TARGET",
        message: "Action beat must identify the object or character being animated.",
        beatId: beat.id,
      });
    }

    if (!beat.action.trim()) {
      issues.push({
        code: "MISSING_BEAT_ACTION",
        message: "Action beat must describe a visible action, not just a static label.",
        beatId: beat.id,
      });
    }
  }

  return { valid: issues.length === 0, issues };
};
