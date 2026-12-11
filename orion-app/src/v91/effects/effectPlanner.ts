import type {EffectContext, PlannedEffect} from "./effectTypes";
import {ORION_EFFECTS} from "./effectCatalog";

const available = (id: string, context: EffectContext): boolean => {
  const effect = ORION_EFFECTS.find((item) => item.id === id);
  if (!effect) return false;
  return effect.requires.every((requirement) => {
    if (requirement === "presenter") return context.hasPresenter;
    if (requirement === "data") return context.hasData;
    return context.hasObjects;
  });
};

/** Selects a small, non-repetitive set of effects from narrative meaning. */
export const planNarrativeEffects = (context: EffectContext): PlannedEffect[] => {
  const candidates: Array<{id: string; reason: string; priority: number}> = [];

  if (context.emphasis.length > 0) {
    candidates.push({id:"phrase-highlight",reason:"The narration contains a phrase that deserves synchronized emphasis.",priority:90});
  }
  if (context.intent === "cause-effect") {
    candidates.push({id:"signal-sweep",reason:"A scan makes the causal relationship legible.",priority:85});
    candidates.push({id:"object-transformation",reason:"The visual change can make the consequence tangible.",priority:80});
  }
  if (context.intent === "process") {
    candidates.push({id:"timeline-unfold",reason:"The idea is understood through ordered stages.",priority:82});
    candidates.push({id:"depth-parallax",reason:"Layered depth helps the viewer read the environment.",priority:55});
  }
  if (context.intent === "relationship") {
    candidates.push({id:"orbiting-artifacts",reason:"Spatial movement can connect related elements.",priority:75});
    candidates.push({id:"message-cascade",reason:"A staggered sequence can clarify exchange or feedback.",priority:60});
  }
  if (context.hasData) {
    candidates.push({id:"metric-build",reason:"A real value or comparison benefits from progressive construction.",priority:88});
  }
  if (context.hasPresenter) {
    candidates.push({id:"subject-lock",reason:"A restrained camera treatment preserves presenter focus.",priority:45});
  }
  if (context.energy === "high") {
    candidates.push({id:"emphasis-punch",reason:"A brief impact accent matches the beat's energy.",priority:65});
  }
  if (context.energy === "calm") {
    candidates.push({id:"atmosphere-shift",reason:"A subtle tonal shift supports a reflective beat.",priority:50});
  }

  const chosen = candidates
    .filter((candidate) => available(candidate.id, context))
    .sort((a,b) => b.priority - a.priority)
    .filter((candidate, index, all) => all.findIndex((item) => item.id === candidate.id) === index)
    .slice(0, 3);

  return chosen.map((item, index) => {
    const preset = ORION_EFFECTS.find((effect) => effect.id === item.id)!;
    const durationSeconds = Math.min(
      preset.durationSeconds.max,
      Math.max(preset.durationSeconds.min, 2.2)
    );
    return {
      presetId: item.id,
      reason: item.reason,
      priority: item.priority,
      startOffsetSeconds: index === 0 ? 0.25 : 0.25 + index * 1.1,
      durationSeconds,
      intensity: preset.intensity
    };
  });
};
