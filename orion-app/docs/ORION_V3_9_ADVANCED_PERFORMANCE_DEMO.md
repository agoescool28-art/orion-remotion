# ORION V3.9 — Advanced Character & Object Performance Demo

## Intent
An isolated 12-second proof-of-concept for the selected direction: hybrid cinematic 2D + motion graphics, with advanced character acting.

## Demo beat sheet (24 fps, 288 frames)
- 0–48: character enters with a readable walk cycle and settles into the scene.
- 66–118: character reaches toward the book; the shoulder/arm/hand chain changes pose and makes contact.
- 105–148: the book opens in response to the reach.
- 174–211: a page turns around the book spine.
- 214–260: a knowledge motif emerges from the open book; camera scale and framing follow the reveal.

## Synchronization contract
- Uses the original `audio/teman_baik.mp3` excerpt, from source start through frame 288.
- Reuses the original opening title cues: `opening-question` at frame 18 for 40 frames, and `opening-label` at frame 70 for 32 frames.
- Does not modify the original 49.1667-second episode, its narration, its audio file, or its kinetic typography cue timing.

## Composition
- ID: `ORION-V3-9-PERFORMANCE-DEMO`
- 1080 × 1920, 24 fps, 288 frames (12 seconds).

## Technical note
The character is a layered SVG puppet driven deterministically by Remotion frame values. This is a more explicit acting pass (walk, settle, reach, contact) but is not yet a full skeletal rig or frame-by-frame character animation. The book uses a separate page/cover interaction and a staged visual reveal. The demo is intentionally isolated pending visual and timing review.

## Acceptance checks
1. Character's reach clearly meets the book; book opening begins as a response rather than an unrelated animation.
2. Page turn reads as a physical action.
3. Camera movement supports the action and does not obscure text.
4. Original VO excerpt is audible and exactly 12 seconds in composition time.
5. Title and label cues retain the original frame positions.
6. Lint, TypeScript, Remotion composition discovery, and demo render pass in GitHub Actions.
