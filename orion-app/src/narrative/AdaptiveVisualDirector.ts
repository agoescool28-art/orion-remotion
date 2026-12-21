import { selectSmartMode, type SmartContentType, type SmartModeDirection } from "./smartMode";
import { createAdaptiveMotionPlan, type AdaptiveMotionPlan, type MotionIntensity, type TypographyRole } from "./AdaptiveMotionDirector";
import type { MotionPreset } from "./KineticTypographyPresets";
import {
  VISUAL_ARCHETYPES_BY_INTENT,
  type CameraBehavior,
  type NarrativeActionBeat,
  type NarrativeIntent,
  type NarrativeSceneSpec,
  type SceneTransition,
  type VisualArchetype,
} from "./sceneSchema";

export type NarrativeCue = {
  id: string;
  text: string;
  startFrame: number;
  endFrame: number;
};

export type VisualDirectorInput = {
  title: string;
  narration: string;
  durationFrames: number;
  cues?: NarrativeCue[];
  /** Explicit editor direction takes precedence over heuristic classification. */
  contentTypeOverride?: SmartContentType;
  intentOverride?: NarrativeIntent;
  archetypeOverride?: VisualArchetype;
  /** Optional factual hints from the script/editor; never inferred from numeric values. */
  focalSubject?: string;
  /** Optional number of visual cards proposed by the storyboard. */
  cardCount?: number;
  /** Semantic typography role or manual preset selected by the editor. */
  typographyRole?: TypographyRole;
  motionPresetOverride?: MotionPreset;
  motionIntensity?: MotionIntensity;
};

export type IntentScore = {
  intent: NarrativeIntent;
  score: number;
  evidence: string[];
};

export type VisualDirectorPlan = {
  spec: NarrativeSceneSpec;
  confidence: "high" | "medium" | "low";
  scores: IntentScore[];
  rationale: string[];
  warnings: string[];
  motionPlan: AdaptiveMotionPlan;
  smartMode?: SmartModeDirection;
};

const INTENT_RULES: Array<{
  intent: NarrativeIntent;
  patterns: RegExp[];
  evidence: string[];
}> = [
  {
    intent: "data_or_numbers",
    patterns: [/\b\d+(?:[.,]\d+)?\s?%/i, /\b(?:persen|jumlah|angka|data|statistik|meningkat|menurun|rata-rata|target|capaian|produksi)\b/i],
    evidence: ["Persentase, angka, atau istilah metrik ditemukan."],
  },
  {
    intent: "cause_and_effect",
    patterns: [/\b(?:karena|sehingga|akibat|dampaknya|menyebabkan|oleh sebab itu|hasilnya)\b/i],
    evidence: ["Ada penanda hubungan sebab dan akibat."],
  },
  {
    intent: "process_or_progression",
    patterns: [/\b(?:tahap|langkah|proses|pertama|berikutnya|kemudian|selanjutnya|berubah|berkembang|transformasi)\b/i],
    evidence: ["Ada penanda urutan, proses, atau perubahan."],
  },
  {
    intent: "place_and_origin",
    patterns: [/\b(?:berasal dari|lahir di|berlokasi di|bertempat di|perjalanan menuju|menuju|rute|berangkat dari|tiba di|wilayah|kota|desa|provinsi|pulau)\b/i],
    evidence: ["Ada penanda lokasi atau asal."],
  },
  {
    intent: "person_or_character",
    patterns: [/\b(?:tokoh|sosok|pemimpin|presiden|menteri|guru|penemu|pendiri|ia dikenal|beliau)\b/i],
    evidence: ["Narasi menonjolkan orang atau karakter."],
  },
  {
    intent: "historical_event",
    patterns: [/\b(?:sejarah|peristiwa|reformasi|kemerdekaan|perang|dilantik|pada tahun|abad ke)\b/i, /\b(?:19|20)\d{2}\b/],
    evidence: ["Penanda peristiwa atau waktu historis ditemukan."],
  },
  {
    intent: "concept_or_transition",
    patterns: [/\b(?:makna|konsep|gagasan|prinsip|ibarat|seperti|kesimpulan|intinya)\b/i],
    evidence: ["Narasi mengandung konsep atau gagasan abstrak."],
  },
];

const ARCHETYPE_PRIORITY: Record<NarrativeIntent, readonly VisualArchetype[]> = {
  historical_event: ["editorial_storytelling", "timeline", "cinematic_photo", "animated_diagram", "visual_metaphor"],
  place_and_origin: ["map_journey", "cinematic_photo", "visual_metaphor"],
  person_or_character: ["character_action", "character_split_screen", "cinematic_photo", "visual_metaphor"],
  process_or_progression: ["product_exploded_view", "object_transformation", "animated_diagram", "timeline", "character_split_screen"],
  cause_and_effect: ["animated_diagram", "object_transformation", "visual_metaphor", "character_split_screen"],
  data_or_numbers: ["financial_infographic", "kinetic_data", "animated_diagram", "timeline"],
  concept_or_transition: ["editorial_storytelling", "visual_metaphor", "object_transformation", "cinematic_photo", "character_split_screen"],
};

const CAMERA_BY_ARCHETYPE: Record<VisualArchetype, CameraBehavior> = {
  cinematic_photo: "parallax_depth",
  character_action: "follow_subject",
  character_split_screen: "locked",
  product_exploded_view: "slow_push_in",
  financial_infographic: "locked",
  editorial_storytelling: "pan_right",
  animated_diagram: "slow_push_in",
  timeline: "pan_right",
  map_journey: "slow_push_in",
  object_transformation: "slow_push_in",
  kinetic_data: "locked",
  visual_metaphor: "slow_push_in",
};

const TRANSITIONS_BY_ARCHETYPE: Record<VisualArchetype, [SceneTransition, SceneTransition]> = {
  cinematic_photo: ["crossfade", "match_cut"],
  character_action: ["object_morph", "match_cut"],
  character_split_screen: ["layered_wipe", "match_cut"],
  product_exploded_view: ["object_morph", "object_morph"],
  financial_infographic: ["layered_wipe", "hard_cut"],
  editorial_storytelling: ["layered_wipe", "match_cut"],
  animated_diagram: ["line_continuation", "layered_wipe"],
  timeline: ["line_continuation", "camera_push"],
  map_journey: ["camera_push", "crossfade"],
  object_transformation: ["object_morph", "object_morph"],
  kinetic_data: ["layered_wipe", "hard_cut"],
  visual_metaphor: ["object_morph", "match_cut"],
};

const DEFAULT_ACTION: Record<VisualArchetype, { target: string; action: string }> = {
  cinematic_photo: { target: "focal image layers", action: "separate into depth planes and move with restrained parallax" },
  character_action: { target: "main character", action: "perform one visible gesture that communicates the narration" },
  character_split_screen: { target: "two characters and parallel environments", action: "animate two contrasting situations in synchronized split-screen panels" },
  product_exploded_view: { target: "product components", action: "separate components along clear axes, highlight each part, then reassemble the product" },
  financial_infographic: { target: "financial figures and allocations", action: "build a labeled financial flow or comparison from source-backed values" },
  editorial_storytelling: { target: "editorial evidence layers", action: "reveal headline, annotation, source context, and visual evidence progressively" },
  animated_diagram: { target: "diagram elements", action: "connect in sequence to reveal the relationship" },
  timeline: { target: "timeline and event markers", action: "draw forward while each dated event enters in order" },
  map_journey: { target: "route and location markers", action: "trace the route and reveal each location progressively" },
  object_transformation: { target: "main object", action: "change state visibly from the initial form to the resulting form" },
  kinetic_data: { target: "data visualization", action: "count, compare, or grow only when the narration introduces the value" },
  visual_metaphor: { target: "metaphorical object", action: "transform or interact to make the abstract idea tangible" },
};

const unique = (values: string[]) => Array.from(new Set(values));

const classify = (text: string): IntentScore[] => {
  return INTENT_RULES.map((rule) => {
    const hits = rule.patterns.filter((pattern) => pattern.test(text)).length;
    return {
      intent: rule.intent,
      score: hits,
      evidence: hits > 0 ? rule.evidence : [],
    };
  }).sort((a, b) => b.score - a.score);
};

const makeActionBeats = (
  archetype: VisualArchetype,
  durationFrames: number,
  cues: NarrativeCue[],
): NarrativeActionBeat[] => {
  const base = DEFAULT_ACTION[archetype];
  if (cues.length > 0) {
    return cues.map((cue) => ({
      id: cue.id,
      startFrame: Math.max(0, Math.min(durationFrames - 1, cue.startFrame)),
      endFrame: Math.max(1, Math.min(durationFrames, cue.endFrame)),
      target: base.target,
      action: `${base.action}; emphasize cue: "${cue.text}"`,
      linkedCueIds: [cue.id],
    })).filter((beat) => beat.endFrame > beat.startFrame);
  }

  const safeDuration = Math.max(1, durationFrames);
  const beatCount = safeDuration >= 90 ? 3 : safeDuration >= 45 ? 2 : 1;
  return Array.from({ length: beatCount }, (_, index) => {
    const startFrame = Math.floor((safeDuration * index) / beatCount);
    const endFrame = Math.max(startFrame + 1, Math.floor((safeDuration * (index + 1)) / beatCount));
    return {
      id: `auto-${index + 1}`,
      startFrame,
      endFrame: Math.min(safeDuration, endFrame),
      target: base.target,
      action: index === 0 ? base.action : `continue the visual action and reveal the next narrative beat`,
    };
  });
};

/**
 * Transparent rule-based director. It recommends a visual grammar; it does not
 * claim to understand facts that are absent from the supplied narration.
 */
export const directNarrativeScene = (input: VisualDirectorInput): VisualDirectorPlan => {
  const combinedText = `${input.title} ${input.narration}`.trim();
  const scores = classify(combinedText);
  const top = scores[0];
  const second = scores[1];
  const intent = input.intentOverride ?? (top.score > 0 ? top.intent : "concept_or_transition");
  const allowed = VISUAL_ARCHETYPES_BY_INTENT[intent];
  const preferred = ARCHETYPE_PRIORITY[intent].find((candidate) => allowed.includes(candidate)) ?? allowed[0];
  const contrastSignal = /\b(?:dibandingkan|sementara itu|berbeda dengan|vs\.?|versus|pilihan pertama|pilihan kedua|sebelum dan sesudah|lembur|pulang|siang|malam)\b/i.test(combinedText);
  const archetype = input.archetypeOverride && allowed.includes(input.archetypeOverride)
    ? input.archetypeOverride
    : contrastSignal && allowed.includes("character_split_screen")
      ? "character_split_screen"
      : preferred;
  const rationale = unique([
    ...(input.intentOverride ? [`Intent dikunci editor: ${intent}.`] : top.score > 0 ? top.evidence : ["Tidak ada penanda semantik kuat; memakai fallback konsep/metafora."]),
    `Arketipe visual dipilih: ${archetype}.`,
    `Gerak kamera: ${CAMERA_BY_ARCHETYPE[archetype]}.`,
    "Beat visual menggunakan rentang frame lokal; cue VO yang diberikan menjadi jangkar waktu.",
  ]);
  const warnings: string[] = [];
  if (input.durationFrames < 1) warnings.push("Durasi adegan harus minimal 1 frame.");
  if (input.archetypeOverride && !allowed.includes(input.archetypeOverride)) {
    warnings.push(`Override ${input.archetypeOverride} tidak cocok dengan intent ${intent}; pilihan aman digunakan.`);
  }
  if (!input.focalSubject?.trim()) {
    warnings.push("Subjek fokus belum ditentukan; gunakan judul/narasi untuk arahan aset, lalu konfirmasi saat storyboard.");
  }
  if (input.cues?.some((cue) => cue.startFrame < 0 || cue.endFrame > input.durationFrames || cue.endFrame <= cue.startFrame)) {
    warnings.push("Ada cue VO di luar durasi adegan atau dengan rentang tidak valid; periksa timing sebelum render.");
  }
  const [transitionIn, transitionOut] = TRANSITIONS_BY_ARCHETYPE[archetype];
  const spec: NarrativeSceneSpec = {
    intent,
    archetype,
    focalSubject: input.focalSubject?.trim() || input.title.trim() || "subjek utama narasi",
    actionSummary: DEFAULT_ACTION[archetype].action,
    camera: CAMERA_BY_ARCHETYPE[archetype],
    transitionIn,
    transitionOut,
    actionBeats: makeActionBeats(archetype, Math.max(1, input.durationFrames), input.cues ?? []),
  };
  const confidence = input.intentOverride
    ? "high"
    : top.score === 0 ? "low" : top.score > (second?.score ?? 0) ? "high" : "medium";

  const motionPlan = createAdaptiveMotionPlan({
    title: input.title,
    text: input.narration,
    intent,
    role: input.typographyRole,
    cardCount: input.cardCount,
    durationFrames: input.durationFrames,
    intensity: input.motionIntensity,
    presetOverride: input.motionPresetOverride,
  });
  warnings.push(...motionPlan.warnings);

  return { spec, confidence, scores, rationale, warnings, motionPlan };
};

/**
 * Unified entry point: Smart Mode proposes the content grammar, then the
 * narrative director builds frame-based action beats. Explicit editor intent
 * and archetype overrides remain authoritative. Classification is heuristic.
 */
export const directSmartNarrativeScene = (input: VisualDirectorInput): VisualDirectorPlan => {
  const combinedText = `${input.title} ${input.narration}`.trim();
  const smartMode = selectSmartMode(combinedText, input.contentTypeOverride);
  const contrastSignal = /\b(?:dibandingkan|sementara itu|berbeda dengan|vs\.?|versus|pilihan pertama|pilihan kedua|sebelum dan sesudah|lembur|pulang|siang|malam)\b/i.test(combinedText);
  const effectiveIntent = input.intentOverride ?? smartMode.intent;
  const adaptiveArchetype = contrastSignal && VISUAL_ARCHETYPES_BY_INTENT[effectiveIntent].includes("character_split_screen")
    ? "character_split_screen"
    : smartMode.archetype;
  const plan = directNarrativeScene({
    ...input,
    intentOverride: effectiveIntent,
    archetypeOverride: input.archetypeOverride ?? adaptiveArchetype,
  });

  return {
    ...plan,
    confidence: input.intentOverride ? "high" : smartMode.confidence,
    rationale: unique([
      ...smartMode.rationale,
      ...plan.rationale,
      input.archetypeOverride ? `Arketipe dikunci editor: ${input.archetypeOverride}.` : "Arketipe Smart Mode diteruskan ke director dan divalidasi terhadap intent.",
    ]),
    smartMode,
  };
};
