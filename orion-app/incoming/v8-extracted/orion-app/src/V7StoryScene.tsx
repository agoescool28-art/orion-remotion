import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { V7Scene } from "./v7Project";
import { V7AnimatedText } from "./V7TextMotion";
import { V7VisualEngine } from "./V7VisualEngine";

const PAPER = "#F7F1E5";
const INK = "#102820";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

export const V7StoryScene: React.FC<{ scene: V7Scene; index: number }> = ({ scene, index }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const entrance = spring({ frame, fps, config: { damping: 18, stiffness: 85, mass: 0.9 } });
  const zoom = interpolate(frame, [0, durationInFrames], [1.02, 1.105], clamp);
  const pan = interpolate(frame, [0, durationInFrames], [18, -18], clamp);
  const fadeOut = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], clamp);
  const titleY = interpolate(entrance, [0, 1], [48, 0]);

  return (
    <AbsoluteFill style={{ background: INK, color: PAPER, overflow: "hidden", opacity: fadeOut, fontFamily: "Arial, Helvetica, sans-serif" }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 78% 20%, #456A55 0%, #19392F 38%, #0D211B 100%)" }} />
      <div style={{ position: "absolute", inset: 0, opacity: 0.16, backgroundImage: "linear-gradient(#D8C6A0 1px, transparent 1px), linear-gradient(90deg, #D8C6A0 1px, transparent 1px)", backgroundSize: "72px 72px", transform: `translate(${pan}px, ${pan * -0.5}px)` }} />
      <div style={{ position: "absolute", left: 62, right: 62, top: 54, display: "flex", justifyContent: "space-between", fontSize: 15, letterSpacing: 4, color: "#D6D9CF", fontWeight: 800 }}>
        <span>ORION / STORY ENGINE V7.5</span><span>{String(index + 1).padStart(2, "0")} / 10</span>
      </div>
      <div style={{ position: "absolute", left: 62, right: 62, top: 100, height: 4, background: "#FFFFFF30", borderRadius: 8 }}>
        <div style={{ height: "100%", width: `${progress * 100}%`, background: scene.accent, boxShadow: `0 0 18px ${scene.accent}`, borderRadius: 8 }} />
      </div>
      <div style={{ position: "absolute", left: -45, right: -45, top: 155, height: 1030, transform: `translateX(${pan}px) scale(${zoom})`, transformOrigin: "50% 42%", filter: "drop-shadow(0 35px 45px #0008)" }}>
        <V7VisualEngine scene={scene} frame={frame} progress={progress} />
      </div>
      <div style={{ position: "absolute", left: 78, right: 78, top: 1240, transform: `translateY(${titleY}px)` }}>
        <div style={{ color: scene.accent, fontSize: 18, fontWeight: 900, letterSpacing: 5, marginBottom: 18 }}>{scene.chapter}</div>
        <V7AnimatedText text={scene.title} preset={scene.textMotion ?? "spring-pop"} accent={scene.accent} color={PAPER} fontSize={scene.title.length > 24 ? 52 : 64} fontWeight={900} lineHeight={1.02} letterSpacing={-2.1} startFrame={0} stagger={3} duration={30} morphFrom={scene.morphFrom} />
        <div style={{ marginTop: 24, width: 112, height: 5, background: scene.accent, transform: `scaleX(${progress})`, transformOrigin: "left" }} />
        <div style={{ marginTop: 22 }}>
          <V7AnimatedText text={scene.subtitle} preset={scene.subtitleMotion ?? "blur-in"} accent={scene.accent} color="#E6E7DE" fontSize={26} fontWeight={500} lineHeight={1.35} letterSpacing={0} startFrame={12} stagger={2} duration={36} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 78, right: 78, bottom: 60, display: "flex", justifyContent: "space-between", alignItems: "center", color: "#D6D9CF", fontSize: 13, letterSpacing: 3 }}>
        <span>ADAB • KEPEDULIAN • KERUKUNAN</span><span style={{ color: scene.accent }}>ORION V7.5</span>
      </div>
    </AbsoluteFill>
  );
};
