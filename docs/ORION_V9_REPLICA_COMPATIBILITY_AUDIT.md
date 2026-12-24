# ORION V9 × Replica Engineering — Compatibility Audit

Audit date: 2026-12-24
Repository: `agoescool28-art/orion-remotion`
Integration branch: `feature/orion-replica-engine-adapter`
Baseline: `orion-v9-adaptive-storytelling`
Audit type: repository/tree inspection, source review, workflow-history inspection. No code was executed in this audit session.

## Executive verdict

**Compatible as an isolated documentation/skill adapter. Not yet approved for executable integration or merge as a runtime feature.**

The integration branch contains only four added tree paths relative to the baseline:
- `.claude/skills/orion-replica-engine/`
- `.claude/skills/orion-replica-engine/SKILL.md`
- `docs/`
- `docs/ORION_REPLICA_ENGINE.md`

No existing application source, Remotion composition, audio timing, scene schema, renderer, package manifest, lockfile, or workflow was modified by the adapter commits. The skill is therefore isolated from the video runtime.

## Repository structure confirmed

- Remotion app: `orion-app/`
- Narrative system: `orion-app/src/narrative/`
- Audio and word cue system: `orion-app/src/audio/`
- Motion primitives: `orion-app/src/motion/`
- Composition registry: `orion-app/src/Root.tsx`
- Project and scene data: `orion-app/src/project.ts`
- Existing ORION directing skill: `.claude/skills/orion-visual-storytelling/SKILL.md`
- CI: `.github/workflows/orion-v9-ci.yml`

The app uses Remotion 4.0.538, React 19.2.3 and TypeScript 5.9.3. Its scripts include `dev`, `build`, `upgrade`, and `lint`. No test runner or test files were found in the repository tree inspected.

## Compatibility findings

### PASS — runtime isolation

The Replica Engineering adapter lives under `.claude/skills/` and its documentation under `docs/`. It does not import into `orion-app/src`, alter `Root.tsx`, or change Remotion compositions. Keep this boundary.

### PASS — existing ORION contracts are documented

The existing architecture and visual-storytelling skill explicitly require preserving VO timing, word-level kinetic typography, adaptive visual grammar, interactive object/character motion, and Codespaces compatibility. The adapter repeats these constraints and states that app engineering and video production are separate workflows.

### HIGH — cue timing is clamped in the Visual Director

In `orion-app/src/narrative/AdaptiveVisualDirector.ts`, `makeActionBeats()` clamps cue start/end frames into the scene duration. The director also emits a warning for invalid/out-of-range cues, but still returns modified beats.

Risk: an invalid editor cue can be silently shifted or shortened in the generated plan. That conflicts with the architecture rule that VO timing is authoritative and must not be silently changed.

Recommendation:
- Preserve the original cue range.
- Mark invalid cues as rejected/invalid in the plan.
- Require editor correction before render, or explicitly opt into a documented repair action.
- Add tests for negative start, end beyond scene, zero/negative duration, and cue entirely after scene end.

### HIGH — unified timeline validation is incomplete for future Replica/app workflows

`unifiedTimeline.ts` builds scene graphic-reveal events and VO word events, but it does not currently ingest the project's SFX cue list or model all of the event relationships described in the Smart Mode spec. Word events are not linked to visual events through cue IDs in the current generated event model.

`validateProduction.ts` validates basic word cue ranges and warns when VO exceeds the visual duration, but does not yet prove phrase-to-visual linkage, SFX asset availability from project configuration, or exclusive-event overlap constraints.

Recommendation: do not replace or extend this timeline as part of Replica Engineering. If later needed, evolve it separately with backward-compatible typed inputs and regression tests.

### MEDIUM — archetype renderer is a fixed showcase, not yet a generic scene renderer

`AdaptiveVisualRenderer.tsx` defines a fixed demo list and maps archetypes to visual components. Some archetypes share fallback components:
- `cinematic_photo` → metaphor scene
- `animated_diagram` → data scene
- `timeline` → map scene

This is acceptable for a showcase, but it does not prove that every archetype has a production-specific visual implementation. The director's archetype decision should not be treated as proof that a matching renderer exists.

Recommendation: maintain an explicit renderer capability registry (implemented / prototype / fallback) and test every archetype. Do not claim visual parity for fallback families.

### MEDIUM — Smart Mode is heuristic, not semantic AI

`smartMode.ts` and `AdaptiveVisualDirector.ts` classify narration using regular-expression rules. This is transparent and useful as a baseline, but ambiguous or mixed content can be misclassified. Explicit overrides remain important.

Recommendation: keep confidence and rationale visible; use a safe fallback or request editorial direction when confidence is low. Never infer factual data or source evidence from classification.

### MEDIUM — automated test coverage is absent

The inspected repository tree contains no test files and `package.json` has no test script. Existing CI runs lint/typecheck, verifies Remotion compositions, and renders the full narrative.

Recommendation: add focused unit tests for director classification, scene validation, timeline generation, and production validation before changing these contracts. Add at least one render smoke test for representative archetypes.

### LOW / CONFIGURATION REVIEW — TypeScript DOM library declaration

`orion-app/tsconfig.json` specifies `lib: ["es2015"]`. This is unusual for a React/Remotion project and should be reviewed if browser/DOM APIs are introduced by future modules. Do not change it speculatively: the latest observed ORION V9 quality-gate run completed TypeScript validation successfully.

## CI evidence

The workflow `.github/workflows/orion-v9-ci.yml` runs:
1. npm ci on Node 22
2. ESLint and TypeScript via `npm run lint`
3. Remotion composition enumeration
4. Full narrative H.264/AAC render
5. MP4 artifact upload

The latest observed run on the baseline branch was successful:
- Run: https://github.com/agoescool28-art/orion-remotion/actions/runs/50329531552
- Branch: `orion-v9-adaptive-storytelling`
- Date: 2026-12-18
- Steps: dependency install, lint/typecheck, composition verification, full MP4 render, and artifact upload all succeeded.

This is evidence for the baseline branch only. It is **not** a test result for the Replica integration branch. The current integration commits only add documentation/skill files and do not trigger the workflow's `orion-app/**` path filter on push.

## Risk register

| ID | Risk | Severity | Required action |
|---|---|---|---|
| R1 | Director clamps invalid cue timing | High | Preserve/reject invalid timing; regression tests |
| R2 | Timeline lacks complete cue/SFX relationship validation | High | Separate backward-compatible timeline enhancement |
| R3 | Some archetypes resolve to shared showcase fallbacks | Medium | Capability registry and renderer coverage tests |
| R4 | Heuristic classifier can misclassify mixed narration | Medium | Confidence gates and editor overrides |
| R5 | No automated unit-test suite | Medium | Add tests before runtime integration |
| R6 | Baseline CI evidence is not integration-branch evidence | Medium | Run CI against a PR or manual dispatch after app changes |

## Recommended implementation sequence

1. Keep Replica Engineering isolated from Remotion source.
2. Add a small `replica/` documentation workspace only when a real app-replication project is initiated.
3. Add tests around existing V9 director, schema, timeline, and validator without changing behavior.
4. Fix cue-clamping semantics as a separate V9 change with golden timing regression tests.
5. Add a renderer capability registry and distinguish production implementations from showcase fallbacks.
6. Add Replica-specific utilities in their own folder/scripts and keep their dependencies out of the Remotion runtime unless genuinely required.
7. Run the existing V9 CI and a short representative render before merging.

## Audit limitations

- No Codespaces terminal or local runtime was executed in this audit.
- No npm install, lint, TypeScript check, composition listing, or MP4 render was initiated from this branch.
- The successful CI run cited above belongs to the baseline branch.
- This report is a static source audit and must not be represented as runtime QA.

## Final decision

**Adapter compatibility: PASS.**
**Runtime integration readiness: HOLD pending R1, R2, R5 and integration-branch CI evidence.**
**Existing video pipeline modified by this adapter: NO.**
