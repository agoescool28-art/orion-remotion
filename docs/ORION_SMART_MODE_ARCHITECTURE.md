# ORION Smart Mode — Hybrid Architecture v1.0

## Objective

Add a scene-aware capability planner without changing the existing ORION Remotion pipeline. The first release is additive and dependency-free.

## Branch and baseline

- Repository: agoescool28-art/orion-remotion
- Development branch: feature/orion-smart-mode
- Parent branch: feature/motion-infographic
- Primary branch: main (not modified)
- Existing app stack: Remotion 4.0.538, React 19.2.3, TypeScript 5.9.3
- No package dependencies added in this phase.

## Hybrid operating model

### Curated core
Use the internal catalog for previously reviewed capabilities. This provides predictable recommendations and avoids repeating repository research for every project.

### On-demand discovery
When no catalog capability fits a scene, a future discovery provider can query public GitHub repositories. Results must be treated as untrusted candidates until reviewed.

### Isolated evaluation
Clone or fetch a candidate into a temporary test workspace, inspect its license and dependency tree, create a minimal prototype, and verify the actual Remotion render.

### Adapter integration
Approved source is wrapped behind ORION-owned adapter interfaces. Upstream implementation details should not leak into the main narrative timeline.

## Initial repository candidates

| Repository | License reviewed | Intended use | Integration classification |
|---|---|---|---|
| GovinduSasanka/opus-motion-library | MIT | Remotion motions, transitions, data viz, typography | Selective source adoption |
| nexu-io/openmotion | Apache-2.0 | Shot planning, reference analysis, Motion.md workflow | Reference only |
| motion-canvas/motion-canvas | MIT | Vector animation and VO synchronization concepts | External renderer prototype |
| ManimCommunity/manim | MIT | Math, science, geometry | External Python renderer prototype |
| mrdoob/three.js | MIT | 3D objects and spatial visualization | Remotion adapter required |

Licenses were checked against upstream repository LICENSE files on 2026-12-13. This does not clear third-party assets, fonts, models, or transitive dependencies. Re-check before production adoption.

## Source layout

- src/smart-mode/types.ts: typed request, scene, repository, and recommendation contracts.
- src/smart-mode/catalog.ts: curated repository metadata.
- src/smart-mode/planner.ts: deterministic scene recommendation and plan generation.
- src/smart-mode/example.ts: sample manufacturing insight request and plan.
- src/smart-mode/index.ts: public module exports.
- src/smart-mode/discovery.ts: server-side GitHub discovery provider contract and candidate filter.
- skills/orion-smart-mode/SKILL.md: production workflow and safety policy.

## Current behavior

createSmartModePlan(request) scores repositories using scene capability tags, requested renderer, license review status, and integration mode. It returns per-scene recommendations, duration totals, and production guardrails.

The current discovery mode is curated-catalog. A typed provider contract exists in discovery.ts, but no live GitHub provider is connected yet. Live GitHub discovery is intentionally not performed inside the Remotion renderer: API credentials must never be placed in browser code or bundled into the video. The future provider belongs in a trusted server-side service.

## Next implementation phases

1. Add a trusted server-side GitHub discovery provider with rate limiting and caching.
2. Add a repository review record: pinned commit SHA, license evidence, dependency inventory, last release, and test result.
3. Add adapter contracts and a sandbox prototype runner.
4. Prototype Opus Motion components individually; do not install the full library by default.
5. Add an ORION Smart Mode Studio UI after planner output and adapter boundaries stabilize.
6. Add automated render checks and visual regression contact sheets.

## Safety and regression policy

- Do not change existing FullNarrative scenes or audio assets.
- Do not alter current package dependencies in phase 1.
- Do not replace existing Root compositions.
- New capabilities must be additive and independently removable.
- No merge to main until the user reviews the implementation and actual render evidence.
