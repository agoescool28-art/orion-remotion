# V9.1 engine scaffold

This folder is isolated from the legacy V7/V9 compositions. The prototype is intentionally deterministic: the same beat metadata always produces the same render. AI can help author the beat plan later, but it must not introduce unpredictable runtime behavior.

Run from `orion-app`:
```bash
npm ci
npx remotion render src/index.ts ORION-V91-ADAPTIVE-PROTOTYPE out/orion-v91-prototype.mp4
```


CI note: validation is scoped to `src/v91` so legacy lint debt does not block the isolated V9.1 prototype.
