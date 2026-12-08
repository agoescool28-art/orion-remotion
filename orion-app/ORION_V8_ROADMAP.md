# ORION V8 — Zero-Cost First Visual Roadmap

## Baseline

- Base branch: `feature/orion-v7-storytelling-engine`
- Development branch: `feature/orion-v8-zero-cost`
- Runtime: Remotion 4.0.538, React 19.2.3
- Canvas: 1080 × 1920 at 30 fps
- Existing foundations to preserve:
  - `src/V7VisualEngine.tsx`
  - `src/V7StoryScene.tsx`
  - `src/V7TextMotion.tsx`
  - `src/V7Composition.tsx`
  - `src/V7Root.tsx`
  - `src/v7Project.ts`
  - `public/v7/audio` and `public/v7/environment`

## Architecture principle

Remotion is the deterministic core renderer. Local React/SVG/CSS assets, imported voice-over, local sound effects, and authored motion remain usable without any paid AI API. External AI providers (including Runway) are optional asset providers behind an adapter boundary. No provider call may be triggered implicitly during preview or rendering.

## Delivery phases

### Phase 0 — Stabilization and audit
- Confirm the canonical V7 entry point and active composition.
- Inspect duplicate audio typography modules and verify which is imported.
- Establish reproducible lint, typecheck, preview, and short-render checks.
- Preserve V7 components; do not rewrite them in place.

### Phase 1 — Adaptive Visual Intelligence
- Add scene-level visual intent metadata and reusable composition presets.
- Add camera and object-motion primitives with deterministic frame-based animation.
- Keep style selection explicit and predictable; use scene kind as a fallback only.
- Build a 20-second visual benchmark before broad integration.

### Phase 2 — Interactive Storytelling
- Add reusable callouts, arrows, focus masks, exploded-view layouts, before/after and object-interaction patterns.
- Tie every interaction to a spoken concept or instructional purpose.

### Phase 3 — Audio and motion synchronization
- Preserve the existing VO timeline.
- Use explicit word/phrase timestamps where available; do not infer precise sync from text alone.
- Trigger emphasis typography and sound effects from timeline events.
- Validate scene boundary behavior and audio continuity.

### Phase 4 — Asset intelligence and optional AI
- Establish a local asset manifest and reusable SVG/illustration library.
- Provide explicit import paths for user-supplied images, video, VO, and SFX.
- Implement optional provider adapters only after current provider API contracts are verified.
- Require explicit user approval before any billable generation.

### Phase 5 — Render and quality control
- Validate preview/render parity, audio presence, frame coverage, safe margins, scene transitions, and typography timing.
- Render a short benchmark and inspect frames before full-length export.
- Keep generated MP4 outputs out of source directories unless intentionally requested.

## Visual quality gates

1. Every scene has intentional motion or a deliberate static hold with narrative purpose.
2. Object motion explains the narration rather than decorating it.
3. Camera movement is subtle and motivated.
4. Typography follows verified phrase/word timing.
5. No cropped key subjects, accidental blank frames, or off-canvas text.
6. Preview and MP4 render match.
7. The core project builds and renders without AI API credentials.

## Working rules

- Never make direct changes to `main` during V8 development.
- Do not replace or delete V7 assets/components during migration.
- Make small commits with reversible changes.
- Do not add paid dependencies or provider calls to the core render path.
- Run the existing lint/typecheck/build scripts before merging.

## Immediate next task

Audit `V7Composition.tsx`, `V7Root.tsx`, `Composition.tsx`, and both audio typography modules. Map the actual import graph before adding new visual modules.