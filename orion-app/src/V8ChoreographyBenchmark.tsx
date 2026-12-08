import React from "react";
import {
  AbsoluteFill,
  Composition,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { v7Project, type V7Scene } from "./v7Project";

const FPS = 30;
const FRAMES_PER_SCENE = 90;
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const Person: React.FC<{
  x: number;
  y: number;
  color: string;
  frame: number;
  scale?: number;
  arm?: "rest" | "offer" | "wave";
}> = ({ x, y, color, frame, scale = 1, arm = "rest" }) => {
  const bob = Math.sin(frame / 7) * 4;
  const armPath =
    arm === "offer" ? "M20 48 Q48 54 68 32" :
    arm === "wave" ? "M20 48 Q48 30 38 4" :
    "M20 48 L31 78";
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${scale})`}>
      <ellipse cx="0" cy="112" rx="29" ry="8" fill="#071A16" opacity=".22" />
      <circle cx="0" cy="0" r="22" fill="#D9A27D" />
      <path d="M-22 -5 Q-18 -33 5 -29 Q25 -25 22 -4 Q7 -18 -8 -13Z" fill="#49382D" />
      <path d="M-30 84 Q-28 28 0 28 Q28 28 30 84Z" fill={color} />
      <path d="M-19 80 L-25 108 M19 80 L25 108" stroke="#51483D" strokeWidth="9" strokeLinecap="round" />
      <path d={armPath} stroke="#D9A27D" strokeWidth="9" fill="none" strokeLinecap="round" />
    </g>
  );
};

const ChoreographyArt: React.FC<{ scene: V7Scene; frame: number }> = ({ scene, frame }) => {
  const p = interpolate(frame, [0, FRAMES_PER_SCENE - 1], [0, 1], clamp);
  const accent = scene.accent;
  const float = Math.sin(frame / 10) * 10;
  const lineProgress = interpolate(frame, [8, 52], [0, 1], clamp);
  return (
    <svg viewBox="0 0 900 900" width="100%" height="100%" role="img" aria-label={`Aksi visual: ${scene.title}`}>
      <defs>
        <linearGradient id="v8-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#294B40" />
          <stop offset="1" stopColor="#142B25" />
        </linearGradient>
        <filter id="v8-glow"><feGaussianBlur stdDeviation="12" /></filter>
      </defs>
      <rect width="900" height="900" fill="#10231E" />
      <circle cx="450" cy="410" r="280" fill={accent} opacity=".07" />
      <path d="M0 620 Q450 520 900 620 V900 H0Z" fill="url(#v8-ground)" />
      <path d="M0 690 Q450 600 900 690" stroke="#E9D9B9" strokeWidth="5" opacity=".25" fill="none" />
      {scene.kind === "neighborhood" && (
        <>
          <g transform={`translate(${interpolate(frame,[0,89],[120,245],clamp)} 0)`}>
            <path d="M-90 470 L0 395 L90 470 V590 H-90Z" fill="#F2E5CB" stroke={accent} strokeWidth="8" />
            <path d="M-105 472 L0 380 L105 472" fill="none" stroke="#C58B5C" strokeWidth="18" />
          </g>
          <g transform={`translate(${interpolate(frame,[0,89],[780,655],clamp)} 0)`}>
            <path d="M-90 470 L0 395 L90 470 V590 H-90Z" fill="#F2E5CB" stroke={accent} strokeWidth="8" />
            <path d="M-105 472 L0 380 L105 472" fill="none" stroke="#8CC8B0" strokeWidth="18" />
          </g>
          <Person x={interpolate(frame,[0,89],[250,390],clamp)} y={610} color="#4E806D" frame={frame} />
          <Person x={interpolate(frame,[0,89],[650,510],clamp)} y={610} color="#C58B5C" frame={frame+8} arm="wave" />
          <path d="M280 740 Q450 680 620 740" stroke={accent} strokeWidth="8" strokeDasharray="14 18" strokeDashoffset={-frame*2} fill="none" />
        </>
      )}
      {scene.kind === "definition" && (
        <>
          <path d="M450 250 V390 M240 610 L450 390 L660 610" stroke={accent} strokeWidth="9" strokeDasharray="700" strokeDashoffset={700-lineProgress*700} fill="none" />
          {[{x:450,y:245},{x:235,y:620},{x:665,y:620}].map((n,i)=><g key={i} transform={`translate(${n.x} ${n.y}) scale(${.7+p*.3})`}><circle r="65" fill={accent} opacity=".16"/><circle r="34" fill={accent}/></g>)}
          <text x="450" y="265" textAnchor="middle" fill="#10231E" fontSize="22" fontWeight="900">TETANGGA</text>
          <text x="235" y="630" textAnchor="middle" fill="#F7F1E5" fontSize="20">HAK</text>
          <text x="665" y="630" textAnchor="middle" fill="#F7F1E5" fontSize="20">TANGGUNG JAWAB</text>
        </>
      )}
      {scene.kind === "scripture" && (
        <g transform={`translate(450 ${430+float})`}>
          <path d={`M0 -80 Q-150 -160 -300 -95 V170 Q-145 100 0 180 Q145 100 300 170 V-95 Q150 -160 0 -80Z`} fill="#F7F1E5" stroke={accent} strokeWidth="10" />
          <path d="M0 -80 V180" stroke="#B69A75" strokeWidth="7" />
          {[0,1,2,3].map(i=><g key={i} stroke="#B69A75" strokeWidth="6" opacity=".7"><path d={`M-250 ${-35+i*48} Q-130 ${-55+i*48} -35 ${-35+i*48}`}/><path d={`M35 ${-35+i*48} Q130 ${-55+i*48} 250 ${-35+i*48}`}/></g>)}
          <path d="M-360 0 L-315 -35 M360 0 L315 -35" stroke={accent} strokeWidth="10" strokeLinecap="round" />
        </g>
      )}
      {scene.kind === "speech" && (
        <>
          <Person x={450} y={620} color="#4E806D" frame={frame} />
          {[0,1,2].map(i=><path key={i} d={`M${340-i*45} ${360-i*30} Q450 ${250-i*40} ${560+i*45} ${360-i*30}`} stroke={accent} strokeWidth="8" fill="none" opacity={1-i*.25} strokeDasharray="14 12" strokeDashoffset={-frame*2}/>)}
          <circle cx="450" cy="490" r={24+Math.sin(frame/4)*5} fill={accent} opacity=".9" />
        </>
      )}
      {scene.kind === "help" && (
        <>
          <Person x={280} y={590} color="#4E806D" frame={frame} arm="offer" />
          <Person x={650} y={590} color="#C58B5C" frame={frame+7} arm="offer" />
          <g transform={`translate(${interpolate(frame,[0,89],[360,540],clamp)} ${490+float}) rotate(${interpolate(frame,[0,89],[-12,12],clamp)})`}>
            <rect x="-48" y="-38" width="96" height="76" rx="16" fill="#E8B96B" stroke="#FFF1D6" strokeWidth="7" />
            <path d="M-20 -2 Q-10 -25 0 -8 Q10 -25 20 -2 Q15 20 0 28 Q-15 20 -20 -2Z" fill="#FFF1D6" />
          </g>
          <path d="M340 490 Q450 400 560 490" stroke={accent} strokeWidth="7" fill="none" strokeDasharray="10 14" />
        </>
      )}
      {scene.kind === "privacy" && (
        <>
          <rect x="310" y="260" width="280" height="390" rx="24" fill="#31564A" stroke={accent} strokeWidth="12" />
          <path d="M370 410 V350 Q370 245 450 245 Q530 245 530 350 V410" stroke="#F7F1E5" strokeWidth="18" fill="none" strokeLinecap="round" />
          <rect x="365" y="400" width="170" height="145" rx="20" fill={accent} />
          <circle cx="450" cy="465" r="20" fill="#142B25" />
          <path d="M450 480 V510" stroke="#142B25" strokeWidth="12" strokeLinecap="round" />
          <path d={`M180 450 H${180+lineProgress*115}`} stroke="#E58D7D" strokeWidth="9" strokeDasharray="12 12" />
          <path d="M260 390 L300 450 L260 510" stroke="#E58D7D" strokeWidth="9" fill="none" opacity={1-p} />
        </>
      )}
      {scene.kind === "safety" && (
        <>
          <path d={`M450 ${170-float} L650 260 V430 Q620 610 450 700 Q280 610 250 430 V260Z`} fill={accent} opacity=".13" filter="url(#v8-glow)" />
          <path d={`M450 ${190-float} L625 270 V425 Q600 580 450 660 Q300 580 275 425 V270Z`} fill="#31564A" stroke={accent} strokeWidth="14" />
          <path d="M360 420 L425 490 L555 345" stroke="#F7F1E5" strokeWidth="24" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="450" cy="430" r={230+p*35} stroke={accent} strokeWidth="5" fill="none" opacity={.4-p*.2} />
        </>
      )}
      {scene.kind === "kindness" && (
        <>
          <Person x={245} y={610} color="#4E806D" frame={frame} arm="offer" />
          <Person x={655} y={610} color="#C58B5C" frame={frame+9} arm="offer" />
          <path d="M300 470 Q450 330 600 470" stroke={accent} strokeWidth="7" fill="none" strokeDasharray="12 12" strokeDashoffset={-frame*2} />
          <g transform={`translate(${interpolate(frame,[0,89],[300,600],clamp)} ${440+Math.sin(frame/6)*14}) scale(${.8+Math.sin(frame/8)*.12})`}>
            <path d="M0 48 Q-100 -10 -58 -65 Q-20 -95 0 -48 Q20 -95 58 -65 Q100 -10 0 48Z" fill={accent} stroke="#FFF1D6" strokeWidth="6" />
          </g>
        </>
      )}
      {scene.kind === "respect" && (
        <>
          {[{x:250,c:"#8CC8B0"},{x:390,c:"#E8B96B"},{x:530,c:"#9DB9E8"},{x:670,c:"#E58D7D"}].map((v,i)=><g key={i} transform={`translate(${v.x} ${520+Math.sin(frame/8+i)*8})`}><circle r="82" fill={v.c} opacity=".17"/><Person x={0} y={0} color={v.c} frame={frame+i*8} scale={.75}/></g>)}
          <path d="M170 690 H730" stroke={accent} strokeWidth="8" strokeLinecap="round" />
          <path d="M450 690 V760 M420 730 L450 760 L480 730" stroke={accent} strokeWidth="8" fill="none" strokeLinecap="round" />
        </>
      )}
      {scene.kind === "closing" && (
        <>
          <path d="M180 470 C180 230 720 230 720 470 C720 710 180 710 180 470Z" stroke={accent} strokeWidth="9" fill="none" strokeDasharray="18 16" strokeDashoffset={-frame*2} />
          <Person x={310+Math.sin(frame/14)*18} y={500} color="#4E806D" frame={frame} />
          <Person x={590-Math.sin(frame/14)*18} y={500} color="#C58B5C" frame={frame+10} />
          <path d="M450 340 Q380 270 340 330 Q300 395 450 500 Q600 395 560 330 Q520 270 450 340Z" fill={accent} opacity={.95} transform={`translate(0 ${float*.35}) scale(${.8+p*.2})`} />
        </>
      )}
    </svg>
  );
};

const ChoreographyScene: React.FC<{ scene: V7Scene; index: number }> = ({ scene, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const intro = spring({ frame, fps, config: { damping: 16, stiffness: 95 } });
  const titleY = interpolate(intro, [0, 1], [55, 0]);
  const titleOpacity = interpolate(frame, [4, 20], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#10231E", color: "#F7F1E5", fontFamily: "Arial, Helvetica, sans-serif", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 52, left: 64, right: 64, display: "flex", justifyContent: "space-between", color: "#D6D9CF", fontSize: 17, letterSpacing: 3, fontWeight: 800 }}>
        <span>ORION V8 / MOTION CHOREOGRAPHY</span><span>{String(index+1).padStart(2,"0")} / 10</span>
      </div>
      <div style={{ position: "absolute", top: 95, left: 64, right: 64, height: 5, background: "#FFFFFF25", borderRadius: 5 }}>
        <div style={{ width: `${(frame/(FRAMES_PER_SCENE-1))*100}%`, height: "100%", background: scene.accent, borderRadius: 5 }} />
      </div>
      <div style={{ position: "absolute", top: 145, left: 0, right: 0, height: 1050 }}>
        <ChoreographyArt scene={scene} frame={frame} />
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, bottom: 180, opacity: titleOpacity, transform: `translateY(${titleY}px)` }}>
        <div style={{ color: scene.accent, fontSize: 20, letterSpacing: 4, fontWeight: 900, marginBottom: 18 }}>{scene.chapter}</div>
        <div style={{ fontSize: scene.title.length > 25 ? 48 : 58, lineHeight: 1.04, fontWeight: 900, letterSpacing: -1.8 }}>{scene.title}</div>
        <div style={{ marginTop: 18, color: "#D6D9CF", fontSize: 24, lineHeight: 1.3 }}>{scene.subtitle}</div>
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, bottom: 70, display: "flex", justifyContent: "space-between", color: "#AAB6AD", fontSize: 14, letterSpacing: 2 }}>
        <span>OBJECT ACTION • CHARACTER MOTION • CAMERA RHYTHM</span><span>30 FPS • 1080 × 1920</span>
      </div>
    </AbsoluteFill>
  );
};

export const V8ChoreographyBenchmark: React.FC = () => (
  <AbsoluteFill>
    {v7Project.scenes.map((scene, index) => (
      <Sequence key={scene.id} from={index * FRAMES_PER_SCENE} durationInFrames={FRAMES_PER_SCENE}>
        <ChoreographyScene scene={scene} index={index} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const V8ChoreographyMetadata = {
  id: "ORION-V8-CHOREOGRAPHY",
  durationInFrames: v7Project.scenes.length * FRAMES_PER_SCENE,
  fps: FPS,
  width: 1080,
  height: 1920,
};

export const V8ChoreographyRegistration: React.FC = () => (
  <Composition
    id={V8ChoreographyMetadata.id}
    component={V8ChoreographyBenchmark}
    durationInFrames={V8ChoreographyMetadata.durationInFrames}
    fps={V8ChoreographyMetadata.fps}
    width={V8ChoreographyMetadata.width}
    height={V8ChoreographyMetadata.height}
  />
);
