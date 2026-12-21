import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { KineticTypography } from "./KineticTypographyPresets";
import { AKAL_SEHAT_COPY } from "./akalSehatCopy";

const FPS = 24;
export const ORION_V39_DEMO_DURATION = 288;
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const ease = (f:number,a:number,b:number) => interpolate(f,[a,b],[0,1],{...clamp,easing:Easing.inOut(Easing.cubic)});

const CharacterPerformance: React.FC<{frame:number}> = ({frame}) => {
  const enter = spring({frame:Math.max(0,frame-4),fps:FPS,config:{damping:18,stiffness:70,mass:1.1}});
  const walk = 1-ease(frame,28,48);
  const reach = ease(frame,66,106);
  const contact = ease(frame,104,118);
  const settle = ease(frame,120,145);
  const step = Math.sin(frame*.25);
  const bodyX = interpolate(frame,[0,48,70,118],[ -230,-15,0,0],clamp);
  const bob = walk*Math.abs(step)*7 + Math.sin(frame*.08)*1.5;
  const torso = walk*step*2 + reach* -3 + settle*1.5;
  const armAngle = interpolate(frame,[0,58,78,105,118,145,288],[8,8,-22,-72,-84,-58,-58],clamp);
  const headTilt = interpolate(frame,[0,60,95,130,288],[0,0,5,9,3],clamp);
  const blink = Math.max(0,1-Math.abs(((frame+17)%97)-48)/2.5);
  return <g transform={`translate(${bodyX} ${(1-enter)*120+bob}) translate(270 0) rotate(${torso} 0 0) scale(${enter}) translate(-270 0)`}>
    <ellipse cx="270" cy="1518" rx="116" ry="18" fill="#000" opacity=".22"/>
    <g transform={`rotate(${walk*step*13} 230 1310)`}>
      <path d="M224 1260 L210 1485 Q230 1500 253 1487 L266 1280Z" fill="#304650"/>
      <path d="M210 1480 Q238 1468 255 1483 L273 1510 L194 1510Z" fill="#D8B878"/>
    </g>
    <g transform={`rotate(${-walk*step*13} 300 1310)`}>
      <path d="M278 1270 L295 1480 Q319 1496 340 1480 L326 1260Z" fill="#263D47"/>
      <path d="M295 1478 Q320 1468 340 1478 L358 1510 L291 1510Z" fill="#D8B878"/>
    </g>
    <path d="M195 1010 Q270 974 344 1012 L365 1280 Q272 1322 176 1280Z" fill="#E8E3D8"/>
    <path d="M236 1000 L270 1054 L307 1000" fill="none" stroke="#C77D5D" strokeWidth="12" strokeLinecap="round"/>
    <rect x="240" y="930" width="62" height="78" rx="20" fill="#B97D5B"/>
    <g transform={`rotate(${headTilt} 270 900)`}>
      <ellipse cx="270" cy="880" rx="77" ry="91" fill="#C98D6A"/>
      <path d="M194 871 Q190 790 270 785 Q348 788 347 876 Q316 833 270 833 Q224 834 194 871Z" fill="#28343A"/>
      <g transform={`scale(1 ${1-blink*.9})`}><path d="M220 882 Q236 891 249 882 M291 882 Q305 891 320 882" fill="none" stroke="#28343A" strokeWidth="7" strokeLinecap="round"/></g>
      <path d="M250 928 Q270 940 290 927" fill="none" stroke="#854D42" strokeWidth="5" strokeLinecap="round"/>
    </g>
    <path d="M190 1035 Q146 1084 166 1205" stroke="#C98D6A" strokeWidth="34" strokeLinecap="round" fill="none"/>
    <circle cx="166" cy="1205" r="17" fill="#C98D6A"/>
    <g transform={`rotate(${armAngle} 340 1038)`}>
      <path d="M340 1038 Q405 1070 438 1160" stroke="#C98D6A" strokeWidth="36" strokeLinecap="round" fill="none"/>
      <path d="M438 1160 Q453 1173 466 1158" stroke="#C98D6A" strokeWidth="23" strokeLinecap="round" fill="none"/>
      <circle cx="466" cy="1158" r="17" fill="#C98D6A"/>
      <path d="M465 1158 l20 -17 M465 1158 l21 3" stroke="#C98D6A" strokeWidth="9" strokeLinecap="round"/>
    </g>
    {contact>0 ? <path d="M470 1160 Q490 1138 512 1150" stroke="#D8B878" strokeWidth="3" fill="none" opacity={contact*(1-settle*.6)}/> : null}
  </g>;
};

const InteractiveBook: React.FC<{frame:number}> = ({frame}) => {
  const open=ease(frame,105,148);
  const turn=ease(frame,174,211);
  const lift=ease(frame,94,124);
  const pageAngle=interpolate(turn,[0,1],[0,-168]);
  const glow=ease(frame,214,246);
  return <g transform={`translate(510 1130) translate(0 ${(1-lift)*90}) scale(.98)`}>
    <ellipse cx="210" cy="210" rx="235" ry="34" fill="#000" opacity=".28"/>
    <path d="M210 30 Q110 -12 0 32 L0 198 Q112 164 210 218Z" fill="#FFF9EA" stroke="#D8B878" strokeWidth="8"/>
    <path d="M210 30 Q315 -12 420 32 L420 198 Q310 164 210 218Z" fill="#EDE1CA" stroke="#D8B878" strokeWidth="8"/>
    {[0,1,2].map(i=><g key={i} opacity={open}><path d={`M38 ${80+i*34} Q110 ${65+i*34} 178 ${82+i*34}`} stroke="#B8AA92" strokeWidth="5" fill="none" strokeLinecap="round"/><path d={`M245 ${82+i*34} Q315 ${65+i*34} 382 ${80+i*34}`} stroke="#B8AA92" strokeWidth="5" fill="none" strokeLinecap="round"/></g>)}
    <g style={{transformOrigin:"210px 30px",transform:`perspective(700px) rotateY(${pageAngle}deg)`}}>
      <path d="M210 30 Q305 -10 405 32 L405 195 Q305 164 210 218Z" fill="#FFFDF7" stroke="#D8B878" strokeWidth="5"/>
      <path d="M244 84 Q310 65 374 84 M244 118 Q310 99 374 118 M244 152 Q310 133 374 152" stroke="#B8AA92" strokeWidth="5" fill="none" opacity={open}/>
    </g>
    <g opacity={glow} transform={`translate(210 -35) scale(${.7+glow*.35})`}>
      <circle r="115" fill="none" stroke="#D8B878" strokeWidth="3" strokeDasharray="8 12"/>
      <path d="M0 -76 L0 -132 M0 76 L0 132 M-76 0 L-132 0 M76 0 L132 0" stroke="#9AB6A0" strokeWidth="5" strokeLinecap="round"/>
      <circle r="42" fill="#D8B878" opacity=".22"/>
      <path d="M-28 8 Q0 -32 28 8 Q0 38 -28 8Z" fill="#9AB6A0"/>
    </g>
    {glow>0 ? <g opacity={glow}><path d="M210 -6 Q140 -105 55 -145 M210 -6 Q280 -105 365 -145" stroke="#D8B878" strokeWidth="3" fill="none" strokeDasharray="7 9"/><circle cx="55" cy="-145" r="8" fill="#D8B878"/><circle cx="365" cy="-145" r="8" fill="#9AB6A0"/></g> : null}
  </g>;
};

const CameraStage: React.FC<{frame:number}> = ({frame}) => {
  const cameraIn=ease(frame,0,42);
  const actionZoom=ease(frame,88,132);
  const reveal=ease(frame,208,260);
  const scale=1+cameraIn*.035+actionZoom*.09-reveal*.025;
  const x=interpolate(frame,[0,80,150,288],[28,0,-22,-8],clamp);
  const y=interpolate(frame,[0,80,150,288],[16,0,-36,-12],clamp);
  return <AbsoluteFill style={{background:"linear-gradient(145deg,#17242B 0%,#233640 58%,#142027 100%)",overflow:"hidden"}}>
    <div style={{position:"absolute",inset:-60,background:"radial-gradient(circle at 68% 65%,rgba(216,184,120,.19),transparent 38%)"}}/>
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute",inset:0}}>
      <g transform={`translate(${x} ${y}) translate(540 960) scale(${scale}) translate(-540 -960)`}>
        <path d="M0 1570 Q540 1515 1080 1570 L1080 1920 L0 1920Z" fill="#1C3039"/>
        <path d="M0 1570 Q540 1515 1080 1570" stroke="#D8B878" strokeOpacity=".25" strokeWidth="3" fill="none"/>
        <CharacterPerformance frame={frame}/>
        <InteractiveBook frame={frame}/>
      </g>
    </svg>
    <div style={{position:"absolute",left:72,right:72,top:150}}>
      <div style={{color:"#D8B878",fontSize:19,fontWeight:900,letterSpacing:4,marginBottom:28}}>ORION V3.9 / PERFORMANCE TEST</div>
      <KineticTypography text={AKAL_SEHAT_COPY.find(x=>x.id==="opening-question")!.text} preset="mask-reveal" startFrame={18} durationFrames={40} fontSize={54} color="#FFFCF5" align="left"/>
      <div style={{marginTop:22,maxWidth:850}}>
        <KineticTypography text={AKAL_SEHAT_COPY.find(x=>x.id==="opening-label")!.text} preset="highlighter-wipe" startFrame={70} durationFrames={32} fontSize={28} color="#17242B" accent="#D8B878" align="left"/>
      </div>
    </div>
    <div style={{position:"absolute",left:72,right:72,bottom:90,height:4,background:"rgba(255,255,255,.15)"}}>
      <div style={{height:"100%",width:`${frame/ORION_V39_DEMO_DURATION*100}%`,background:"#D8B878"}}/>
    </div>
  </AbsoluteFill>;
};

export const OrionV39PerformanceDemo: React.FC = () => {
  const frame=useCurrentFrame();
  return <AbsoluteFill>
    <CameraStage frame={frame}/>
    <Audio src={staticFile("audio/teman_baik.mp3")} startFrom={0} endAt={ORION_V39_DEMO_DURATION} volume={1}/>
  </AbsoluteFill>;
};
