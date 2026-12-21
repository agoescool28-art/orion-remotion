# ORION V3.8 — Editorial Character Motion System

## Purpose
Use the Claude reference video as a quality benchmark for clarity, visual economy, and narrative translation—not as a template to copy. ORION retains its own visual identity and production architecture.

## V3.8 scope
- Strengthen character acting with frame-driven torso, head, arm, leg, blink, and breathing motion.
- Give information cards a staggered focus cycle with a subtle lift, scale response, and progress underline.
- Keep all animation deterministic and reproducible in Remotion preview and render.
- Preserve canonical copy, original voice-over, composition duration, scene boundaries, and kinetic typography cue timing.

## Visual direction
- Editorial clarity and restrained visual hierarchy.
- Character and objects must help explain the narration.
- Motion should communicate attention, action, and sequence; avoid decorative movement without narrative purpose.
- Use the Claude reference only to evaluate clarity and pacing. Do not reproduce its layouts, characters, illustrations, or exact transitions.

## Quality gate
The existing GitHub Actions workflow validates lint/TypeScript, composition registration, VO duration, full episode render, scene stills, and component showcases. Review the rendered MP4 and QC frames before calling the visual direction approved.

## Known limitations
The current character remains a vector puppet built from grouped SVG shapes. V3.8 improves acting within that rig; it is not a full skeletal animation or frame-by-frame character animation system.
