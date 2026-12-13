# ORION Reference-Adaptive Motion V1

## Purpose

Make ORION adapt its visual language to the source material and reference video instead of forcing every project into one fixed template. The reference is a guide to visual grammar, pacing, framing, interaction, and information density—not a command to copy every frame mechanically.

## Core principle

**Match the visual grammar of the reference; preserve ORION's storytelling, clarity, and production standards.**

The engine must first identify what the viewer needs to see and understand. It then chooses the most faithful and practical visual source:
- authentic screen capture for software workflows;
- real footage for demonstrations and physical processes;
- motion-designed reconstruction when the source cannot be captured or when abstraction improves understanding;
- hybrid footage + motion graphics when explanation and authenticity both matter.

## Reference analysis record

Before storyboarding, inspect the reference and record:

1. Canvas, aspect ratio, resolution, frame rate, and safe areas.
2. Visual source: screen recording, live footage, animation, illustration, or mixed.
3. Composition: subject scale, UI scale, margins, negative space, and text placement.
4. Editing rhythm: average shot length, cuts, zooms, pans, holds, and transitions.
5. Motion grammar: cursor movement, object movement, easing, anticipation, follow-through, and camera movement.
6. Typography: hierarchy, font character, word density, callout behavior, and timing.
7. Color, contrast, shadows, borders, and graphic overlays.
8. Instructional logic: what changes on screen when each VO statement is spoken.

Do not infer details that cannot be seen. Mark uncertain properties for review.

## Adaptive visual modes

### 1. Authentic UI Tutorial
Use actual screen recordings as the primary visual layer. Add:
- cursor emphasis and click rings;
- zoom and pan to the active control;
- cell, menu, button, or panel highlights;
- formula/code popups and step labels;
- concise callouts and kinetic typography;
- progress markers and short holds for reading.

Never fabricate a software result that the recording does not demonstrate. If no screen recording exists, create a clearly labeled UI reconstruction and validate every visible label, formula, menu, and state.

### 2. Cinematic Documentary
Use real footage or approved source images as the narrative base. Add restrained labels, maps, timelines, data overlays, and typography. Motion should support the story rather than decorate every second.

### 3. Conceptual / Educational Explainer
Use animated objects, characters, diagrams, spatial metaphors, and data visualization. Each scene should have its own visual grammar based on the concept being explained.

### 4. Industrial / Process Visualization
Use process flows, machinery, material movement, workstations, bottleneck indicators, before/after states, and cause-effect animation. Make the process legible before adding decorative detail.

### 5. Hybrid Reference Recreation
Combine authentic footage/UI with reconstructed motion graphics. Keep the source layer visually dominant when authenticity is essential; let overlays explain, compare, or direct attention.

## Voice-over and typography synchronization

- Preserve the approved voice-over as the timing source.
- Build scene and beat timing from the actual audio duration and waveform/transcript.
- Kinetic typography must emphasize the spoken word or phrase at the correct moment; it must not become a separate subtitle track.
- Do not let overlays obscure the exact UI control or physical action being explained.
- Keep essential text readable long enough for the audience to process it.
- Use deliberate pauses when the viewer must inspect a result or follow a multi-step action.

## Motion quality

Prefer natural motion with:
- eased acceleration and deceleration;
- anticipation before important actions;
- follow-through and settling;
- restrained overshoot;
- purposeful parallax and camera movement;
- varied movement paths and shot scales.

Avoid constant bouncing, excessive zooming, random HUD elements, repetitive card transitions, and motion without explanatory purpose.

## Production workflow

1. Collect the reference video, source assets, narration, and required output specs.
2. Analyze the reference and select an adaptive visual mode per scene.
3. Map every VO beat to a visible action, UI state, footage moment, or explanatory graphic.
4. Create a 15–20 second prototype with at least three visually distinct scenes when the project is new or the visual direction is uncertain.
5. Compare the prototype against the reference for authenticity, composition, pacing, and instructional clarity.
6. Obtain approval before full production when a prototype gate has been requested.
7. Produce in modular scene groups, preserving VO timing and typography synchronization.
8. Render the MP4, inspect the actual output, and verify audio, framing, readability, and scene continuity.

## Quality-control checklist

- [ ] The selected visual mode matches the reference and subject.
- [ ] Authentic UI or footage is used where it materially improves trust and clarity.
- [ ] UI labels, formulas, values, and cursor actions are accurate.
- [ ] Each VO beat has a corresponding visual explanation.
- [ ] Kinetic typography is synchronized and does not cover critical content.
- [ ] Motion feels natural and is not repetitive.
- [ ] Composition respects 9:16 safe areas when vertical output is requested.
- [ ] The final rendered MP4—not just the preview or source code—has been inspected.
- [ ] Any limitations or reconstructed elements are disclosed.

## Current implementation status

This document defines the production standard. It does not by itself add automatic reference-video analysis, computer-vision tracking, screen recording capture, or a new renderer. Those capabilities must be implemented and tested separately before being described as automated.
