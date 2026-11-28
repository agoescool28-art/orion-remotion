import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { V7Scene } from "./v7Project";

const PAPER = "#F4F0E7";
const MUTED = "#D5D8D0";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const VisualMotif: React.FC<{ scene: V7Scene; frame: number }> = ({ scene, frame }) => {
  const pulse = 1 + Math.sin(frame / 10) * 0.025;
  const line = interpolate(frame, [0, 22], [0, 1], clamp);
  const common = { fill: "none", stroke: scene.accent, strokeWidth: 7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

  if (scene.kind === "neighborhood" || scene.kind === "closing") {
    return <svg viewBox="0 0 900 520" width="100%" height="100%">
      <path d="M0 420 Q220 365 450 420 T900 410 V520 H0Z" fill="#17241D" opacity=".8" />
      {[80,360,650].map((x,i)=><g key={x} transform={`translate(${x} ${150 + (i%2)*35}) scale(${pulse})`}>
        <path d="M0 105 L95 25 L190 105" {...common}/><rect x="18" y="103" width="154" height="128" rx="6" fill="#20352B" stroke={scene.accent} strokeWidth="4"/><rect x="75" y="155" width="38" height="76" fill={scene.accent} opacity=".75"/><rect x="35" y="130" width="28" height="30" fill={scene.accent} opacity=".5"/><rect x="127" y="130" width="28" height="30" fill={scene.accent} opacity=".5"/>
      </g>)}
      <path d="M110 430 Q450 340 790 430" {...common} strokeDasharray="12 16" strokeDashoffset={-frame*2} opacity={line}/>
      {scene.kind === "closing" && <text x="450" y="500" textAnchor="middle" fill={scene.accent} fontSize="25" fontWeight="bold" letterSpacing="4">MULAI DARI RUMAH SENDIRI</text>}
    </svg>;
  }
  if (scene.kind === "definition") return <svg viewBox="0 0 900 520" width="100%" height="100%">
    {[90,620].map((x,i)=><g key={x} transform={`translate(${x} 130)`}><path d="M0 90 L95 20 L190 90" {...common}/><rect x="18" y="88" width="154" height="125" fill="#20352B" stroke={scene.accent} strokeWidth="4"/><rect x="78" y="145" width="34" height="68" fill={scene.accent}/></g>)}
    <path d="M290 260 C380 145 520 145 610 260" {...common} strokeDasharray="12 12" strokeDashoffset={-frame*3}/><circle cx="450" cy="245" r={75*pulse} fill="#1B3026" stroke={scene.accent} strokeWidth="5"/><text x="450" y="235" textAnchor="middle" fill={PAPER} fontSize="29" fontWeight="bold">HAK</text><text x="450" y="275" textAnchor="middle" fill={scene.accent} fontSize="22">↔</text>
  </svg>;
  if (scene.kind === "scripture") return <svg viewBox="0 0 900 520" width="100%" height="100%">
    <path d="M180 130 Q310 80 450 145 Q590 80 720 130 V390 Q590 340 450 405 Q310 340 180 390Z" fill="#F1E8D5" stroke={scene.accent} strokeWidth="7"/><path d="M450 145 V405" stroke="#B9A98A" strokeWidth="4"/><path d="M225 190 Q325 160 410 190 M490 190 Q575 160 675 190 M225 235 Q325 205 410 235 M490 235 Q575 205 675 235" stroke="#8B8B75" strokeWidth="5" fill="none" opacity=".55"/><text x="450" y="310" textAnchor="middle" fill="#26352E" fontSize="31" fontWeight="bold">QS. AN-NISA: 36</text><text x="450" y="355" textAnchor="middle" fill="#526055" fontSize="21">RUJUKAN AYAT DITAMBAHKAN MANUAL</text>
  </svg>;
  if (scene.kind === "speech") return <svg viewBox="0 0 900 520" width="100%" height="100%">
    <path d="M120 130 Q120 80 180 80 H520 Q580 80 580 140 V260 Q580 320 520 320 H300 L220 390 V320 H180 Q120 320 120 260Z" fill="#20352B" stroke={scene.accent} strokeWidth="6"/><text x="350" y="190" textAnchor="middle" fill={PAPER} fontSize="37" fontWeight="bold">JAGA LISAN</text><text x="350" y="245" textAnchor="middle" fill={scene.accent} fontSize="31" fontWeight="bold">JAGA KETENANGAN</text><path d="M650 135 L790 285 M790 135 L650 285" stroke={scene.accent} strokeWidth="13" strokeLinecap="round" opacity={line}/>
  </svg>;
  if (scene.kind === "help" || scene.kind === "kindness") return <svg viewBox="0 0 900 520" width="100%" height="100%">
    {[270,620].map((x,i)=><g key={x} transform={`translate(${x} ${190 + Math.sin(frame/9+i)*6})`}><circle cx="0" cy="0" r="66" fill={i===0?"#D9B28A":"#C58F72"}/><path d="M-100 245 Q-85 95 0 95 Q85 95 100 245Z" fill={i===0?"#4D7563":"#B8A68A"}/></g>)}
    <path d="M370 325 Q450 245 520 325" {...common}/><rect x="390" y="290" width="120" height="90" rx="18" fill={scene.accent} transform={`translate(0 ${Math.sin(frame/8)*5})`}/><path d="M450 315 C415 285 390 340 450 365 C510 340 485 285 450 315Z" fill="#F4F0E7"/>
  </svg>;
  if (scene.kind === "privacy") return <svg viewBox="0 0 900 520" width="100%" height="100%">
    <rect x="300" y="80" width="300" height="360" rx="30" fill="#20352B" stroke={scene.accent} strokeWidth="6"/><rect x="355" y="250" width="190" height="145" rx="18" fill={scene.accent}/><path d="M390 250 V205 Q390 135 450 135 Q510 135 510 205 V250" stroke={PAPER} strokeWidth="18" fill="none" strokeLinecap="round"/><circle cx="450" cy="310" r="17" fill="#20352B"/><path d="M450 325 V360" stroke="#20352B" strokeWidth="12" strokeLinecap="round"/><circle cx="450" cy="260" r={170*pulse} fill="none" stroke={scene.accent} strokeWidth="3" opacity=".4"/>
  </svg>;
  if (scene.kind === "safety") return <svg viewBox="0 0 900 520" width="100%" height="100%">
    <path d="M450 45 L690 135 V290 Q665 425 450 490 Q235 425 210 290 V135Z" fill="#20352B" stroke={scene.accent} strokeWidth="9"/><path d="M340 265 L420 345 L570 190" fill="none" stroke={scene.accent} strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="400" strokeDashoffset={interpolate(frame,[5,35],[400,0],clamp)}/>
  </svg>;
  return <svg viewBox="0 0 900 520" width="100%" height="100%">
    {Array.from({length:5},(_,i)=><g key={i} transform={`translate(${80+i*175} ${170+Math.sin(frame/10+i)*7})`}><circle cx="0" cy="0" r="48" fill={["#D9B28A","#C58F72","#A9B9A2","#D8C7A5","#B5A1C9"][i]}/><path d="M-72 185 Q-60 65 0 65 Q60 65 72 185Z" fill={["#4D7563","#6D7898","#927A9B","#B18B5C","#667D85"][i]}/></g>)}
    <path d="M90 410 Q450 330 810 410" {...common} strokeDasharray="10 14" strokeDashoffset={-frame*2}/>
  </svg>;
};

export const V7StoryScene: React.FC<{ scene: V7Scene; index: number }> = ({ scene, index }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 105, mass: .65 } });
  const titleY = interpolate(enter, [0, 1], [75, 0]);
  const progress = interpolate(frame, [0, durationInFrames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const cameraScale = interpolate(frame, [0, durationInFrames], [1.04, 1.14], clamp);
  const fadeOut = interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 0], clamp);
  const words = scene.title.split(" ");

  return <AbsoluteFill style={{ background: "#101A15", color: PAPER, overflow: "hidden", opacity: fadeOut, fontFamily: "Arial, Helvetica, sans-serif" }}>
    <AbsoluteFill style={{ transform: `scale(${cameraScale})` }}>
      <Img src={staticFile(scene.imageSrc)} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: .48 }} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(10,18,14,.78) 0%,rgba(10,18,14,.24) 35%,rgba(10,18,14,.78) 65%,#0D1511 100%)" }} />
    <AbsoluteFill style={{ opacity: .10, backgroundImage: "linear-gradient(rgba(255,255,255,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.12) 1px,transparent 1px)", backgroundSize: "70px 70px" }} />

    <div style={{ position: "absolute", left: 72, right: 72, top: 72, display: "flex", justifyContent: "space-between", fontSize: 16, letterSpacing: 4, color: MUTED, fontWeight: 800 }}><span>ORION / STORYTELLING V7.2</span><span>{String(index + 1).padStart(2, "0")} / 10</span></div>
    <div style={{ position: "absolute", left: 72, right: 72, top: 130, height: 4, background: "#FFFFFF30" }}><div style={{ height: "100%", width: `${progress * 100}%`, background: scene.accent, boxShadow: `0 0 18px ${scene.accent}` }} /></div>

    <div style={{ position: "absolute", left: 40, right: 40, top: 245, height: 600, filter: "drop-shadow(0 25px 35px #0009)" }}><VisualMotif scene={scene} frame={frame} /></div>

    <div style={{ position: "absolute", left: 82, right: 82, top: 930, transform: `translateY(${titleY}px)` }}>
      <div style={{ color: scene.accent, fontSize: 20, fontWeight: 800, letterSpacing: 5, marginBottom: 22 }}>{scene.chapter}</div>
      <div style={{ fontSize: words.length > 4 ? 61 : 76, lineHeight: .98, fontWeight: 900, letterSpacing: -2.8, textTransform: "uppercase" }}>
        {words.map((word, i) => <span key={`${word}-${i}`} style={{ display: "inline-block", marginRight: ".18em", opacity: interpolate(frame, [i * 3, i * 3 + 8], [0, 1], clamp), transform: `translateY(${interpolate(frame, [i * 3, i * 3 + 8], [28, 0], clamp)}px)`, color: scene.emphasis.some(e => word.includes(e)) ? scene.accent : PAPER }}>{word}</span>)}
      </div>
      <div style={{ marginTop: 30, width: 100, height: 5, background: scene.accent, transform: `scaleX(${progress})`, transformOrigin: "left" }} />
      <div style={{ marginTop: 28, fontSize: 29, lineHeight: 1.38, color: "#E2E3DC", maxWidth: 900 }}>{scene.subtitle}</div>
    </div>

    <div style={{ position: "absolute", left: 82, right: 82, bottom: 92, display: "flex", justifyContent: "space-between", alignItems: "center", color: MUTED, fontSize: 15, letterSpacing: 3 }}><span>ADAB • KEPEDULIAN • KERUKUNAN</span><span style={{ color: scene.accent }}>ORION V7.2</span></div>
  </AbsoluteFill>;
};
