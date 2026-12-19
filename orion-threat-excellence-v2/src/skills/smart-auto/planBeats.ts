import {
  applyGlossary,
  pickArchetype,
  smartAutoConfig,
  type RhetoricalRole,
  type SmartBeat,
  type VisualArchetype,
} from "./index";

export interface RawBeatInput {
  id: string;
  start_ms: number;
  end_ms: number;
  rhetorical_role: RhetoricalRole;
  emphasis_tokens?: string[];
  data_payload?: Record<string, unknown>;
  needs_broll?: boolean;
  caption_raw: string;
}

export function buildSmartBeats(
  rawBeats: RawBeatInput[],
  extraGlossary: Record<string, string> = {}
): SmartBeat[] {
  const glossary = {
    ...smartAutoConfig.auto_glossary_example,
    ...extraGlossary,
  };
  const pool = smartAutoConfig.role_to_archetype_pool as Record<
    RhetoricalRole,
    VisualArchetype[]
  >;
  const { memory_window, caption_rules } = smartAutoConfig.rules;

  const recentArchetypes: VisualArchetype[] = [];

  return rawBeats.map((beat, idx) => {
    const visual_archetype = pickArchetype(
      beat.rhetorical_role,
      pool,
      recentArchetypes,
      memory_window
    );
    recentArchetypes.push(visual_archetype);

    const cleaned = applyGlossary(beat.caption_raw, glossary).trim();
    const caption_clean = wrapCaptionLines(
      cleaned,
      caption_rules.max_lines,
      caption_rules.max_chars_per_line
    );

    const cameras = [
      "micro_zoom_in",
      "static_subtle_drift",
      "focus_mask_shift",
      "micro_zoom_out",
    ] as const;
    const transitions = [
      "cross_dissolve",
      "directional_wipe",
      "mask_reveal",
      "morph_scale",
    ] as const;

    return {
      id: beat.id,
      start_ms: beat.start_ms,
      end_ms: beat.end_ms,
      rhetorical_role: beat.rhetorical_role,
      visual_archetype,
      camera_move: cameras[idx % cameras.length],
      transition_in: transitions[idx % transitions.length],
      emphasis_tokens: (beat.emphasis_tokens ?? []).slice(0, 4),
      data_payload: beat.data_payload ?? {},
      needs_broll: Boolean(beat.needs_broll),
      caption_clean,
    };
  });
}

function wrapCaptionLines(
  text: string,
  maxLines: number,
  maxCharsPerLine: number
): string {
  const words = text.replace(/\s+/g, " ").split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (lines.length < maxLines && current) {
    lines.push(current);
  }
  return lines.join("\n");
}
