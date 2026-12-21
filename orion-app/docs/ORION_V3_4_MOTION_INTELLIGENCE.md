# ORION V3.4 — Motion Intelligence Upgrade

## Scope

V3.4 adds a deterministic, explainable motion decision layer on top of the existing narrative director. It does not replace the V3.3 renderer or visual identity.

## New module

- `src/narrative/AdaptiveMotionDirector.ts`
- Chooses one of the ten existing kinetic typography presets from semantic role and narrative intent.
- Supports explicit editor overrides; manual choice always wins.
- Produces a card choreography plan: layout, entrance, stagger, exit timing, connector recommendation, and intensity.
- Returns warnings when the card count or scene duration risks poor readability.
- Includes deterministic self-validation scenarios for all ten preset routes and manual override behavior.

## Director integration

`AdaptiveVisualDirector.ts` now returns `motionPlan` alongside the existing scene spec. The V9 director showcase displays the selected preset and card choreography so the decision is inspectable rather than hidden.

## Guardrails

- Numeric values route to Counting.
- Quotes and aphorisms route to Typewriter.
- Process/transition language routes to Text Morph.
- Hooks route to Spring Pop.
- Key terms route to Highlighter Wipe.
- Headings route to Mask Reveal.
- Introductory/cinematic body copy can route to Blur-in.
- Character/location narration can route to Letter Wave.
- General informational copy can route to Tracking.
- Codes/identifiers route to Scramble.
- Editor override takes precedence over heuristics.

## Important limitation

This release creates and validates the director's motion plan. It does not yet claim every generated plan is automatically executed by every production scene. The next integration step is to make the shared card renderer and scene templates consume these plan fields, then compare frame-level QC against the V3.3 Bab 07 benchmark.

## CI

The existing V3 quality workflow now runs on this branch for push and pull-request events. Root composition initialization invokes the adaptive director self-validation before rendering.
