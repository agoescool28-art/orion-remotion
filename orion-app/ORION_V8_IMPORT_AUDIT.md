# ORION V8 — V7 Import Graph & Technical Audit

Audit date: 2026-12-08
Audited branch: `feature/orion-v7-storytelling-engine`
V8 working branch: `feature/orion-v8-zero-cost`

## 1. Actual Remotion entry point

Import path:

```text
orion-app/src/index.ts
  -> RemotionRoot from ./Root
      -> FullNarrative from ./FullNarrative
      -> V7Composition + V7Metadata from ./V7Composition
          -> v7Project from ./v7Project
          -> V7StoryScene from ./V7StoryScene
              -> V7AnimatedText from ./V7TextMotion
```

- `src/index.ts` registers `RemotionRoot` from `src/Root.tsx`.
- `Root.tsx` registers `ORION-FULL-NARRATIVE` and `ORION-V7-ADAB-BERTETANGGA`.
- `V7Root.tsx` is a separate root definition and is not imported by the active entry point.
- `V7Composition.tsx` is the actual V7 composition used by the active root.

## 2. Findings

### Finding A — Adaptive visual engine is currently disconnected

`V7VisualEngine.tsx` contains ten visual styles and a scene-kind fallback map. However, `V7StoryScene.tsx` does not import or render `V7VisualEngine`. It renders `MiniatureDiorama` directly.

Impact: the advertised adaptive visual styles (kinetic, infographic, flat 2D, isometric, whiteboard, character, paper cutout, 3D, mixed media, abstract) are not currently selected by the active V7 composition. The current V7 visual path is primarily one miniature-diorama system with scene-kind variations.

### Finding B — V7 typography is not word/phrase synchronized to VO

`V7StoryScene.tsx` renders title and subtitle with `V7AnimatedText`, driven by scene-local frame offsets and text presets. It does not consume timestamped word cues.

The active V7 composition plays the narration audio in `V7Composition.tsx`, but does not render `AudioSyncedTypography`.

There are two audio typography implementations:
- `src/AudioSyncedTypography.tsx`
- `src/audio/AudioSyncedTypography.tsx`

They have similar cue-driven logic, but different typography layout values. `src/Composition.tsx` imports the nested `src/audio/AudioSyncedTypography.tsx`; that file is not part of the V7 composition import path. Do not consolidate or delete either until all consumers are mapped.

Impact: V7 scene titles animate, but exact spoken-word highlighting is not currently connected to the V7 narration timeline. This is a regression risk against the established VO/kinetic-type synchronization requirement.

### Finding C — Root and composition duplication

`V7Root.tsx` independently registers V7, while the active `Root.tsx` registers V7 alongside the original FullNarrative composition. Keep one authoritative root entry point for the app; do not switch entry points casually.

### Finding D — CI does not automatically run for the V8 branch

The existing `.github/workflows/ORION-V7-RENDER.yml` push trigger targets only `feature/orion-v7-storytelling-engine`. It has manual `workflow_dispatch`, but no V8 branch push trigger.

The second V7 workflow is manual-only. V8 changes therefore need an explicit workflow trigger or manual run before claiming automated validation.

### Finding E — Existing audio timeline

`v7Project.ts` defines 30 FPS, 1080×1920, a 144.6-second duration, and ten scenes with contiguous declared start/duration values totaling 144.6 seconds. `V7Composition.tsx` places the voice-over at composition frame zero.

Preserve these values while adding synchronization. Word cue timestamps must be checked against the actual voice-over file before they are trusted.

## 3. Recommended implementation order

1. Keep the active entry point `src/index.ts -> src/Root.tsx`.
2. Connect `V7VisualEngine` into `V7StoryScene` behind a scene-level visual-mode switch, preserving the existing diorama as a fallback.
3. Add optional word/phrase cue data to the V7 project schema and render cue-driven typography from absolute composition time. Do not fabricate cue timestamps.
4. Keep the VO and scene timeline unchanged during the first integration.
5. Add V8 CI trigger and validate lint, TypeScript, bundle, and a short render.
6. Compare preview and rendered frames, inspect scene transitions, verify VO continuity, and confirm phrase highlights.

## 4. Zero-cost-first constraints

- Core preview and MP4 rendering must work without paid AI API credentials.
- Local SVG/React motion, user-provided media, and imported VO/SFX are the default asset path.
- AI asset providers remain optional adapters and must not run implicitly during preview or render.
- No change to `main` and no deletion/replacement of V7 components during the first V8 integration.

## 5. Audit limitation

This is a source/import-graph audit based on repository files. It is not a successful local build or render test. CI or an available runtime must run the validation commands before build health can be confirmed.
