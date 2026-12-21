# ORION V3.2 — Bab 07 Visual Audit & Stabilization

## Source review

Reviewed the supplied 49.17s MP4 at 1080x1920, 24fps. The file contains 1,180 frames. The review sampled all seven chapter sections and inspected frame-level text and layout.

## Findings by scene

| Scene | Approx. range | Finding | Required correction |
|---|---:|---|---|
| 01 — Opening hook | 00:00–00:07 | The first visible chapter numeral reads 06 although the film is Bab 07 and the counter says 01/07. The hook text is only partially revealed at frame zero, which can look like a typo in a thumbnail or paused frame. | Lock the chapter label to 07; start text reveal after a short visual lead-in; hold the complete approved phrase for a readable beat. |
| 02 — Mind and body | 00:07–00:13 | The Arabic maxim and character/target visual are relevant, but the translation/callout appears low and isolated. One card begins blank before its text is revealed. | Pair Arabic and Indonesian translation as one typographic unit; reveal the translation card as a single coordinated action; keep the character's gaze/gesture aimed at the diagram. |
| 03 — Balance | 00:13–00:22 | Three activity cards arrive in a compressed sequence. At later frames the character is surrounded by cards, making the hierarchy busy. The footer phrase is cramped. | Use a clear 1–2–3 stagger, smaller travel distance, consistent card baselines, connector lines, and a stable lower safe area. Character action should change per card rather than remain a static mascot. |
| 04 — Mental nourishment | 00:22–00:28 | The book is mostly a static icon; the key phrase and supporting copy are not sufficiently connected to the book. | Animate book opening, page turn and knowledge particles entering the book; make the cards follow the object action, not appear independently. |
| 05 — Book as companion | 00:28–00:33 | The character/book relationship is visually ambiguous and the quote is visually separated from the Arabic maxim. | Show the character seated and reading; keep the book at a believable scale; reveal Arabic maxim first, then Indonesian meaning on a linked card. |
| 06 — Expanding knowledge | 00:33–00:42 | Four knowledge cards remain on screen with limited secondary motion. The central book does not visibly drive the card reveal. | Build a radial or editorial grid from the opening book; reveal each knowledge domain on a distinct beat; use animated connectors and subtle depth rather than continuous floating. |
| 07 — Closing | 00:42–00:49.17 | The scene heading says 06/PENUTUP while the chapter marker says 07/07. At about 44s the scramble text visibly contains unsettled random glyphs and crosses the character's torso. It settles later, but the intermediate frame looks like a typo. | Remove the duplicate 06 label or change it to 07; accelerate scramble settlement and hold clean copy; place the animated phrase in a dedicated safe zone below/away from the character. |

## Cross-cutting motion problems

1. Spring values were too energetic (low damping / high stiffness), causing a mechanical pop rather than controlled easing.
2. Floating amplitude was high for editorial cards, producing continuous bobbing unrelated to the narration.
3. Card entrances travelled too far and rotated too much.
4. Motion hierarchy was inconsistent: some elements spring, some move linearly, and others remain static.
5. Scramble text stayed in its glyph-randomization phase for too much of its visible duration.

## Changes applied to the reusable Remotion engine

- `KineticTypographyPresets.tsx`: scramble now resolves by 72% of its duration and holds clean final text for the remaining 28%; letter wave and spring pop use more damped motion.
- `AdaptiveCardMotion.tsx`: reduced travel, rotation and overshoot; softened card entrance springs and stagger timing.
- `MotionPrinciples.tsx`: reduced float amplitude, softened squash/stretch and follow-through, and removed overshoot from the primary scale curve.

## Production guardrails added

- `akalSehatCopy.ts` is the canonical approved Bab 07 on-screen copy list.
- `copyQualityGate.ts` checks empty strings, whitespace, placeholders, suspicious glyph runs, Unicode normalization, length limits and duplicate IDs.
- The canonical copy is intended to be consumed by scene components; do not retype text inside JSX.
- Final renders must be checked at scene boundaries and at every kinetic-text settle point, not only at the final frame of each scene.

## Remaining visual implementation tasks

- Build the Bab 07 scene composition using the canonical copy manifest.
- Add scene-specific object/character action beats and transition contracts.
- Ensure all card and text layers respect a shared safe-area grid.
- Run a render QC pass that captures scene midpoint, entrance midpoint, exit midpoint and all typography settle frames.
- Run TypeScript/lint and render a full MP4 before calling the revision complete.

## Important distinction

The supplied MP4 was audited directly. The three reusable motion modules above were updated on the GitHub branch. The new Bab 07 copy manifest and quality gate are guardrails for the next Remotion composition; they do not retroactively change the supplied MP4.