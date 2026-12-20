import React from "react";
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";

const W=1080,H=1920,FPS=30;
const C={bg:"#111916",paper:"#F3EFE5",muted:"#A9B2A8",gold:"#D7A85B",orange:"#D77A3D",cyan:"#55C8D1",green:"#91B78B",steel:"#73817D"};
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};

const IsoBlock:React.FC<{x:number;y:number;w:number;h:number;color:string;depth?:number}> = ({x,y,w,h,color,depth=28})=>(
 <g>
  <path d={`M${x} ${y} l${depth} -${depth/2} h${w} l-${depth} ${depth/2} z`} fill={color} opacity=".95"/>
  <path d={`M${x} ${y} v${h} l${depth} ${depth/2} v-${h} z`} fill="#26332E"/>
  <path d={`M${x+depth} ${y+depth/2} h${w} v${h} h-${w} z`} fill={color} opacity=".72"/>
 </g>
);
const Gear:React.FC<{x:number;y:number;r:number;rot:number;color:string}> = ({x,y,r,rot,color})=>{
 const pts=Array.from({length:16},(_,i)=>{const a=i*Math.PI/8;const rr=i%2===0?r:r*.78;return [x+Math.cos(a)*rr,y+Math.sin(a)*rr]});
 return <g transform={`rotate(${rot} ${x} ${y})`}><polygon points={pts.map(p=>p.join(",")).join(" ")} fill={color}/><circle cx={x} cy={y} r={r*.34} fill={C.bg}/><circle cx={x} cy={y} r={r*.13} fill={color}/></g>;
};
const RobotArm:React.FC<{x:number;y:number;phase:number;color?:string}> = ({x,y,phase,color=C.orange})=>{
 const a=Math.sin(phase)*.35,b=Math.cos(phase)*.22;
 const x2=x+100*Math.cos(a),y2=y-100*Math.sin(a);
 const x3=x2+85*Math.cos(a+b),y3=y2-85*Math.sin(a+b);
 return <g stroke={color} strokeWidth="22" strokeLinecap="round" fill="none"><path d={`M${x} ${y} L${x2} ${y2} L${x3} ${y3}`}/><circle cx={x} cy={y} r="29" fill="#43534D" stroke={color} strokeWidth="12"/><circle cx={x2} cy={y2} r="21" fill="#43534D" stroke={color} strokeWidth="10"/><path d={`M${x3} ${y3} l28 -18 m-28 18 l28 18`} stroke={C.paper} strokeWidth="9"/></g>;
};
const FactoryArt:React.FC<{era:number;frame:number}> = ({era,frame})=>{
 const t=frame/FPS;
 return <svg viewBox="0 0 1080 900" width="100%" height="100%" style={{overflow:"visible"}}>
  <defs><linearGradient id="floor" x2="0" y2="1"><stop stopColor="#314039"/><stop offset="1" stopColor="#151E19"/></linearGradient><radialGradient id="glow"><stop stopColor={era===3?C.cyan:era===4?C.green:C.gold} stopOpacity=".35"/><stop offset="1" stopColor="#101713" stopOpacity="0"/></radialGradient></defs>
  <ellipse cx="540" cy="475" rx="480" ry="380" fill="url(#glow)"/>
  <path d="M100 620 L540 385 L980 620 L540 860 Z" fill="url(#floor)" stroke="#53645A" strokeWidth="3"/>
  <path d="M100 620 L540 860 L540 900 L100 660 Z" fill="#202B25"/><path d="M540 860 L980 620 L980 660 L540 900 Z" fill="#18221D"/>
  {era===0&&<g>
    <path d="M230 260 L230 550 L700 550 L700 260 L610 190 L320 190 Z" fill="#704C37" stroke="#B17A4C" strokeWidth="8"/>
    <path d="M320 190 L320 550 M610 190 L610 550" stroke="#B17A4C" strokeWidth="8"/>
    <rect x="360" y="350" width="170" height="200" fill="#26352E"/>
    <rect x="610" y="100" width="55" height="210" fill="#49382F"/><path d="M610 100 h55 l-20 -35 h-35z" fill="#8D6244"/>
    <path d={`M638 60 C${600+Math.sin(t)*18} 25 ${670+Math.cos(t)*18} 8 640 -28`} stroke="#B8B5A9" strokeWidth="30" opacity=".25" fill="none"/>
    <Gear x={400} y={470} r={90} rot={t*40} color={C.gold}/><Gear x={540} y={470} r={54} rot={-t*55} color={C.orange}/>
    <path d="M220 610 h530" stroke={C.gold} strokeWidth="14"/><circle cx={260} cy="610" r="22" fill="#B17A4C"/><circle cx={700} cy="610" r="22" fill="#B17A4C"/>
  </g>}
  {era===1&&<g>
    <path d="M190 280 L190 535 L850 535 L850 280 L760 215 L280 215 Z" fill="#485750" stroke="#9AA59A" strokeWidth="7"/>
    {Array.from({length:5},(_,i)=><g key={i}><rect x={260+i*115} y="310" width="70" height="120" rx="8" fill="#1B2822" stroke={C.gold} strokeWidth="5"/><path d={`M${275+i*115} 335 h40 m-40 25 h40 m-40 25 h40`} stroke="#8E9B91" strokeWidth="5"/></g>)}
    <path d={`M160 ${610+Math.sin(t*3)*5} L900 ${610+Math.sin(t*3)*5}`} stroke={C.orange} strokeWidth="24"/>
    {Array.from({length:4},(_,i)=><g key={i} transform={`translate(${250+i*180+(t*75%180)} 0)`}><rect x="0" y="545" width="90" height="48" rx="10" fill="#D5D4C9"/><circle cx="18" cy="600" r="13" fill="#202B25"/><circle cx="72" cy="600" r="13" fill="#202B25"/></g>)}
    <path d="M240 245 v-55 h560 v55" fill="none" stroke={C.gold} strokeWidth="10"/>
  </g>}
  {era===2&&<g>
    <path d="M180 270 L180 545 L860 545 L860 270 L780 210 L260 210 Z" fill="#364740" stroke="#7C9186" strokeWidth="7"/>
    {Array.from({length:3},(_,i)=><g key={i}><RobotArm x={300+i*220} y={550} phase={t*1.5+i*.8}/><path d={`M${250+i*220} 625 h150`} stroke={C.gold} strokeWidth="12"/></g>)}
    <path d="M220 630 h650" stroke="#667B70" strokeWidth="18"/><path d="M250 650 h590" stroke={C.orange} strokeWidth="7" strokeDasharray="22 24"/>
    <rect x="690" y="280" width="115" height="90" rx="10" fill="#18251F" stroke={C.cyan} strokeWidth="5"/><path d="M710 330 l22 -25 20 15 30 -40" fill="none" stroke={C.cyan} strokeWidth="7"/>
  </g>}
  {era===3&&<g>
    <path d="M170 270 L170 540 L880 540 L880 270 L790 205 L260 205 Z" fill="#263B3B" stroke={C.cyan} strokeWidth="6"/>
    <path d="M250 320 h580 M250 410 h580" stroke="#41605B" strokeWidth="5" strokeDasharray="12 14"/>
    {Array.from({length:7},(_,i)=><g key={i}><circle cx={280+i*85} cy={350+(i%2)*90} r="13" fill={C.cyan}/><path d={`M${280+i*85} ${350+(i%2)*90} V${230+(i%3)*20}`} stroke={C.cyan} strokeWidth="3" opacity=".7"/></g>)}
    <rect x="360" y="470" width="350" height="100" rx="14" fill="#142320" stroke={C.cyan} strokeWidth="5"/>
    <path d="M390 530 l45 -30 40 15 45 -42 45 20 48 -55 55 20" fill="none" stroke={C.green} strokeWidth="8"/>
    <path d={`M240 630 Q540 ${550+Math.sin(t)*18} 840 630`} fill="none" stroke={C.cyan} strokeWidth="4" strokeDasharray="10 15"/>
  </g>}
  {era===4&&<g>
    <path d="M170 270 L170 540 L880 540 L880 270 L790 205 L260 205 Z" fill="#34443A" stroke={C.green} strokeWidth="7"/>
    <rect x="250" y="330" width="250" height="170" rx="14" fill="#1B2C24" stroke={C.gold} strokeWidth="5"/>
    <circle cx="375" cy="405" r="46" fill="none" stroke={C.green} strokeWidth="13"/><path d="M375 405 l28 -25" stroke={C.green} strokeWidth="10"/>
    <path d="M540 610 h300" stroke={C.gold} strokeWidth="15"/><circle cx="600" cy="610" r="20" fill="#D2D2C7"/><circle cx="780" cy="610" r="20" fill="#D2D2C7"/>
    <g transform={`translate(680 0)`}><circle cx="0" cy="425" r="35" fill="#D9B28A"/><path d="M-35 465 h70 l25 115 h-120z" fill="#5B8990"/><path d="M-25 490 l-85 55 m85 -55 l65 40" stroke="#D9B28A" strokeWidth="17" strokeLinecap="round"/></g>
    <g transform={`translate(830 0)`}><RobotArm x={0} y={550} phase={t*.7} color={C.green}/></g>
    <path d="M200 700 Q270 620 330 700 T460 700 T590 700" stroke={C.green} strokeWidth="9" fill="none"/>
  </g>}
  <path d="M120 760 L540 530 L960 760" stroke="rgba(243,239,229,.18)" strokeWidth="3" fill="none"/>
 </svg>;
};

const WordReveal:React.FC<{text:string;color:string}> = ({text,color})=>{
 const f=useCurrentFrame(); const {fps}=useVideoConfig();
 const words=text.split(" ");
 return <div style={{display:"flex",flexWrap:"wrap",gap:"0 14px",fontSize:47,fontWeight:900,lineHeight:1.08,textTransform:"uppercase"}}>
 {words.map((word,i)=>{const p=spring({frame:Math.max(0,f-i*3),fps,config:{damping:14,stiffness:160}});return <span key={i} style={{display:"inline-block",color:i===words.length-1?color:C.paper,opacity:interpolate(f-i*3,[0,4],[0,1],clamp),transform:`translateY(${interpolate(p,[0,1],[35,0])}px)`}}>{word}</span>})}
 </div>;
};

const Intro:React.FC=()=>{const f=useCurrentFrame();const {fps}=useVideoConfig();const p=spring({frame:f,fps,config:{damping:16,stiffness:75}});return <AbsoluteFill style={{background:C.bg,color:C.paper,justifyContent:"center",padding:86}}>
 <div style={{position:"absolute",inset:0,background:"radial-gradient(circle at 50% 40%,#34463A 0%,#111916 65%)"}}/>
 <div style={{position:"relative",fontSize:22,letterSpacing:8,color:C.gold,fontWeight:800,opacity:interpolate(f,[0,20],[0,1],clamp)}}>ORION / INDUSTRIAL CHRONICLE</div>
 <div style={{position:"relative",marginTop:45,fontSize:112,fontWeight:950,lineHeight:.92,letterSpacing:-5,transform:`translateY(${interpolate(p,[0,1],[100,0])}px)`}}>EVOLUSI<br/><span style={{color:C.gold}}>INDUSTRI</span></div>
 <div style={{position:"relative",marginTop:42,fontSize:34,color:C.muted,letterSpacing:3}}>DARI MESIN UAP MENUJU PABRIK CERDAS</div>
 <div style={{position:"relative",marginTop:100,width:180,height:8,background:C.gold,transformOrigin:"left",transform:`scaleX(${interpolate(f,[10,50],[0,1],clamp)})`}}/>
 <FactoryArt era={0} frame={f+90}/>
 </AbsoluteFill>};
const EraScene:React.FC<{era:number;name:string;tag:string;desc:string;period:string;accent:string}> = ({era,name,tag,desc,period,accent})=>{
 const f=useCurrentFrame();const {fps}=useVideoConfig();const p=spring({frame:f,fps,config:{damping:18,stiffness:80}});
 return <AbsoluteFill style={{background:C.bg,color:C.paper,overflow:"hidden"}}>
  <AbsoluteFill style={{background:`radial-gradient(ellipse at 50% 35%, ${accent}26 0%, transparent 60%),linear-gradient(160deg,#18231D,#0D1411)`}}/>
  <div style={{position:"absolute",top:76,left:76,right:76,display:"flex",justifyContent:"space-between",fontSize:20,letterSpacing:4,color:C.muted}}><span>ORION / INDUSTRIAL CHRONICLE</span><span>0{era+1} — 05</span></div>
  <div style={{position:"absolute",top:155,left:76,fontSize:23,fontWeight:800,letterSpacing:5,color:accent}}>{period}</div>
  <div style={{position:"absolute",top:215,left:70,right:70,fontSize:96,fontWeight:950,lineHeight:.92,letterSpacing:-4,transform:`translateY(${interpolate(p,[0,1],[55,0])}px)`}}>{name}</div>
  <div style={{position:"absolute",top:360,left:0,right:0,height:840,transform:`translateX(${interpolate(f,[0,25],[70,0],clamp)}px) scale(${interpolate(f,[0,270],[.92,1.04],clamp)})`}}><FactoryArt era={era} frame={f}/></div>
  <div style={{position:"absolute",left:80,right:80,bottom:250}}>
   <div style={{fontSize:27,color:accent,fontWeight:900,letterSpacing:5,marginBottom:22}}>{tag}</div>
   <div style={{fontSize:42,fontWeight:750,lineHeight:1.16}}><WordReveal text={desc} color={accent}/></div>
  </div>
  <div style={{position:"absolute",left:80,right:80,bottom:115,height:3,background:"#59665E"}}><div style={{height:"100%",width:`${interpolate(f,[0,270],[0,100],clamp)}%`,background:accent}}/></div>
 </AbsoluteFill>;
};
const Outro:React.FC=()=>{const f=useCurrentFrame();return <AbsoluteFill style={{background:C.bg,color:C.paper,justifyContent:"center",padding:88}}>
 <div style={{fontSize:22,color:C.gold,letterSpacing:6,fontWeight:800}}>THE NEXT INDUSTRIAL CHAPTER</div>
 <div style={{fontSize:86,lineHeight:.98,fontWeight:950,marginTop:38}}>MESIN<br/>BERKEMBANG.<br/><span style={{color:C.gold}}>MANUSIA</span><br/>TETAP MENJADI<br/>PUSATNYA.</div>
 <div style={{fontSize:32,color:C.muted,marginTop:48,lineHeight:1.3}}>Masa depan manufaktur dibangun melalui teknologi, kreativitas, dan kolaborasi manusia.</div>
 <div style={{position:"absolute",bottom:100,left:88,right:88,display:"flex",justifyContent:"space-between",color:C.gold,letterSpacing:3,fontSize:18}}><span>MEKANISASI → KOLABORASI</span><span>ORION CREATIVE</span></div>
 </AbsoluteFill>};

export const IndustryEvolution:React.FC=()=>{
 const segments=[{from:0,duration:150,component:<Intro/>},
 {from:150,duration:270,component:<EraScene era={0} name="INDUSTRI 1.0" tag="MEKANISASI" desc="TENAGA UAP MENGGERAKKAN MESIN" period="AKHIR ABAD KE-18" accent={C.gold}/>},
 {from:420,duration:270,component:<EraScene era={1} name="INDUSTRI 2.0" tag="PRODUKSI MASSAL" desc="LISTRIK MEMPERCEPAT PRODUKSI" period="AKHIR ABAD KE-19" accent={C.orange}/>},
 {from:690,duration:270,component:<EraScene era={2} name="INDUSTRI 3.0" tag="OTOMATISASI" desc="ELEKTRONIK DAN KOMPUTER MENGENDALIKAN PRODUKSI" period="MULAI 1970-AN" accent={C.cyan}/>},
 {from:960,duration:330,component:<EraScene era={3} name="INDUSTRI 4.0" tag="PABRIK CERDAS" desc="DATA MENGHUBUNGKAN MESIN DAN SISTEM" period="AWAL ABAD KE-21" accent={C.cyan}/>},
 {from:1290,duration:300,component:<EraScene era={4} name="INDUSTRI 5.0" tag="HUMAN-CENTRIC" desc="TEKNOLOGI BERKOLABORASI DENGAN MANUSIA" period="ERA KOLABORASI" accent={C.green}/>},
 {from:1590,duration:210,component:<Outro/>}];
 return <AbsoluteFill style={{background:C.bg}}>
  {segments.map((s,i)=><Sequence key={i} from={s.from} durationInFrames={s.duration}>{s.component}</Sequence>)}
  <Audio src={staticFile("industry-evolution-vo.mp3")} volume={1}/>
  <Audio src={staticFile("industry-evolution-music.wav")} volume={0.24}/>
 </AbsoluteFill>;
};
export const INDUSTRY_DURATION=1800;
