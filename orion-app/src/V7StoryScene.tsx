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
import { V7AnimatedText } from "./V7TextMotion";
const PAPER = "#F7F1E5";
const INK = "#18352E";
const MUTED = "#D6D9CF";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

type DioramaProps = { scene: V7Scene; frame: number; progress: number };

const House: React.FC<{ x: number; y: number; scale?: number; accent: string }> = ({ x, y, scale = 1, accent }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx="0" cy="178" rx="112" ry="22" fill="#10251F" opacity=".2" />
    <path d="M-100 45 L0 -35 L100 45 L100 145 L-100 145Z" fill="#E8D8BA" stroke="#A88D68" strokeWidth="5" />
    <path d="M-116 48 L0 -48 L116 48 L95 60 L0 -18 L-95 60Z" fill={accent} stroke="#F7E5C4" strokeWidth="5" />
    <path d="M-100 47 L0 -34 L100 47" fill="none" stroke="#FFF0D4" strokeWidth="7" />
    <rect x="-25" y="75" width="50" height="70" rx="4" fill="#765B43" />
    <circle cx="12" cy="111" r="4" fill="#F7D58B" />
    <rect x="-78" y="70" width="34" height="38" rx="3" fill="#8FC6C0" stroke="#F9EBD3" strokeWidth="5" />
    <rect x="44" y="70" width="34" height="38" rx="3" fill="#8FC6C0" stroke="#F9EBD3" strokeWidth="5" />
    <path d="M-100 145 L100 145 L122 165 L-80 165Z" fill="#B69A75" />
  </g>
);

const Tree: React.FC<{ x: number; y: number; scale?: number; sway: number }> = ({ x, y, scale = 1, sway }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0 15 L-8 142 L18 142 L10 15Z" fill="#79583B" />
    <g transform={`rotate(${sway} 5 35)`}>
      <circle cx="-32" cy="5" r="48" fill="#477B59" />
      <circle cx="20" cy="-22" r="54" fill="#5C9366" />
      <circle cx="48" cy="23" r="42" fill="#3E704F" />
      <circle cx="-8" cy="-45" r="27" fill="#82A96F" opacity=".8" />
    </g>
  </g>
);

const Person: React.FC<{ x: number; y: number; color: string; skin?: string; phase: number; scale?: number; arm?: "wave" | "offer" | "rest" }> = ({ x, y, color, skin = "#D9A27D", phase, scale = 1, arm = "rest" }) => {
  const lift = Math.sin(phase / 8) * 3;
  return (
    <g transform={`translate(${x} ${y + lift}) scale(${scale})`}>
      <ellipse cx="0" cy="116" rx="35" ry="9" fill="#10251F" opacity=".2" />
      <circle cx="0" cy="0" r="24" fill={skin} />
      <path d="M-25 -4 Q-22 -36 5 -31 Q28 -26 25 -3 Q8 -17 -8 -13Z" fill="#47392F" />
      <path d="M-33 88 Q-30 29 0 29 Q30 29 33 88Z" fill={color} />
      <path d="M-22 82 L-28 112 M22 82 L28 112" stroke="#57493B" strokeWidth="9" strokeLinecap="round" />
      {arm === "wave" ? <path d="M24 47 Q52 34 42 5" stroke={skin} strokeWidth="10" fill="none" strokeLinecap="round" /> : null}
      {arm === "offer" ? <path d="M22 50 Q48 65 61 53" stroke={skin} strokeWidth="10" fill="none" strokeLinecap="round" /> : null}
    </g>
  );
};

const MiniatureDiorama: React.FC<DioramaProps> = ({ scene, frame, progress }) => {
  const sway = Math.sin(frame / 13) * 2.5;
  const roadShift = (frame * 1.4) % 38;
  const accent = scene.accent;
  const sceneIndex: Record<string, number> = { neighborhood: 0, definition: 1, scripture: 2, speech: 3, help: 4, privacy: 5, safety: 6, kindness: 7, respect: 8, closing: 9 };
  const type = scene.kind;
  return (
    <svg viewBox="0 0 900 900" width="100%" height="100%" role="img" aria-label={`Diorama ${scene.chapter}`}>
      <defs>
        <linearGradient id="sky-v73" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8DC4C4"/><stop offset="1" stopColor="#EBD8B5"/></linearGradient>
        <linearGradient id="base-v73" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F2D8A8"/><stop offset="1" stopColor="#B88C5C"/></linearGradient>
        <filter id="shadow-v73" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="13"/></filter>
      </defs>
      <ellipse cx="450" cy="790" rx="380" ry="55" fill="#071A16" opacity=".25" filter="url(#shadow-v73)" />
      <path d="M0 0 H900 V535 Q450 655 0 535Z" fill="url(#sky-v73)" />
      <circle cx="735" cy="135" r="62" fill="#FFF1C6" opacity=".8" />
      <path d="M0 420 Q180 300 360 420 T720 400 T1000 420 V650 H0Z" fill="#8FAF83" />
      <path d="M0 500 Q220 390 430 505 T900 490 V690 H0Z" fill="#638D6A" />
      <g opacity=".9"><Tree x={105} y={300} scale={1.05} sway={sway}/><Tree x={790} y={310} scale={.9} sway={-sway}/></g>
      <path d="M0 560 Q450 475 900 560 V715 Q450 810 0 715Z" fill="#D5C29E" />
      <path d="M-20 615 Q450 530 920 615 L920 720 Q450 805 -20 720Z" fill="#6D7C72" />
      <path d="M-10 658 Q450 575 910 658" fill="none" stroke="#F5E8C8" strokeWidth="8" strokeDasharray="30 24" strokeDashoffset={-roadShift} opacity=".9" />
      <g transform={`translate(0 ${Math.sin(frame / 17) * 5})`}>
        <House x={230} y={395} scale={.78} accent="#C57D4B" />
        <House x={670} y={385} scale={.84} accent="#D49B56" />
        {type === "definition" || type === "neighborhood" || type === "closing" ? <House x={450} y={335} scale={1.03} accent="#B96F4B" /> : null}
      </g>
      {type === "scripture" ? (
        <g transform={`translate(450 ${360 - Math.sin(frame / 9) * 8})`}>
          <path d="M-160 -90 Q-65 -125 0 -70 Q65 -125 160 -90 V115 Q65 80 0 125 Q-65 80 -160 115Z" fill="#FFF1D6" stroke="#B58A4E" strokeWidth="8" />
          <path d="M0 -70 V125" stroke="#C6A979" strokeWidth="6" />
          {[0,1,2].map(i=><g key={i} stroke="#B5A58A" strokeWidth="5" opacity=".65"><path d={`M-125 ${-28+i*40} Q-65 ${-45+i*40} -25 ${-28+i*40}`} /><path d={`M25 ${-28+i*40} Q65 ${-45+i*40} 125 ${-28+i*40}`} /></g>)}
          <text x="0" y="65" textAnchor="middle" fill={INK} fontSize="24" fontWeight="800">QS. AN-NISA: 36</text>
        </g>
      ) : null}
      {type === "privacy" ? (
        <g transform="translate(450 380)">
          <rect x="-94" y="-125" width="188" height="240" rx="15" fill="#31564A" stroke="#E7D5B5" strokeWidth="9" />
          <path d="M-60 -35 V-75 Q-60 -125 0 -125 Q60 -125 60 -75 V-35" fill="none" stroke="#F6E8CE" strokeWidth="15" strokeLinecap="round" />
          <rect x="-63" y="-40" width="126" height="105" rx="15" fill="#8CB5B2" /><circle cx="0" cy="5" r="13" fill={INK}/>
        </g>
      ) : null}
      {type === "safety" ? (
        <g transform={`translate(450 350) scale(${1 + Math.sin(frame/10)*.025})`}>
          <path d="M0 -160 L135 -105 V5 Q120 120 0 170 Q-120 120 -135 5 V-105Z" fill="#31564A" stroke="#A8D5C2" strokeWidth="11" />
          <path d="M-60 0 L-12 50 L75 -50" fill="none" stroke="#A8D5C2" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
      {(type === "help" || type === "kindness" || type === "respect" || type === "speech" || type === "neighborhood" || type === "closing" || type === "definition") ? (
        <g>
          <Person x={type === "respect" ? 285 : 365} y={type === "respect" ? 430 : 465} color="#4E806D" phase={frame} arm={type === "help" || type === "kindness" ? "offer" : "wave"} scale={1.05}/>
          <Person x={type === "respect" ? 450 : 535} y={type === "respect" ? 430 : 465} color="#C58B5C" phase={frame + 9} arm="wave" scale={1.05}/>
          {type === "respect" ? <><Person x={165} y={438} color="#777FA2" phase={frame+4} scale={.88}/><Person x={625} y={438} color="#A48CB4" phase={frame+12} scale={.88}/><Person x={735} y={438} color="#5E8290" phase={frame+7} scale={.88}/></> : null}
          {type === "help" || type === "kindness" ? <g transform={`translate(450 ${500 + Math.sin(frame/8)*5})`}><rect x="-35" y="-22" width="70" height="42" rx="10" fill="#E9B85F" stroke="#FFF0D4" strokeWidth="4"/><path d="M-18 -1 Q-10 -18 0 -4 Q10 -18 18 -1 Q15 15 0 21 Q-15 15 -18 -1Z" fill="#FFF4D9"/></g> : null}
        </g>
      ) : null}
      {type === "speech" ? <g transform={`translate(450 ${275 + Math.sin(frame/8)*5})`}><path d="M-190 -65 Q-190 -110 -145 -110 H145 Q190 -110 190 -65 V35 Q190 80 145 80 H-55 L-115 130 V80 H-145 Q-190 80 -190 35Z" fill="#24483D" stroke={accent} strokeWidth="8"/><text x="0" y="-5" fill={PAPER} fontSize="34" fontWeight="900" textAnchor="middle">JAGA LISAN</text><text x="0" y="38" fill={accent} fontSize="25" fontWeight="800" textAnchor="middle">JAGA KETENANGAN</text></g> : null}
      {type === "neighborhood" || type === "closing" || type === "definition" ? <path d="M160 550 Q450 475 740 550" fill="none" stroke={accent} strokeWidth="7" strokeDasharray="14 14" strokeDashoffset={-frame*2} /> : null}
      <g transform={`translate(0 ${interpolate(progress,[0,1],[28,0])})`}>
        <path d="M55 690 Q450 620 845 690 L815 795 Q450 875 85 795Z" fill="url(#base-v73)" stroke="#F8E5BE" strokeWidth="8" />
        <path d="M85 790 Q450 865 815 790 L805 830 Q450 910 95 830Z" fill="#9A704C" />
        <path d="M95 830 Q450 910 805 830" fill="none" stroke="#F4D48F" strokeWidth="12" opacity=".9" />
        <path d="M135 720 Q450 665 765 720" fill="none" stroke="#FFF0CC" strokeWidth="5" opacity=".8" />
      </g>
      <g fill="#F5D99B"><circle cx="150" cy="725" r="7"/><circle cx="750" cy="725" r="7"/><circle cx="220" cy="770" r="5"/><circle cx="680" cy="770" r="5"/></g>
      <text x="450" y="865" textAnchor="middle" fill="#FFF0D0" fontSize="17" letterSpacing="5" fontWeight="800">ORION • MINIATURE STORY WORLD • {String(sceneIndex[type] + 1).padStart(2,"0")}</text>
    </svg>
  );
};

export const V7StoryScene: React.FC<{ scene: V7Scene; index: number }> = ({ scene, index }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 17, stiffness: 90, mass: 0.8 } });
  const progress = interpolate(frame, [0, durationInFrames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const cameraScale = interpolate(frame, [0, durationInFrames], [1.02, 1.12], clamp);
  const cameraX = interpolate(frame, [0, durationInFrames], [12, -12], clamp);
  const cameraY = interpolate(frame, [0, durationInFrames], [8, -14], clamp);
  const fadeOut = interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 0], clamp);
  const titleWords = scene.title.split(" ");
  const titleY = interpolate(enter, [0, 1], [54, 0]);
  const highlight = (word: string) => scene.emphasis.some((emphasis) => word.includes(emphasis));

  return (
    <AbsoluteFill style={{ background: "#142B25", color: PAPER, overflow: "hidden", opacity: fadeOut, fontFamily: "Arial, Helvetica, sans-serif" }}>
      <AbsoluteFill style={{ opacity: 0.2 }}><Img src={staticFile(scene.imageSrc)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(3px)" }} /></AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(13,32,27,.2),rgba(13,32,27,.72) 64%,#10231E 100%)" }} />
      <div style={{ position: "absolute", left: 62, right: 62, top: 58, display: "flex", justifyContent: "space-between", fontSize: 16, letterSpacing: 4, color: MUTED, fontWeight: 800 }}><span>ORION / DIORAMA STORYTELLING V7.3</span><span>{String(index + 1).padStart(2, "0")} / 10</span></div>
      <div style={{ position: "absolute", left: 62, right: 62, top: 105, height: 4, background: "#FFFFFF35", borderRadius: 8 }}><div style={{ height: "100%", width: `${progress * 100}%`, background: scene.accent, boxShadow: `0 0 18px ${scene.accent}`, borderRadius: 8 }} /></div>
      <div style={{ position: "absolute", left: -30, right: -30, top: 170, height: 1050, transform: `translate(${cameraX}px,${cameraY}px) scale(${cameraScale})`, transformOrigin: "50% 45%", filter: "drop-shadow(0 38px 38px #0008)" }}>
        <MiniatureDiorama scene={scene} frame={frame} progress={progress} />
      </div>
      <div
  style={{
    position: "absolute",
    left: 78,
    right: 78,
    top: 1260,
    transform: `translateY(${titleY}px)`,
  }}
>
  <div
    style={{
      color: scene.accent,
      fontSize: 19,
      fontWeight: 900,
      letterSpacing: 5,
      marginBottom: 20,
    }}
  >
    {scene.chapter}
  </div>

  <V7AnimatedText
    text={scene.title}
    preset={scene.textMotion ?? "spring-pop"}
    accent={scene.accent}
    color={PAPER}
    fontSize={scene.title.length > 24 ? 54 : 65}
    fontWeight={900}
    lineHeight={1.02}
    letterSpacing={-2.2}
    startFrame={0}
    stagger={3}
    duration={30}
  />

  <div
    style={{
      marginTop: 25,
      width: 105,
      height: 5,
      background: scene.accent,
      transform: `scaleX(${progress})`,
      transformOrigin: "left",
    }}
  />

  <div style={{ marginTop: 24 }}>
    <V7AnimatedText
      text={scene.subtitle}
      preset={scene.subtitleMotion ?? "blur-in"}
      accent={scene.accent}
      color="#E6E7DE"
      fontSize={27}
      fontWeight={500}
      lineHeight={1.35}
      letterSpacing={0}
      startFrame={12}
      stagger={2}
      duration={36}
    />
  </div>
</div>
      <div style={{ position: "absolute", left: 78, right: 78, bottom: 68, display: "flex", justifyContent: "space-between", alignItems: "center", color: MUTED, fontSize: 14, letterSpacing: 3 }}><span>ADAB • KEPEDULIAN • KERUKUNAN</span><span style={{ color: scene.accent }}>ORION V7.3</span></div>
    </AbsoluteFill>
  );
};
