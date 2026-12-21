# ORION V3.2 Character-to-Card Interaction

A reusable presenter layer that makes character gestures point toward, present, or tap information cards. The current showcase is a stylized procedural presenter, intended as a motion-system proof of concept. Production characters should be swappable with approved character rigs or user-provided reference assets.

## Interaction principles
- Character gesture must have a clear narrative target.
- Card entrance should follow the gesture cue, not precede it.
- Typography highlight should coincide with the spoken key phrase when audio cues are available.
- Character animation is frame-deterministic and must render identically in preview and export.
- Do not use the procedural presenter as a substitute for a locked character identity in projects with an established master character.

## Next integration
Replace the procedural presenter with a rig adapter that accepts character identity, pose, action beat, target card ID, and cue-linked start/end frames.
