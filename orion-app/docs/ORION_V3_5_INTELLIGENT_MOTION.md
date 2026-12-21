# ORION V3.5 — Intelligent Motion & Storytelling

## Baseline
- Parent branch: `orion-v3-4-motion-intelligence`
- Benchmark: original Bab 07 / Akal Sehat narration.
- Voice asset: `public/audio/teman_baik.mp3`
- Composition: `ORION-AKAL-SEHAT-BAB-07`
- Canvas: 1080x1920, 24fps, 1,180 frames.
- Do not rewrite approved narration or canonical copy during motion-only iterations.

## V3.5 implementation
1. Dynamic directional card entrances: left, right, bottom, orbit and stack.
2. Damped spring settling with subtle blur-to-sharp focus; avoid exaggerated bounce.
3. Animated connector paths linking the presenter to activity cards and the book to knowledge cards.
4. Scene-level fade transitions to reduce abrupt cuts.
5. Card entrance timing is staggered by item count and remains within each scene's local timeline.

## Production invariants
- The canonical copy manifest remains the only source for displayed Indonesian and Arabic text.
- The original MP3 is the timing authority; composition duration remains 1,180 frames at 24fps.
- Preserve scene order 01–07.
- Do not use scramble for Arabic or approved quotations.
- Do not add continuous floating motion to every card; motion must explain a relationship or direct attention.

## Quality gate
- ESLint and TypeScript.
- Remotion composition discovery.
- Verify original voice-over duration.
- Full Bab 07 MP4 render.
- Seven scene QC stills.
- Adaptive card, ten-preset typography and character-to-card showcase renders.
- Review actual rendered frames and listen to the final audio before declaring publish-ready.

## Acceptance criteria
- No clipped or overlapping cards.
- Every connector terminates near its related visual element.
- Card entrances use different directions only when they improve hierarchy.
- Transitions are smooth without creating visible blank frames.
- Narration and canonical copy are unchanged.
- Full render and all showcases complete successfully.
