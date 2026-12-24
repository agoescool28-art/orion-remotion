# ORION Replica Engineering — Integration

## Status

- Source pack: [Jakeschincariol/replica-skill](https://github.com/Jakeschincariol/replica-skill)
- Integration style: adapted, modular, clean-room workflow
- Target: ORION V9
- Integration branch: `feature/orion-replica-engine-adapter`
- Runtime boundary: independent application-engineering workflow; no Remotion renderer changes

## Capability mapping

| Source capability | ORION adaptation | Main artifact |
| --- | --- | --- |
| replica-recon | Product Recon | `replica/recon.md`, `features.csv` |
| replica-architect | App Architecture | `replica/architecture.md`, `schema.sql` |
| replica-design | Design System | `replica/design/` |
| replica-build | App Build | app source, `replica/build-log.md` |
| replica-backend | Backend & Integrations | migrations, `replica/backend.md` |
| replica-test | QA | `replica/test-plan.md` |
| replica-diff | Feature / Visual Parity | `replica/parity.md` |
| replica-entrepreneur | Opportunity Research | `replica/feedback.md`, `fixes.md` |
| replica-brand | Original Brand System | `replica/brand.md`, `brand.json` |
| replica-launch | Launch Preparation | `replica/launch/` |
| replica-deploy | Release Gate | `replica/deploy.md` |

## Architecture boundary

The new skill is not wired into Remotion compositions, animation presets,
audio processing, or the video timeline. It runs only when the user requests
application recon, product architecture, app implementation, or release work.

Existing ORION V9 video pipeline remains:

`Visual Director -> Visual Archetype -> Animation Engine -> Kinetic Typography -> Timeline -> Sound Design -> Quality Control`

Any future product-to-video handoff must use a brief and explicit inputs. It
must not mutate the app build pipeline or video timing implicitly.

## Installation

The adapted entry skill lives at:

`.claude/skills/orion-replica-engine/SKILL.md`

This is a single orchestrator skill mapping the eleven source roles into
staged ORION workflows. It is not a verbatim installation of the original
eleven Claude commands or their Python utilities.

## Validation status

- Source README and eleven source SKILL.md files inspected.
- ORION repository metadata and branch permissions checked.
- Integration branch created from `orion-v9-adaptive-storytelling`.
- Existing ORION source tree could not be fully inspected through the
  available GitHub file interface in this run.
- No existing renderer, timeline, scene schema, or composition files changed.
- Runtime build/tests not run; this change adds documentation/skill guidance
  only.

## Follow-up

Before implementing executable adapters or utilities, inspect the complete
branch tree and current package scripts. Add automation only where it maps
to real ORION project interfaces; do not assume the original Python tools are
already compatible with the repository.
