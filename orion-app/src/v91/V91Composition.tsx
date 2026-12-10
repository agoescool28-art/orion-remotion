import React from "react";
import {AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import type {NarrativeBeat, VisualMode} from "./types";

const beats: NarrativeBeat[] = [
  {id:"problem",startFrame:0,durationFrames:180,narration:"Setiap perubahan besar selalu dimulai dari sebuah masalah.",intent:"cause-effect",visualMode:"diagram",action:"reveal",objects:["problem","signal"],emphasis:["MASALAH"]},
  {id:"process",startFrame:180,durationFrames:180,narration:"Ide kemudian bergerak melalui proses, dari satu tahap ke tahap berikutnya.",intent:"process",visualMode:"diorama",action:"connect",objects:["idea","stages"],emphasis:["PROSES"]},
  {id:"result",startFrame:360,durationFrames:180,narration:"Ketika setiap bagian saling terhubung, lahirlah hasil yang lebih kuat.",intent:"relationship",visualMode:"kinetic",action:"transform",objects:["parts","result"],emphasis:["TERHUBUNG"]},
];

const palette = {ink:"#17231f",paper:"#f2efe7",green:"#8fb59b",orange:"#e69a62",muted:"#66736c"};

const Scene: React.FC<{beat: NarrativeBeat}> = ({beat}) => {
  const frame=useCurrentFrame();
  const {fps}=useVideoConfig();
  const enter=spring({frame, fps, config:{damping:16, stiffness:90}});
  const drift=interpolate(frame,[0,beat.durationFrames],[24,-12],{extrapolateRight:"clamp"});
  return <AbsoluteFill style={{background:palette.paper,color:palette.ink,justifyContent:"center",alignItems:"center",fontFamily:"Arial, sans-serif",overflow:"hidden"}}>
    <div style={{position:"absolute",top:72,left:64,right:64,display:"flex",justifyContent:"space-between",fontSize:20,letterSpacing:5,color:palette.muted}}>
      <span>ORION / V9.1</span><span>{beat.visualMode.toUpperCase()}</span>
    </div>
    <div style={{width:850,height:900,position:"relative",transform:`translateY(${drift}px)`}}>
      {beat.visualMode==="diagram" && <svg viewBox="0 0 850 900" width="100%" height="100%">
        <path d="M425 160 L425 350 L220 510 M425 350 L630 510" stroke={palette.ink} strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray="700" strokeDashoffset={700*(1-enter)}/>
        <rect x="275" y="80" width="300" height="150" rx="28" fill={palette.orange} transform={`translate(0 ${(1-enter)*40})`}/>
        <circle cx="220" cy="560" r="105" fill={palette.green} />
        <circle cx="630" cy="560" r="105" fill={palette.ink}/>
        <text x="425" y="170" textAnchor="middle" fontSize="38" fontWeight="700">MASALAH</text>
        <text x="220" y="575" textAnchor="middle" fontSize="30" fill={palette.ink}>SEBAB</text>
        <text x="630" y="575" textAnchor="middle" fontSize="30" fill="white">DAMPAK</text>
      </svg>}
      {beat.visualMode==="diorama" && <svg viewBox="0 0 850 900" width="100%" height="100%">
        <path d="M80 660 L425 460 L770 660 L425 850 Z" fill="#d9d2c2"/>
        {[0,1,2].map((n)=><g key={n} transform={`translate(${130+n*220} ${360+Math.sin((frame/18)+n)*18})`}>
          <rect x="0" y="100" width="150" height="150" rx="18" fill={n===1?palette.orange:palette.green}/>
          <path d="M-15 100 L75 25 L165 100 Z" fill={palette.ink}/>
          <circle cx="75" cy="175" r="20" fill={palette.paper}/>
        </g>)}
        <path d="M170 610 L680 610" stroke={palette.ink} strokeWidth="8" strokeDasharray="18 16"/>
        <circle cx={interpolate(frame,[0,179],[170,680],{extrapolateRight:"clamp"})} cy="610" r="24" fill={palette.orange}/>
      </svg>}
      {beat.visualMode==="kinetic" && <div style={{position:"absolute",inset:0,display:"grid",placeItems:"center"}}>
        <div style={{display:"flex",gap:24,alignItems:"center",transform:`scale(${0.7+enter*0.3}) rotate(${(1-enter)*-8}deg)`}}>
          {[0,1,2].map((n)=><div key={n} style={{width:170,height:240,borderRadius:28,background:n===1?palette.orange:palette.green,transform:`translateY(${Math.sin(frame/12+n)*24}px)`,boxShadow:"0 24px 50px #17231f22"}}/>)}
        </div>
        <div style={{position:"absolute",bottom:100,fontSize:64,fontWeight:900,letterSpacing:4,opacity:enter}}>MENJADI SATU</div>
      </div>}
    </div>
    <div style={{position:"absolute",bottom:100,left:64,right:64,textAlign:"center",fontSize:32,lineHeight:1.35,fontWeight:600}}>
      {beat.narration}
    </div>
    <div style={{position:"absolute",bottom:48,left:64,right:64,height:5,background:"#17231f22"}}>
      <div style={{height:"100%",width:`${(frame/beat.durationFrames)*100}%`,background:palette.orange}}/>
    </div>
  </AbsoluteFill>;
};

export const V91Composition: React.FC = () => <AbsoluteFill>
  {beats.map((beat)=><Sequence key={beat.id} from={beat.startFrame} durationInFrames={beat.durationFrames}><Scene beat={beat}/></Sequence>)}
</AbsoluteFill>;

export const V91_CONFIG = {id:"ORION-V91-ADAPTIVE-PROTOTYPE",durationInFrames:540,fps:30,width:1080,height:1920};
