# ORION V3.3 — Bab 07 Production Stabilization

## Dedicated Remotion composition
- Composition ID: `ORION-AKAL-SEHAT-BAB-07`
- Canvas: 1080×1920, 24fps
- Duration: 1,180 frames / 49.1667 seconds
- Voice-over asset: `orion-app/public/audio/teman_baik.mp3` (the original 49.189s conversation attachment; the 20.193s legacy `vo-akal.mp3` is explicitly rejected).
- Seven scene sequence scaled proportionally from the approved 6/8/9/7/9/10/10-second storyboard: 120, 160, 180, 140, 180, 200, 200 frames (total 1,180 frames).

## Stability changes
- One canonical copy manifest drives all displayed copy; no scene retypes approved copy.
- Composition fails fast if any required copy field is absent, duplicated, malformed, or over its character limit.
- Scene numbering is locked to 01–07 and the final scene label is 07/PENUTUP.
- Card entrances use damped springs with small travel, low rotation and consistent stagger.
- Typography has explicit reveal and hold time; scramble is intentionally not used for the educational Arabic/Indonesian quotations.
- Character, book, card and title motion share the scene-local frame timeline.
- Audio is rendered from the project voice asset; CI checks the original source duration against the 49.17s composition before rendering. The source MP3 must be present at `orion-app/public/audio/teman_baik.mp3`; the legacy 20.19s audio is not an acceptable substitute.

## Scene plan
1. Opening hook and book reveal.
2. Arabic maxim and Indonesian meaning, paired in one visual idea.
3. Three sequential activity cards with presenter gesture.
4. Book opens; knowledge particles and the key line reveal.
5. Character reading; second maxim and translation.
6. Four knowledge domains emerge from the book with connectors.
7. Closing three-point recap; chapter number remains 07.

## Quality checks
- TypeScript and ESLint.
- Remotion composition discovery.
- Copy manifest validation.
- Audio duration tolerance ±0.35 seconds.
- Full MP4 render and seven scene-midpoint stills uploaded as CI artifacts.
- Manual review still required for actual Arabic font shaping and visual polish on the rendered artifact.
