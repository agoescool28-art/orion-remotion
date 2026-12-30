import React from "react";
import {
  AbsoluteFill,
  Audio,
  Loop,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CardAnimationPreset, VisualData, VisualStage } from "./VisualStage";
import type { SmartBeat } from "./VisualCueGraphic";
import { resolvePublicAsset } from "./motionPresets";

export interface SubtitleSegmentItem {
  atSec: number;
  endSec: number;
  text: string;
}

export interface SmartSceneItem {
  id: number | string;
  chapterLabel?: string;
  startFrame?: number;
  endFrame?: number;
  durationInFrames?: number;
  durationInSeconds?: number;
  layoutType?: string;
  archetype?: string;
  cardAnimation?: CardAnimationPreset;
  title?: string;
  subtitle?: string;
  narration?: string;
  beatAudioFile?: string;
  subtitleSegments?: SubtitleSegmentItem[];
  visualData?: VisualData;
  smartBeat?: SmartBeat;
}

export type SceneItem = SmartSceneItem;

export type DynamicMotionVideoProps = {
  title?: string;
  theme?: "editorial-paper" | "dark-glass" | "warm-noir" | "claude-blueprint" | string;
  bgColor?: string;
  accentColor?: string;
  fps?: number;
  width?: number;
  height?: number;
  durationInFrames?: number;
  audioFile?: string;
  enableAmbientBed?: boolean;
  ambientAudioFile?: string;
  enableBeatAudio?: boolean;
  enableTransitionSfx?: boolean;
  scenes?: SmartSceneItem[];
  smartBeats?: SmartBeat[];
  [key: string]: unknown;
};

function sanitizeCaption(raw = "") {
  return String(raw ?? "")
    .replace(/["{}\[\]]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const LiveKaraokeCaption: React.FC<{
  text: string;
  frame: number;
  durationInFrames: number;
  accentColor: string;
  theme: string;
}> = ({ text, frame, durationInFrames, accentColor, theme }) => {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  const isPaper = theme === "editorial-paper";
  const progress = Math.min(0.999, Math.max(0, frame / Math.max(1, durationInFrames)));
  const activeWordIdx = Math.floor(progress * words.length);
  const windowSize = 6;
  const windowStart = Math.floor(activeWordIdx / windowSize) * windowSize;
  const visibleWords = words.slice(windowStart, windowStart + windowSize);

  return (
    <div
      style={{
        marginTop: 14,
        flexShrink: 0,
        backgroundColor: isPaper ? "rgba(15,23,42,0.92)" : "rgba(8,10,16,0.92)",
        border: `1px solid ${isPaper ? "rgba(15,23,42,0.3)" : "rgba(255,255,255,0.22)"}`,
        borderRadius: 18,
        padding: "14px 20px",
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "6px 10px",
        minHeight: 70,
      }}
    >
      {visibleWords.map((word, idx) => {
        const globalIdx = windowStart + idx;
        const isActive = globalIdx === activeWordIdx;
        const isPast = globalIdx < activeWordIdx;
        return (
          <span
            key={`${globalIdx}-${word}`}
            style={{
              fontSize: 27,
              fontWeight: isActive ? 900 : 700,
              lineHeight: 1.25,
              padding: isActive ? "2px 10px" : "2px 2px",
              borderRadius: 10,
              backgroundColor: isActive ? accentColor : "transparent",
              color: isActive ? "#0F172A" : isPast ? "#F8FAFC" : "#94A3B8",
              transform: isActive ? "scale(1.06)" : "scale(1)",
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

const SceneBody: React.FC<{
  scene: SmartSceneItem;
  durationInFrames: number;
  theme: string;
  accentColor: string;
  enableBeatAudio: boolean;
  enableTransitionSfx: boolean;
}> = ({
  scene,
  durationInFrames,
  theme,
  accentColor,
  enableBeatAudio,
  enableTransitionSfx,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / Math.max(1, fps);
  const isPaper = theme === "editorial-paper";

  const activeSubSeg = Array.isArray(scene.subtitleSegments)
    ? scene.subtitleSegments.find((s) => currentSec >= s.atSec && currentSec <= s.endSec)
    : undefined;

  const beatNarration = (scene.smartBeat as { narration?: string } | undefined)?.narration;
  const caption = sanitizeCaption(
    activeSubSeg?.text ||
      scene.narration ||
      beatNarration ||
      scene.subtitle ||
      scene.smartBeat?.subheadline ||
      scene.smartBeat?.subtitle ||
      ""
  );
  const segFrame = activeSubSeg
    ? Math.max(0, Math.round((currentSec - activeSubSeg.atSec) * fps))
    : frame;
  const segDurFrames = activeSubSeg
    ? Math.max(fps * 0.8, Math.round((activeSubSeg.endSec - activeSubSeg.atSec) * fps))
    : durationInFrames;

  return (
    <AbsoluteFill
      style={{
        padding: "56px 38px 92px 38px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      {enableTransitionSfx && (
        <Audio src={resolvePublicAsset("sfx/beat_whoosh.wav")} volume={0.32} />
      )}
      {enableBeatAudio && scene.beatAudioFile && (
        <Sequence from={3}>
          <Audio src={resolvePublicAsset(scene.beatAudioFile)} volume={0.96} />
        </Sequence>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1, minHeight: 0 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: `1px solid ${isPaper ? "rgba(15,23,42,0.18)" : "rgba(255,255,255,0.18)"}`,
            paddingBottom: 10,
          }}
        >
          <span style={{ color: accentColor, fontSize: 21, fontWeight: 800, letterSpacing: 1.6 }}>
            {sanitizeCaption(
              scene.chapterLabel || scene.smartBeat?.badge || scene.smartBeat?.kicker || "ORION MOTION"
            )}
          </span>
          <span style={{ color: isPaper ? "#334155" : "#CBD5E1", fontSize: 18, fontWeight: 700, letterSpacing: 1.2 }}>
            {theme.toUpperCase()}
          </span>
        </div>

        <div style={{ color: isPaper ? "#0F172A" : "#FFFFFF", fontSize: 44, fontWeight: 900, lineHeight: 1.06 }}>
          {sanitizeCaption(
            scene.title || scene.smartBeat?.headline || scene.smartBeat?.title || "ORION VIDEO"
          )}
        </div>

        <VisualStage
          layoutType={scene.layoutType || scene.archetype || "bullet-cards"}
          theme={theme}
          accentColor={accentColor}
          cardAnimation={scene.cardAnimation}
          visualData={scene.visualData}
          smartBeat={scene.smartBeat}
          sceneDurationInFrames={durationInFrames}
        />
      </div>

      {frame >= 3 && caption.length > 0 && (
        <LiveKaraokeCaption
          text={caption}
          frame={segFrame}
          durationInFrames={segDurFrames}
          accentColor={accentColor}
          theme={theme}
        />
      )}
    </AbsoluteFill>
  );
};

export const DynamicMotionVideo: React.FC<DynamicMotionVideoProps> = ({
  theme = "claude-blueprint",
  bgColor = "#0A0F1C",
  accentColor = "#38BDF8",
  audioFile,
  enableAmbientBed = true,
  ambientAudioFile = "sfx/blueprint_bed.wav",
  enableBeatAudio = false,
  enableTransitionSfx = false,
  scenes = [],
  smartBeats = [],
}) => {
  const { fps } = useVideoConfig();

  const resolvedScenes: SmartSceneItem[] =
    scenes.length > 0
      ? scenes.map((scene, idx) => {
          const fallbackBeat = scene.smartBeat || smartBeats[idx];
          const fallbackNarration = (fallbackBeat as { narration?: string } | undefined)?.narration;
          return {
            ...scene,
            narration: scene.narration || fallbackNarration,
            beatAudioFile: scene.beatAudioFile || `audio/beat-${idx + 1}.mp3`,
            smartBeat: fallbackBeat,
          };
        })
      : smartBeats.map((beat, idx) => ({
          id: beat.id,
          chapterLabel: beat.badge || beat.kicker,
          startFrame: beat.startFrame,
          endFrame: beat.endFrame,
          durationInFrames: beat.durationInFrames,
          title: beat.headline || beat.title,
          subtitle: beat.subheadline || beat.subtitle,
          narration: (beat as { narration?: string }).narration,
          beatAudioFile: `audio/beat-${idx + 1}.mp3`,
          smartBeat: beat,
        }));

  let cursor = 0;
  const timedScenes = resolvedScenes.map((scene, idx) => {
    const dur =
      scene.durationInFrames ?? Math.max(30, Math.round((scene.durationInSeconds ?? 15) * fps));
    const from = scene.startFrame ?? cursor;
    cursor = from + dur;
    return { scene, from, dur, key: scene.id ?? idx };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor, fontFamily: "Inter, system-ui, sans-serif" }}>
      {audioFile && <Audio src={resolvePublicAsset(audioFile)} />}
      {enableAmbientBed && ambientAudioFile && enableTransitionSfx && (
        <Loop durationInFrames={fps * 12}>
          <Audio src={resolvePublicAsset(ambientAudioFile)} volume={enableBeatAudio ? 0.11 : 0.2} />
        </Loop>
      )}
      {timedScenes.map(({ scene, from, dur, key }) => (
        <Sequence key={key} from={from} durationInFrames={dur}>
          <SceneBody
            scene={scene}
            durationInFrames={dur}
            theme={theme}
            accentColor={accentColor}
            enableBeatAudio={enableBeatAudio}
            enableTransitionSfx={enableTransitionSfx}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
