import React from "react";
import {AbsoluteFill, Composition, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {v7Project, type V7Scene} from "./v7Project";

const FPS=30;
const FRAMES=120;
const C={paper:"#F4EBD8",ink:"#29251F",green:"#245B49",green2:"#DDE9D8",yellow:"#F2C84B",red:"#C6533E",blue:"#477D91",muted:"#776F61",white:"#FFFCF5"};
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};

const WordHeadline:React.FC<{text:string;emphasis:string[];frame:number}> = ({text,emphasis,frame})=>{
  const words=text.split(" ");
  return <div style={{display:"flex",flexWrap:"wrap",columnGap:".22em",rowGap:".12em",fontFamily:"Georgia, 'Times New Roman', serif",fontWeight:900,fontSize:55,lineHeight:1.02,letterSpacing:-1.8,color:C.ink}}>
    {words.map((word,i)=>{
      const p=spring({frame:frame-i*3,fps:FPS,config:{damping:14,stiffness:115}});
      const active=emphasis.some(e=>word.toLowerCase().replace(/[^a-z0-9]/gi,"").includes(e.toLowerCase().replace(/[^a-z0-9]/gi,"")) || e.toLowerCase().includes(word.toLowerCase()));
      return <span key={i} style={{display:"inline-block",position:"relative",opacity:interpolate(frame,[i*3-2,i*3+7],[0,1],clamp),transform:`translateY(${(1-p)*22}px) rotate(${(1-p)*-2}deg)`,zIndex:1}}>
        {active&&<span style={{position:"absolute",left:-3,right:-3,bottom:3,height:".34em",background:C.yellow,zIndex:-1,transformOrigin:"left",transform:`scaleX(${interpolate(frame,[i*3+5,i*3+17],[0,1],clamp)})`}}/>}{word}
      </span>;
    })}
  </div>;
};

const GuideCharacter:React.FC<{frame:number;pose?:"point"|"wave"|"talk"}>=({frame,pose="talk"})=>{
  const bob=Math.sin(frame/7)*4;
  const arm=pose==="point"?"M55 92 Q100 72 125 40":pose==="wave"?"M55 92 Q105 30 84 18":"M55 92 L84 124";
  return <svg viewBox="0 0 160 270" width="100%" height="100%">
    <ellipse cx="78" cy="253" rx="36" ry="8" fill="#3A3026" opacity=".18"/>
    <g transform={`translate(0 ${bob})`}>
      <path d="M49 183 L42 246 M94 183 L103 246" stroke="#273D55" strokeWidth="17" strokeLinecap="round"/>
      <path d="M40 244 H56 M98 244 H115" stroke="#29251F" strokeWidth="10" strokeLinecap="round"/>
      <path d="M39 103 Q77 83 111 108 L108 192 Q77 208 39 190Z" fill={C.green} stroke="#194536" strokeWidth="3"/>
      <path d="M42 117 Q18 139 28 176" stroke="#D99E79" strokeWidth="13" fill="none" strokeLinecap="round"/>
      <path d={arm} stroke="#D99E79" strokeWidth="13" fill="none" strokeLinecap="round"/>
      <circle cx="76" cy="67" r="35" fill="#D99E79"/>
      <path d="M43 64 Q43 24 78 28 Q112 30 109 66 Q88 48 67 52Z" fill="#3A3026"/>
      <circle cx="64" cy="68" r="3" fill="#29251F"/><circle cx="88" cy="68" r="3" fill="#29251F"/>
      <path d="M67 83 Q77 91 88 82" stroke="#8C4D3A" strokeWidth="3" fill="none" strokeLinecap="round"/>
    </g>
  </svg>;
};

const IconScene:React.FC<{scene:V7Scene;frame:number}>=({scene,frame})=>{
  const pop=spring({frame:frame-8,fps:FPS,config:{damping:12,stiffness:100}});
  const shift=interpolate(frame,[0,50],[70,0],clamp);
  const common={position:"absolute" as const,background:C.white,border:`3px solid ${C.ink}`,borderRadius:18,boxShadow:"5px 6px 0 #29251F",padding:18};
  const pill=(label:string,color:string)=> <div style={{background:color,color:C.ink,border:`2px solid ${C.ink}`,borderRadius:9,padding:"10px 14px",fontSize:20,fontWeight:900,boxShadow:"3px 3px 0 #29251F"}}>{label}</div>;
  return <div style={{position:"absolute",inset:0}}>
    <div style={{position:"absolute",left:50,top:65,width:430,height:520,transform:`translateX(${shift}px) scale(${.9+pop*.1})`}}>
      <div style={{position:"absolute",inset:0,borderRadius:28,background:C.green2,border:`3px solid ${C.ink}`,transform:"rotate(-2deg)"}}/>
      {scene.kind==="neighborhood"&&<><div style={{...common,left:45,top:130,width:150,height:150,background:"#F5D6A8"}}><svg viewBox="0 0 120 100"><path d="M8 48 L60 8 L112 48 V95 H8Z" fill="#D99E79" stroke={C.ink} strokeWidth="5"/><rect x="47" y="60" width="27" height="35" fill={C.green}/></svg></div><div style={{...common,left:235,top:190,width:145}}>{pill("TETANGGA",C.yellow)}</div><div style={{position:"absolute",left:155,top:300,width:170,height:190}}><GuideCharacter frame={frame} pose="wave"/></div><svg style={{position:"absolute",left:95,top:330}} width="260" height="100"><path d="M0 10 Q130 90 250 10" stroke={C.red} strokeWidth="5" strokeDasharray="8 10" fill="none" strokeDashoffset={-frame*2}/></svg></>}
      {scene.kind==="definition"&&<><div style={{...common,left:105,top:65,width:190,textAlign:"center" as const}}>{pill("HUBUNGAN",C.yellow)}</div><svg style={{position:"absolute",left:80,top:190}} width="300" height="170"><path d="M150 0 V65 M150 65 L35 150 M150 65 L265 150" stroke={C.green} strokeWidth="8" fill="none" strokeDasharray="8 7" strokeDashoffset={-frame*2}/><circle cx="150" cy="8" r="23" fill={C.yellow} stroke={C.ink} strokeWidth="4"/><circle cx="35" cy="150" r="23" fill={C.blue} stroke={C.ink} strokeWidth="4"/><circle cx="265" cy="150" r="23" fill={C.red} stroke={C.ink} strokeWidth="4"/></svg><div style={{position:"absolute",left:15,top:390}}>{pill("HAK",C.yellow)}</div><div style={{position:"absolute",right:15,top:390}}>{pill("TANGGUNG JAWAB","#E7B6A9")}</div></>}
      {scene.kind==="scripture"&&<><div style={{...common,left:65,top:115,width:285,height:245,background:"#FFF9E9",transform:`rotate(${Math.sin(frame/20)*2}deg)`}}><div style={{fontSize:18,color:C.green,fontWeight:900}}>LANDASAN ISLAM</div><div style={{fontFamily:"Georgia",fontSize:31,textAlign:"center" as const,marginTop:30}}>وَبِالْوَالِدَيْنِ إِحْسَانًا</div><div style={{height:4,background:C.yellow,marginTop:24}}/><div style={{fontSize:16,textAlign:"center" as const,marginTop:12}}>QS. An-Nisa: 36</div></div><div style={{position:"absolute",left:165,top:370,width:150,height:170}}><GuideCharacter frame={frame} pose="point"/></div></>}
      {scene.kind==="speech"&&<><div style={{...common,left:30,top:120,width:230}}>{pill("JAGA LISAN",C.yellow)}<div style={{marginTop:16,fontSize:19,fontWeight:800}}>Ucapan membangun hubungan.</div></div><div style={{...common,right:25,top:280,width:180,background:"#F6D8D0"}}><div style={{fontSize:19,fontWeight:900,color:C.red}}>HINDARI</div><div style={{fontSize:18,marginTop:12}}>• Celaan<br/>• Gosip<br/>• Kebisingan</div></div><div style={{position:"absolute",left:145,top:370,width:130,height:160}}><GuideCharacter frame={frame} pose="talk"/></div></>}
      {scene.kind==="help"&&<><div style={{...common,left:35,top:125,width:130}}>{pill("PEDULI",C.yellow)}</div><div style={{...common,right:30,top:250,width:155,background:"#D9E8EE"}}>{pill("MENOLONG",C.blue)}</div><svg style={{position:"absolute",left:80,top:230}} width="270" height="170"><path d="M10 10 Q135 130 250 10" stroke={C.red} strokeWidth="8" fill="none" strokeDasharray="10 9" strokeDashoffset={-frame*3}/><path d="M240 0 L260 10 L243 28" fill="none" stroke={C.red} strokeWidth="7"/></svg><div style={{position:"absolute",left:140,top:365,width:145,height:170}}><GuideCharacter frame={frame} pose="point"/></div></>}
      {scene.kind==="privacy"&&<><div style={{...common,left:90,top:90,width:230,textAlign:"center" as const}}><div style={{fontSize:28,fontWeight:900}}>PRIVASI</div><svg viewBox="0 0 160 160" width="140"><path d="M80 10 L135 35 V80 Q130 125 80 148 Q30 125 25 80 V35Z" fill={C.green2} stroke={C.green} strokeWidth="8"/><rect x="55" y="65" width="50" height="45" rx="8" fill={C.yellow} stroke={C.ink} strokeWidth="5"/><path d="M65 65 V52 Q65 30 80 30 Q95 30 95 52 V65" stroke={C.ink} strokeWidth="7" fill="none"/></svg></div><div style={{...common,left:40,top:365,width:150,background:"#F6D8D0"}}>{pill("JANGAN MENGINTIP",C.red)}</div><div style={{position:"absolute",right:35,top:360,width:120,height:170}}><GuideCharacter frame={frame} pose="point"/></div></>}
      {scene.kind==="safety"&&<><div style={{...common,left:115,top:90,width:210,textAlign:"center" as const}}><svg viewBox="0 0 180 190" width="170"><path d="M90 8 L160 40 V95 Q150 150 90 180 Q30 150 20 95 V40Z" fill={C.green2} stroke={C.green} strokeWidth="9"/><path d="M52 92 L78 118 L130 62" stroke={C.green} strokeWidth="12" fill="none" strokeLinecap="round"/></svg><div style={{fontSize:25,fontWeight:900}}>RASA AMAN</div></div><div style={{position:"absolute",left:145,top:365,width:135,height:170}}><GuideCharacter frame={frame} pose="wave"/></div></>}
      {scene.kind==="kindness"&&<><div style={{...common,left:30,top:120,width:160}}>{pill("SENYUM",C.yellow)}</div><div style={{...common,right:25,top:235,width:165,background:"#D9E8EE"}}>{pill("BERBAGI",C.blue)}</div><svg style={{position:"absolute",left:75,top:260}} width="300" height="150"><path d="M0 70 Q145 -30 285 70" stroke={C.red} strokeWidth="7" fill="none" strokeDasharray="10 9" strokeDashoffset={-frame*2}/><path d="M260 50 L285 70 L255 83" stroke={C.red} strokeWidth="7" fill="none"/></svg><div style={{position:"absolute",left:145,top:360,width:140,height:175}}><GuideCharacter frame={frame} pose="wave"/></div></>}
      {scene.kind==="respect"&&<><div style={{...common,left:45,top:110,width:335,textAlign:"center" as const}}><div style={{fontSize:25,fontWeight:900}}>BERBEDA</div><div style={{display:"flex",justifyContent:"center",gap:12,marginTop:22}}>{[C.green,C.yellow,C.blue,C.red].map((col,i)=><div key={i} style={{width:48,height:90,borderRadius:25,background:col,border:`3px solid ${C.ink}`,transform:`translateY(${Math.sin(frame/7+i)*8}px)`}}/>)}</div><div style={{fontSize:25,fontWeight:900,marginTop:18}}>TETAP SETARA</div></div><div style={{position:"absolute",left:155,top:365,width:140,height:170}}><GuideCharacter frame={frame} pose="point"/></div></>}
      {scene.kind==="closing"&&<><div style={{...common,left:50,top:100,width:330,textAlign:"center" as const,background:C.green,color:C.white}}><div style={{fontFamily:"Georgia",fontSize:35,fontWeight:900}}>RUKUN DIMULAI DARI KITA</div><div style={{fontSize:18,marginTop:18,color:C.yellow}}>JAGA • PEDULI • HORMATI</div></div><div style={{position:"absolute",left:150,top:350,width:145,height:175}}><GuideCharacter frame={frame} pose="wave"/></div></>}
    </div>
    <div style={{position:"absolute",right:38,top:145,width:390,height:300}}>
      <div style={{fontSize:18,fontWeight:900,color:C.green,letterSpacing:2,marginBottom:18}}>VISUAL EXPLAINER / {scene.chapter}</div>
      <div style={{fontFamily:"Georgia",fontSize:34,fontWeight:900,lineHeight:1.12,color:C.ink}}>{scene.subtitle}</div>
      <div style={{height:7,width:100,background:C.yellow,marginTop:25,transformOrigin:"left",transform:`scaleX(${interpolate(frame,[15,45],[0,1],clamp)})`}}/>
    </div>
    <div style={{position:"absolute",right:48,bottom:245,width:380,display:"flex",flexWrap:"wrap",gap:12,justifyContent:"flex-start"}}>
      {scene.emphasis.slice(0,3).map((e,i)=><div key={e} style={{background:i===0?C.yellow:C.white,border:`2px solid ${C.ink}`,borderRadius:8,padding:"10px 15px",fontSize:17,fontWeight:900,boxShadow:"3px 3px 0 #29251F",opacity:interpolate(frame,[25+i*6,38+i*6],[0,1],clamp),transform:`translateY(${interpolate(frame,[25+i*6,38+i*6],[18,0],clamp)}px)`}}>{e}</div>)}
    </div>
  </div>;
};

const EditorialScene:React.FC<{scene:V7Scene;index:number}>=({scene,index})=>{
 const frame=useCurrentFrame();
 const intro=spring({frame,fps:FPS,config:{damping:16,stiffness:90}});
 const titleFrame=Math.max(0,frame-8);
 return <AbsoluteFill style={{background:C.paper,color:C.ink,fontFamily:"Arial, sans-serif",overflow:"hidden"}}>
   <div style={{position:"absolute",inset:0,opacity:.17,backgroundImage:"radial-gradient(#9C8B6D 1px, transparent 1px)",backgroundSize:"22px 22px"}}/>
   <div style={{position:"absolute",top:35,left:50,right:50,display:"flex",justifyContent:"space-between",alignItems:"center",zIndex:4}}>
    <div style={{fontSize:15,fontWeight:900,letterSpacing:3}}>ORION CREATIVE / EXPLAINER SERIES</div>
    <div style={{display:"flex",alignItems:"center",gap:10}}><div style={{background:index%3===0?C.red:index%3===1?C.blue:C.green,color:C.white,width:34,height:34,borderRadius:20,display:"grid",placeItems:"center",fontWeight:900}}>{index+1}</div><div style={{fontSize:14,fontWeight:900,letterSpacing:2}}>10 CHAPTERS</div></div>
   </div>
   <div style={{position:"absolute",top:105,left:55,right:55,height:5,background:"#29251F22",borderRadius:5,zIndex:4}}><div style={{height:"100%",width:`${frame/(FRAMES-1)*100}%`,background:C.green,borderRadius:5}}/></div>
   <div style={{position:"absolute",left:55,right:55,top:175,opacity:interpolate(frame,[0,12],[0,1],clamp),transform:`translateY(${(1-intro)*24}px)`}}>
    <div style={{fontSize:17,fontWeight:900,letterSpacing:3,color:C.green,marginBottom:20}}>{scene.chapter}</div>
    <WordHeadline text={scene.title} emphasis={scene.emphasis} frame={titleFrame}/>
   </div>
   <div style={{position:"absolute",top:650,left:0,right:0,height:700}}><IconScene scene={scene} frame={frame}/></div>
   <div style={{position:"absolute",left:55,bottom:58,fontSize:15,fontWeight:900,letterSpacing:2,color:C.muted}}>ORION V8.2 / EDITORIAL MOTION SYSTEM</div>
   <div style={{position:"absolute",right:55,bottom:52,fontSize:15,fontWeight:900,color:C.green}}>{String(index+1).padStart(2,"0")} — 10</div>
 </AbsoluteFill>;
};

export const V8EditorialBenchmark:React.FC=()=> <AbsoluteFill>{v7Project.scenes.map((scene,index)=><Sequence key={scene.id} from={index*FRAMES} durationInFrames={FRAMES}><EditorialScene scene={scene} index={index}/></Sequence>)}</AbsoluteFill>;
export const V8EditorialMetadata={id:"ORION-V8-EDITORIAL-MOTION",durationInFrames:v7Project.scenes.length*FRAMES,fps:FPS,width:1080,height:1920};
export const V8EditorialRegistration:React.FC=()=> <Composition id={V8EditorialMetadata.id} component={V8EditorialBenchmark} durationInFrames={V8EditorialMetadata.durationInFrames} fps={FPS} width={1080} height={1920}/>;
