import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { KineticTypography } from "./KineticTypographyPresets";
import { AKAL_SEHAT_COPY } from "./akalSehatCopy";

export const ORION_V310_DEMO_DURATION = 288;
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const phase = (f:number,a:number,b:number) => interpolate(f,[a,b],[0,1],{...clamp,easing:Easing.inOut(Easing.cubic)});
const smooth = (f:number,a:number,b:number) => phase(f,a,b);

const Character: React.FC<{frame:number}> = ({frame:f}) => {
  const enter=spring({frame:Math.max(0,f-4),fps:24,config:{damping:18,stiffness:72}});
  const walk=1-smooth(f,28,52), lean=smooth(f,76,112), reach=smooth(f,88,126), hold=smooth(f,126,146), react=smooth(f,214,246);
  const step=Math.sin(f*.32);
  const x=interpolate(f,[0,52,90,288],[-250,-8,0,0],clamp);
  const torso=walk*step*2-lean*7+react*2;
  const shoulder={x:345,y:1030};
  const handX=interpolate(f,[0,88,126,146,288],[390,438,520,520,500],clamp);
  const handY=interpolate(f,[0,88,126,146,288],[1160,1120,1110,1110,1098],clamp);
  const armAngle=interpolate(f,[0,80,126,146,288],[8,-28,-65,-62,-48],clamp);
  return <g transform={`translate(${x} ${(1-enter)*100+walk*Math.abs(step)*7}) translate(270 0) rotate(${torso} 0 0) scale(${enter}) translate(-270 0)`}>
    <ellipse cx="270" cy="1510" rx="110" ry="16" fill="#000" opacity=".22"/>
    <path d="M218 1260 L207 1480 Q230 1495 254 1480 L266 1270Z" fill="#304650"/>
    <path d="M278 1265 L296 1480 Q320 1495 340 1478 L326 1260Z" fill="#263D47"/>
    <path d="M207 1478 Q235 1468 254 1480 L273 1506 L194 1506Z M296 1478 Q320 1468 340 1478 L358 1506 L291 1506Z" fill="#D8B878"/>
    <path d="M195 1010 Q270 974 344 1012 L365 1280 Q272 1322 176 1280Z" fill="#E8E3D8"/>
    <path d="M236 1000 L270 1054 L307 1000" fill="none" stroke="#C77D5D" strokeWidth="12" strokeLinecap="round"/>
    <rect x="240" y="930" width="62" height="78" rx="20" fill="#B97D5B"/>
    <g transform={`rotate(${interpolate(f,[70,120,220],[0,8,2],clamp)} 270 900)`}>
      <ellipse cx="270" cy="880" rx="77" ry="91" fill="#C98D6A"/>
      <path d="M194 871 Q190 790 270 785 Q348 788 347 876 Q316 833 270 833 Q224 834 194 871Z" fill="#28343A"/>
      <path d="M220 882 Q236 891 249 882 M291 882 Q305 891 320 882" fill="none" stroke="#28343A" strokeWidth="7" strokeLinecap="round"/>
      <path d="M250 928 Q270 940 290 927" fill="none" stroke="#854D42" strokeWidth="5" strokeLinecap="round"/>
    </g>
    <path d="M190 1035 Q146 1084 166 1205" stroke="#C98D6A" strokeWidth="34" strokeLinecap="round" fill="none"/>
    <circle cx="166" cy="1205" r="17" fill="#C98D6A"/>
    <path d={`M${shoulder.x} ${shoulder.y} Q${390+reach*25} ${1080-lean*22} ${handX} ${handY}`} stroke="#C98D6A" strokeWidth="36" strokeLinecap="round" fill="none"/>
    <circle cx={handX} cy={handY} r="18" fill="#C98D6A"/>
    <path d={`M${handX} ${handY} l18 -12 M${handX} ${handY} l18 5`} stroke="#C98D6A" strokeWidth="9" strokeLinecap="round"/>
    {hold>0 ? <circle cx={handX+8} cy={handY-2} r={8+hold*8} fill="none" stroke="#D8B878" strokeWidth="3" opacity={hold*(1-react*.7)}/> : null}
  </g>;
};

const Book: React.FC<{frame:number}> = ({frame:f}) => {
  const lift=smooth(f,94,124), open=smooth(f,126,158), turn=smooth(f,168,204), reveal=smooth(f,202,242);
  const cover=interpolate(open,[0,1],[0,-122]);
  const page=interpolate(turn,[0,1],[0,-168]);
  return <g transform={`translate(510 ${1130-lift*18})`}>
    <ellipse cx="210" cy="210" rx="235" ry="34" fill="#000" opacity=".3"/>
    <path d="M210 30 Q110 -12 0 32 L0 198 Q112 164 210 218Z" fill="#FFF9EA" stroke="#D8B878" strokeWidth="8"/>
    <path d="M210 30 Q315 -12 420 32 L420 198 Q310 164 210 218Z" fill="#EDE1CA" stroke="#D8B878" strokeWidth="8"/>
    <g transform={`rotate(${cover} 210 30)`}>
      <path d="M210 30 Q305 -10 405 32 L405 195 Q305 164 210 218Z" fill="#FFFDF7" stroke="#D8B878" strokeWidth="5"/>
      <path d="M244 84 Q310 65 374 84 M244 118 Q310 99 374 118 M244 152 Q310 133 374 152" stroke="#B8AA92" strokeWidth="5" fill="none"/>
    </g>
    <g style={{transformOrigin:"210px 30px",transform:`perspective(700px) rotateY(${page}deg)`}}>
      <path d="M210 30 Q305 -10 405 32 L405 195 Q305 164 210 218Z" fill="#FFFDF7" stroke="#D8B878" strokeWidth="5"/>
      <path d="M244 84 Q310 65 374 84 M244 118 Q310 99 374 118 M244 152 Q310 133 374 152" stroke="#B8AA92" strokeWidth="5" fill="none"/>
    </g>
    <g opacity={reveal} transform={`translate(210 -42) scale(${.35+reveal*.65})`}>
      <circle r="72" fill="#D8B878" opacity=".13"/>
      <circle r="68" fill="none" stroke="#D8B878" strokeWidth="4" strokeDasharray="7 9"/>
      <path d="M0 -48 L0 -105 M0 48 L0 105 M-48 0 L-105 0 M48 0 L105 0" stroke="#9AB6A0" strokeWidth="5" strokeLinecap="round"/>
      <circle r="27" fill="#9AB6A0" opacity=".8"/>
      <path d="M-18 5 Q0 -22 18 5 Q0 25 -18 5Z" fill="#FFF9EA"/>
    </g>
    <g opacity={reveal}>
      <path d="M210 -42 Q120 -142 45 -160 M210 -42 Q300 -142 375 -160" stroke="#D8B878" strokeWidth="4" fill="none"/>
      <circle cx="45" cy="-160" r="9" fill="#D8B878"/><circle cx="375" cy="-160" r="9" fill="#9AB6A0"/>
    </g>
  </g>;
};

export const OrionV310ActionStoryDemo: React.FC = () => {
  const f=useCurrentFrame();
  const contact=smooth(f,122,132), page=smooth(f,168,204), reveal=smooth(f,202,242);
  const zoom=1+smooth(f,90,136)*.12-smooth(f,218,270)*.035;
  const cameraX=interpolate(f,[0,120,190,288],[18,-12,-24,-4],clamp);
  const headline=AKAL_SEHAT_COPY.find(x=>x.id==="opening-question")!.text;
  const label=AKAL_SEHAT_COPY.find(x=>x.id==="opening-label")!.text;
  return <AbsoluteFill style={{background:"linear-gradient(145deg,#17242B 0%,#233640 58%,#142027 100%)",overflow:"hidden"}}>
    <div style={{position:"absolute",inset:0,background:"radial-gradient(circle at 68% 65%,rgba(216,184,120,.2),transparent 38%)"}}/>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute",inset:0}}>
      <g transform={`translate(${cameraX} 0) translate(540 960) scale(${zoom}) translate(-540 -960)`}>
        <path d="M0 1570 Q540 1515 1080 1570 L1080 1920 L0 1920Z" fill="#1C3039"/>
        <path d="M0 1570 Q540 1515 1080 1570" stroke="#D8B878" strokeOpacity=".25" strokeWidth="3" fill="none"/>
        <Character frame={f}/>
        <Book frame={f}/>
        {contact>0 ? <g opacity={contact*(1-reveal*.35)}><circle cx="1030" cy="1260" r={10+contact*24} fill="none" stroke="#D8B878" strokeWidth="4"/><path d="M1000 1260 H1060 M1030 1230 V1290" stroke="#D8B878" strokeWidth="3"/></g> : null}
        {page>0 ? <path d={`M720 1180 Q${760+page*40} ${1080-page*35} 820 1030`} stroke="#D8B878" strokeWidth="4" fill="none" strokeDasharray="8 10" opacity={page}/> : null}
      </g>
    </svg>
    <div style={{position:"absolute",left:72,right:72,top:150}}>
      <div style={{color:"#D8B878",fontSize:19,fontWeight:900,letterSpacing:4,marginBottom:28}}>ORION V3.10 / ACTION STORY DEMO</div>
      <KineticTypography text={headline} preset="mask-reveal" startFrame={18} durationFrames={40} fontSize={54} color="#FFFCF5" align="left"/>
      <div style={{marginTop:22,maxWidth:850}}><KineticTypography text={label} preset="highlighter-wipe" startFrame={70} durationFrames={32} fontSize={28} color="#17242B" accent="#D8B878" align="left"/></div>
    </div>
    <div style={{position:"absolute",left:72,right:72,bottom:90,height:4,background:"rgba(255,255,255,.15)"}}><div style={{height:"100%",width:`${f/ORION_V310_DEMO_DURATION*100}%`,background:"#D8B878"}}/></div>
    <Audio src={staticFile("audio/teman_baik.mp3")} startFrom={0} endAt={ORION_V310_DEMO_DURATION} volume={1}/>
  </AbsoluteFill>;
};
