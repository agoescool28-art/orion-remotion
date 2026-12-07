# ORION V3 — Character & Object Interaction Lab

This is the first isolated prototype for the ORION V3 visual-communication redesign.

## Added
- `src/OrionV3CharacterLab.tsx`: reusable SVG puppet character, gesture and mood states, animated faucet, water stream, droplets, basin fill, visual annotations, and a 12-second vertical preview.
- `src/Root.tsx`: registers the new composition without replacing existing compositions.

## Preview in GitHub Codespaces

```bash
cd orion-threat-excellence-v2
npm install
npm run start
```

In Remotion Studio, select **OrionV3CharacterLab**.

## Render preview MP4

```bash
cd orion-threat-excellence-v2
npx remotion render src/index.ts OrionV3CharacterLab out/orion-v3-character-lab.mp4
```

## Design intent
The character performs a meaningful action. The faucet, water stream, basin, droplets, guide line, and annotation form one visual explanation. This is a technical prototype, not the final Wudu video.

## Next gates
1. Verify preview and render in Codespaces.
2. Review character silhouette, gesture readability, object interaction, hierarchy, and pacing.
3. Add reusable hand-to-object contact, object state changes, and cause-and-effect transitions.
4. Integrate word-level VO timestamps and kinetic typography after visual approval.
5. Build the full storyboard from the original narration.

Existing V7 compositions remain intact. This branch is an isolated development path.
