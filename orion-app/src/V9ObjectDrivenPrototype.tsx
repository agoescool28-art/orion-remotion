import React from "react";
import {AbsoluteFill,Audio,Composition,Sequence,interpolate,spring,staticFile,useCurrentFrame} from "remotion";
import {v7Project} from "./v7Project";

const FPS=30;
const W=1080;
const H=1920;
const C={paper:"#F4EBDD",ink:"#25251F",navy:"#17264B",orange:"#F28A55",yellow:"#F4C95D",green:"#2D6A57",mint:"#B8D8C8",white:"#FFFDF8",muted:"#77766E"};
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
const reveal=(frame:number,delay:number=0)=>spring({frame:Math.max(0,frame-delay),fps:FPS,config:{damping:18,stiffness:115,mass:.8}});
const opacity=(frame:number,start:number,end:number)=>interpolate(frame,[start,end],[0,1],clamp);
const House:React.FC<{x:number;y:number;scale?:number;color:string;frame:number;delay?:number}> = ({x,y,scale=1,color,frame,delay=0})=>{
 const p=reveal(frame,delay);
 return <g transform={"translate("+x+" "+y+") scale("+scale*p+")"} opacity={p}>
  <rect x="-78" y="-5" width="156" height="124" rx="13" fill={color} stroke={C.ink} strokeWidth="8"/>
  <path d="M-94 0 L0 -88 L94 0" fill="none" stroke={C.ink} strokeWidth="13" strokeLinejoin="round" strokeLinecap="round"/>
  <rect x="-22" y="54" width="44" height="65" rx="5" fill={C.navy}/>
  <rect x="-62" y="28" width="27" height="28" rx="3" fill={C.white}/>
  <rect x="35" y="28" width="27" height="28" rx="3" fill={C.white}/>
 </g>;
};
const Headline:React.FC<{frame:number;eyebrow:string;title:string;sub:string;accent?:string}> = ({frame,eyebrow,title,sub,accent=C.orange})=>{
 const words=title.split(" ");
 return <div style={{position:"absolute",left:64,right:64,top:125,color:C.ink}}>
  <div style={{fontSize:21,fontWeight:900,letterSpacing:5,color:C.green,marginBottom:22,opacity:opacity(frame,0,12)}}>{eyebrow}</div>
  <div style={{fontSize:74,fontWeight:1000,lineHeight:.98,letterSpacing:-3,display:"flex",flexWrap:"wrap",columnGap:15,rowGap:5}}>
   {words.map((word,i)=>{const p=reveal(frame,i*7);return <span key={word+i} style={{display:"inline-block",opacity:p,transform:"translateY("+(1-p)*50+"px) scale(" +(.9+p*.1)+")",transformOrigin:"left bottom",color:i===words.length-1?accent:C.ink}}>{word}</span>;})}
  </div>
  <div style={{fontSize:27,lineHeight:1.35,maxWidth:850,marginTop:25,color:"#55534D",opacity:opacity(frame,18,32),transform:"translateY("+(1-opacity(frame,18,32))*20+"px)"}}>{sub}</div>
 </div>;
};

const SceneOne:React.FC=()=>{
 const f=useCurrentFrame();
 const circle=1-opacity(f,35,53);
 const square=opacity(f,43,60);
 const roof=opacity(f,57,76);
 const houseScale=interpolate(f,[62,95,150,175],[.1,1,1,1],clamp);
 const line=interpolate(f,[95,125],[0,1],clamp);
 return <AbsoluteFill style={{background:C.paper,overflow:"hidden"}}>
  <div style={{position:"absolute",inset:0,backgroundImage:"radial-gradient(#25251F18 1px, transparent 1px)",backgroundSize:"28px 28px"}}/>
  <Headline frame={f} eyebrow="01 / KITA HIDUP BERSAMA" title="KITA TIDAK HIDUP SENDIRI" sub="Satu lingkungan. Banyak kehidupan. Saling memengaruhi."/>
  <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute",inset:0}}>
   <g transform="translate(540 1110)">
    <circle r={interpolate(f,[0,30,55],[12,220,145],clamp)} fill={C.orange} opacity={circle}/>
    <rect x="-145" y="-145" width="290" height="290" rx={interpolate(f,[43,60],[145,28],clamp)} fill={C.yellow} opacity={square} transform={"rotate("+interpolate(f,[43,68],[0,45],clamp)+" )"}/>
    <path d="M-180 -10 L0 -180 L180 -10" fill="none" stroke={C.ink} strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" opacity={roof}/>
    <g transform={"scale("+houseScale+")"} opacity={roof}>
     <rect x="-130" y="-10" width="260" height="205" rx="15" fill={C.green} stroke={C.ink} strokeWidth="11"/>
     <rect x="-35" y="95" width="70" height="100" rx="8" fill={C.white}/>
     <rect x="-100" y="30" width="50" height="52" fill={C.yellow}/>
     <rect x="50" y="30" width="50" height="52" fill={C.yellow}/>
    </g>
   </g>
   <path d="M270 1430 C390 1510 690 1510 810 1430" fill="none" stroke={C.orange} strokeWidth="12" strokeLinecap="round" strokeDasharray="14 22" strokeDashoffset={interpolate(f,[95,145],[250,0],clamp)}/>
   <circle cx={interpolate(f,[95,145],[270,810],clamp)} cy={interpolate(f,[95,145],[1430,1430],clamp)} r="18" fill={C.orange} opacity={line}/>
  </svg>
  <div style={{position:"absolute",bottom:100,left:64,right:64,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
   <span style={{fontSize:18,fontWeight:900,letterSpacing:4,color:C.green}}>ORION / OBJECT STORY</span><span style={{fontSize:18,color:C.muted}}>01 — 03</span>
  </div>
 </AbsoluteFill>;
};

const SceneTwo:React.FC=()=>{
 const f=useCurrentFrame();
 const connector=interpolate(f,[45,105],[0,1],clamp);
 return <AbsoluteFill style={{background:C.navy,overflow:"hidden"}}>
  <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(#FFFFFF0A 1px,transparent 1px),linear-gradient(90deg,#FFFFFF0A 1px,transparent 1px)",backgroundSize:"72px 72px"}}/>
  <div style={{position:"absolute",left:64,right:64,top:125,color:C.white}}>
   <div style={{fontSize:21,fontWeight:900,letterSpacing:5,color:C.yellow,marginBottom:22}}>02 / SATU LINGKUNGAN</div>
   <div style={{fontSize:68,fontWeight:1000,lineHeight:1.02,letterSpacing:-2}}>HUBUNGAN <span style={{color:C.orange}}>SALING</span> TERKAIT</div>
   <div style={{fontSize:26,lineHeight:1.35,color:"#D4DCEC",marginTop:24,maxWidth:840}}>Apa yang kita lakukan dapat dirasakan oleh orang yang tinggal di sekitar kita.</div>
  </div>
  <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute",inset:0}}>
   <path d="M255 1020 C420 820 650 820 825 1020" fill="none" stroke={C.yellow} strokeWidth="12" strokeLinecap="round" strokeDasharray="18 20" strokeDashoffset={interpolate(f,[30,90],[500,0],clamp)} opacity={connector}/>
   <path d="M255 1020 C400 1250 675 1250 825 1020" fill="none" stroke={C.orange} strokeWidth="10" strokeLinecap="round" strokeDasharray="12 18" strokeDashoffset={interpolate(f,[70,125],[480,0],clamp)} opacity={connector}/>
   <House x={255} y={990} scale={1.05} color={C.orange} frame={f} delay={8}/>
   <House x={825} y={990} scale={1.05} color={C.mint} frame={f} delay={32}/>
   <g transform={"translate(540 1020) scale("+reveal(f,58)+")"}>
    <circle r="105" fill={C.yellow} stroke={C.white} strokeWidth="8"/>
    <path d="M-44 0 H44 M0 -44 V44" stroke={C.navy} strokeWidth="15" strokeLinecap="round"/>
    <circle r="142" fill="none" stroke={C.orange} strokeWidth="7" strokeDasharray="16 18" transform={"rotate("+interpolate(f,[60,160],[0,90],clamp)+" )"}/>
   </g>
   <g opacity={opacity(f,110,135)}>
    <circle cx="255" cy="1190" r="12" fill={C.yellow}/><circle cx="825" cy="1190" r="12" fill={C.yellow}/>
    <path d="M255 1190 Q540 1390 825 1190" stroke={C.white} strokeWidth="5" fill="none" strokeDasharray="8 14"/>
   </g>
  </svg>
  <div style={{position:"absolute",bottom:115,left:64,right:64,display:"flex",justifyContent:"space-between",color:C.white}}>
   <span style={{fontSize:18,fontWeight:900,letterSpacing:4}}>KONEKSI • DAMPAK • TANGGUNG JAWAB</span><span style={{fontSize:18,color:C.yellow}}>02 — 03</span>
  </div>
 </AbsoluteFill>;
};

const Person:React.FC<{x:number;y:number;frame:number;arm:number;color:string;delay:number}> = ({x,y,frame,arm,color,delay})=>{
 const p=reveal(frame,delay);
 const a=interpolate(frame,[delay+10,delay+28,delay+46],[0,arm,0],clamp);
 return <g transform={"translate("+x+" "+y+") scale("+p+")"}>
  <ellipse cx="0" cy="220" rx="60" ry="12" fill="#00000035"/>
  <path d="M-20 105 L-28 204 M20 105 L28 204" stroke={C.white} strokeWidth="24" strokeLinecap="round"/>
  <rect x="-58" y="45" width="116" height="112" rx="30" fill={color} stroke={C.ink} strokeWidth="8"/>
  <circle cy="0" r="48" fill="#D9A17F" stroke={C.ink} strokeWidth="7"/>
  <path d="M-48 -8 Q-42 -63 0 -52 Q46 -60 48 -5 Q20 -35 -12 -30Z" fill={C.ink}/>
  <path d={"M-52 70 Q"+(-85+a*18)+" "+(75-a*42)+" "+(-100+a*15)+" "+(105-a*65)} stroke="#D9A17F" strokeWidth="19" strokeLinecap="round" fill="none"/>
  <path d="M52 70 Q85 100 100 105" stroke="#D9A17F" strokeWidth="19" strokeLinecap="round" fill="none"/>
 </g>;
};

const SceneThree:React.FC=()=>{
 const f=useCurrentFrame();
 const parcelX=interpolate(f,[25,65,105,145],[250,430,650,825],clamp);
 const parcelY=interpolate(f,[25,65,105,145],[1000,930,930,1000],clamp);
 const parcelP=reveal(f,20);
 const glow=opacity(f,95,120)*(1-opacity(f,155,175));
 return <AbsoluteFill style={{background:C.paper,overflow:"hidden"}}>
  <div style={{position:"absolute",inset:0,background:"linear-gradient(135deg,#F4EBDD 0%,#E8DFCE 100%)"}}/>
  <div style={{position:"absolute",left:64,right:64,top:125,color:C.ink}}>
   <div style={{fontSize:21,fontWeight:900,letterSpacing:5,color:C.green,marginBottom:22}}>03 / AKSI NYATA</div>
   <div style={{fontSize:72,fontWeight:1000,lineHeight:1.0,letterSpacing:-3}}>KEBAIKAN <span style={{color:C.orange}}>BERPINDAH</span></div>
   <div style={{fontSize:27,color:"#55534D",lineHeight:1.35,marginTop:24}}>Perhatian sederhana dapat menjadi bantuan yang berarti.</div>
  </div>
  <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position:"absolute",inset:0}}>
   <path d="M120 1240 H960" stroke={C.ink} strokeWidth="10" strokeLinecap="round"/>
   <House x={250} y={1030} scale={.68} color={C.orange} frame={f} delay={0}/>
   <House x={825} y={1030} scale={.68} color={C.mint} frame={f} delay={12}/>
   <Person x={250} y={1240} frame={f} arm={65} color={C.green} delay={0}/>
   <Person x={825} y={1240} frame={f} arm={-55} color={C.orange} delay={12}/>
   <g transform={"translate("+parcelX+" "+parcelY+") scale("+parcelP+")"}>
    <rect x="-62" y="-52" width="124" height="104" rx="14" fill={C.yellow} stroke={C.ink} strokeWidth="9"/>
    <path d="M-62 -15 L0 20 L62 -15 M0 -52 V20" stroke={C.orange} strokeWidth="9" fill="none"/>
    <path d="M-16 -52 L0 -25 L16 -52" stroke={C.ink} strokeWidth="7" fill="none"/>
   </g>
   <circle cx="540" cy="990" r={interpolate(f,[90,125,160],[30,180,260],clamp)} fill="none" stroke={C.orange} strokeWidth="9" opacity={glow}/>
   <path d="M340 1150 Q540 1040 740 1150" stroke={C.green} strokeWidth="8" fill="none" strokeDasharray="12 18" strokeDashoffset={interpolate(f,[20,120],[420,0],clamp)}/>
  </svg>
  <div style={{position:"absolute",bottom:115,left:64,right:64,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
   <span style={{fontSize:18,fontWeight:900,letterSpacing:4,color:C.green}}>KEPEDULIAN MENJADI TINDAKAN</span><span style={{fontSize:18,color:C.muted}}>03 — 03</span>
  </div>
 </AbsoluteFill>;
};

const Prototype:React.FC=()=> <AbsoluteFill>
 <Sequence durationInFrames={180}><SceneOne/></Sequence>
 <Sequence from={180} durationInFrames={180}><SceneTwo/></Sequence>
 <Sequence from={360} durationInFrames={180}><SceneThree/></Sequence>
 {v7Project.voiceoverSrc?<Audio src={staticFile(v7Project.voiceoverSrc)} volume={1}/>:null}
</AbsoluteFill>;

export const V9PrototypeMeta={id:"ORION-V9-OBJECT-DRIVEN-PROTOTYPE",durationInFrames:540,fps:FPS,width:W,height:H};
export const V9PrototypeRegistration:React.FC=()=> <Composition id={V9PrototypeMeta.id} component={Prototype} durationInFrames={V9PrototypeMeta.durationInFrames} fps={FPS} width={W} height={H}/>;
