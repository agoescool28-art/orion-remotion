import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { project } from "../project";
import { AudioSyncedTypography } from "../audio/AudioSyncedTypography";
import { prabowoWords } from "../audio/prabowo.words";
import type { AudioWordCue } from "../audio/types";
import { CueDrivenMotion, StaggeredStack } from "./MotionFoundation";

const words = prabowoWords as AudioWordCue[];
const cueStart = (word: string) =>
  words.find((cue) => cue.text.toLowerCase().replace(/[.,!?]/g, "") === word.toLowerCase())?.start ?? 0;

const COLORS = {
  background: "#07131D",
  panel: "#102635",
  paper: "#F5F1E8",
  gold: "#E7BE68",
  teal: "#70C8B5",
  muted: "#A9BAC4",
};

const CueCard: React.FC<{
  label: string;
  detail: string;
  accent?: string;
  align?: "left" | "right";
}> = ({ label, detail, accent = COLORS.gold, align = "left" }) => (
  <div style={{
    minWidth: 440,
    padding: "25px 30px 28px",
    color: COLORS.paper,
    background: "linear-gradient(135deg, rgba(20,48,65,.98), rgba(9,28,40,.94))",
    border: "1px solid rgba(255,255,255,.2)",
    borderLeft: align === "left" ? `8px solid ${accent}` : undefined,
    borderRight: align === "right" ? `8px solid ${accent}` : undefined,
    boxShadow: "0 22px 60px rgba(0,0,0,.3)",
    textAlign: align,
  }}>
    <div style={{ color: accent, fontSize: 18, fontWeight: 900, letterSpacing: 4 }}>VOICE EVENT / LIVE</div>
    <div style={{ marginTop: 12, fontSize: 43, lineHeight: 1, fontWeight: 950, letterSpacing: -1 }}>{label}</div>
    <div style={{ marginTop: 12, color: COLORS.muted, fontSize: 21, fontWeight: 650 }}>{detail}</div>
  </div>
);

const CueArrow: React.FC<{ startSeconds: number }> = ({ startSeconds }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = Math.round(startSeconds * fps);
  const p = interpolate(frame - start, [0, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <svg viewBox="0 0 780 150" width="780" height="150" style={{ overflow: "visible" }}>
      <path d="M30 74 C230 12 480 138 720 74" fill="none" stroke={COLORS.teal} strokeWidth="8" strokeLinecap="round" strokeDasharray="760" strokeDashoffset={760 * (1 - p)} />
      <path d="M680 38 L730 74 L680 110" fill="none" stroke={COLORS.teal} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" opacity={p} />
      <circle cx={30 + p * 690} cy={74 + Math.sin(p * Math.PI) * 10} r="12" fill={COLORS.gold} opacity={p} />
    </svg>
  );
};

export const MOTION_FOUNDATION_DURATION = 360;

export const MotionFoundationShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = interpolate(frame, [0, MOTION_FOUNDATION_DURATION - 1], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const historyStart = cueStart("sejarah");
  const militaryStart = cueStart("militer");
  const towardStart = cueStart("menuju");
  const leadershipStart = cueStart("kepemimpinan");
  const nextEnd = cueStart("nasional") + 1.15;

  return (
    <AbsoluteFill style={{
      background: COLORS.background,
      color: COLORS.paper,
      fontFamily: "Arial, Helvetica, sans-serif",
      overflow: "hidden",
    }}>
      <AbsoluteFill style={{
        opacity: 0.2,
        backgroundImage: "radial-gradient(circle at 80% 24%, rgba(112,200,181,.22), transparent 34%), radial-gradient(circle at 15% 78%, rgba(231,190,104,.16), transparent 32%)",
      }} />
      <AbsoluteFill style={{
        opacity: 0.08,
        backgroundImage: "linear-gradient(rgba(255,255,255,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.16) 1px, transparent 1px)",
        backgroundSize: "54px 54px",
      }} />

      <div style={{ position: "absolute", top: 110, left: 68, right: 68, zIndex: 3 }}>
        <div style={{ color: COLORS.gold, fontSize: 19, fontWeight: 900, letterSpacing: 5 }}>ORION V9.1 / MOTION FOUNDATION</div>
        <div style={{ marginTop: 22, fontSize: 62, lineHeight: 0.98, fontWeight: 950, maxWidth: 900 }}>VISUAL BERGERAK SAAT NARASI BERBICARA.</div>
        <div style={{ marginTop: 20, color: COLORS.muted, fontSize: 23 }}>Prototype berbasis word timestamp asli · 30 FPS</div>
      </div>

      <div style={{ position: "absolute", top: 390, left: 70, right: 70, zIndex: 4 }}>
        <StaggeredStack direction="row" staggerFrames={9} gap={16}>
          {["NARASI", "TIMESTAMP", "AKSI VISUAL"].map((item, index) => (
            <div key={item} style={{
              padding: "16px 20px",
              background: "rgba(255,255,255,.07)",
              border: "1px solid rgba(255,255,255,.16)",
              color: index === 2 ? COLORS.teal : COLORS.paper,
              fontSize: 18,
              fontWeight: 900,
              letterSpacing: 2,
            }}>{item}</div>
          ))}
        </StaggeredStack>
      </div>

      <div style={{ position: "absolute", top: 620, left: 68, right: 68, height: 520, zIndex: 4 }}>
        <CueDrivenMotion cueStartSeconds={historyStart} cueEndSeconds={historyStart + 2.7} fromX={-90} fromY={0} style={{ position: "absolute", left: 0, top: 0 }}>
          <CueCard label="SEJARAH" detail="Konteks peristiwa mulai terbentuk." accent={COLORS.gold} />
        </CueDrivenMotion>

        <CueDrivenMotion cueStartSeconds={militaryStart} cueEndSeconds={militaryStart + 2.5} fromX={-110} fromY={18} style={{ position: "absolute", left: 0, top: 245 }}>
          <CueCard label="DUNIA MILITER" detail="Visual berpindah ke konteks berikutnya." accent={COLORS.teal} />
        </CueDrivenMotion>

        <CueDrivenMotion cueStartSeconds={leadershipStart} cueEndSeconds={nextEnd} fromX={110} fromY={18} style={{ position: "absolute", right: 0, top: 245 }}>
          <CueCard label="KEPEMIMPINAN NASIONAL" detail="Objek visual mengikuti tujuan narasi." accent={COLORS.gold} align="right" />
        </CueDrivenMotion>

        <CueDrivenMotion cueStartSeconds={towardStart} cueEndSeconds={nextEnd} fromY={0} scaleFrom={0.98} style={{ position: "absolute", left: 125, top: 145 }}>
          <CueArrow startSeconds={towardStart} />
        </CueDrivenMotion>
      </div>

      <div style={{ position: "absolute", top: 1390, left: 55, right: 55, height: 250, zIndex: 8, background: "rgba(245,241,232,.96)", borderTop: `5px solid ${COLORS.gold}`, borderBottom: "5px solid #17232A", color: "#101820" }}>
        <AudioSyncedTypography words={words} globalStartFrame={0} accent="#A36D1F" />
      </div>

      <div style={{ position: "absolute", left: 68, right: 68, bottom: 118, zIndex: 9 }}>
        <div style={{ height: 6, background: "rgba(255,255,255,.15)", overflow: "hidden" }}>
          <div style={{ width: `${progress}%`, height: "100%", background: COLORS.gold }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, color: COLORS.muted, fontSize: 15, fontWeight: 850, letterSpacing: 3 }}>
          <span>VO → TIMESTAMP → VISUAL EVENT</span>
          <span>{(frame / fps).toFixed(1)}s / 12.0s</span>
        </div>
      </div>

      <Audio src={staticFile(project.voiceoverSrc)} volume={1} />
    </AbsoluteFill>
  );
};
