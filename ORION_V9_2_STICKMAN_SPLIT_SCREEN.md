# ORION V9.2 — Stickman Split-Screen Prototype

Status: Implemented in source; local lint, Remotion preview, and MP4 render still required.

## Changes

- Added `character_split_screen` to the narrative visual archetype contract.
- Allowed the archetype for person/character, process/progression, cause/effect, and concept/transition intents.
- Added camera, transition, and default action direction in the adaptive visual director.
- Added contrast-language detection for phrases such as "dibandingkan", "sementara itu", "versus", "sebelum dan sesudah", "lembur", and "pulang".
- Routed contrast-aware selection through both the direct director and Smart Mode entry point, while preserving explicit editor overrides.
- Added a two-panel animated stickman visual to the production renderer.
- Added a split-screen showcase scene to the adaptive renderer demo.

## Files changed

- `orion-app/src/narrative/sceneSchema.ts`
- `orion-app/src/narrative/AdaptiveVisualDirector.ts`
- `orion-app/src/narrative/ProductionArchetypeVisual.tsx`
- `orion-app/src/narrative/AdaptiveVisualRenderer.tsx`

## Timing and compatibility

- The visual is driven by Remotion's local frame clock.
- The existing VO audio track and word-cue source were not edited.
- Existing `character_action` remains available and unchanged.
- Explicit `archetypeOverride` remains higher priority than heuristic selection.
- No dependency or package-lock changes were made.

## Validation status

Source-level review performed:
- New archetype exists in the schema.
- All known exhaustive archetype maps in the inspected production and showcase renderers include the new key.
- The Smart Mode path can select split-screen when contrast language is present and the selected intent allows it.
- The showcase contains a split-screen test scene.

Not yet performed:
- `npm run lint` (ESLint + TypeScript).
- Remotion Studio visual inspection.
- Short MP4 render and frame-by-frame inspection.
- Final audio/kinetic-typography sync verification on rendered output.

## Codespaces verification

From the repository root:

```bash
cd orion-app
npm run lint
npm run dev
```

Open the adaptive renderer showcase composition in Remotion Studio, inspect both panels through the full scene, then render a short test before full production use.

## Acceptance criteria

1. Both panels remain inside the 9:16 safe area.
2. Character silhouettes and props remain legible on a phone.
3. Each panel communicates a distinct condition.
4. Animation remains deterministic at arbitrary frame seeks.
5. Existing VO and kinetic typography timing remain unchanged.
6. The production MP4 matches the Remotion preview.

Do not mark the prototype production-ready until all pending checks have passed.
