# ORION V3.6 — Intelligent Cinematic Motion Engine

## Release intent
V3.6 builds on the V3.5 adaptive-card and typography showcases. It improves character acting and makes the render pipeline reproducible through GitHub Actions, without requiring a local Node.js installation.

## Non-negotiable invariants
- Keep the canonical Bab 07 copy unchanged.
- Keep the original voice-over asset at `public/audio/teman_baik.mp3`.
- Keep the composition ID `ORION-AKAL-SEHAT-BAB-07`, 1080x1920, 24fps, and the established 1180-frame timeline unchanged.
- Do not change VO timing or kinetic typography start frames in this motion-only pass.
- All animation must be deterministic from Remotion's frame number; no timers or random values.

## V3.6 implementation in this pass
- Character acting now includes frame-driven breathing, body sway, head tilt, and more expressive arm movement for point/read/walk actions.
- Character motion remains deterministic and compatible with Remotion still-frame and MP4 rendering.
- GitHub Actions now runs on this branch.
- The Bab 07 artifact upload path now matches the V3.5 render output filename.

## Next staged improvements
1. Add explicit gesture beats to scene data, tied to existing scene timing (not guessed VO timestamps).
2. Add object response choreography: book opening, page turn, focus/attention cues, and connector paths that resolve onto their target cards.
3. Add visual-density and safe-area checks for text/card bounds.
4. Inspect full-length render and seven QC frames before changing any more timing.
5. Add a VO/kinetic-typography timing audit using the canonical narration markers when available.

## Acceptance criteria
- ESLint and TypeScript pass.
- Remotion composition verification passes.
- Original VO duration remains within the existing tolerance.
- Full Bab 07 render succeeds.
- Three showcase renders and seven QC stills succeed.
- Visual review confirms no clipping, overlap, or unintended copy changes.
