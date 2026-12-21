# ORION V3.2 — Universal Adaptive Motion Engine

## Goal
One reusable motion system that adapts to different content genres and selects motion treatments according to narrative intent, emphasis, semantic role, and available audio timing.

## Implemented in this increment
- Reusable `KineticTypography` component.
- Ten deterministic typography presets: Typewriter, Tracking, Letter Wave, Mask Reveal, Highlighter Wipe, Blur-in, Counting, Spring Pop, Text Morph, Scramble.
- Frame-based timing; no wall-clock timers or random animation state.
- Dedicated Remotion showcase composition for visual inspection.
- Existing adaptive card engine and audio-synced typography remain separate modules.

## Preset selection guidance
| Narrative role | Preferred preset |
| --- | --- |
| Spoken quote / sequential explanation | Typewriter |
| Editorial headline / section title | Tracking |
| Expressive transition | Letter Wave |
| Main reveal / chapter title | Mask Reveal |
| Key term / important phrase | Highlighter Wipe |
| Atmospheric reveal | Blur-in |
| Statistic / quantity | Counting |
| Hook / surprising fact | Spring Pop |
| Before-after / concept change | Text Morph |
| Code / data / final reveal | Scramble |

## Adaptive selection contract
The future director should emit a preset per text beat, not one preset for an entire video:
`{ cueId, text, preset, startFrame, durationFrames, accent, semanticRole }`.
When audio word cues exist, `startFrame` must be derived from the cue timestamp. If cues do not exist, use authored beat timing; never invent word-level synchronization.

## Quality rules
- Keep the spoken words exact; do not rewrite VO text in the renderer.
- Use Counting only for numeric content with a known target.
- Use Text Morph only when a meaningful source phrase is supplied.
- Use Scramble deterministically so previews and final renders match.
- Avoid applying multiple high-intensity presets to the same text at once.
- Keep card motion, character action, camera movement, VO, and typography on one shared frame timeline.

## Next increments
1. Add a semantic preset selector to the adaptive director.
2. Bind each text beat to audio word/phrase cues.
3. Add character-to-card interaction beats.
4. Add automated visual and audio QC before production render.
