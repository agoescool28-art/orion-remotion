import React from "react";
import {AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";

const P={ink:"#17231f",paper:"#f2efe7",green:"#8fb59b",orange:"#e69a62",cream:"#fffaf0",dark:"#263b34",gold:"#e6c27a"};
const ease=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
const Header:React.FC<{label:string;dark?:boolean}> = ({label,dark=false})=><div style={{position:"absolute",top:66,left:64,right:64,display:"flex",justifyContent:"space-between",fontFamily:"Arial",fontWeight:800,letterSpacing:4,fontSize:18,color:dark?P.cream:P.ink}}><span>ORION / V9.2</span><span>{label}</span></div>;
const Footer:React.FC<{text:string;dark?:boolean}> = ({text,dark=false})=><div style={{position:"absolute",bottom:110,left:64,right:64,textAlign:"center",fontFamily:"Arial",fontSize:38,fontWeight:900,lineHeight:1.15,color:dark?P.cream:P.ink}}>{text}</div>;
const Bar:React.FC<{frame:number}> = ({frame})=><div style={{position:"absolute",bottom:48,left:64,right:64,height:5,background:"#88888844",borderRadius:8}}><div style={{height:"100%",width:`${frame/180*100}%`,background:P.orange,borderRadius:8}}/></div>;

const MechanicalScene:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig(); const enter=spring({frame:f-8,fps,config:{damping:16}});
 const rot=f*2.2; const pulse=1+Math.sin(f/7)*.035;
 return <AbsoluteFill style={{background:P.dark,overflow:"hidden"}}>
  <Header label="01 / MECHANISM" dark/>
  <div style={{position:"absolute",inset:"230px 40px 300px",display:"grid",placeItems:"center",transform:`scale(${.82+enter*.18})`}}>
   <svg viewBox="0 0 1000 900" width="100%" height="100%">
    <circle cx="330" cy="420" r="205" fill="none" stroke={P.green} strokeWidth="42" strokeDasharray="28 16" transform={`rotate(${rot} 330 420)`}/>
    <circle cx="330" cy="420" r="100" fill={P.orange}/>
    <circle cx="690" cy="420" r="145" fill="none" stroke={P.gold} strokeWidth="34" strokeDasharray="22 14" transform={`rotate(${-rot*1.4} 690 420)`}/>
    <circle cx="690" cy="420" r="62" fill={P.cream}/>
    <path d="M430 420 H550" stroke={P.cream} strokeWidth="32" strokeLinecap="round"/>
    <path d="M690 270 V180 H820" stroke={P.orange} strokeWidth="24" fill="none" strokeLinecap="round"/>
    <rect x="770" y="130" width="150" height="100" rx="22" fill={P.green} transform={`scale(${pulse}) translate(${(1-pulse)*60} 0)`}/>
   </svg>
  </div>
  <div style={{position:"absolute",bottom:300,left:80,right:80,textAlign:"center",color:P.gold,fontSize:24,fontWeight:800,letterSpacing:5}}>ENERGI → GERAKAN → HASIL</div>
  <Footer text="SATU GERAKAN MENGGERAKKAN SISTEM" dark/><Bar frame={f}/>
 </AbsoluteFill>;
};

const ConveyorScene:React.FC=()=>{
 const f=useCurrentFrame(); const move=ease(f,18,145); const lever=spring({frame:f-20,fps:30,config:{damping:12,stiffness:90}});
 const x=interpolate(move,[0,1],[80,760]);
 return <AbsoluteFill style={{background:"#e9e3d6",overflow:"hidden"}}>
  <Header label="02 / CAUSE & EFFECT"/>
  <div style={{position:"absolute",top:390,left:70,right:70,height:270,background:"#d4cbbb",borderRadius:30,transform:"perspective(900px) rotateX(42deg)"}}/>
  <div style={{position:"absolute",top:580,left:95,right:95,height:24,background:P.ink,borderRadius:20}}/>
  <div style={{position:"absolute",left:140,top:330,width:130,height:210,transformOrigin:"bottom center",transform:`rotate(${-24+lever*24}deg)`}}>
   <div style={{width:22,height:200,background:P.orange,borderRadius:15,margin:"auto"}}/><div style={{position:"absolute",top:0,left:-35,width:95,height:48,borderRadius:18,background:P.green}}/>
  </div>
  <div style={{position:"absolute",left:x,top:490,width:115,height:100,borderRadius:18,background:P.orange,border:"8px solid "+P.ink,boxShadow:"0 20px 35px #17231f22"}}/>
  <div style={{position:"absolute",left:750,top:330,width:160,height:170,borderRadius:26,background:P.green,display:"grid",placeItems:"center",fontSize:26,fontWeight:900,opacity:move}}>OUTPUT</div>
  <div style={{position:"absolute",top:760,left:90,right:90,display:"flex",justifyContent:"space-between",fontSize:23,fontWeight:900,color:P.ink}}><span>TRIGGER</span><span>TRANSFER</span><span>RESPONSE</span></div>
  <Footer text="AKSI KECIL MEMICU PERUBAHAN BESAR"/><Bar frame={f}/>
 </AbsoluteFill>;
};

const CharacterScene:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig(); const lift=spring({frame:f-55,fps,config:{damping:13,stiffness:100}});
 const walk=interpolate(f,[0,40,100,170],[90,240,600,700],{extrapolateRight:"clamp"});
 const arm=Math.sin(f/8)*12;
 return <AbsoluteFill style={{background:"#dce8df",overflow:"hidden"}}>
  <Header label="03 / HUMAN ACTION"/>
  <div style={{position:"absolute",left:70,right:70,top:620,height:18,background:P.ink,borderRadius:20}}/>
  {[0,1,2].map(n=><div key={n} style={{position:"absolute",left:120+n*330,top:430,width:170,height:180,borderRadius:22,background:n===1?P.orange:P.green,boxShadow:"0 20px 35px #17231f22"}}><div style={{position:"absolute",bottom:-48,left:25,right:25,textAlign:"center",fontSize:19,fontWeight:900,color:P.ink}}>{["INPUT","PROCESS","OUTPUT"][n]}</div></div>)}
  <svg style={{position:"absolute",left:walk,top:250}} width="190" height="390" viewBox="0 0 190 390">
   <circle cx="88" cy="54" r="38" fill={P.orange} stroke={P.ink} strokeWidth="9"/>
   <path d="M88 98 L88 245 M88 130 L40 190 M88 130 L145 170 M88 245 L48 340 M88 245 L132 340" stroke={P.ink} strokeWidth="18" strokeLinecap="round" fill="none"/>
   <path d={`M88 130 L145 ${170+arm}`} stroke={P.orange} strokeWidth="13" strokeLinecap="round"/>
  </svg>
  <div style={{position:"absolute",left:walk+120,top:500,width:82,height:82,borderRadius:15,background:P.gold,border:"7px solid "+P.ink,transform:`translateY(${-lift*85}px) rotate(${lift*180}deg)`}}/>
  <Footer text="MANUSIA MENGGERAKKAN PROSES"/><Bar frame={f}/>
 </AbsoluteFill>;
};

const AssemblyScene:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig(); const join=spring({frame:f-58,fps,config:{damping:15,stiffness:75}});
 const parts=[[-250,-190,-40],[250,-190,40],[-250,190,40],[250,190,-40]];
 return <AbsoluteFill style={{background:P.dark,overflow:"hidden"}}>
  <Header label="04 / ASSEMBLY" dark/>
  <div style={{position:"absolute",left:0,right:0,top:250,bottom:300,display:"grid",placeItems:"center"}}>
   <svg viewBox="0 0 900 850" width="100%" height="100%">
    <circle cx="450" cy="420" r="260" fill="none" stroke="#ffffff33" strokeWidth="3" strokeDasharray="12 18"/>
    {parts.map((p,i)=><g key={i} transform={`translate(${450+p[0]*(1-join)} ${420+p[1]*(1-join)}) rotate(${p[2]*(1-join)}) scale(${.82+join*.18})`}><rect x="-105" y="-105" width="210" height="210" rx="34" fill={i===1?P.orange:P.green}/><circle r="36" fill={P.dark}/></g>)}
    <circle cx="450" cy="420" r={join*92} fill={P.gold}/>
   </svg>
  </div>
  <Footer text="BAGIAN BERBEDA MENJADI SATU SISTEM" dark/><Bar frame={f}/>
 </AbsoluteFill>;
};

const FinaleScene:React.FC=()=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig(); const reveal=spring({frame:f-18,fps,config:{damping:14,stiffness:70}});
 const scale=interpolate(reveal,[0,1],[.65,1]);
 return <AbsoluteFill style={{background:P.paper,overflow:"hidden"}}>
  <Header label="05 / SYSTEM RESULT"/>
  <div style={{position:"absolute",top:250,left:80,right:80,height:760,display:"grid",placeItems:"center"}}>
   <div style={{width:570,height:430,borderRadius:50,background:P.dark,transform:`scale(${scale})`,boxShadow:"0 35px 70px #17231f33",display:"grid",placeItems:"center"}}>
    <div style={{width:260,height:260,borderRadius:"50%",border:"28px solid "+P.green,display:"grid",placeItems:"center",transform:`rotate(${f*1.2}deg)`}}><div style={{width:95,height:95,borderRadius:"50%",background:P.orange}}/></div>
   </div>
   <div style={{position:"absolute",top:550,fontSize:26,fontWeight:900,letterSpacing:5,color:P.ink,opacity:reveal}}>SISTEM TERINTEGRASI</div>
  </div>
  <div style={{position:"absolute",bottom:190,left:60,right:60,textAlign:"center",fontSize:58,fontWeight:900,lineHeight:1.02,color:P.ink,transform:`translateY(${(1-reveal)*40}px)`,opacity:reveal}}>HASIL BESAR LAHIR DARI INTERAKSI YANG TEPAT</div>
  <Bar frame={f}/>
 </AbsoluteFill>;
};

export const V92Composition:React.FC=()=> <AbsoluteFill>
 <Sequence durationInFrames={180}><MechanicalScene/></Sequence>
 <Sequence from={180} durationInFrames={180}><ConveyorScene/></Sequence>
 <Sequence from={360} durationInFrames={180}><CharacterScene/></Sequence>
 <Sequence from={540} durationInFrames={180}><AssemblyScene/></Sequence>
 <Sequence from={720} durationInFrames={180}><FinaleScene/></Sequence>
</AbsoluteFill>;
export const V92_CONFIG={id:"ORION-V92-INTELLIGENT-STORYTELLING",durationInFrames:900,fps:30,width:1080,height:1920};
