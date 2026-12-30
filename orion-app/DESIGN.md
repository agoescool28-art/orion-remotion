# ORION Design System

> Initial design guardrails for ORION interfaces. This document complements Impeccable; it does not replace product requirements or motion-engine behavior.

## Product identity

- Foundation: minimalist editorial, clear hierarchy, deliberate whitespace.
- Accent: futuristic premium, used selectively rather than as decoration.
- Structure: modern corporate, precise and consistent.
- Storytelling: cinematic documentary when the surface is a creative-production experience.
- Overall direction: Hybrid Editorial Visual Identity.

## Visual principles

1. Prioritize legibility, hierarchy, and purposeful composition over decorative effects.
2. Use typography as a structural tool: clear scale, restrained weights, readable line lengths.
3. Use a coherent spacing scale and reusable design tokens.
4. Use color with semantic intent; avoid arbitrary gradients, excessive glow, and generic AI-dashboard tropes.
5. Prefer meaningful visualizations and real interface states over decorative cards.
6. Design responsively for desktop and mobile; validate at the actual target viewport.
7. Use accessible contrast, keyboard focus, and clear interaction feedback.

## ORION motion and media constraints

- UI polish must not alter Remotion composition timing, voice-over synchronization, or kinetic-typography timing.
- Preserve the existing motion-engine architecture unless a task explicitly requests an engine change.
- Motion should communicate hierarchy, state, cause-and-effect, or narrative—not merely decorate.
- For educational video surfaces, favor interactive character/object demonstrations and explanatory motion over static slide-like layouts.
- Keep controls predictable and production workflows easy to scan.

## Impeccable workflow

- Use `/impeccable audit` before major UI releases.
- Use `/impeccable critique` for visual and UX review.
- Use `/impeccable polish` for final refinement.
- Use `/impeccable animate` only for purposeful interface motion.
- Treat this file as the project-specific design brief; update it only when the ORION visual identity is intentionally revised.

## Scope boundary

Impeccable is a design skill for frontend/UI work. It is not a replacement for Remotion, FFmpeg, rendering pipelines, audio tooling, or the ORION storytelling engine.
