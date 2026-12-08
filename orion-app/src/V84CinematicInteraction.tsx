import React from "react";
import {
  AbsoluteFill, Audio, Composition, Sequence, interpolate, spring,
  staticFile, useCurrentFrame,
} from "remotion";
import {v7Project, type V7Scene} from "./v7Project";

const FPS=30;
const C={paper:"#F4EBD8",ink:"#29251F",green:"#245B49",yellow:"#F2C84B",coral:"#C6533E",blue:"#477D91",skin:"#D99E79",white:"#FFFCF5",muted:"#776F61"};
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};

type Pose="walk"|"point"|"knock"|"offer"|"talk"|"wave"|"protect";
const Character:React.FC<{frame:number;pose?:Pose;color?:string;flip?:boolean;scale?:number}> = ({frame,pose="talk",color=C.green,flip=false,scale=1})=>{
 const cycle=frame/5;
 const walk=pose==="walk";
 const gesture=Math.sin(frame/8);
 const reach=interpolate(frame,[0,18,36,54],[0,1,0.25,1],clamp);
 const armA=pose==="point"?`M73 119 Q100 80 125 72`:pose==="knock"?`M73 119 Q115 92 119 93`:pose==="offer"?`M73 119 Q${110+reach*25} ${145-reach*30} ${145+reach*24} ${119+gesture*5}`:pose==="wave"?`M73 119 Q115 ${55+gesture*12} ${105+gesture*10} 26`:pose==="protect"?`M73 119 Q48 95 46 80`:`M73 119 Q48 140 57 157`;
 const armB=pose==="offer"?`M145 119 Q${166+reach*15} ${145-gesture*10} ${187+reach*20} 118`:pose==="protect"?`M145 119 Q172 100 177 80`:`M145 119 Q174 140 160 157`;
 return <svg viewBox="0 0 220 330" width="100%" height="100%" style={{overflow:"visible",transform:flip?"scaleX(-1)":undefined}}>
  <ellipse cx="110" cy="313" rx="49" ry="11" fill={C.ink} opacity=".18"/>
  <g transform={`translate(${walk?Math.sin(cycle)*5:Math.sin(cycle/2)*2} ${Math.sin(cycle)* (walk?5:6)}) rotate(${pose==="offer"?gesture*2:0} 110 170) scale(${scale})`}>
   <path d={walk?`M82 218 L${75+Math.sin(cycle)*27} 282 M137 218 L${145-Math.sin(cycle)*27} 282`:"M82 218 L76 282 M137 218 L143 282"} stroke="#34465A" strokeWidth="23" strokeLinecap="round" fill="none"/>
   <path d="M60 285 H88 M130 285 H158" stroke={C.ink} strokeWidth="14" strokeLinecap="round"/>
   <path d="M58 118 Q110 92 162 118 L158 222 Q110 240 62 222Z" fill={color} stroke={C.ink} strokeWidth="4"/>
   <path d={armA} stroke={C.skin} strokeWidth="17" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
   <path d={armB} stroke={C.skin} strokeWidth="17" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
   <circle cx="110" cy="72" r="45" fill={C.skin} stroke={C.ink} strokeWidth="4"/>
   <path d="M66 69 Q61 18 111 22 Q158 20 155 72 Q132 43 94 51Z" fill="#49382D"/>
   <circle cx="94" cy="77" r="4.5" fill={C.ink}/><circle cx="126" cy="77" r="4.5" fill={C.ink}/>
   <path d="M95 96 Q110 108 126 95" stroke="#8C4D3A" strokeWidth="4" fill="none" strokeLinecap="round"/>
  </g>
 </svg>;
};

const House:React.FC<{frame:number;door?:boolean}> = ({frame,door=false})=>{
 const open=door?interpolate(frame,[28,48],[0,1],clamp):0;
 return <svg viewBox="0 0 440 360" width="100%" height="100%">
  <path d="M32 158 L220 18 L408 158" fill="none" stroke={C.ink} strokeWidth="16" strokeLinejoin="round"/>
  <rect x="55" y="150" width="330" height="190" rx="8" fill="#E9B987" stroke={C.ink} strokeWidth="8"/>
  <rect x="95" y="190" width="72" height="68" rx="5" fill={C.blue} stroke={C.ink} strokeWidth="7"/>
  <rect x="272" y="190" width="72" height="68" rx="5" fill={C.blue} stroke={C.ink} strokeWidth="7"/>
  <g transform={`translate(220 340) rotate(${-open*68})`}><rect x="-42" y="-150" width="84" height="150" fill={C.green} stroke={C.ink} strokeWidth="8"/><circle cx="24" cy="-75" r="6" fill={C.yellow}/></g>
 </svg>;
};

const SpeechCard:React.FC<{frame:number;text:string}> = ({frame,text})=>{
 const y=interpolate(frame,[0,18],[80,0],clamp);
 return <div style={{position:"absolute",left:"50%",top:0,transform:`translate(-50%, ${y}px)`,padding:"18px 28px",border:`4px solid ${C.ink}`,borderRadius:24,background:C.white,boxShadow:"8px 9px 0 #29251F",fontSize:30,fontWeight:900,whiteSpace:"nowrap"}}>{text}</div>;
};

const SceneAction:React.FC<{scene:V7Scene;frame:number}> = ({scene,frame})=>{
 const enter=spring({frame,fps:FPS,config:{damping:15,stiffness:80}});
 const walkX=interpolate(frame,[0,38],[360,20],clamp);
 const bob=Math.sin(frame/7)*8;
 if(scene.kind==="neighborhood"||scene.kind==="definition"){
  return <div style={{position:"absolute",inset:0}}>
   <div style={{position:"absolute",left:55,top:190,width:540,height:440,transform:`scale(${.94+enter*.06}) rotate(-2deg)`}}><House frame={frame} door={scene.kind==="neighborhood"}/></div>
   <div style={{position:"absolute",left:walkX+430,top:430,width:300,height:450}}><Character frame={frame} pose={scene.kind==="neighborhood"?"walk":"point"}/></div>
   {scene.kind==="neighborhood"?<SpeechCard frame={frame} text="KETUK PINTU • SAPA • PEDULI"/>:<div style={{position:"absolute",left:110,top:740,display:"flex",gap:22}}>{["HAK","PEDULI","TANGGUNG JAWAB"].map((t,i)=><div key={t} style={{padding:"18px 22px",border:`3px solid ${C.ink}`,borderRadius:18,background:[C.yellow,"#DDE9D8","#F4C8B9"][i],fontSize:22,fontWeight:900,transform:`translateY(${Math.sin(frame/8+i)*12}px)`}}>{t}</div>)}</div>}
  </div>;
 }
 if(scene.kind==="scripture"){
  return <div style={{position:"absolute",inset:0}}>
   <div style={{position:"absolute",left:90,top:160,width:610,height:420,background:C.white,border:`5px solid ${C.ink}`,borderRadius:28,boxShadow:"12px 14px 0 #29251F",transform:`rotate(${Math.sin(frame/24)*1.5}deg) translateY(${bob}px)`,display:"grid",placeItems:"center",textAlign:"center",padding:30}}>
    <div><div style={{fontSize:24,fontWeight:900,color:C.green,letterSpacing:4}}>PESAN AL-QUR'AN</div><div style={{fontSize:62,fontFamily:"serif",marginTop:55,direction:"rtl"}}>وَبِالْوَالِدَيْنِ إِحْسَانًا</div><div style={{fontSize:25,fontWeight:900,marginTop:48}}>QS. AN-NISA: 36</div></div>
   </div>
   <div style={{position:"absolute",right:30,bottom:0,width:340,height:560}}><Character frame={frame} pose="point" color={C.green}/></div>
  </div>;
 }
 if(scene.kind==="help"||scene.kind==="kindness"){
  return <div style={{position:"absolute",inset:0}}>
   <div style={{position:"absolute",left:35,bottom:0,width:350,height:580,transform:`translateX(${interpolate(frame,[0,35],[-90,0],clamp)}px)`}}><Character frame={frame} pose="offer" color={C.green}/></div>
   <div style={{position:"absolute",right:20,bottom:0,width:350,height:580,transform:`translateX(${interpolate(frame,[0,35],[90,0],clamp)}px)`}}><Character frame={frame+10} pose="offer" color={C.coral} flip/></div>
   <div style={{position:"absolute",left:"38%",top:390,width:220,height:150,background:C.yellow,border:`4px solid ${C.ink}`,borderRadius:24,display:"grid",placeItems:"center",fontSize:30,fontWeight:900,transform:`scale(${interpolate(frame,[18,32],[0,1],clamp)}) rotate(-7deg)`}}>BERBAGI</div>
   <SpeechCard frame={frame} text="HADIR SAAT DIBUTUHKAN"/>
  </div>;
 }
 if(scene.kind==="privacy"||scene.kind==="safety"){
  return <div style={{position:"absolute",inset:0}}>
   <div style={{position:"absolute",left:80,top:260,width:480,height:500,background:"#DDE9D8",border:`5px solid ${C.ink}`,borderRadius:"48% 48% 32% 32%",display:"grid",placeItems:"center",transform:`scale(${.96+Math.sin(frame/13)*.03})`}}>
    <svg viewBox="0 0 260 280" width="300"><path d="M130 12 L225 55 V140 Q205 220 130 265 Q55 220 35 140 V55Z" fill={C.green} stroke={C.ink} strokeWidth="9"/>{scene.kind==="privacy"?<><rect x="85" y="120" width="90" height="78" rx="12" fill={C.yellow} stroke={C.ink} strokeWidth="7"/><path d="M100 120 V92 Q100 55 130 55 Q160 55 160 92 V120" fill="none" stroke={C.white} strokeWidth="13"/></>:<path d="M80 140 L115 176 L184 95" fill="none" stroke={C.white} strokeWidth="17" strokeLinecap="round"/>}</svg>
   </div>
   <div style={{position:"absolute",right:35,bottom:0,width:330,height:550}}><Character frame={frame} pose="protect" color={C.blue}/></div>
   <div style={{position:"absolute",left:130,top:830,fontSize:32,fontWeight:900,background:C.yellow,padding:"16px 25px",borderRadius:14,transform:`rotate(-3deg) translateY(${bob}px)`}}>{scene.kind==="privacy"?"BATAS PRIVASI":"RASA AMAN"}</div>
  </div>;
 }
 if(scene.kind==="respect"){
  return <div style={{position:"absolute",inset:0}}>
   <div style={{position:"absolute",left:0,right:0,bottom:0,height:620,display:"flex",justifyContent:"space-evenly",alignItems:"flex-end"}}>
    {[C.green,C.yellow,C.blue,C.coral].map((color,i)=><div key={color} style={{width:190,height:390,display:"grid",justifyItems:"center",alignContent:"start",transform:`translateY(${Math.sin(frame/8+i)*16}px)`}}><div style={{width:105,height:105,borderRadius:60,background:C.skin,border:`4px solid ${C.ink}`}}/><div style={{width:155,height:270,marginTop:-5,borderRadius:"70px 70px 18px 18px",background:color,border:`4px solid ${C.ink}`}}/></div>)}
   </div>
   <div style={{position:"absolute",left:170,top:250,fontSize:40,fontWeight:900,background:C.white,border:`4px solid ${C.ink}`,padding:"20px 34px",borderRadius:22,boxShadow:"8px 8px 0 #29251F"}}>BERBEDA, TETAP SETARA</div>
  </div>;
 }
 if(scene.kind==="closing"){
  return <div style={{position:"absolute",inset:0}}>
   <div style={{position:"absolute",left:0,right:0,top:210,textAlign:"center",fontSize:48,fontWeight:900,color:C.green,letterSpacing:3}}>JAGA • PEDULI • HORMATI</div>
   <div style={{position:"absolute",left:100,right:100,top:360,height:470,borderRadius:36,background:C.green,border:`5px solid ${C.ink}`,boxShadow:"14px 16px 0 #29251F",display:"grid",placeItems:"center",color:C.white,fontFamily:"Georgia",fontSize:68,fontWeight:900,textAlign:"center",padding:40,transform:`scale(${.94+enter*.06})`}}>RUKUN DIMULAI DARI KITA</div>
   <div style={{position:"absolute",left:"38%",bottom:0,width:340,height:560}}><Character frame={frame} pose="wave"/></div>
  </div>;
 }
 return <div style={{position:"absolute",inset:0}}><div style={{position:"absolute",left:80,top:260,width:500,height:400,background:C.white,border:`5px solid ${C.ink}`,borderRadius:28,display:"grid",placeItems:"center",fontSize:48,fontWeight:900,textAlign:"center",padding:30}}>JAGA LISAN<br/>JAGA PERILAKU</div><div style={{position:"absolute",right:20,bottom:0,width:340,height:570}}><Character frame={frame} pose="talk" color={C.coral}/></div></div>;
};

const AnimatedWords:React.FC<{text:string;frame:number;duration:number}> = ({text,frame,duration})=>{
 const words=text.split(" ");
 const active=Math.min(words.length-1,Math.floor((frame/Math.max(1,duration))*words.length));
 return <div style={{display:"flex",flexWrap:"wrap",justifyContent:"center",gap:"8px 12px",maxWidth:940,margin:"0 auto",fontSize:43,fontWeight:900,lineHeight:1.2,textAlign:"center"}}>
  {words.map((word,i)=><span key={i} style={{display:"inline-block",padding:"3px 7px",borderRadius:8,background:i===active?C.yellow:"transparent",color:C.ink,opacity:i<=active?1:.34,transform:`translateY(${i===active?-5:0}px) scale(${i===active?1.04:1})`,transition:"none"}}>{word}</span>)}
 </div>;
};

const HybridScene:React.FC<{scene:V7Scene;index:number}> = ({scene,index})=>{
 const frame=useCurrentFrame();
 const duration=Math.round(scene.duration*FPS);
 const intro=spring({frame,fps:FPS,config:{damping:18,stiffness:75}});
 const cameraScale=interpolate(frame,[0,duration*.28,duration*.68,duration],[1.02,1.17,1.10,1.22],clamp);
 const cameraX=interpolate(frame,[0,duration*.5,duration],[ -28,34,-12],clamp)+Math.sin(frame/22)*12;
 const cameraY=Math.sin(frame/27)*20;
 const words=scene.title.split(" ");
 return <AbsoluteFill style={{background:C.paper,color:C.ink,fontFamily:"Arial,sans-serif",overflow:"hidden"}}>
  <div style={{position:"absolute",inset:0,opacity:.13,backgroundImage:"radial-gradient(#9C8B6D 1px, transparent 1px)",backgroundSize:"22px 22px"}}/>
  <div style={{position:"absolute",top:38,left:58,right:58,display:"flex",justifyContent:"space-between",fontSize:16,fontWeight:900,letterSpacing:3,color:C.green}}><span>ORION / CINEMATIC STORY</span><span>{String(index+1).padStart(2,"0")} — {String(v7Project.scenes.length).padStart(2,"0")}</span></div>
  <div style={{position:"absolute",top:76,left:58,right:58,height:7,background:"#29251F22",borderRadius:8}}><div style={{height:"100%",width:`${frame/Math.max(1,duration-1)*100}%`,background:C.green,borderRadius:8}}/></div>
  <div style={{position:"absolute",left:56,right:56,top:125,opacity:interpolate(frame,[0,12],[0,1],clamp),transform:`translateY(${(1-intro)*25}px)`}}>
   <div style={{fontSize:20,fontWeight:900,color:C.green,letterSpacing:5,marginBottom:18}}>{scene.chapter}</div>
   <div style={{fontFamily:"Georgia,serif",fontSize:words.length>4?68:82,fontWeight:900,lineHeight:.98,letterSpacing:-2,display:"flex",flexWrap:"wrap",gap:"0 .22em",maxWidth:970}}>
    {words.map((word,i)=><span key={i} style={{display:"inline-block",opacity:interpolate(frame,[i*3,i*3+8],[0,1],clamp),transform:`translateY(${interpolate(frame,[i*3,i*3+12],[35,0],clamp)}px)`}}>{scene.emphasis.some(e=>e.toLowerCase().includes(word.toLowerCase())||word.toLowerCase().includes(e.toLowerCase()))?<span style={{background:`linear-gradient(transparent 58%, ${C.yellow} 58%)`}}>{word}</span>:word}</span>)}
   </div>
  </div>
  <div style={{position:"absolute",left:0,right:0,top:440,height:1010,transform:`translate(${cameraX}px, ${cameraY}px) scale(${cameraScale})`,transformOrigin:"50% 48%"}}>
   <SceneAction scene={scene} frame={frame}/>
  </div>
  <div style={{position:"absolute",left:54,right:54,bottom:205,minHeight:170,display:"grid",placeItems:"center",padding:"20px 24px",background:"#FFFCF5E8",border:`3px solid ${C.ink}`,borderRadius:24,boxShadow:"7px 8px 0 #29251F"}}>
   <AnimatedWords text={scene.subtitle} frame={frame} duration={duration}/>
  </div>
  <div style={{position:"absolute",bottom:42,left:58,right:58,display:"flex",justifyContent:"space-between",fontSize:14,fontWeight:900,letterSpacing:2,color:C.muted}}><span>STORY • ACTION • MEANING</span><span>{scene.chapter}</span></div>
 </AbsoluteFill>;
};

export const V84CinematicInteraction:React.FC=()=> <AbsoluteFill>
 {v7Project.scenes.map((scene,index)=><Sequence key={scene.id} from={scene.start*FPS} durationInFrames={Math.round(scene.duration*FPS)}><HybridScene scene={scene} index={index}/></Sequence>)}
 {v7Project.scenes.slice(1).map((scene,index)=><SceneWipe key={"wipe-"+scene.id} from={scene.start*FPS} index={index}/>)}
 {v7Project.voiceoverSrc?<Audio src={staticFile(v7Project.voiceoverSrc)} volume={1}/>:null}
 {v7Project.musicSrc?<Audio src={staticFile(v7Project.musicSrc)} volume={0.12}/>:null}
</AbsoluteFill>;


const TransitionWipeVisual:React.FC<{index:number}> = ({index})=>{
 const frame=useCurrentFrame();
 const radius=interpolate(frame,[0,5,17,26,42],[0,160,1900,1900,0],clamp);
 const colors=[C.green,C.yellow,C.coral,C.blue];
 const color=colors[index%colors.length];
 const cx=index%2===0?120:960;
 const cy=index%2===0?320:1580;
 const stripeX=interpolate(frame,[0,17,26,42],[-1300,0,0,1500],clamp);
 const labelOpacity=interpolate(frame,[10,16,26,32],[0,1,1,0],clamp);
 return <AbsoluteFill style={{zIndex:100,pointerEvents:"none",overflow:"hidden"}}>
  <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{position:"absolute",inset:0}}>
   <circle cx={cx} cy={cy} r={radius} fill={color}/>
   <circle cx={cx} cy={cy} r={Math.max(0,radius-48)} fill="none" stroke={C.ink} strokeWidth="12" opacity=".45"/>
   <circle cx={cx} cy={cy} r={Math.max(0,radius-100)} fill="none" stroke={C.white} strokeWidth="5" opacity=".65"/>
   <path d={`M ${stripeX-600} 0 L ${stripeX-180} 0 L ${stripeX+900} 1920 L ${stripeX+480} 1920 Z`} fill={C.white} opacity=".2"/>
  </svg>
  <div style={{position:"absolute",left:0,right:0,top:"48%",textAlign:"center",fontSize:30,fontWeight:900,letterSpacing:9,color:index%2===0?C.white:C.ink,opacity:labelOpacity,textShadow:"0 3px 14px #0003"}}>ORION • STORY IN MOTION</div>
 </AbsoluteFill>;
};

const SceneWipe:React.FC<{from:number;index:number}> = ({from,index})=>(
 <Sequence from={Math.max(0,from-21)} durationInFrames={42}>
  <TransitionWipeVisual index={index}/>
 </Sequence>
);

export const V84Metadata={id:"ORION-V8-5-STORY-DRIVEN-TRANSITIONS",durationInFrames:Math.round(v7Project.durationSeconds*FPS),fps:FPS,width:1080,height:1920};
export const V84Registration:React.FC=()=> <Composition id={V84Metadata.id} component={V84CinematicInteraction} durationInFrames={V84Metadata.durationInFrames} fps={FPS} width={V84Metadata.width} height={V84Metadata.height}/>;
