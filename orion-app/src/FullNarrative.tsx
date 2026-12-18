import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

import { project, type SceneData } from "./project";
import { prabowoWords } from "./audio/prabowo.words";
import type { AudioWordCue } from "./audio/types";
import { MotionVisual, MotionStagger, MotionFollowThrough, SpriteSequence } from "./motion/MotionPrinciples";
import { SfxTrack } from "./audio/SfxTrack";
import { directSmartNarrativeScene } from "./narrative/AdaptiveVisualDirector";
import { groupWordsIntoPhrases } from "./narrative/unifiedTimeline";
import { ProductionArchetypeVisual } from "./narrative/ProductionArchetypeVisual";

const C = {
  paper: "#F5F0E5",
  paper2: "#E9DFC9",
  ink: "#171717",
  muted: "#6B6256",
  yellow: "#F2C230",
  red: "#D94A38",
  blue: "#263F68",
  green: "#647A55",
  white: "#FFFDF7",
};
const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const ease = (f: number, a: number, b: number) =>
  interpolate(f, [a, Math.max(a + 1, b)], [0, 1], clamp);

const springIn = (f: number, fps: number, delay = 0) =>
  spring({
    frame: Math.max(0, f - delay),
    fps,
    config: { damping: 13, stiffness: 145, mass: 0.55 },
  });


/**
 * Build production scene direction from the real aligned VO.
 * Word timings are global seconds; director cues are converted to scene-local frames.
 */
const buildProductionScenePlans = () => {
  let globalStartFrame = 0;
  return project.scenes.map((scene, index) => {
    const sceneStart = globalStartFrame;
    const sceneEnd = sceneStart + scene.durationFrames;
    globalStartFrame = sceneEnd;

    const localWords = prabowoWords.filter((word) => {
      const wordStart = Math.round(word.start * project.fps);
      const wordEnd = Math.max(wordStart + 1, Math.round(word.end * project.fps));
      return wordEnd > sceneStart && wordStart < sceneEnd;
    }).map((word) => ({
      ...word,
      start: Math.max(0, word.start - sceneStart / project.fps),
      end: Math.min(scene.durationFrames / project.fps, word.end - sceneStart / project.fps),
    }));

    const phrases = groupWordsIntoPhrases(localWords, project.fps, 10);
    const cues = phrases.map((phrase) => ({
      id: `scene-${index + 1}-${phrase.id}`,
      text: phrase.text,
      startFrame: Math.max(0, phrase.startFrame),
      endFrame: Math.min(scene.durationFrames, phrase.endFrame),
    })).filter((cue) => cue.endFrame > cue.startFrame);

    return directSmartNarrativeScene({
      title: scene.title,
      narration: scene.subtitle,
      durationFrames: scene.durationFrames,
      cues,
      focalSubject: scene.title,
    });
  });
};

const productionScenePlans = buildProductionScenePlans();

const RoughLine: React.FC<{
  width?: number;
  color?: string;
  delay?: number;
  stroke?: number;
}> = ({ width = 400, color = C.ink, delay = 0, stroke = 7 }) => {
  const f = useCurrentFrame();
  const p = ease(f, delay, delay + 22);
  return (
    <svg width={width} height={24} viewBox={`0 0 ${width} 24`}>
      <path
        d={`M3 13 Q${width * 0.2} 4 ${width * 0.38} 12 T${width - 4} 10`}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={width * 1.4}
        strokeDashoffset={width * 1.4 * (1 - p)}
      />
    </svg>
  );
};

const KineticWords: React.FC<{ start: number; accent: string }> = ({
  start,
  accent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const absolute = start + frame;
  const cues = (prabowoWords as AudioWordCue[]).map((w) => ({
    ...w,
    sf: Math.round(w.start * fps),
    ef: Math.max(Math.round(w.end * fps), Math.round(w.start * fps) + 1),
  }));
  const active = cues.findIndex((w) => absolute >= w.sf && absolute < w.ef);
  let anchor = active;
  if (anchor < 0) {
    for (let i = cues.length - 1; i >= 0; i--) {
      if (cues[i].ef <= absolute && absolute - cues[i].ef <= 5) {
        anchor = i;
        break;
      }
    }
  }
  if (anchor < 0) return null;

  const from = Math.max(0, anchor - 3);
  const shown = cues.slice(from, anchor + 1);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 62px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "5px 12px", maxWidth: 950 }}>
        {shown.map((w, i) => {
          const isActive = from + i === active;
          const t = spring({ frame: Math.max(0, absolute - w.sf), fps, config: { damping: 12, stiffness: 190, mass: 0.38 } });
          return (
            <span key={`${w.text}-${w.start}`} style={{
              fontFamily: "Arial Black, Arial, sans-serif",
              fontSize: isActive ? 70 : 54,
              lineHeight: 0.98,
              fontWeight: 1000,
              letterSpacing: -2,
              textTransform: "uppercase",
              color: isActive ? C.ink : "#4D493F",
              background: isActive ? accent : "transparent",
              padding: isActive ? "3px 12px 8px" : "0",
              opacity: isActive ? 1 : 0.72,
              transform: `translateY(${(1 - t) * 28}px) rotate(${(1 - t) * -2}deg) scale(${0.88 + t * 0.12})`,
              textShadow: isActive ? "3px 3px 0px rgba(0,0,0,.12)" : "none",
            }}>{w.text}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const ChapterScene: React.FC<{
  data: SceneData;
  index: number;
  globalStart: number;
  narrative: SceneData["narrative"];
}> = ({ data, index, globalStart, narrative }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = data.accent || C.yellow;
  const inP = springIn(frame, fps);
  const outP = ease(frame, Math.max(0, data.durationFrames - 18), data.durationFrames);
  const imageScale = interpolate(frame, [0, data.durationFrames], [1.06, 1.18], clamp);
  const imageX = interpolate(frame, [0, data.durationFrames], [index % 2 ? 18 : -18, index % 2 ? -18 : 18], clamp);
  const photo = Boolean(data.imageSrc);
  const cameraMotion = narrative?.camera ?? "slow_push_in";
  const cameraScale = cameraMotion === "slow_pull_out"
    ? interpolate(frame, [0, data.durationFrames], [1.12, 1.02], clamp)
    : cameraMotion === "locked" ? 1
    : interpolate(frame, [0, data.durationFrames], [1.02, 1.11], clamp);
  const cameraX = cameraMotion === "pan_left"
    ? interpolate(frame, [0, data.durationFrames], [22, -22], clamp)
    : cameraMotion === "pan_right"
      ? interpolate(frame, [0, data.durationFrames], [-22, 22], clamp)
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: C.paper, overflow: "hidden", color: C.ink, fontFamily: "Arial, sans-serif" }}>
      {/* Paper grain and restrained edge marks */}
      <AbsoluteFill style={{ opacity: 0.13, backgroundImage: "repeating-linear-gradient(0deg, transparent 0px, transparent 5px, #8B806E 6px)", backgroundSize: "100% 7px" }} />
      <div style={{ position: "absolute", inset: 34, border: "2px solid #29251E", opacity: 0.22 }} />
      <div style={{ position: "absolute", top: 64, left: 70, display: "flex", alignItems: "center", gap: 16, zIndex: 8 }}>
        <div style={{ width: 46, height: 46, borderRadius: "50%", background: accent, border: `4px solid ${C.ink}`, display: "grid", placeItems: "center", fontSize: 18, fontWeight: 900 }}>{String(index + 1).padStart(2, "0")}</div>
        <div style={{ fontSize: 17, fontWeight: 900, letterSpacing: 4 }}>ORION / V9 • {narrative?.archetype?.replace(/_/g, " ").toUpperCase() ?? "ADAPTIVE"}</div>
      </div>

      {/* Chapter heading */}
      <div style={{ position: "absolute", top: 145, left: 72, right: 72, zIndex: 5, opacity: inP, transform: `translateY(${(1 - inP) * 45}px)` }}>
        <MotionStagger index={0}><div style={{ fontSize: 19, letterSpacing: 5, fontWeight: 900, color: C.muted }}>{data.eyebrow}</div></MotionStagger>
        <div style={{ fontSize: data.title.length > 14 ? 78 : 104, lineHeight: 0.92, letterSpacing: -5, fontWeight: 1000, marginTop: 20, maxWidth: 940 }}>{data.title}</div>
        <div style={{ marginTop: 22 }}><RoughLine width={430} color={accent} delay={5} stroke={12} /></div>
      </div>

      {/* Main visual stage */}
      <div style={{
        position: "absolute", top: 430, left: 55, right: 55, height: 680,
        background: C.white, border: `4px solid ${C.ink}`,
        boxShadow: "12px 14px 0 rgba(30,25,18,.16)",
        transform: `translateY(${(1 - inP) * 65}px) translateX(${cameraX}px) scale(${cameraScale}) rotate(${index % 2 ? 0.45 : -0.45}deg)`,
        opacity: inP, overflow: "hidden",
      }}>
        {photo ? (
          <>
            <MotionVisual delay={5} floatAmplitude={4} floatPeriod={110} trail={false} squash={false}><Img src={staticFile(data.imageSrc!)} style={{
              width: "100%", height: "100%", objectFit: "cover",
              transform: `translateX(${imageX}px) scale(${imageScale})`,
              filter: "saturate(.88) contrast(1.06)",
            }} /></MotionVisual>
            {narrative?.archetype && narrative.archetype !== "visual_metaphor" && narrative.archetype !== "cinematic_photo" ? (
              <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.32, mixBlendMode: "multiply" }}>
                <ProductionArchetypeVisual spec={narrative} accent={accent} title={data.title} />
              </AbsoluteFill>
            ) : null}
          </>
        ) : (
          <AbsoluteFill style={{ background: C.paper2, padding: "25px 15px 10px" }}>
            <MotionVisual delay={8} floatAmplitude={7} floatPeriod={96} trail squash>
              <ProductionArchetypeVisual spec={narrative} accent={accent} title={data.title} />
            </MotionVisual>
          </AbsoluteFill>
        )}
        <div style={{ position: "absolute", left: 28, bottom: 28, padding: "11px 18px", background: accent, border: `3px solid ${C.ink}`, fontSize: 18, fontWeight: 1000, letterSpacing: 2, transform: `rotate(-1.5deg) translateY(${(1 - ease(frame, 12, 28)) * 30}px)` }}>
          ARSIP SEJARAH / {String(index + 1).padStart(2, "0")} <span style={{ display: "inline-block", marginLeft: 12 }}><SpriteSequence frameDuration={4} frames={[<span key="a">◌</span>, <span key="b">◉</span>, <span key="c">●</span>, <span key="d">◉</span>]}/></span>
        </div>
        {/* Hand-drawn annotation */}
        <MotionFollowThrough delay={7} distance={10}><svg viewBox="0 0 960 810" width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <path d="M720 80 Q820 30 900 100" stroke={C.red} strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray="240" strokeDashoffset={240 * (1 - ease(frame, 12, 35))} />
          <circle cx="850" cy="160" r="32" fill="none" stroke={accent} strokeWidth="8" strokeDasharray="10 9" transform={`rotate(${frame * 1.3} 850 160)`} />
        </svg></MotionFollowThrough>
      </div>

      {/* Narrative caption: compact, near visual, not a slide footer */}
      <div style={{
        position: "absolute", top: 1145, left: 72, right: 72, zIndex: 7,
        padding: "23px 28px 25px", background: C.white,
        border: `3px solid ${C.ink}`, boxShadow: "7px 8px 0 rgba(0,0,0,.12)",
        opacity: inP, transform: `translateY(${(1 - inP) * 35}px) rotate(.35deg)`,
      }}>
        <div style={{ position: "absolute", top: -12, left: 32, width: 105, height: 20, background: accent, border: `2px solid ${C.ink}`, transform: "rotate(-2deg)" }} />
        <div style={{ fontSize: data.subtitle.length > 180 ? 24 : 29, lineHeight: 1.22, fontWeight: 750 }}>{data.subtitle}</div>
      </div>

      {/* Kinetic typography zone moved to center-lower, well above footer */}
      <div style={{
        position: "absolute", left: 50, right: 50, top: 1435, height: 230,
        zIndex: 12, display: "flex", alignItems: "center", justifyContent: "center",
        background: "rgba(245,240,229,.93)", borderTop: `5px solid ${C.ink}`, borderBottom: `5px solid ${C.ink}`,
        opacity: 1 - outP,
      }}>
        <KineticWords start={globalStart} accent={accent} />
      </div>

      {/* Progress and chapter marker */}
      <div style={{ position: "absolute", left: 72, right: 72, bottom: 100, height: 8, background: "#29251E30", zIndex: 10 }}>
        <div style={{ height: "100%", width: `${ease(frame, 0, data.durationFrames) * 100}%`, background: accent }} />
      </div>
      <div style={{ position: "absolute", bottom: 53, left: 72, right: 72, display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 900, letterSpacing: 3, color: C.muted }}>
        <span>ARSIP PERJALANAN</span><span>ORION V9 / {narrative?.intent?.replace(/_/g, " ").toUpperCase() ?? "NARRATIVE"}</span>
      </div>
    </AbsoluteFill>
  );
};

export const FullNarrative: React.FC = () => {
  let cursor = 0;
  const scenes = project.scenes.map((scene, index) => {
    const from = cursor;
    cursor += scene.durationFrames;
    return (
      <Sequence key={`scene-${index}`} from={from} durationInFrames={scene.durationFrames}>
        <ChapterScene data={scene} index={index} globalStart={from} narrative={productionScenePlans[index]?.spec} />
      </Sequence>
    );
  });

  return (
    <AbsoluteFill>
      {scenes}
      <Audio src={staticFile(project.voiceoverSrc)} volume={1} />
      <SfxTrack cues={project.sfxCues} />
    </AbsoluteFill>
  );
};
