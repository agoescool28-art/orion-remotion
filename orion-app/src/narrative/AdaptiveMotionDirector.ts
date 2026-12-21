import type { MotionPreset } from "./KineticTypographyPresets";
import type { CardEntrance } from "./AdaptiveCardMotion";
import type { NarrativeIntent } from "./sceneSchema";

export type TypographyRole = "heading" | "body" | "quote" | "key-term" | "number" | "transition" | "hook";
export type CardLayout = "vertical" | "grid";
export type MotionIntensity = "calm" | "balanced" | "dynamic";

export type AdaptiveMotionInput = {
  text: string;
  title?: string;
  intent: NarrativeIntent;
  role?: TypographyRole;
  cardCount?: number;
  durationFrames: number;
  intensity?: MotionIntensity;
  presetOverride?: MotionPreset;
};

export type AdaptiveMotionPlan = {
  preset: MotionPreset;
  role: TypographyRole;
  presetReason: string;
  typographyDurationFrames: number;
  emphasisWords: string[];
  card: {
    layout: CardLayout;
    columns: 1 | 2;
    entrance: CardEntrance;
    staggerFrames: number;
    exitFrames: number;
    showConnectors: boolean;
    intensity: MotionIntensity;
  };
  warnings: string[];
};

const PRESETS: readonly MotionPreset[] = [
  "typewriter", "tracking", "letter-wave", "mask-reveal", "highlighter-wipe",
  "blur-in", "counting", "spring-pop", "text-morph", "scramble",
];

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const inferRole = (text: string, title = ""): TypographyRole => {
  const value = `${title} ${text}`.trim();
  if (/(?:\b\d+(?:[.,]\d+)?\s?%|\b\d+(?:[.,]\d+)?\s?(?:persen|unit|menit|jam|hari|tahun|rupiah|kg|ton))\b/i.test(value)) return "number";
  if (/\b(?:0x[\da-f]+|[A-Z]{2,}\d{2,}|kode|serial number|nomor seri|id:)\b/i.test(value)) return "key-term";
  if (/["“”‘’«»]/.test(text) || /\b(?:kutipan|pepatah|mahfuzhat|hadis|ayat)\b/i.test(value)) return "quote";
  if (/\b(?:sebelum|sesudah|berubah menjadi|bertransformasi|kemudian|selanjutnya|tahap|proses)\b/i.test(value)) return "transition";
  if (/\b(?:penting|ingat|perhatikan|fakta|ternyata|jangan lupa|kunci utama)\b/i.test(value)) return "hook";
  if (/\b(?:karena|sebab|akibat|dampak|makna|prinsip|inti|gagasan)\b/i.test(value)) return "key-term";
  return title.trim() ? "heading" : "body";
};

const choosePreset = (input: AdaptiveMotionInput, role: TypographyRole): { preset: MotionPreset; reason: string } => {
  if (input.presetOverride) {
    return { preset: input.presetOverride, reason: "Preset dikunci editor; pilihan manual mengalahkan rekomendasi otomatis." };
  }
  const value = `${input.title ?? ""} ${input.text}`;
  if (/\b(?:0x[\da-f]+|[A-Z]{2,}\d{2,}|kode|serial number|nomor seri|id:)\b/i.test(value)) {
    return { preset: "scramble", reason: "Kode atau identifier perlu reveal bertahap yang terkontrol." };
  }
  switch (role) {
    case "number": return { preset: "counting", reason: "Angka atau metrik membutuhkan animasi hitung yang terbaca." };
    case "quote": return { preset: "typewriter", reason: "Kutipan perlu dibaca bertahap dengan tempo yang terjaga." };
    case "transition": return { preset: "text-morph", reason: "Bahasa perubahan atau urutan cocok divisualkan sebagai transformasi." };
    case "hook": return { preset: "spring-pop", reason: "Hook perlu aksen masuk yang tegas tanpa berlebihan." };
    case "key-term": return { preset: "highlighter-wipe", reason: "Istilah inti perlu disorot tepat saat maknanya dijelaskan." };
    case "heading": return { preset: "mask-reveal", reason: "Judul utama dibuka dengan reveal yang bersih dan terarah." };
    case "body": {
      if (input.intent === "historical_event" || input.intent === "concept_or_transition") {
        return { preset: "blur-in", reason: "Narasi pengantar membutuhkan pembentukan fokus yang lembut." };
      }
      if (input.intent === "person_or_character" || input.intent === "place_and_origin") {
        return { preset: "letter-wave", reason: "Narasi tokoh atau perjalanan diberi aksen ritmis yang ringan." };
      }
      return { preset: "tracking", reason: "Teks informatif menggunakan tracking untuk menjaga hierarki editorial." };
    }
  }
};

const collectEmphasisWords = (text: string): string[] => {
  const candidates = text.match(/\b(?:penting|kunci|utama|sehat|buku|produksi|kualitas|meningkat|menurun|efisiensi|risiko|hasil|sebab|akibat|transformasi|inovasi)\b/gi) ?? [];
  return Array.from(new Set(candidates.map((word) => word.toLocaleLowerCase("id-ID"))).values()).slice(0, 4);
};

export const createAdaptiveMotionPlan = (input: AdaptiveMotionInput): AdaptiveMotionPlan => {
  const safeDuration = Math.max(1, Math.floor(input.durationFrames));
  const role = input.role ?? inferRole(input.text, input.title);
  const selected = choosePreset(input, role);
  const cardCount = Math.max(0, Math.floor(input.cardCount ?? 0));
  const intensity = input.intensity ?? "dynamic";
  const entrance: CardEntrance = input.intent === "process_or_progression"
    ? "stack-build"
    : input.intent === "cause_and_effect" || input.intent === "data_or_numbers"
      ? "orbit-in"
      : input.intent === "person_or_character"
        ? "slide-pop"
        : "float-in";
  const staggerBase = intensity === "dynamic" ? 7 : intensity === "balanced" ? 11 : 16;
  const staggerFrames = cardCount > 3 ? Math.max(5, staggerBase - 2) : staggerBase;
  const typographyDurationFrames = clamp(Math.round(Array.from(input.text).length * 0.58), 16, Math.min(48, safeDuration));
  const warnings: string[] = [];
  if (input.durationFrames < 1) warnings.push("Durasi scene tidak valid; rencana menggunakan minimal satu frame.");
  if (cardCount > 6) warnings.push("Lebih dari enam kartu berisiko menurunkan keterbacaan; pecah menjadi beberapa beat.");
  if (cardCount > 0 && safeDuration < cardCount * staggerFrames + 18) warnings.push("Jendela waktu kartu terlalu sempit untuk stagger dan exit yang nyaman.");
  return {
    preset: selected.preset,
    role,
    presetReason: selected.reason,
    typographyDurationFrames,
    emphasisWords: collectEmphasisWords(input.text),
    card: {
      layout: cardCount >= 3 ? "grid" : "vertical",
      columns: cardCount >= 3 ? 2 : 1,
      entrance,
      staggerFrames,
      exitFrames: clamp(Math.round(safeDuration * 0.12), 8, 20),
      showConnectors: cardCount >= 2 && (input.intent === "process_or_progression" || input.intent === "cause_and_effect" || input.intent === "data_or_numbers"),
      intensity,
    },
    warnings,
  };
};

/** Guardrail used by the root composition so preset coverage is checked on every CI build. */
export const validateAdaptiveMotionDirector = (): string[] => {
  const issues: string[] = [];
  if (PRESETS.length !== 10) issues.push(`Expected 10 presets, received ${PRESETS.length}.`);
  const examples: Array<{ input: AdaptiveMotionInput; expected: MotionPreset }> = [
    { input: { text: "Produksi naik 24 persen", intent: "data_or_numbers", durationFrames: 90 }, expected: "counting" },
    { input: { text: "Kutipan: خير جليس في الزمان كتاب", intent: "concept_or_transition", durationFrames: 90 }, expected: "typewriter" },
    { input: { text: "Tahap pertama kemudian berubah menjadi tahap kedua", intent: "process_or_progression", durationFrames: 90 }, expected: "text-morph" },
    { input: { text: "Ingat, ini kunci utama", intent: "concept_or_transition", durationFrames: 90 }, expected: "spring-pop" },
    { input: { text: "Kualitas adalah prinsip penting", intent: "cause_and_effect", durationFrames: 90 }, expected: "highlighter-wipe" },
    { input: { text: "Pengantar", title: "Pengantar", intent: "historical_event", durationFrames: 90 }, expected: "mask-reveal" },
    { input: { text: "Perjalanan panjang", intent: "historical_event", durationFrames: 90 }, expected: "blur-in" },
    { input: { text: "Tokoh utama memimpin perjalanan", intent: "person_or_character", durationFrames: 90 }, expected: "letter-wave" },
    { input: { text: "Informasi tambahan", intent: "data_or_numbers", durationFrames: 90 }, expected: "tracking" },
    { input: { text: "Kode ORN2027", intent: "concept_or_transition", durationFrames: 90 }, expected: "scramble" },
  ];
  for (const [index, example] of examples.entries()) {
    const actual = createAdaptiveMotionPlan(example.input).preset;
    if (actual !== example.expected) issues.push(`Preset scenario ${index + 1}: expected ${example.expected}, received ${actual}.`);
  }
  const override = createAdaptiveMotionPlan({
    text: "Produksi naik 24 persen",
    intent: "data_or_numbers",
    durationFrames: 90,
    presetOverride: "tracking",
  });
  if (override.preset !== "tracking") issues.push("Manual preset override must take precedence.");
  const crowded = createAdaptiveMotionPlan({
    text: "Kartu terlalu banyak",
    intent: "concept_or_transition",
    durationFrames: 30,
    cardCount: 7,
  });
  if (!crowded.warnings.some((warning) => warning.includes("enam kartu"))) issues.push("Card-count guardrail did not warn for crowded layouts.");
  return issues;
};
