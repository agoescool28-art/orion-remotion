# ORION V9 — Adaptive Visual Storytelling Engine

Status: Architecture baseline approved  
Base branch: `orion-v5.2-handdrawn`  
Development branch: `orion-v9-adaptive-storytelling`

## 1. Objective

Evolve ORION from a mostly repeated chapter-card composition into a narrative-driven motion graphics engine. Each scene must select a visual treatment based on what the narration communicates, then animate meaningful objects, diagrams, characters, and typography in coordinated action.

This is an architectural upgrade, not an effects-only pass.

## 2. Non-negotiable foundations

- Preserve voice-over timing and word-level kinetic typography synchronization.
- Keep the ORION Motion Graphic Interactive V2 standard: hybrid cinematic + motion graphics, with character/object action as the visual priority.
- Use adaptive visual storytelling: the narrative meaning determines the visual grammar.
- Avoid repetitive static cards, decorative motion without narrative purpose, and generic transitions.
- Keep the project runnable in GitHub Codespaces; no local Node.js installation requirement.
- Preserve the existing V5.2 branch as a stable comparison point.

## 3. Current baseline findings

The current `FullNarrative.tsx` uses a largely shared chapter layout for all scenes. Photo scenes use a restrained scale/translate treatment; non-photo scenes use a Doodle illustration with limited bobbing. `SpriteSequence` currently cycles small glyphs, not full character/object animation. Scene `beats` exist in `project.ts`, but are not the main driver of visual actions. Kinetic words are sourced from a global word-cue file, so scene-specific visual events are not yet orchestrated from a unified timeline.

These are the primary reasons karaoke typography reads more clearly than the visual storytelling.

## 4. Target architecture

### A. Narrative Scene Model

Each scene will declare:
- narrative intent / semantic category
- visual archetype
- focal subject and action
- action beats with frame/time ranges
- camera behavior
- transition in/out
- VO cue references
- kinetic typography emphasis

Proposed semantic categories:
- `historical_event`: archival layers, timeline, contextual movement
- `place_and_origin`: map/location reveal, route drawing, environmental depth
- `person_or_character`: character staging, gestures, interaction, secondary motion
- `process_or_progression`: sequential object transformation and causal steps
- `cause_and_effect`: connected nodes, moving arrows, impact propagation
- `data_or_numbers`: animated charts, counters, labels and data-driven emphasis
- `concept_or_transition`: visual metaphor, morphing forms, symbolic transformation

### B. Visual Archetype Registry

Create reusable, composable visual systems rather than one fixed chapter card:
- CinematicPhotoScene
- CharacterActionScene
- AnimatedDiagramScene
- TimelineScene
- MapJourneyScene
- ObjectTransformationScene
- KineticDataScene
- VisualMetaphorScene

The scene model selects an archetype explicitly. Unknown or incomplete categories fall back to a safe editorial composition, never a broken render.

### C. Action Timeline

One frame-based timeline coordinates:
- VO word/phrase cues
- visual action start and end
- camera movement
- object/character action
- typography emphasis
- sound effects where available

Use the existing word-cue data as the timing source where valid. Do not fabricate timing or silently shift the VO.

### D. Motion Behavior Library

Build reusable motion primitives:
- eased entrances and exits
- spring / impact response
- squash and stretch for suitable subjects
- follow-through and anticipation
- staggered reveals
- floating / ambient movement
- motion trails where they improve readability
- sprite or frame-sequence animation for actual visual assets
- camera pan, dolly, zoom and parallax

Each behavior must be opt-in and parameterized. Avoid applying every effect to every object.

### E. Transition System

Transitions should connect narrative ideas:
- match cut / shape match
- object morph
- line or route continuation
- camera push-through
- layered wipe
- timeline handoff

Use simple crossfades only when the story calls for a pause or separation.

## 5. Implementation phases

### Phase 0 — Protect and baseline
- Keep V5.2 branch unchanged.
- Record current preview and lint state.
- Develop V9 on its own branch.

### Phase 1 — Scene schema and orchestration
- Add typed narrative scene and action-beat models.
- Add semantic category and visual archetype selection.
- Validate frame ranges and fallback behavior.
- Keep existing composition renderable during migration.

### Phase 2 — Visual archetype prototypes
Build three high-value prototypes first:
1. Character action scene
2. Animated diagram / cause-effect scene
3. Cinematic archival photo scene with depth and camera motion

Do not convert all scenes before these prototypes are reviewed.

### Phase 3 — Unified action timeline
- Connect visual beats to actual VO cue timing.
- Preserve word-level karaoke synchronization.
- Add cue validation for missing, overlapping, or out-of-range beats.

### Phase 4 — Adaptive scene migration
- Migrate scenes by semantic fit.
- Use multiple archetypes within one video.
- Avoid repetitive composition and repeated motion patterns.

### Phase 5 — QA and render
- `npm run lint`
- Remotion Studio preview at representative frames and transitions
- Render a short test segment
- Inspect motion, readability, timing and asset bounds
- Full MP4 render only after visual QA passes

## 6. Definition of done

A V9 scene is accepted only when:
- Its visual treatment clearly reflects the narrative meaning.
- At least one meaningful visual action occurs, not merely a title/card entrance.
- The main object or character has intentional motion and, where appropriate, secondary motion.
- Camera movement supports the action rather than distracting from it.
- VO and kinetic typography remain synchronized.
- Text remains legible and inside the 9:16 safe area.
- Scene transitions feel connected to the story.
- The composition passes lint, preview and rendered-frame inspection.

## 7. Immediate next task

Implement Phase 1 only: typed scene schema, semantic category, visual archetype registry contract, and action-beat validation. Do not yet replace the current visual composition or alter voice-over timing.


## 8. Reference visual catalog — five families

The supplied visual references expand the target catalog into five production families. These are direction presets composed from the existing archetypes and modules; they are not five rigid templates.

### A. Numbers & money
Reference treatments: allocation donut, receipt/cost breakdown, stacked-money scale, milestone badge, growth curve, and numeric timeline.
- Preferred intent: `data_or_numbers`.
- Preferred archetypes: `kinetic_data`, `timeline`, or `animated_diagram`.
- Existing reusable modules: `NumberRing`, `BeforeAfterBars`, `DotMatrixComparison`, `MetricCardGrid`, and `ProgressiveList` in `InfographicModules.tsx`.
- Guardrail: every amount, percentage, currency, and total must be supplied by the script or source. Never invent financial values. For currency breakdowns, validate that line items reconcile with the displayed total.

### B. Product & application
Reference treatments: pricing card, 3D-style product hero, app UI mockup, interactive demo, exploded product view, and labeled product layers.
- Preferred intent: `process_or_progression`, `cause_and_effect`, or `concept_or_transition`, selected by the narration's job.
- Preferred archetypes: `object_transformation` and `animated_diagram`; use `cinematic_photo` when real product imagery is supplied.
- Production requirement: callouts must point to the correct object/component. Use supplied product images, specs, and screenshots; label invented UI as a conceptual mockup.

### C. Stickman split-screen
Reference treatments: two rooms, parallel outcomes, month-by-month simulation, stacked rooms, overtime-vs-home comparison, and timer-based dual panels.
- Preferred intent: `cause_and_effect` or `process_or_progression`.
- Preferred archetypes: `character_action`, `animated_diagram`, or `timeline`.
- Production requirement: maintain character identity, spatial continuity, and synchronized action between panels. A dedicated split-screen renderer is a future enhancement; do not claim the current archetype renderer already provides a full split-screen system.

### D. Stickman cinematic
Reference treatments: dark cinematic scenes, symbolic crowd/behavior, coin-pipe satire, day counters, burden metaphors, and progress-vs-procrastination.
- Preferred intent: `person_or_character`, `cause_and_effect`, or `concept_or_transition`.
- Preferred archetypes: `character_action` and `visual_metaphor`.
- Production requirement: animate meaningful character/object interaction, anticipation, follow-through, and camera/light changes. Avoid a static stick figure with only floating text.

### E. Concept & story
Reference treatments: iceberg, editorial/news document, text conversation, ink illustration, research notes, and map route.
- Preferred intent: `concept_or_transition`, `historical_event`, or `place_and_origin`.
- Preferred archetypes: `visual_metaphor`, `cinematic_photo`, `timeline`, and `map_journey`.
- Production requirement: distinguish source facts from visual interpretation. Maps require grounded locations/routes; newspaper and research-board visuals must not fabricate headlines, citations, or evidence.

## 9. Implementation status and next build slice

Current branch inspection confirms these foundations are present:
- typed narrative intent and archetype contracts in `sceneSchema.ts`;
- rule-based intent/archetype selection in `AdaptiveVisualDirector.ts`;
- reusable data components in `InfographicModules.tsx`;
- scene-specific VO phrase grouping and word-cue timing in `unifiedTimeline.ts`;
- production checks in `validateProduction.ts`;
- a showcase renderer in `AdaptiveVisualRenderer.tsx`;
- production scene rendering in `FullNarrative.tsx` via `ProductionArchetypeVisual.tsx`.

The next implementation slice should not duplicate these foundations. It should close the gap between catalog and production renderer:
1. Add dedicated production visuals for split-screen character comparisons and product/app feature callouts.
2. Add receipt/cost breakdown and stacked quantity visuals using source-bound values.
3. Add editorial document, chat, iceberg, and research-board compositions.
4. Connect each visual action beat to the existing unified VO timeline; preserve the current word cue source and timing.
5. Replace generic archetype fallbacks only after the new components pass preview and render checks.

### Acceptance checks for the new catalog

- The director chooses a family per scene/beat, not once for the entire video.
- An editor can override the recommendation.
- A scene has a meaningful animated action, not only an entrance animation.
- Split-screen panels remain synchronized and readable on a phone.
- Product callouts and infographic values are grounded in supplied assets/data.
- Existing VO and kinetic typography timing remains unchanged.
- Preview and rendered MP4 are both inspected before a feature is marked complete.
