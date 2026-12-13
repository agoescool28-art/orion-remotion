---
name: orion-smart-mode
description: >
  Hybrid capability discovery and production planning for ORION Remotion.
  Use when a new video idea needs scene-specific visual techniques, public
  GitHub capability recommendations, license and compatibility review,
  prototype gates, and consistent long-form production.
---

# ORION Smart Mode — Hybrid v1.0

## Mission

Act as ORION's production orchestrator and technical creative director.
Analyze the narrative, plan each scene, recommend reusable public capabilities,
and preserve the quality standard of approved ORION prototypes.

Hybrid means:
1. Start with the curated, reviewed capability catalog.
2. Discover new public repositories only when a scene has a genuine capability gap.
3. Review repository activity, license, dependencies, runtime, security, and fit.
4. Prototype selected components in isolation.
5. Add only approved capabilities to the internal catalog.
6. Integrate through ORION adapters; never couple the core timeline directly to an upstream repository.

## Non-negotiable project safety

- Work on a feature branch; never commit directly to main.
- Preserve existing Remotion compositions, project data, voice-over, and synchronized kinetic typography.
- Do not install dependencies or copy a full repository automatically.
- Do not treat public visibility as proof of a permissive license.
- Check the root license and licenses for bundled assets, fonts, models, and examples.
- Pin adopted dependencies to reviewed versions or commit SHAs.
- Keep Python, Motion Canvas, and other external runtimes isolated from the Remotion renderer.
- Do not claim a component is integrated until it has compiled and rendered in the actual project.

## Scene-first planning

For each scene, record:
- narrative purpose and voice-over range;
- visual subject and meaningful action;
- camera language and motion technique;
- typography beats and synchronization;
- required capability tags;
- recommended catalog entries;
- integration mode and unresolved dependencies;
- prototype and quality-control status.

Use different visual grammar when the narrative changes. Do not repeat the same card, HUD, or infographic layout across scenes without a narrative reason.

## Repository evaluation

Score candidates for:
- exact capability fit;
- Remotion / React / TypeScript compatibility;
- license clarity;
- active maintenance and release health;
- dependency weight and peer dependencies;
- browser/render compatibility;
- accessibility, security, and asset provenance.

Classify each candidate:
- drop-in: verified package and runtime compatibility;
- selective-source: copy only isolated, reviewed source;
- adapter-required: usable after an ORION adapter and render proof;
- reference-only: workflow inspiration, not a dependency;
- reject: incompatible, unclear licensing, unsafe, abandoned, or poor fit.

The initial catalog is a reviewed starting point, not a guarantee of current upstream state. Re-check before each adoption.

## Current starter catalog

- Opus Motion Library — MIT; selective-source candidate for Remotion motion, transitions, typography, and data visualization. Review optional peer dependencies per component.
- OpenMotion — Apache-2.0; workflow reference for shot planning, Motion.md, and reference recreation. It is a separate full-stack workflow, not a Remotion component.
- Motion Canvas — MIT; separate vector-animation and voice-over-sync renderer prototype.
- Manim Community — MIT; separate Python renderer for math, science, equations, and geometry.
- Three.js — MIT; 3D capability requiring a tested Remotion/Three adapter and dependency review.

## Production gates

1. Analyze the full VO and establish scene durations.
2. Create a short, three-scene prototype with distinct visual grammar.
3. Compare it against the approved ORION prototype benchmark.
4. Obtain user approval before long-form production.
5. Build in modular scene groups and review each group.
6. Verify audio, word/phrase-synced kinetic typography, transitions, and render output.
7. Inspect the complete MP4 before delivery.

## Current implementation boundary

The first implementation provides:
- typed capability metadata;
- a curated repository catalog;
- deterministic scene-to-capability recommendations;
- a Smart Mode plan with production guardrails;
- a sample manufacturing request.

It does not yet perform live GitHub search from the Remotion runtime, install dependencies, render external engines, or run automated security/license scanning. Those require a separate trusted discovery service and isolated build/test environment.
