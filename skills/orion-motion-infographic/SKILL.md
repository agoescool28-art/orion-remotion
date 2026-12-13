---
name: orion-motion-infographic
description: >
  Build polished, data-driven motion infographic sequences for ORION Remotion.
  Use when creating animated KPI cards, business reports, metric dashboards,
  numeric counters, staggered entrances, and concise infographic segments.
---

# ORION Motion Infographic Skill

## Purpose

Create production-ready motion infographic compositions in Remotion. The visual
benchmark is the approved six-second quarterly-performance prototype:
premium indigo gradient, restrained glassmorphism, clearly differentiated
metric cards, spring entrances, animated counters, and a coordinated exit.

## Technical baseline

- Framework: Remotion + React + TypeScript.
- Use Remotion APIs for time-based animation: `useCurrentFrame`,
  `useVideoConfig`, `spring`, and `interpolate`.
- Use inline CSS for visual styling.
- Do not add animation libraries unless the user explicitly approves them.
- Keep each composition independently registered in `Root.tsx`; never replace
  or break existing ORION compositions.
- Make duration, FPS, width, and height explicit in the Composition.
- For the reference prototype: 1920x1080, 30 fps, 180 frames (6 seconds).

## Visual direction

- Background: smooth deep-indigo gradient, reference colors `#1E1B4B`
  to `#312E81`.
- Use subtle ambient radial glow and low-contrast decorative geometry.
- Metric cards: horizontal alignment, translucent surfaces, fine borders,
  restrained shadows, rounded corners, and clear typographic hierarchy.
- Assign each metric a distinct accent color while keeping the palette coherent.
- Use readable labels and large numerals; avoid clutter and excessive decoration.
- Preserve safe margins and ensure all content remains inside the frame.

## Motion rules

1. Title: enter from the center with a spring animation and a restrained bounce.
2. Metric cards: reveal in a horizontal row with a 10-frame stagger by default.
3. Counters: interpolate numerically from zero to the target value with eased
   progression. Preserve prefixes, suffixes, decimal precision, and units.
4. Supporting bars or indicators should reflect the same counter progress.
5. Exit: fade and scale the complete composition together over the specified
   final range.
6. Clamp interpolation at boundaries to prevent unintended extrapolation.
7. Ensure every element is deterministic and frame-accurate; do not use CSS
   transitions, timers, random values, or browser animation loops.

## Reusable component architecture

- Keep data in a typed metrics array: label, target value, prefix, suffix,
  accent color, and optional icon.
- Derive each card's start frame from its index and configured stagger.
- Keep title, card, counter, and global exit calculations separate and readable.
- Use stable React keys.
- Make the metric data easy to replace without editing animation logic.
- Keep the component self-contained and reusable by other ORION scenes.

## ORION integration safety

- Inspect the existing `Root.tsx`, project configuration, and package setup
  before changing the repository.
- Prefer a new component file and an additional Composition registration.
- Do not modify existing narrative scenes, VO timing, kinetic typography,
  project metadata, or existing render paths unless explicitly requested.
- Work on a feature branch; do not push directly to `main`.
- Do not install dependencies for this baseline implementation.

## Quality-control checklist

Before declaring the work complete:

- Run the project's TypeScript/lint checks where available.
- Render the actual Remotion Composition to MP4; a still image or simulated
  frame sequence is not a substitute for a Remotion render.
- Confirm exact duration, FPS, dimensions, and playable MP4 output.
- Inspect representative frames at title entrance, each card entrance,
  counter completion, hold, and final fade-out.
- Check clipping, text legibility, alignment, number formatting, and
  synchronization of all animated elements.
- Report clearly which checks passed and which could not be run.
- Provide the actual verified render artifact when available.

## Reference timing profile

For the six-second prototype:

- Frames 0-45: title spring entrance.
- Frames 45-55: first metric card entrance.
- Frames 55-65: second metric card entrance.
- Frames 65-75: third metric card entrance.
- Frames 75-130: counters progress to target values.
- Frames 130-150: hold the completed infographic.
- Frames 150-180: coordinated fade-out and scale-down.

Treat these timings as a reusable starting preset, not a fixed limit. Adapt them
to the supplied narration, content density, and total scene duration.
