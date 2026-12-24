---
name: orion-replica-engine
description: >-
  ORION's optional clean-room application reverse-engineering and product
  engineering workflow. Maps public app functionality, plans architecture,
  derives an original design system, builds a new implementation, integrates
  backend services, tests feature and visual parity, differentiates the brand,
  prepares launch assets, and gates deployment. Use when the user wants to
  study an application and build an independently branded alternative.
---

# ORION Replica Engineering

An optional product-engineering capability inside ORION. It is separate from
the ORION Motion Graphic pipeline. It must never alter the established
voice-over timing, kinetic typography, scene timeline, animation presets,
visual director, or renderer unless the user explicitly requests a change.

## Operating contract

- Adapt functionality and user journeys; never copy source code, private APIs,
  proprietary assets, trademarks, text, licensed content, user data, or brand
  identity.
- Use public sources and the user's own authorized account only. Never bypass
  login, paywalls, rate limits, or terms. Do not request passwords or secrets.
- Use official public APIs and the user's own credentials. Write only variable
  names in `.env.example`; never ask for or commit live keys.
- Clearly distinguish verified facts, observations, and hypotheses. Never
  fabricate reviews, metrics, quotes, feature coverage, test results, or
  launch readiness.
- Keep all work additive and isolated. Inspect the repository and active branch
  before editing. Preserve existing ORION components and contracts.
- Do not deploy, publish, purchase, or enable live billing without explicit
  user approval.
- If the target app or project scope is missing, ask one focused question.
  Do not start recon from an assumed target.

## Pipeline

Run stages in order for a full project, or invoke one stage independently
when its inputs exist. Persist artifacts under `replica/` in the target app
project, not inside ORION's motion-graphic source folders.

### 1. Recon — `replica/recon.md`, `replica/features.csv`

- Define target app, platform, intended audience, and the narrow core workflow.
- Prefer official help/docs, pricing, changelog, store listing, public demos,
  public API documentation, and authorized user-provided screenshots.
- Inventory screens and states with stable IDs; map user flows and edge cases.
- Record reusable UI patterns and an evidence-backed, confidence-labelled
  conceptual data model.
- Classify each feature must / should / could; mark excluded licensed,
  network-dependent, regulated, or proprietary capabilities as out of scope.
- Estimate complexity honestly (S/M/L/XL). Do not infer hidden screens or APIs.

### 2. Architecture — `replica/architecture.md`, `replica/schema.sql`

- Reuse the user's existing stack and skills where practical; do not introduce
  a second framework or service without a reason.
- Specify data entities, relationships, access control, migrations, routes,
  integrations, background jobs, and operational risks.
- Prefer a simple managed architecture and a vertical slice before breadth.
- Include authorization, privacy, deletion, backup, idempotency, and
  concurrency requirements where relevant.

### 3. Design — `replica/design/tokens.json`, `tokens.css`,
`components.md`

- Extract design roles, spacing, type scale, layout, states, and interaction
  patterns from authorized references.
- Create original tokens and components. Never reuse the target's logo,
  illustrations, icons, photos, paid fonts, brand palette, or wording.
- Meet WCAG AA contrast for text and controls; document and test exceptions.
- Keep responsive, keyboard, focus, loading, empty, error, and disabled states.

### 4. Build — `replica/build-log.md`, app source, feature matrix

- Build the shell and one end-to-end core workflow first.
- Implement screen-by-screen from the recon map and design specs.
- Use fresh code and original copy; no source-code extraction or visual tracing.
- Update feature status to yes / partial / no with evidence.
- Add a screenshot for each completed reference screen where possible.
- Keep the app's code and dependencies isolated from ORION's Remotion renderer.

### 5. Backend — `replica/backend.md`, migrations, `.env.example`

- Use official provider APIs only, with user-owned accounts and credentials.
- Implement authorization at the data boundary, secure sessions, validation,
  rate limiting, safe error handling, and test-mode billing.
- Never commit secrets or switch to production credentials autonomously.

### 6. Test and parity — `replica/test-plan.md`, `replica/parity.md`

- Test happy paths, edge cases, responsive breakpoints, keyboard access,
  loading/error/empty states, and authorization boundaries.
- Compare screenshots at matching viewport and state; report limitations.
- Score feature coverage only from the feature matrix and actual evidence.
- Any missing must-have or open critical defect blocks a shippable verdict.
- Do not claim tests passed unless they were actually executed.

### 7. Opportunity research — `replica/feedback.md`, `replica/fixes.md`

- Use public reviews and discussions in compliance with their terms.
- Every quoted review must be verbatim, linked, and attributable.
- State sample size and source coverage. Mark thin evidence explicitly.
- Convert validated pain points into prioritized differentiators, not fake proof.

### 8. Brand — `replica/brand.md`, `replica/brand.json`

- Create a distinct name, palette, voice, and logo brief.
- Record trademark, domain, handle, and store checks as pending until actually
  performed. This is screening, not legal clearance.
- Run a sweep for leftover names, domains, assets, copy, and colours before
  launch.

### 9. Launch — `replica/launch/`

- Prepare landing-page structure, pricing research, store metadata, and plan.
- Never invent testimonials, ratings, user counts, customer logos, or claims.
- Keep the target app's name out of the new app's brand and store listing.
- Validate current platform limits before submission.

### 10. Deploy — `replica/deploy.md`

- Produce a preflight checklist covering tests, build, parity, brand sweep,
  security, privacy pages, environment variables, and monitoring.
- Stop on failed checks. Show exact blockers and evidence.
- Ask for explicit approval before any production deployment or live payment.

## ORION-specific integration boundaries

- This skill does not become a Remotion composition or animation preset.
- The application build pipeline is separate from the motion-video pipeline.
- If a product needs a motion-graphic explainer, request a handoff to ORION V9
  through a documented brief: audience, message, script, assets, aspect ratio,
  duration, VO source, and delivery constraints.
- ORION V9 retains its existing pipeline:
  Visual Director -> Visual Archetype -> Animation Engine -> Kinetic
  Typography -> Timeline -> Sound Design -> Quality Control.
- Preserve the ORION Motion Graphic Interactive V2 standard: character/object
  interaction, varied motion principles, VO/kinetic-type synchronization,
  and a visual-first hybrid cinematic + motion-graphic approach.
- No modifications to renderer, scene schema, unified timeline, audio timing,
  or existing compositions are part of installing this skill.

## Response format

At each stage report:
1. What was inspected and the evidence.
2. Files created or changed.
3. Validation actually performed and its result.
4. Known gaps and risks.
5. The next stage and its prerequisites.

Do not mark the entire pack "installed" when only this entry skill is present.
