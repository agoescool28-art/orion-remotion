# ORION V9 — Smart Mode, Synchronization & Sound Design Specification

Status: Proposed implementation contract
Target branch: `orion-v9-adaptive-storytelling`
Compatibility: preserve the existing V5.2 composition and current V9 scene contract.

## 1. Product principle

Smart Mode is a semantic directing system, not a theme/template switcher. It interprets the content, selects a visual grammar, plans scene-specific actions, and coordinates VO, typography, graphics, camera, transitions, music, and SFX from one timeline.

A video must not look like the same layout with different titles and colors.

## 2. Required upgrades

### A. Unified synchronization timeline

Create a single cue/event model with frame-accurate timing at the composition FPS. Each event may reference:
- VO cue or phrase ID
- visual action and target
- graphic/text entrance, emphasis, and exit
- camera move or transition
- SFX cue, asset ID, gain, and fade envelope
- optional music ducking

Use the existing VO word cues as the authoritative timing source when valid. Derive phrase groups from word cues; do not estimate or rewrite timing silently. If only a complete VO file exists without cue timestamps, expose an explicit transcription/alignment step and mark timing as estimated until checked.

Validation must detect missing cue references, negative/out-of-range frames, duplicate IDs, invalid durations, overlapping exclusive events, SFX without assets, and visual beats detached from narration.

### B. Faster, narration-led graphic entrances

Do not wait for a scene/card to finish before showing its information. Use progressive disclosure:
- anticipate with a short visual cue when helpful;
- reveal the graphic at or just before the relevant spoken phrase;
- emphasize the key word at the spoken moment;
- animate supporting labels/data immediately after the main reveal;
- remove or transform elements when the narration moves on.

Use phrase-level cues as the default graphic trigger and word-level cues for emphasis. Timing should be adjustable by event type, not one global entrance delay. The entrance must remain readable; faster does not mean flashing everything at once.

### C. Contextual SFX system

Add a dedicated SFX event track. SFX categories include:
- typography: soft tick, type, whoosh, impact, mechanical key;
- graphic: pop, swipe, marker, data tick, chart draw;
- object/character: cloth, footstep, handling, mechanism, environmental foley;
- transitions: riser, reverse, impact, ambience bridge.

Rules:
- sound must describe or reinforce the visible action;
- use short, restrained sounds; avoid attaching a loud impact to every element;
- sync the transient to the visible contact/reveal frame;
- control gain, fades, and ducking under speech;
- avoid overlapping frequency-heavy effects that mask VO;
- allow per-project SFX disable/mute and per-event volume;
- missing SFX assets must warn and never break render.

### D. Smart Mode content understanding

Input analysis produces:
- content type: history, lesson, tutorial, explainer, process, biography, documentary, data/report, or mixed;
- narrative intent per segment;
- audience and assumed prior knowledge when specified;
- key concepts, entities, chronology, steps, causes, comparisons, and evidence;
- pacing/complexity estimate;
- suggested visual archetypes and sound palette.

Smart Mode selects a sequence of archetypes, not one archetype for the whole video. Candidate visual grammar:
- history/biography: archival/cinematic scene, map journey, timeline, character reenactment, document/evidence close-up;
- lesson/concept: visual metaphor, animated diagram, worked example, concept relationship, recap;
- tutorial/process: close-up object interaction, numbered step, UI/hand demonstration, progress state, result;
- cause/effect: connected diagram, object transformation, consequence propagation;
- data/report: kinetic data, chart build, comparison, metric callout;
- mixed content: combine the above by segment.

If confidence is low, ask only for essential missing input or use a safe editorial fallback. Never fabricate historical evidence, data, screenshots, UI, or source details.

### E. Anti-template constraints

- No identical scene skeleton repeated across the full video by default.
- Do not repeat the same entrance, camera move, card layout, or transition in consecutive scenes unless repetition is a deliberate motif.
- Every scene needs a unique focal subject and meaningful action.
- Cards are allowed as information devices, not as the default scene composition.
- Visual variety must come from narrative function, not random effects.
- Preserve brand consistency through typography, palette, spacing, and motion character while varying scene grammar.

## 3. Suggested data contract

Extend the scene/event model with typed structures equivalent to:
- ContentProfile: contentType, audience, complexity, tone, sourceConstraints
- NarrativeCue: id, startFrame, endFrame, text, confidence, source
- VisualEvent: id, cueIds, startFrame, endFrame, target, action, archetype, emphasis
- SoundEvent: id, cueIds, startFrame, asset, category, gain, fadeInFrames, fadeOutFrames, ducking
- SmartDirection: selected archetypes, pacing profile, visual diversity rules, rationale

Keep all times in frames after ingestion. Preserve seconds only at import/export boundaries.

## 4. Quality gates

A render is not accepted until:
1. VO remains intact and starts at the intended frame.
2. Word/phrase typography matches the audible phrase.
3. Key graphics appear at the correct narrative moment; no unexplained late entrance.
4. SFX transients match the visible event and do not mask speech.
5. At least two distinct visual grammars appear when the content naturally supports them.
6. No consecutive scenes reuse the same full composition without a deliberate reason.
7. Each scene contains a meaningful action, not only title animation.
8. Text is readable on a phone and remains inside the 9:16 safe area.
9. Missing assets and timing mismatches are reported before full render.
10. Representative frames, transitions, and final audio mix are inspected.

## 5. Implementation order

1. Extend cue/event schema and validators without replacing the current composition.
2. Build phrase-to-visual-event orchestration to fix late graphic entrances.
3. Add SFX event track and mix controls.
4. Implement Smart Mode content profile and archetype selection.
5. Add anti-repetition scoring/validation and scene diversity report.
6. Build one short prototype per content family before migrating the whole video.
7. Run preview, short render, audio sync check, then full render.

## 6. Research basis

- Mayer, “Evidence-Based Principles for How to Design Effective Instructional Videos” (2021): temporal contiguity, signaling, coherence, segmenting, modality, and spatial contiguity.
- Mayer & Fiorella, “Principles for Managing Essential Processing in Multimedia Learning”: segmenting and pre-training reduce overload for complex material.
- Remotion documentation: frame-aware audio timing and sequence timing; audio visualization must account for timeline offsets.
- Animation/motion design foundations: timing, easing, anticipation, follow-through, staging, and hierarchy in motion.

The research supports synchronized, meaningful visual explanation and controlled pacing—not maximal motion density.


## 7. ORION V9 Production Standard — Vertical Short-form

This section is the required production baseline for Reels, TikTok, and YouTube Shorts. Content-specific art direction may vary, but delivery and QC rules remain consistent.

### A. Technical delivery

- Canvas: 1080 × 1920, portrait 9:16.
- Frame rate: 30 fps default; 24 fps for deliberate cinematic cadence; 60 fps only when smooth high-motion action materially benefits.
- Delivery: MP4, H.264 video, AAC audio at 48 kHz.
- Target video bitrate: 8–12 Mbps, subject to encoder and platform constraints.
- Safe area: keep critical text away from approximately the top 250 px and bottom 350–450 px; maintain roughly 60 px side margins. Treat these as working estimates, not universal platform guarantees; allow platform-specific overrides.
- Educational short-form duration: 30–60 seconds is a recommended starting range, not a hard limit. Source material and learning objective may justify longer videos.

### B. Animation principles

- Use eased motion; avoid default linear entrances. Prefer ease-in-out or restrained overshoot.
- Apply anticipation, follow-through, staging, and varied timing where appropriate.
- Maintain one clear visual focus per moment.
- Limit a video's primary transition vocabulary to 2–3 coherent types. Additional transitions require a clear narrative reason.
- Motion must communicate, guide attention, or create continuity; do not animate every element simultaneously.

### C. Typography and on-screen text

- Use no more than two type families in one video.
- Working minimum text size: approximately 48–60 px on a 1080 px-wide canvas, adjusted for hierarchy and actual phone readability.
- Aim for 3–7 words per screen and no more than two lines for primary display text. Dense instructional labels may be used when necessary, but must remain legible.
- Maintain high contrast; use accent color to signal key terms rather than decorate every word.
- Captions and kinetic typography must remain synchronized with the spoken VO. The message should remain understandable when viewed muted.

### D. Color and composition

- Use a purposeful palette of 3–5 colors with defined roles: background, primary text, secondary text, and accents.
- Keep one dominant focal point per scene or beat.
- Negative space is intentional and must not be filled merely to avoid emptiness.
- Preserve brand consistency while allowing scene-specific visual grammar.

### E. Rhythm and narrative structure

- Establish a clear hook within the first 1–3 seconds when the content format supports it.
- Aim for a meaningful visual change approximately every 2–4 seconds; this may be a camera shift, object action, diagram progression, typography emphasis, or scene change—not necessarily a new card.
- Default narrative arc: hook → problem/question → core explanation → example/application → conclusion.
- One idea per beat.
- Visuals should anticipate or coincide with the relevant VO phrase; they must not consistently lag behind narration.
- The 2–4 second change interval and 30–60 second duration are pacing heuristics, not rigid constraints. Never sacrifice comprehension to meet them.

### F. Audio mix

- Target integrated loudness around -14 LUFS for the final program, subject to platform and content needs.
- Keep music sufficiently below VO; use approximately 18–25 dB lower than speech as a starting mix guideline, then verify perceptually and by measurement.
- Use ducking so music and effects do not mask speech.
- Sync SFX to visible transitions, text entrances, object contacts, and graphic events.
- Prevent clipping; use controlled gain, fades, and restrained transient levels.
- Preserve intelligibility of the original VO.

### G. Mandatory pre-export QC

1. Critical text is clear of platform UI overlays and inside the defined safe area.
2. No text is clipped, obscured, or overlapping unintentionally.
3. VO, captions/kinetic typography, and visual events are synchronized.
4. No unintended blank or frozen frames at the beginning or end.
5. Audio has no clipping, abrupt cutoffs, or masking of speech.
6. Watch once with sound muted: the central message and visual sequence should still be understandable.
7. Listen once without watching: narration and sound mix should remain clear and coherent.
8. Inspect representative frames, transitions, and the final rendered file—not only the Remotion preview.
9. Verify output dimensions, frame rate, codec, audio sample rate, and duration after render.

## 8. Standard interpretation and precedence

- The technical delivery and QC requirements are the default for vertical short-form exports.
- Values explicitly marked as estimates or likely recommendations are configurable starting points, not immutable laws.
- Narrative comprehension, source fidelity, accessibility, and VO synchronization take precedence over arbitrary pacing targets.
- Smart Mode may choose different visual styles and scene structures, but it must not bypass this production standard.
