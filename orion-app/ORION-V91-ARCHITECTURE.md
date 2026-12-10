# ORION V9.1 — Hybrid Adaptive Engine

## Design contract
- Narrative first: visual decisions follow the meaning of each narration beat.
- Visual thinking: every beat declares an intent, visual mode, objects, and motion action.
- Motion always: objects must reveal, connect, or transform; avoid static slide sequencing.
- Adaptive hybrid: Remotion/React and SVG are the deterministic core; diorama, diagrams, kinetic typography, and externally generated assets are visual modes, not separate pipelines.
- Audio and typography synchronization will be added as a dedicated timeline layer after the visual prototype passes.

## Layers
1. Narrative schema — normalized beat metadata and frame timing.
2. Adaptive planner — maps narrative intent to a visual mode.
3. Object/motion layer — reusable objects and explicit actions.
4. Audio/typography layer — audio cue timeline and phrase-level emphasis.
5. Render/QC — CI render, artifact upload, and visual review.

## Current prototype
Three distinct 6-second scenes: cause/effect diagram, process diorama, and relationship/kinetic transformation. Total: 18 seconds, 30 fps, 1080×1920.

## Next gates
- [ ] Add actual voice-over waveform/cue timing.
- [ ] Trigger object actions from narration phrase cues.
- [ ] Add reusable object/connector/transition primitives.
- [ ] Add render workflow and verify output artifact.
- [ ] Inspect rendered frames for clipping, legibility, visual variety, and timing.
