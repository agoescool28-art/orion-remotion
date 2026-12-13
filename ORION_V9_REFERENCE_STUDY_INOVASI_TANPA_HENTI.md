# ORION V9 — Reference Study
## Source: Inovasi_Tiada_Henti_motion_graphic.mp4

Status: Reference analyzed; selected principles approved for adaptation  
Source format: 1080 × 1920, 30 fps, 75 seconds

> This document records visual and structural observations from the supplied reference video. It does not treat the reference as a template to copy scene-for-scene.

## 1. What the reference does well

### Editorial information hierarchy
- A small section/eyebrow label establishes context.
- A short, strong title names the current idea.
- One main visual carries the explanation.
- A concise bottom statement reinforces the takeaway.
- Large numerals and highlighted keywords make the important information scannable.

### Consistent visual system
- Deep navy background with a subtle technical grid.
- Yellow/gold used for primary emphasis and key numbers.
- White for main text.
- Green and coral/orange distinguish positive/negative or contrasting states.
- Rounded information panels and thin outlined labels provide a consistent component language.

### Information translated into graphics
The reference demonstrates several useful visual forms:
- Circular numeric indicator for a daily habit and annualized impact.
- Sequential numbered list for signals/problems and a structured solution.
- Dot arrays to compare a before/after or baseline/result state.
- Large percentage metric to foreground the outcome.
- Multi-card KPI layout to present several measurable indicators.
- Bar comparison to show financial impact.
- A closing statement that condenses the message into a memorable action.

### Progressive disclosure
Lists and metric groups appear progressively rather than being presented all at once. This helps viewers follow the explanation and gives each information unit a moment of focus.

### Section transitions
A full-frame gold/yellow panel acts as a strong chapter separator before the next information block. This is a useful transition motif when a real conceptual chapter change occurs.

## 2. Patterns ORION V9 should adopt

1. **One scene, one dominant message.** Do not overload a scene with several competing focal points.
2. **Choose the visual form from the information type.** Use counters for quantities, timelines for chronology, diagrams for causal relationships, process steps for methods, and comparisons for before/after outcomes.
3. **Reveal information in a controlled sequence.** Build lists, charts, and KPI groups in the same order the narration explains them.
4. **Use color semantically.** Keep a small palette and assign stable meanings to emphasis, positive change, negative change, and neutral information.
5. **Make numbers visual.** Counters, dot arrays, circular indicators, and bar comparisons should explain a number rather than merely decorate it.
6. **Use recurring editorial framing.** Eyebrow, title, visual stage, and takeaway can remain a recognizable ORION identity—but not as an identical fixed card in every scene.
7. **Use chapter wipes selectively.** A strong full-screen color transition should mark a genuine shift in topic or narrative phase.
8. **Keep captions concise.** The visual should do explanatory work; captions should clarify rather than duplicate a paragraph.

## 3. How to map the reference into the V9 archetype registry

| Reference pattern | V9 archetype / behavior |
|---|---|
| Circular time/impact indicator | kinetic_data + counter/ring |
| Numbered problem list | animated_diagram + staggered list reveal |
| Five-step method | timeline or animated_diagram + step progression |
| Dot-array comparison | kinetic_data + grouped state transition |
| Large percentage result | kinetic_data + count-up / scale emphasis |
| KPI cards | kinetic_data + coordinated card reveal |
| Before/after financial bars | kinetic_data + bar growth and comparison |
| Full-screen gold chapter separator | transition: layered_wipe or color-field wipe |
| Closing call-to-action | visual_metaphor or editorial end card |

## 4. Motion direction inferred from the reference

The sampled frames show progressive construction of information: list rows, metric cards, comparison dots, and KPI groups become visible in stages. ORION should implement this as actual frame-driven animation with:
- staggered entrances tied to each item’s own start frame;
- counters that progress to the narration's stated value;
- bars that grow from a common baseline;
- comparison groups that visibly change state;
- connector lines and arrows that draw in the direction of explanation;
- emphasis that lands on the relevant word/phrase cue.

Do not assume that every visible change in the reference is caused by a specific easing curve or animation technique. Reproduce the observed communication behavior, not unverified implementation details.

## 5. Critical limitations — what not to copy blindly

- The reference is primarily a clean infographic/editorial motion-graphics treatment. It is not, by itself, a complete model for character acting, object interaction, cinematic environments, or rich parallax.
- Repeating the same navy grid, title position, card arrangement, and bottom caption in every scene would make ORION monotonous.
- Decorative number animations are not a substitute for meaningful cause-and-effect visuals.
- Dense KPI cards need careful safe-area, font-size, and mobile legibility checks.
- Color alone must not carry meaning; labels and shapes should also distinguish states.
- A full-screen color wipe is effective as a chapter boundary but would become disruptive if used too frequently.

## 6. Integration rules for ORION V9

- Treat this reference as a **data visualization and editorial infographic style preset**, not the universal default for every narrative.
- Combine it with the existing hybrid cinematic + motion-graphic direction.
- When the narration describes a measurable result, process, list, comparison, or KPI, the adaptive scene selector may choose these infographic patterns.
- When the narration describes a person, place, historical moment, or physical action, prefer character, map, archival, or object-action archetypes instead.
- Keep VO cue timing as the source of truth. Every important metric reveal and text emphasis must be aligned to the corresponding narration cue.
- Preserve the 9:16 composition and test all labels at phone-size preview.

## 7. Acceptance checklist for a V9 adaptation

- [ ] Visual form matches the type of information being explained.
- [ ] The primary message is immediately identifiable.
- [ ] Lists and metric groups reveal progressively in narration order.
- [ ] Numeric animations end at the exact source value.
- [ ] Comparisons have a clear baseline and labels.
- [ ] Color meanings are consistent and reinforced by labels/shapes.
- [ ] No repeated generic card layout across unrelated scenes.
- [ ] No key text is clipped or too small on a phone.
- [ ] Kinetic typography and visual events remain synchronized with VO.
- [ ] The selected style does not displace character/object storytelling when the narrative calls for it.

## 8. Implementation priority

Create a dedicated `InfographicScene` / `KineticDataScene` prototype with reusable modules:
- `NumberRing`
- `ProgressiveList`
- `DotMatrixComparison`
- `MetricCardGrid`
- `BeforeAfterBars`
- `ChapterColorWipe`

Build and review these as a prototype before migrating all scenes. The components must receive their values, labels, and timing from typed scene data; do not hardcode the reference video's example figures into the engine.
