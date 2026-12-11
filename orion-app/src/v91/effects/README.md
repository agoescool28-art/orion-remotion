# ORION Adaptive Effect System

This module is an original ORION implementation. It borrows broad motion-design principles (camera emphasis, editorial typography, layered depth, interface artifacts, data reveals, match transitions) but does not copy the source repository's code, scripts, models, fonts, or packaged assets.

## Why it exists

The source skill is optimized for vertical talking-head footage and face-aware overlays. ORION also produces explainers, object-led scenes, industrial processes, educational stories, and cinematic sequences. The effect system therefore selects techniques from narrative intent and scene context rather than applying a preset to every clip.

## Current foundation

- `effectTypes.ts`: effect contracts and scene context.
- `effectCatalog.ts`: 16 ORION-native effect recipes.
- `effectPlanner.ts`: deterministic planner with requirements, priorities, and a three-effect cap.

## Selection rules

1. Narrative intent comes first: cause-effect, process, or relationship.
2. A preset is eligible only when its required source (presenter, real data, or objects) exists.
3. A scene receives at most three effects; less is usually better.
4. Never invent metrics or claims to fill a graphic.
5. Effects must not obscure faces, critical objects, or essential text.
6. Camera accents precede overlays when they overlap.
7. Keep effect timing short and motivated; use the VO beat map for final synchronization.
8. Repeated effects should be varied in scale, direction, timing, or visual treatment.

## Next production integration

A composition should call `planNarrativeEffects(context)` for each narrative beat, then map the returned preset IDs to Remotion components. Final timing must be snapped to the VO cue map, and the rendered MP4 must be reviewed before approval.

## Source and licensing note

The reference project is Vibha Ramprakash's Claude Video Effects. Its current repository license is PolyForm Noncommercial. ORION does not copy or bundle its implementation. Obtain separate written permission before using its original code or assets in commercial work.
