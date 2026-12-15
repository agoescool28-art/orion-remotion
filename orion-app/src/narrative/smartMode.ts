import type { NarrativeIntent, VisualArchetype } from "./sceneSchema";

export type SmartContentType = "history" | "biography" | "lesson" | "tutorial" | "process" | "explainer" | "documentary" | "data_report" | "mixed";
export type SmartModeDirection = {
  contentType: SmartContentType;
  intent: NarrativeIntent;
  archetype: VisualArchetype;
  confidence: "high" | "medium" | "low";
  visualChangeSeconds: number;
  transitionPalette: Array<"match_cut" | "object_morph" | "line_continuation" | "camera_push" | "layered_wipe" | "crossfade" | "hard_cut">;
  rationale: string[];
};

const rules: Array<{ type: SmartContentType; patterns: RegExp[] }> = [
  { type: "tutorial", patterns: [/tutorial|cara menggunakan|cara membuat|panduan langkah|klik tombol|buka aplikasi/i] },
  { type: "history", patterns: [/sejarah|peristiwa|reformasi|kemerdekaan|perang|abad ke|tahun \d{3,4}/i] },
  { type: "biography", patterns: [/lahir|wafat|riwayat hidup|perjalanan hidup|biografi|tokoh/i] },
  { type: "data_report", patterns: [/data|statistik|persentase|persen|kpi|produksi|meningkat \d|menurun \d/i] },
  { type: "process", patterns: [/proses|tahapan|langkah pertama|berikutnya|alur kerja|perakitan|inspeksi/i] },
  { type: "lesson", patterns: [/bab|materi|pelajaran|pengertian|definisi|syarat|rukun|hukum|konsep/i] },
  { type: "explainer", patterns: [/mengapa|bagaimana|penyebab|dampak|penjelasan|artinya/i] },
  { type: "documentary", patterns: [/dokumenter|laporan khusus|investigasi|arsip/i] },
];

const directionByType: Record<SmartContentType, { intent: NarrativeIntent; archetype: VisualArchetype; transitions: SmartModeDirection["transitionPalette"] }> = {
  history: { intent: "historical_event", archetype: "timeline", transitions: ["match_cut", "camera_push", "crossfade"] },
  biography: { intent: "person_or_character", archetype: "character_action", transitions: ["match_cut", "object_morph", "crossfade"] },
  lesson: { intent: "concept_or_transition", archetype: "visual_metaphor", transitions: ["object_morph", "line_continuation", "hard_cut"] },
  tutorial: { intent: "process_or_progression", archetype: "object_transformation", transitions: ["match_cut", "camera_push", "hard_cut"] },
  process: { intent: "process_or_progression", archetype: "animated_diagram", transitions: ["line_continuation", "object_morph", "camera_push"] },
  explainer: { intent: "cause_and_effect", archetype: "animated_diagram", transitions: ["line_continuation", "object_morph", "crossfade"] },
  documentary: { intent: "historical_event", archetype: "cinematic_photo", transitions: ["match_cut", "camera_push", "crossfade"] },
  data_report: { intent: "data_or_numbers", archetype: "kinetic_data", transitions: ["layered_wipe", "hard_cut", "line_continuation"] },
  mixed: { intent: "concept_or_transition", archetype: "visual_metaphor", transitions: ["match_cut", "object_morph", "line_continuation"] },
};

/** Transparent heuristic classifier. It suggests visual direction; it does not invent source facts. */
export const selectSmartMode = (text: string, override?: SmartContentType): SmartModeDirection => {
  const scores = rules.map((rule) => ({ type: rule.type, score: rule.patterns.filter((pattern) => pattern.test(text)).length }))
    .sort((a, b) => b.score - a.score);
  const top = scores[0];
  const type = override ?? (top.score === 0 ? "mixed" : top.type);
  const direction = directionByType[type];
  const confidence = override || (top.score > 0 && top.score > (scores[1]?.score ?? 0)) ? "high" : top.score > 0 ? "medium" : "low";
  return {
    contentType: type,
    intent: direction.intent,
    archetype: direction.archetype,
    confidence,
    visualChangeSeconds: 3,
    transitionPalette: direction.transitions,
    rationale: [
      override ? "Jenis konten ditentukan editor." : top.score ? `Pola bahasa terdeteksi untuk kategori ${type}.` : "Tidak cukup sinyal; memakai arahan campuran yang konservatif.",
      "Arketipe adalah arahan awal; pergantian visual ditentukan per segmen, bukan satu template untuk seluruh video.",
      "Fakta, data, arsip, dan tampilan antarmuka harus berasal dari sumber/aset yang disediakan.",
    ],
  };
};
