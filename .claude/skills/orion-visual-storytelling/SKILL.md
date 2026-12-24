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


## V9.2 directing extensions — five production-ready visual families

These extensions sharpen the existing five-family taxonomy. They are not a replacement for the current renderer, scene schema, or ORION Motion Graphic Interactive V2 contract.

### 1. Stickman split-screen — parallel action and comparison

Use the dedicated `character_split_screen` archetype when the narration compares two simultaneous or contrasting situations.

Directing requirements:
- Build two clearly legible panels with distinct but related environments.
- Give each panel its own character, props, action, and local progression; do not merely duplicate one character or place two static portraits side by side.
- Animate meaningful changes independently in both panels: movement, object state, environmental progression, counters, or consequences.
- Use a divider, shared axis, connecting line, synchronized timer, or motivated transition only when it clarifies the comparison.
- Preserve character identity, scale, screen direction, and panel continuity.
- Make the contrast understandable through action and outcome, not color alone.
- Use split-screen only when parallel comparison is intrinsic to the narration.

Compatibility contract:
- Add `character_split_screen` as a new typed archetype; do not rename, remove, or repurpose the existing `character_action` archetype.
- Keep existing scene data valid. New schema fields must be optional or have safe defaults.
- Route the new archetype through the Adaptive Visual Director and renderer as an additive case.
- Preserve the existing renderer and all current compositions as working fallbacks.

### 2. Cinematic character action

Use for human-centered narrative, biography, consequence, and emotional explanation.

- Stage a readable action arc: anticipation → action/contact → consequence → reaction.
- Use expressive body language, purposeful blocking, motivated lighting, and camera movement that follows the subject or reveals the consequence.
- Maintain character and environment continuity across scenes.
- Prefer action and environmental storytelling over a character simply standing while text explains the topic.
- For real people, distinguish documented facts from illustrative reconstruction; do not fabricate specific events or identifying details.

### 3. Product exploded view and interactive application

Use for product structure, engineering, feature explanation, pricing, and app workflows.

- Animate components separating, rotating, highlighting, and reassembling in a clear causal order.
- Labels must attach to the correct component and remain readable during movement.
- For app demonstrations, show meaningful state changes (tap, toggle, scroll, input, upload, export), not a static device mockup.
- Use only supplied or verified product specifications and interface details; mark illustrative mockups as illustrative.
- Keep exploded layers spatially coherent and avoid decorative floating parts.

### 4. Financial infographic

Use for personal finance, budgets, business performance, allocations, costs, and financial education.

- Prefer receipts, ledgers, cash-flow paths, stacked allocations, comparison bars, number counters, and progressive chart construction.
- Animate arithmetic and relationships in the order the narration explains them.
- Preserve source values, units, currency, decimal formatting, and time periods exactly.
- Distinguish actual figures, estimates, projections, and illustrative examples.
- Never imply that a visual pile or stack represents an exact physical amount unless that scale is supported.
- Charts require real values, labeled axes, and honest scales.

### 5. Editorial storytelling

Use for research, history, news context, ideas, and conceptual explanation.

- Compose with editorial hierarchy: headline, evidence, annotation, source excerpt, map, research note, or comparison as relevant.
- Use progressive disclosure: reveal one meaningful layer at a time, synchronized to the narration.
- Treat newspaper pages, chat interfaces, documents, and research boards as visual metaphors unless they are faithful reproductions of supplied sources.
- Label interpretation separately from sourced fact.
- Never fabricate headlines, quotations, citations, documents, maps, or archival evidence.

## Adaptive directing and implementation contract

For each narration segment, the director must choose the visual family and archetype from semantic intent, focal subject, action, evidence, and contrast. Do not select a family merely because it is visually impressive. A single video may combine several families, and adjacent scenes should vary when the meaning changes.

Before implementing a new family:
1. Inspect and extend the existing contracts: `sceneSchema.ts`, `AdaptiveVisualDirector.ts`, `AdaptiveVisualRenderer.tsx`, `InfographicModules.tsx`, `unifiedTimeline.ts`, and `validateProduction.ts`.
2. Reuse existing archetypes and modules where they already express the visual intent.
3. Add a new typed archetype or composable visual module only when the existing model cannot express the required behavior.
4. Keep changes additive. Do not replace the legacy renderer, remove existing archetypes, or break existing compositions.
5. Connect all visual actions to the Remotion frame timeline. Avoid independent timers or guessed wall-clock timing.
6. Preserve existing VO cue timestamps and kinetic-typography timing as the authoritative backbone. Visual beats may align to those cues; they must never rewrite them.
7. Trigger SFX from the frame of the corresponding visible action (contact, click, separation, reveal, transition). Missing audio assets should produce a warning/fallback, not a render failure.
8. Keep the 9:16 safe-area and phone-legibility requirements intact.

## Validation and acceptance for visual-family changes

A change is not complete merely because a new archetype label appears on screen. Verify that the selected archetype changes the actual rendered visual and that its objects/characters perform the intended actions.

Required checks:
- `cd orion-app && npm run lint`
- `cd orion-app && npm run dev`, then inspect the relevant Remotion Studio showcase/composition.
- Preview representative frames, transitions, and action beats for every changed family.
- Confirm existing compositions still load and render.
- Confirm VO word cues and kinetic typography have not shifted or drifted.
- Confirm SFX are frame-aligned with visible actions and do not overpower VO.
- Render a short MP4 sample and inspect it for blank frames, clipping, crop/safe-area violations, visual repetition, timing drift, and audio defects before full render.

Report each capability as one of: implemented and validated, implemented but not yet visually validated, prototype only, or proposed. A passing lint/CI run is not proof of visual or MP4 quality.


## Lemo Opuscar reference integration

Purpose: use Lemo Opuscar as a directing, visual-style and production-QC reference for ORION. This is a selective adaptation, not a replacement renderer and not a claim that all 99 styles are implemented in ORION.

### Source references

- Upstream repository: https://github.com/lemomo-ai/lemo-opuscar
- Director method: https://github.com/lemomo-ai/lemo-opuscar/blob/main/DIRECTOR.md
- Production technique: https://github.com/lemomo-ai/lemo-opuscar/blob/main/TECHNIQUE.md
- Style index: https://github.com/lemomo-ai/lemo-opuscar/blob/main/styles/README.md
- Gallery: https://lemomo-ai.github.io/lemo-opuscar/

Treat upstream documentation as a reference. Do not copy demo stories, shot sequences, characters, props, music, logos, or timing. Extract visual grammar and production techniques only; create original ORION scenes from the user's narration and authorized assets.

### Architecture decision: Remotion remains the renderer

Lemo's pipeline uses a deterministic `render(t)` page, Canvas 2D / Three.js / WebGL, headless Chrome frame capture, separate audio production and FFmpeg muxing. ORION uses React/Remotion and its existing frame-based composition system.

Therefore:
- Keep Remotion as the single final video renderer.
- Do not add a parallel headless-Chrome renderer or duplicate timeline.
- Do not port Lemo's `core/`, setup scripts, package tree, or Python environment into the ORION app as a prerequisite.
- Translate reusable ideas into typed ORION scene data, composable Remotion components, frame-based events, and existing validation/QC tools.
- Keep any future experimental renderer isolated behind an explicit prototype; it must not replace the production path without a separate approved migration.

### Lemo directing workflow adapted for ORION

Before implementing scenes, create a concise treatment containing:
1. Three possible story structures and the selected structure with rationale.
2. Logline and narrative arc: setup → turn → payoff.
3. One or two visual benchmarks, documenting what to learn (composition, pacing, camera grammar, color logic, sound structure) and what must not be copied.
4. A shot list with framing, angle, camera move, duration in frames, focal subject, and the reason for the shot.
5. A beat sheet tied to narration cues.
6. A cue map for VO phrases, visual reveals, key actions, transitions and SFX.
7. A sound-design plan separating ambience, action-linked foley, music and silence.
8. Typography and subtitle treatment.

The opening must create an immediate visual or narrative hook. Give the story a meaningful turn and a deliberate ending. Use a signature visual action or medium-specific transition only when it strengthens the subject. Do not add a long logo reveal before the story begins.

A storyboard is optional: prepare and present one only when the user asks to review it before production. Otherwise continue to production without an unnecessary approval stop.

### Style library adapter

Use Lemo's 99-style catalog as a source of visual vocabulary, not as 99 mandatory ORION templates. Select styles by semantic fit, then map them to the current ORION archetypes:

| Lemo style / grammar | ORION mapping | Use |
|---|---|---|
| Swiss Motion Graphics | `editorial_storytelling`, `kinetic_data` | Kinetic type, precise grids, geometric transitions |
| Isometric Infographic | `animated_diagram`, `object_transformation` | Spatial process explanation and miniature systems |
| Exploded Teardown | `product_exploded_view` | Component separation, inspection and reassembly |
| Assembly-Line Diagram | `animated_diagram`, `timeline` | Sequential manufacturing and process flow |
| Data Storytelling | `kinetic_data`, `financial_infographic` | Evidence-led charts, counters and comparisons |
| Watercolor Brush / Ukiyo-e | `editorial_storytelling`, `visual_metaphor` | Illustrative or historical passages; prototype if the renderer lacks the medium |
| Stick-figure Explainer / Isometric People Scene | `character_action`, `character_split_screen` | Human behavior, comparison and consequences |
| Paper Pop-up Book / 3D Miniature | `object_transformation`, `visual_metaphor` | Layered environments and spatial reveals |
| Blueprint / Line-Art Cutaway | `animated_diagram`, `product_exploded_view` | Engineering, mechanisms and technical explanation |
| Satellite Briefing / LiDAR Survey | `map_journey`, `editorial_storytelling` | Only when verified geospatial or scan data is available |

The table is a directing map, not proof that every style is implemented. Before selecting a style, inspect its upstream `STYLE.md` and verify whether its defining medium can be reproduced with existing ORION components. If not, label it as a prototype or proposed capability. Never fake a shader, 3D rig, image-generation capability, or source-data integration.

Keep the style's visual invariants (material, palette logic, typography, motion character, camera grammar and sound palette) coherent. The story, facts, characters, shot sequence and timing must remain original and topic-led. A single film may combine compatible visual grammars when the narration changes purpose; do not force a style change every few seconds.

### Motion, camera and performance rules

Direct the subject, not just the layout:
- Every meaningful action should read as anticipation → action/contact → follow-through → reaction where appropriate.
- Give each shot a focal subject, clear silhouette, motivated framing and a camera move with a reason.
- Use at least four different camera behaviors across a longer film when the story supports them; do not add arbitrary camera movement to short scenes.
- Vary pace: combine fast readable actions with held moments, one purposeful acceleration or deceleration, and visual breathing room.
- Prefer transitions native to the visual medium (object morph, line continuation, page/fold transition, match cut, camera push-through or layered wipe) when they explain the relationship between scenes.
- Avoid default fades, repeated entrances, constant bobbing, decorative particles and identical compositions in adjacent scenes.
- Preserve character identity, prop attachment, spatial continuity and motion continuity. Never switch a character pose abruptly inside a conditional branch; interpolate poses with frame-based keyframes and easing.

### Unified timeline and audio adaptation

Lemo's strongest production principle is one timeline as the source of truth. Apply that principle through ORION's existing `unifiedTimeline.ts`; do not create a second clock.

- Keep all runtime events in integer frames at the composition FPS.
- Existing supplied VO audio and validated word-alignment cues remain authoritative.
- Derive phrase groups from word cues for graphic reveals; use word cues for exact kinetic emphasis.
- Never regenerate, stretch, shift, or silently estimate supplied VO timing to fit a visual.
- If timestamps are absent, run an explicit transcription/alignment step and mark unverified timings as estimated until checked.
- Tie SFX to the frame of a visible contact, click, movement, reveal or transition. Missing SFX files should warn or fall back safely, never break the render.
- Plan ambience, foley, music and silence separately. Duck music and effects under narration; VO remains the primary audio focus.
- Use Lemo's speech-recognition back-check as an optional QA concept for generated TTS, not as a reason to replace or rewrite a user's supplied recording.
- Apply loudness targets from the current ORION production standard. Lemo's approximately −14 LUFS is a useful reference, not permission to override an existing project-specific delivery requirement.

### Deterministic rendering and visual QA

Borrow the deterministic-rendering discipline:
- A given frame must render independently and consistently; avoid `Date.now()`, unseeded randomness, and state carried from the previous frame.
- Use Remotion's frame and video configuration APIs; do not use wall-clock timers or browser animation loops for scene timing.
- Make camera and screen-space effects follow the same world-to-screen transform as the subject.
- Inspect representative stills, a contact sheet, short action strips at roughly 0.2-second intervals, transitions, and one full-speed playback with sound.
- Check text reading time, subject scale, contrast, safe-area placement, clipping, blank/black frames, NaN values, prop/limb continuity, audio clipping, VO intelligibility, cue drift and missing assets.
- Run the repository lint/tests, preview affected compositions, and render a short MP4 sample before a full render.
- Perform one focused correction pass, then re-check. Report unresolved issues honestly.

### Environment and installation boundary

The upstream Lemo plugin is designed for Claude Code with a local shell. Its documented setup expects Node.js 20+, FFmpeg 7+, and Python 3.11+ (or uv), and its core dependency tier is approximately 350 MB before optional voice, music and sample libraries. The complete production workflow can also consume substantial agent time and tokens.

ORION's existing constraint is that development must remain workable in GitHub Codespaces without requiring a local Node.js installation. Therefore:
- Do not run Lemo's `setup.sh` or install its dependencies into the ORION runtime as part of ordinary ORION work.
- Do not tell the user that the upstream plugin is installed merely because this reference section exists.
- If the user later explicitly requests a standalone Lemo runtime, assess the active Codespaces environment, available disk, Node/FFmpeg/Python versions and quota before installation.
- Keep ORION skill guidance self-contained and usable without downloading Lemo's full demo library.

### Acceptance checklist for Lemo-inspired ORION work

A Lemo-inspired enhancement is accepted only when:
1. The selected visual grammar is justified by the narration and mapped to an existing archetype or explicitly labeled prototype.
2. The treatment, shot plan and action beats are defined before implementation.
3. The actual rendered scene—not just a label—shows the intended medium, action and camera behavior.
4. The existing unified frame timeline remains the sole timing authority.
5. Supplied VO and word-level kinetic typography remain unchanged and synchronized.
6. SFX, music and ambience support visible actions without masking VO.
7. Rendering is deterministic and the 9:16 phone-first safe area is respected.
8. Existing compositions still load and render; changes remain additive.
9. Lint/tests, representative frame review, action-strip review, short MP4 and audio QC are completed.
10. Capability status is reported accurately as implemented and validated, implemented but not visually validated, prototype only, or proposed.

