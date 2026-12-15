import React from "react";
import { Audio, Sequence, staticFile } from "remotion";

export type SfxCue = {
  id: string;
  src: string;
  startFrame: number;
  durationFrames?: number;
  volume?: number;
  fadeInFrames?: number;
  fadeOutFrames?: number;
};

/** Frame-accurate SFX lane. Missing assets are reported by validateProduction before render. */
export const SfxTrack: React.FC<{ cues: SfxCue[] }> = ({ cues }) => (
  <>
    {cues.map((cue) => (
      <Sequence
        key={cue.id}
        from={cue.startFrame}
        durationInFrames={cue.durationFrames}
      >
        <Audio
          src={staticFile(cue.src)}
          volume={(frame) => {
            const duration = cue.durationFrames ?? 30;
            const fadeIn = Math.max(0, cue.fadeInFrames ?? 3);
            const fadeOut = Math.max(0, cue.fadeOutFrames ?? 5);
            const fadeInGain = fadeIn ? Math.min(1, frame / fadeIn) : 1;
            const fadeOutGain = fadeOut ? Math.min(1, (duration - frame) / fadeOut) : 1;
            return Math.max(0, Math.min(1, fadeInGain, fadeOutGain)) * (cue.volume ?? 0.22);
          }}
        />
      </Sequence>
    ))}
  </>
);
