/**
 * ORION V9 narrative contract.
 * This model describes what a scene means and what must happen visually.
 * It deliberately does not prescribe Remotion components or animation values.
 */

export type NarrativeIntent =
  | "historical_event"
  | "place_and_origin"
  | "person_or_character"
  | "process_or_progression"
  | "cause_and_effect"
  | "data_or_numbers"
  | "concept_or_transition";

export type VisualArchetype =
  | "cinematic_photo"
  | "character_action"
  | "character_split_screen"
  | "product_exploded_view"
  | "financial_infographic"
  | "editorial_storytelling"
  | "animated_diagram"
  | "timeline"
  | "map_journey"
  | "object_transformation"
  | "kinetic_data"
  | "visual_metaphor";

export type CameraBehavior =
  | "locked"
  | "slow_push_in"
  | "slow_pull_out"
  | "pan_left"
  | "pan_right"
  | "parallax_depth"
  | "follow_subject";

export type SceneTransition =
  | "match_cut"
  | "object_morph"
  | "line_continuation"
  | "camera_push"
  | "layered_wipe"
  | "crossfade"
  | "hard_cut";

export type NarrativeActionBeat = {
  id: string;
  startFrame: number;
  endFrame: number;
  target: string;
  action: string;
  linkedCueIds?: string[];
};

export type NarrativeSceneSpec = {
  intent: NarrativeIntent;
  archetype: VisualArchetype;
  focalSubject: string;
  actionSummary: string;
  camera: CameraBehavior;
  transitionIn: SceneTransition;
  transitionOut: SceneTransition;
  actionBeats: NarrativeActionBeat[];
};

export const VISUAL_ARCHETYPES_BY_INTENT: Record<
  NarrativeIntent,
  readonly VisualArchetype[]
> = {
  historical_event: ["editorial_storytelling", "cinematic_photo", "timeline", "animated_diagram", "visual_metaphor"],
  place_and_origin: ["map_journey", "cinematic_photo", "visual_metaphor"],
  person_or_character: ["character_action", "character_split_screen", "cinematic_photo", "visual_metaphor"],
  process_or_progression: ["product_exploded_view", "object_transformation", "animated_diagram", "timeline", "character_split_screen"],
  cause_and_effect: ["animated_diagram", "object_transformation", "visual_metaphor", "character_split_screen"],
  data_or_numbers: ["financial_infographic", "kinetic_data", "animated_diagram", "timeline"],
  concept_or_transition: ["editorial_storytelling", "visual_metaphor", "object_transformation", "cinematic_photo", "character_split_screen"],
};
