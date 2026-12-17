import React from "react";
import {
  AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig,
} from "remotion";
import type { V7Scene } from "./v7Project";
import { V8VisualStage } from "./V8VisualStage";

const C = {
  paper: "#F4EBD9", paperLight: "#FFF9EF", ink: "#28251F",
  muted: "#756D60", yellow: "#E7B83F", green: "#668B78",
  red: "#C96F55", blue: "#7896A8", line: "#D8C9AE",
};
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

export const V8StoryScene: React.FC<{
  scene: V7Scene; index: number; total: number;
}> = ({ scene, index, total }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const p = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
  const enter = spring({ frame, fps, config: { damping: 17, stiffness: 95, mass: 0.8 } });
  const exit = interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 0], clamp);
  const titleY = interpolate(enter, [0, 1], [42, 0]);
  const chapterIn = interpolate(frame, [0, 14], [0, 1], clamp);
  const phase = p < 0.32 ? 0 : p < 0.68 ? 1 : 2;

  return (
    <AbsoluteFill style={{
      backgroundColor: C.paper, color: C.ink, overflow: "hidden",
      opacity: exit, fontFamily: "Arial, Helvetica, sans-serif",
    }}>
      {/* Editorial paper grain / framing */}
      <AbsoluteFill style={{
        opacity: 0.22,
        backgroundImage: "radial-gradient(#B9A98F 0.55px, transparent 0.55px)",
        backgroundSize: "7px 7px",
      }} />
      <div style={{ position: "absolute", top: 52, left: 64, right: 64,
        display: "flex", justifyContent: "space-between", alignItems: "center",
        fontSize: 15, fontWeight: 900, letterSpacing: 3, color: C.muted }}>
        <span>ORION / VISUAL EXPLAINER</span>
        <span>{String(index + 1).padStart(2, "0")} — {String(total).padStart(2, "0")}</span>
      </div>
      <div style={{ position: "absolute", top: 88, left: 64, right: 64, height: 5,
        backgroundColor: "#D8CDBA", borderRadius: 10, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${p * 100}%`, backgroundColor: C.yellow }} />
      </div>

      <div style={{ position: "absolute", top: 145, left: 72, right: 72,
        opacity: chapterIn, transform: `translateY(${(1 - chapterIn) * 12}px)` }}>
        <div style={{ display: "inline-block", padding: "8px 13px",
          backgroundColor: C.yellow, color: C.ink, fontSize: 16,
          fontWeight: 900, letterSpacing: 2 }}>{scene.chapter}</div>
        <div style={{ marginTop: 20, fontFamily: "Georgia, serif", fontWeight: 900,
          fontSize: scene.title.length > 28 ? 49 : 58, lineHeight: 0.98,
          letterSpacing: -1.7, maxWidth: 930, transform: `translateY(${titleY}px)` }}>
          {scene.title}
        </div>
      </div>

      <div style={{ position: "absolute", left: 34, right: 34, top: 380, height: 900 }}>
        <V8VisualStage scene={scene} frame={frame} progress={p} phase={phase} />
      </div>

      <div style={{ position: "absolute", left: 72, right: 72, bottom: 190 }}>
        <div style={{ width: 90, height: 6, backgroundColor: C.yellow,
          transform: `scaleX(${interpolate(frame, [10, 34], [0, 1], clamp)})`,
          transformOrigin: "left" }} />
        <div style={{ marginTop: 20, fontSize: 29, lineHeight: 1.28,
          fontWeight: 650, maxWidth: 930 }}>
          {scene.subtitle}
        </div>
      </div>

      <div style={{ position: "absolute", bottom: 58, left: 72, right: 72,
        display: "flex", justifyContent: "space-between", color: C.muted,
        fontSize: 13, fontWeight: 800, letterSpacing: 2 }}>
        <span>ADAB • KEPEDULIAN • KERUKUNAN</span>
        <span>{Math.round(p * 100)}%</span>
      </div>
      {/* Phase marker helps the audience feel progression, not a static poster */}
      <div style={{ position: "absolute", right: 72, bottom: 112, display: "flex", gap: 9 }}>
        {[0, 1, 2].map((n) => <div key={n} style={{ width: n === phase ? 34 : 10,
          height: 10, borderRadius: 9, backgroundColor: n === phase ? C.yellow : C.line }} />)}
      </div>
    </AbsoluteFill>
  );
};
