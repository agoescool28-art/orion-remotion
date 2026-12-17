---
name: orion-visual-storytelling
description: Directs ORION V9 to create adaptive, varied 9:16 motion-graphics scenes for explainers, educational videos, data, money, products, applications, stickman stories, and visual concepts while preserving VO and kinetic-typography synchronization. Use when planning, authoring, reviewing, or extending ORION Remotion scenes.
---

# ORION V9 — Adaptive Visual Storytelling Skill

## Mission

Turn narration and source material into a sequence of purposeful, visually distinct motion-graphics scenes. Choose the visual grammar from the meaning of each narration segment; do not apply one template to the whole video.

This skill is a directing and production contract for the ORION V9 Remotion repository. It does not claim that every visual treatment listed below is already implemented in the renderer. When a treatment is not supported by the current code, specify it as a prototype or implementation task rather than pretending it exists.

## Non-negotiable ORION standards

1. Preserve the ORION Motion Graphic Interactive V2 standard: hybrid cinematic + motion graphics, with character and object animation as the visual priority.
2. Preserve exact VO timing and word-/phrase-level kinetic typography synchronization. Existing word-alignment cues are authoritative. Never silently shift, estimate, or rewrite cue timing.
3. Use a unified frame-based timeline for VO cues, visual actions, typography, camera moves, transitions, and SFX.
4. Default delivery: 1080 × 1920, portrait 9:16, 30 fps, MP4/H.264 with AAC audio at 48 kHz. Follow the repository's production standard for safe areas and QC.
5. Narration and supplied source material are the factual authority. Do not invent numbers, dates, quotes, product specifications, UI screenshots, historical evidence, or map routes.
6. No repetitive static-card sequences. Cards are information devices, not the default scene composition.
7. Every scene must explain something through a meaningful action, transformation, comparison, relationship, or visual metaphor.
8. Maintain readable hierarchy, restrained brand consistency, and phone-first legibility. Do not fill every empty area with decoration.
9. Keep the app runnable in GitHub Codespaces; do not require a local Node.js installation.
10. Preserve existing working compositions and synchronization while extending the engine incrementally.

## Workflow

### 1. Read and understand the source

- Identify the content type: lesson, tutorial, process, history, biography, documentary, data/report, product explanation, concept explainer, or mixed.
- Segment the narration into meaning units: hook, setup, explanation, evidence/example, consequence, comparison, and conclusion as applicable.
- Extract only supported entities, quantities, chronology, steps, causes, comparisons, and source references.
- Identify which phrases need kinetic-typography emphasis and link them to the existing VO cues.
- If the source is incomplete or ambiguous, preserve the gap; ask for essential missing information rather than inventing it.

### 2. Direct each segment independently

For every segment, define:
- narrative intent;
- focal subject;
- what the subject visibly does;
- visual archetype and optional substyle;
- composition and camera behavior;
- action beats with frame ranges;
- typography phrase/cue links;
- transition in/out;
- optional SFX that reinforces a visible event;
- source/evidence requirement and confidence.

Use multiple visual grammars in one video when the narration supports them. Do not force a style change every few seconds if it harms comprehension. The existing 2–4 second visual-change guideline is a pacing reference, not permission for random effects.

### 3. Build and validate the timeline

- Use the current word cues as the timing source.
- Trigger primary graphics at or just before the relevant spoken phrase when readable.
- Use phrase cues for graphic reveals and word cues for emphasis.
- Keep all runtime timing in frames after ingestion.
- Validate negative, duplicate, overlapping-exclusive, out-of-range, and detached events.
- If cue timestamps are missing, require an explicit alignment/transcription step and label the result as estimated until checked.
- Sync SFX transients to visible contact/reveal frames; missing SFX assets must warn, not break render.

### 4. Prototype before migrating

- Inspect current branch, architecture, schema, renderer, timeline, production standard, and tests before editing.
- Prefer additive, typed changes and small prototypes.
- Do not replace existing compositions or alter VO timing as part of a visual-style update unless explicitly requested.
- Preview representative frames and transitions; run lint/tests and a short render before a full render.
- Report unsupported visual families as implementation gaps.

## Visual family library

Select the family that best explains the content. The examples below are directing patterns, not mandatory templates.

### A. Numbers, money, and data

Use when narration contains amounts, budgets, growth, allocation, comparisons, milestones, or measurable outcomes.

Available directing patterns:
- allocation breakdown: segmented donut/ring, stacked bar, or flow distribution;
- receipt/capital record: itemized receipt with progressive line reveal and total calculation;
- money scale: a clearly labeled stack or pile whose size is quantitatively grounded;
- milestone celebration: number counter, badge, or trophy-like reveal for a real achievement;
- growth chart: axes, plotted points, curve draw-on, and metric callouts;
- timeline: dated milestones connected by a moving line.

Rules:
- Preserve units, decimal separators, currency, and source values.
- A visual pile is metaphorical unless its physical scale is sourced; label illustrative representations.
- Charts must use real data and meaningful axes. Do not invent a smooth curve from a single number.
- Animate the explanation: count, segment, connect, compare, or reveal causality.

### B. Products and applications

Use for product explainers, feature demonstrations, service pricing, app walkthroughs, and technical breakdowns.

Available directing patterns:
- price/plan card with clear feature hierarchy;
- hero product render or product feature callouts;
- app/device mockup showing a supplied or faithfully recreated interface;
- UI interaction demo: tap, toggle, scroll, slider, upload, export, or state change;
- exploded view with separated, labeled layers;
- cutaway/layer breakdown showing how components fit together.

Rules:
- Never invent a real product's specifications, rating, price, interface, or certification.
- Clearly distinguish illustrative UI from an actual screenshot.
- Exploded-view labels must match the supplied product structure.
- Demonstrate state changes and object interaction; avoid a static phone frame with floating labels only.

### C. Stickman split-screen and comparison

Use for contrasting choices, two locations, parallel timelines, before/after states, or repeated behavior.

Available directing patterns:
- two-room comparison;
- month-by-month simulation;
- stacked or overlapping rooms/panels;
- overtime-versus-going-home comparison;
- accelerated home/process timelapse;
- two-space composition with a shared timer or progress indicator.

Rules:
- Keep character identity, scale, and screen direction consistent across panels.
- Make the contrast legible through synchronized action, not merely different background colors.
- Use split-screen only when parallel comparison adds meaning.
- Labels and timer values must match the narration or source.

### D. Stickman cinematic storytelling

Use for accessible human situations, habits, consequences, satire, and abstract ideas that benefit from a character metaphor.

Available directing patterns:
- cinematic night scene with controlled pools of light;
- dark ensemble or crowd metaphor;
- satirical pipe/flow metaphor for money or resources;
- two-panel day-count or progress comparison;
- dramatic spotlight or sorting metaphor;
- progress-versus-procrastination with repeated action and visible accumulation.

Rules:
- Stage a clear action with anticipation, contact, follow-through, and reaction.
- Use lighting, silhouette, camera, and environment to support the emotional beat.
- Avoid demeaning depictions or stereotypes.
- A metaphor must clarify the narration, not replace factual explanation.

### E. Concepts, research, and stories

Use for abstract ideas, editorial storytelling, source analysis, and spatial explanation.

Available directing patterns:
- iceberg: visible surface versus hidden causes;
- newspaper/front-page reveal with sourced headline and evidence;
- chat bubbles for dialogue or message exchange;
- ink illustration / editorial landscape for reflective passages;
- research board with notes, diagrams, and source excerpts;
- route map for verified geographic journeys.

Rules:
- Label interpretation versus sourced fact.
- Never fabricate newspaper content, citations, research notes, maps, or route details.
- Use map routes only when origin, destination, and path are supported.
- Keep text excerpts short and readable; animate underline/highlight only on the relevant spoken phrase.

## Motion direction

Use motion as a semantic verb. Choose only what the action needs:
- reveal, assemble, separate, stack, count, draw, connect, rotate, unfold, transform, compare, travel, react, collide, follow, or settle.
- Apply anticipation, clear contact, follow-through, and secondary motion where appropriate.
- Camera moves (push, pull, pan, follow, parallax) must support focal action.
- Vary transitions by narrative relationship: match cut, object morph, line continuation, camera push, layered wipe, crossfade, or hard cut.
- Avoid repeating the same composition, entrance, camera move, or transition in consecutive scenes unless it is a deliberate motif.
- Avoid decorative motion, constant pulsing, and unnecessary particles.

## Kinetic typography and sound

- Typography is part of the performance, not a subtitle layer pasted over the scene.
- Emphasize exact spoken words/phrases using the existing cue timing.
- Use a small set of motion treatments per scene: mask reveal, tracking, typewriter, letter wave, highlighter wipe, blur-in, count-up, spring pop, text morph, or scramble—only when suitable.
- Keep the phrase readable long enough to process; do not flash multiple competing text blocks.
- SFX must correspond to a visible event and sit below the VO. Use per-event gain/fades and optional music ducking.
- VO remains the primary audio focus.

## Anti-patterns

Reject or revise:
- one chapter card repeated scene after scene;
- static infographic where the narration describes a process;
- random 3D objects unrelated to the source;
- fake numbers, fake UI, fake documents, fake evidence, or unsupported route maps;
- stickman characters that do not perform a meaningful action;
- kinetic typography that drifts from the audible VO;
- transitions chosen only for novelty;
- cropped subjects, unsafe text placement, or unreadable small labels;
- full render before preview, synchronization checks, and QC.

## Quality gates

A scene is ready only when:
- the visual grammar fits the segment's meaning;
- the focal object/character performs a meaningful action;
- the scene is visually distinct from adjacent scenes for a reason;
- the narration's key information is explained, not merely decorated;
- VO and kinetic typography remain synchronized;
- data, UI, labels, and evidence are source-grounded;
- text and focal subjects stay inside the 9:16 safe area;
- transitions preserve narrative continuity;
- preview, lint/tests, and a short render have been checked.

A video is ready for full render only after representative scenes from every used visual family pass visual, timing, and audio QC.

## Repository implementation guidance

Before implementation, inspect these current ORION V9 contracts and extend them rather than creating parallel systems:
- `ORION_V9_ARCHITECTURE.md`
- `ORION_V9_SMART_MODE_SPEC.md`
- `orion-app/src/narrative/sceneSchema.ts`
- `orion-app/src/narrative/AdaptiveVisualDirector.ts`
- `orion-app/src/narrative/AdaptiveVisualRenderer.tsx`
- `orion-app/src/narrative/InfographicModules.tsx`
- `orion-app/src/narrative/ProductionArchetypeVisual.tsx`
- `orion-app/src/narrative/unifiedTimeline.ts`
- `orion-app/src/narrative/productionStandard.ts`

The skill's five visual families are a creative taxonomy. Map them onto existing archetypes where possible; introduce new typed archetypes/components only when a prototype demonstrates a real gap. Do not add all families as one monolithic renderer. Keep visual modules composable and preserve existing behavior by default.

## Expected response when this skill is used

Return:
1. source/content analysis and any factual limitations;
2. scene-by-scene visual direction with focal action and visual family;
3. VO cue and kinetic-typography synchronization plan;
4. implementation files to add/change, with compatibility notes;
5. validation and render-QC checklist;
6. clear distinction between implemented, prototyped, and proposed capabilities.
