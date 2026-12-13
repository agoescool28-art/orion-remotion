# Reference-Adaptive Tutorial Adapter

## What it does

`src/adapters/ReferenceAdaptiveTutorial.tsx` is a reusable Remotion layer for tutorials that must retain the authentic application screen recording.

It accepts:
- the actual screen recording source;
- focus intervals with normalized focus points and zoom targets;
- optional cursor keyframes and click emphasis;
- optional phrase-level kinetic typography;
- optional explanatory callouts.

The adapter does not generate a fake application UI and does not automatically detect cursor positions or UI controls. Focus and cursor keyframes must currently be authored from the recording and narration.

## Coordinate convention

All focus points, cursor points, and callout positions are normalized to the output composition canvas:
- `x: 0` is the left edge and `x: 1` is the right edge;
- `y: 0` is the top edge and `y: 1` is the bottom edge.

When the screen recording is letterboxed with `objectFit: contain`, the author must account for the visible content bounds when placing cursor and focus coordinates. A future version should expose explicit source-frame-to-composition coordinate mapping.

## Example integration

Import the component into a project composition and pass a genuine screen recording:

```tsx
import React from "react";
import {AbsoluteFill, Audio, staticFile} from "remotion";
import {ReferenceAdaptiveTutorial} from "./adapters/ReferenceAdaptiveTutorial";

export const ExcelTutorialScene: React.FC = () => (
  <AbsoluteFill>
    <ReferenceAdaptiveTutorial
      screenRecordingSrc={staticFile("reference/excel-screen-recording.mp4")}
      focus={[
        {
          from: 0,
          to: 90,
          x: 0.52,
          y: 0.44,
          zoom: 1.25,
          label: "PILIH SEL TANGGAL",
          callout: {text: "Mulai dari sel tanggal", x: 0.08, y: 0.72}
        },
        {
          from: 90,
          to: 180,
          x: 0.63,
          y: 0.58,
          zoom: 1.55,
          label: "MASUKKAN FORMULA",
          callout: {text: "Perhatikan formula bar", x: 0.08, y: 0.2, tone: "cyan"}
        }
      ]}
      cursor={[
        {frame: 0, x: 0.4, y: 0.5},
        {frame: 24, x: 0.52, y: 0.44, click: true},
        {frame: 96, x: 0.63, y: 0.58, click: true}
      ]}
      typography={[
        {from: 0, to: 28, text: "PILIH SEL TANGGAL"},
        {from: 90, to: 124, text: "MASUKKAN FORMULA"}
      ]}
    />
    <Audio src={staticFile("audio/voiceover.mp3")} />
  </AbsoluteFill>
);
```

The example is a wiring illustration, not a verified Excel tutorial timeline. Replace the sample frame positions, labels, and assets with values checked against the actual screen recording and approved voice-over.

## Current limitations

- No automatic reference-video analysis or UI recognition.
- No automatic cursor tracking; keyframes are authored manually.
- The adapter does not yet provide source-audio/VO mixing controls beyond muting the source recording.
- It has not yet been rendered against a real tutorial recording in this repository.
- For portrait output from landscape screen recordings, composition/crop behavior must be visually checked. The adapter currently uses `objectFit: contain` to avoid cropping important UI.

## Required validation before production

1. Add the approved screen recording and voice-over under the app's public assets.
2. Create a project-specific composition and map narration beats to focus/cursor/typography keyframes.
3. Run TypeScript validation and Remotion bundle.
4. Render a 15–20 second sample.
5. Inspect the MP4 for UI accuracy, cursor alignment, zoom framing, legibility, and VO synchronization.
