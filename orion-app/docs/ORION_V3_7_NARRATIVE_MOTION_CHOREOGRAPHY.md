# ORION V3.7 — Narrative Motion Choreography

## Release intent
V3.7 extends the V3.6 cinematic foundation with deterministic visual guidance. Motion cues connect characters, objects, and information cards so that movement communicates the relationship between ideas rather than acting as decoration.

## Preserved invariants
- Canonical Bab 07 copy remains unchanged.
- Original VO remains `public/audio/teman_baik.mp3`.
- Composition ID remains `ORION-AKAL-SEHAT-BAB-07`.
- Output remains 1080x1920 at 24fps with the established 1180-frame timeline.
- No VO timing or kinetic typography start-frame changes.
- All motion is deterministic and derived from Remotion's current frame.

## V3.7 implementation
- Added `MotionChoreographyV37.tsx`.
- Added animated route cues for activity, knowledge, reading, and closing scenes.
- Added a reusable object-focus pulse for book-centered scenes.
- Integrated the cues into Bab 07 without changing scene boundaries, copy, audio, or typography timing.
- Kept the choreography lightweight: no runtime timers, random values, external assets, or new dependencies.

## Quality gate
GitHub Actions must validate:
1. ESLint and TypeScript.
2. Remotion composition registration.
3. Original VO duration tolerance.
4. Full Bab 07 MP4 render.
5. Seven scene QC stills and the existing showcase renders.

## Review checklist after render
- Confirm no blank/black frames at scene boundaries.
- Confirm route cues terminate on the intended information zones.
- Confirm focus pulses do not obscure text or Arabic quotations.
- Confirm no text/card clipping and no accidental overlap.
- Compare preview and rendered MP4 at the same frame numbers.
- Confirm audio and all typography start frames remain unchanged.
