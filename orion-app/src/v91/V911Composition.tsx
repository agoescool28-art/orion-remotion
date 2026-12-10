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

const C = {
  ink: "#17231f",
  paper: "#f2efe7",
  green: "#8fb59b",
  orange: "#e69a62",
  cream: "#fffaf0",
  dark: "#263b34",
};

const Label: React.FC<{children: React.ReactNode; top?: number}> = ({children, top=76}) => (
  <div style={{position:"absolute",top,left:64,right:64,display:"flex",justifyContent:"space-between",fontFamily:"Arial, sans-serif",fontSize:19,fontWeight:700,letterSpacing:5,color:C.dark}}>
    <span>ORION / V9.1.1</span><span>{children}</span>
  </div>
);

const Caption: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position:"absolute",bottom:105,left:72,right:72,textAlign:"center",fontFamily:"Arial, sans-serif",fontSize:36,lineHeight:1.2,fontWeight:800,color:C.ink}}>
    {children}
  </div>
);

const Progress: React.FC<{frame:number; total:number}> = ({frame,total}) => (
  <div style={{position:"absolute",bottom:54,left:72,right:72,height:6,background:"#17231f22",borderRadius:8,overflow:"hidden"}}>
    <div style={{height:"100%",width:`${Math.min(100,(frame/total)*100)}%`,background:C.orange}}/>
  </div>
);

const CauseEffect: React.FC = () => {
  const f=useCurrentFrame();
  const {fps}=useVideoConfig();
  const lever=spring({frame:f-12,fps,config:{damping:14,stiffness:100}});
  const trigger=interpolate(f,[25,58],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const target=interpolate(f,[40,78],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const shake= f>38 && f<58 ? Math.sin(f*2.5)*8 : 0;
  return (
    <AbsoluteFill style={{background:C.paper,overflow:"hidden"}}>
      <Label>CAUSE → EFFECT</Label>
      <div style={{position:"absolute",left:120,top:330,width:840,height:650,transform:`translateX(${shake}px)`}}>
        <div style={{position:"absolute",left:20,top:250,width:300,height:26,background:C.ink,borderRadius:20,transformOrigin:"70% 50%",transform:`rotate(${-18+lever*18}deg)`}}/>
        <div style={{position:"absolute",left:190,top:410,width:0,height:0,borderLeft:"55px solid transparent",borderRight:"55px solid transparent",borderBottom:`120px solid ${C.orange}`}}/>
        <div style={{position:"absolute",left:70,top:180,width:110,height:110,borderRadius:24,background:C.green,display:"grid",placeItems:"center",fontSize:46,fontWeight:900,color:C.ink,transform:`translateY(${lever*120}px) rotate(${lever*22}deg)`,boxShadow:"0 18px 40px #17231f22"}}>!</div>
        <svg style={{position:"absolute",left:330,top:180}} width="420" height="360" viewBox="0 0 420 360">
          <path d="M20 190 H160" stroke={C.ink} strokeWidth="12" strokeLinecap="round" strokeDasharray="140" strokeDashoffset={140*(1-trigger)}/>
          <path d="M135 155 L175 190 L135 225" fill="none" stroke={C.ink} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" opacity={trigger}/>
          <rect x="205" y={110+(1-target)*80} width="150" height="150" rx="28" fill={C.orange} transform={`rotate(${target*12} 280 185)`}/>
          <path d="M245 185 L275 215 L325 155" stroke={C.cream} strokeWidth="16" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={target}/>
        </svg>
        <div style={{position:"absolute",left:0,top:500,fontSize:25,fontWeight:800,color:C.dark}}>PEMICU</div>
        <div style={{position:"absolute",left:560,top:500,fontSize:25,fontWeight:800,color:C.dark}}>REAKSI</div>
      </div>
      <Caption>SATU AKSI MEMICU PERUBAHAN</Caption>
      <Progress frame={f} total={180}/>
    </AbsoluteFill>
  );
};

const ProcessInteraction: React.FC = () => {
  const f=useCurrentFrame();
  const {fps}=useVideoConfig();
  const walk=interpolate(f,[0,48,90,145],[90,260,560,720],{extrapolateRight:"clamp"});
  const lift=spring({frame:f-48,fps,config:{damping:12,stiffness:90}});
  const stage=interpolate(f,[55,95,130],[0,1,2],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  return (
    <AbsoluteFill style={{background:"#e9e3d6",overflow:"hidden"}}>
      <Label>PROCESS / INTERACTION</Label>
      <div style={{position:"absolute",left:70,right:70,top:390,height:330,background:"#d6cebd",borderRadius:32,transform:"perspective(900px) rotateX(48deg)",boxShadow:"0 28px 60px #17231f18"}}/>
      <div style={{position:"absolute",left:100,right:100,top:610,height:12,background:C.ink,borderRadius:20}}/>
      {[0,1,2].map((n)=>{
        const x=170+n*330;
        const active=stage>=n?1:0.25;
        return <div key={n} style={{position:"absolute",left:x,top:470,width:190,height:150,borderRadius:22,background:n===1?C.orange:C.green,opacity:active,boxShadow:"0 18px 30px #17231f22",display:"grid",placeItems:"center",fontSize:25,fontWeight:900,color:C.ink}}>
          {["BAHAN","PROSES","HASIL"][n]}
        </div>;
      })}
      <svg style={{position:"absolute",left:walk-60,top:310}} width="170" height="300" viewBox="0 0 170 300">
        <circle cx="80" cy="48" r="34" fill={C.orange} stroke={C.ink} strokeWidth="8"/>
        <path d="M80 88 L80 190 M80 120 L35 160 M80 120 L130 155 M80 190 L45 260 M80 190 L120 260" stroke={C.ink} strokeWidth="15" strokeLinecap="round" fill="none"/>
      </svg>
      <div style={{position:"absolute",left:walk+45,top:530,width:92,height:92,background:C.orange,border:"8px solid "+C.ink,borderRadius:18,transform:`translateY(${-lift*95}px) rotate(${lift*360}deg)`,boxShadow:"0 16px 30px #17231f22"}}/>
      <div style={{position:"absolute",left:85,top:800,right:85,display:"flex",justifyContent:"space-between",fontSize:22,fontWeight:800,color:C.dark}}>
        <span>01 — PINDAHKAN</span><span>02 — OLAH</span><span>03 — SELESAI</span>
      </div>
      <Caption>PROSES TERJADI KARENA ADA AKSI</Caption>
      <Progress frame={f} total={180}/>
    </AbsoluteFill>
  );
};

const Transformation: React.FC = () => {
  const f=useCurrentFrame();
  const {fps}=useVideoConfig();
  const snap=spring({frame:f-75,fps,config:{damping:11,stiffness:85}});
  const pulse=1+Math.sin(f/5)*0.025;
  const parts=[
    {x:-230,y:-145,rot:-45},
    {x:230,y:-145,rot:45},
    {x:-230,y:145,rot:45},
    {x:230,y:145,rot:-45},
  ];
  return (
    <AbsoluteFill style={{background:C.dark,overflow:"hidden"}}>
      <Label>TRANSFORM / ASSEMBLY</Label>
      <div style={{position:"absolute",left:0,right:0,top:260,height:760,display:"grid",placeItems:"center"}}>
        <div style={{position:"absolute",width:570,height:570,border:"2px solid #ffffff22",borderRadius:"50%",transform:`scale(${0.8+snap*0.2})`}}/>
        {parts.map((p,i)=>(
          <div key={i} style={{position:"absolute",width:190,height:190,borderRadius:32,background:i===1?C.orange:C.green,transform:`translate(${p.x*(1-snap)}px,${p.y*(1-snap)}px) rotate(${p.rot*(1-snap)}deg) scale(${0.8+snap*0.2})`,boxShadow:"0 28px 55px #00000033"}}/>
        ))}
        <div style={{position:"absolute",width:230,height:230,borderRadius:"50%",border:"26px solid "+C.cream,display:"grid",placeItems:"center",transform:`scale(${snap*pulse}) rotate(${snap*90}deg)`,opacity:snap}}>
          <div style={{width:90,height:90,borderRadius:"50%",background:C.orange}}/>
        </div>
        <div style={{position:"absolute",top:650,fontSize:30,fontWeight:900,letterSpacing:8,color:C.cream,opacity:snap}}>SATU SISTEM UTUH</div>
      </div>
      <div style={{position:"absolute",bottom:170,left:72,right:72,textAlign:"center",fontSize:39,fontWeight:900,lineHeight:1.2,color:C.cream}}>BAGIAN BERBEDA, TUJUAN YANG SAMA</div>
      <Progress frame={f} total={180}/>
    </AbsoluteFill>
  );
};

export const V911Composition: React.FC = () => (
  <AbsoluteFill>
    <Sequence from={0} durationInFrames={180}><CauseEffect/></Sequence>
    <Sequence from={180} durationInFrames={180}><ProcessInteraction/></Sequence>
    <Sequence from={360} durationInFrames={180}><Transformation/></Sequence>
  </AbsoluteFill>
);

export const V911_CONFIG = {id:"ORION-V911-OBJECT-INTERACTION",durationInFrames:540,fps:30,width:1080,height:1920};
