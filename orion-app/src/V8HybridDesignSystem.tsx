import React from "react";
import {AbsoluteFill, Audio, Composition, Sequence, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {v7Project, type V7Scene} from "./v7Project";

const FPS=30;
const T={paper:"#F4EBD8",ink:"#29251F",green:"#245B49",mint:"#DDE9D8",yellow:"#F2C84B",coral:"#C6533E",blue:"#477D91",muted:"#776F61",white:"#FFFCF5"};
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};

const Person:React.FC<{frame:number;color?:string;pose?: "talk"|"point"|"offer"|"wave";scale?:number}> = ({frame,color=T.green,pose="talk",scale=1})=>{
 const bob=Math.sin(frame/8)*5;
 const arm=pose==="point"?"M78 112 Q125 82 155 48":pose==="offer"?"M78 112 Q125 145 155 110":pose==="wave"?"M78 112 Q125 42 105 15":"M78 112 L100 155";
 return <svg viewBox="0 0 210 310" width="100%" height="100%">
  <ellipse cx="103" cy="294" rx="48" ry="10" fill={T.ink} opacity=".15"/>
  <g transform={`translate(0 ${bob}) scale(${scale})`}>
   <path d="M75 205 L65 282 M130 205 L142 282" stroke="#34465A" strokeWidth="22" strokeLinecap="round"/>
   <path d="M51 282 H77 M132 282 H159" stroke={T.ink} strokeWidth="13" strokeLinecap="round"/>
   <path d="M55 112 Q102 85 151 115 L151 216 Q101 238 55 216Z" fill={color} stroke={T.ink} strokeWidth="4"/>
   <path d="M62 130 Q28 160 43 205" stroke="#D99E79" strokeWidth="16" fill="none" strokeLinecap="round"/>
   <path d={arm} stroke="#D99E79" strokeWidth="16" fill="none" strokeLinecap="round"/>
   <circle cx="104" cy="70" r="43" fill="#D99E79" stroke={T.ink} strokeWidth="3"/>
   <path d="M62 66 Q61 19 105 23 Q151 23 147 69 Q119 44 87 51Z" fill="#49382D"/>
   <circle cx="88" cy="74" r="4" fill={T.ink}/><circle cx="120" cy="74" r="4" fill={T.ink}/>
   <path d="M91 93 Q104 104 119 92" stroke="#8C4D3A" strokeWidth="4" fill="none" strokeLinecap="round"/>
  </g>
 </svg>;
};

const Arrow:React.FC<{frame:number;left?:number;top?:number;color?:string}> = ({frame,left=0,top=0,color=T.coral})=><svg style={{position:"absolute",left,top}} width="300" height="150" viewBox="0 0 300 150"><path d="M12 110 Q130 0 265 72" stroke={color} strokeWidth="8" strokeDasharray="12 12" strokeDashoffset={-frame*2} fill="none" strokeLinecap="round"/><path d="M239 42 L270 74 L228 91" stroke={color} strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>;

const Highlight:React.FC<{children:React.ReactNode;frame:number;color?:string}> = ({children,frame,color=T.yellow})=><span style={{position:"relative",display:"inline-block",zIndex:1}}><span style={{position:"absolute",left:-5,right:-5,bottom:3,height:"35%",background:color,transformOrigin:"left",transform:`scaleX(${interpolate(frame,[12,34],[0,1],clamp)})`,zIndex:-1}}/>{children}</span>;

const VisualMetaphor:React.FC<{scene:V7Scene;frame:number;variant:number;durationInFrames:number}> = ({scene,frame,variant,durationInFrames})=>{
 const drift=interpolate(frame,[0,durationInFrames],[50,-20],clamp);
 const card={position:"absolute" as const,background:T.white,border:`3px solid ${T.ink}`,borderRadius:22,boxShadow:"7px 8px 0 #29251F",padding:22};
 if(scene.kind==="scripture") return <div style={{position:"absolute",inset:0,display:"grid",placeItems:"center"}}><div style={{...card,width:560,height:420,transform:`rotate(${Math.sin(frame/22)*1.5}deg) translateY(${drift*.2}px)`,textAlign:"center"}}><div style={{fontSize:22,fontWeight:900,color:T.green,letterSpacing:3}}>LANDASAN ISLAM</div><div style={{fontSize:58,fontFamily:"Georgia",marginTop:65,direction:"rtl"}}>وَبِالْوَالِدَيْنِ إِحْسَانًا</div><div style={{height:8,width:180,background:T.yellow,margin:"42px auto 18px"}}/><div style={{fontSize:22,fontWeight:800}}>QS. An-Nisa: 36</div></div><div style={{position:"absolute",right:75,bottom:0,width:180,height:300}}><Person frame={frame} pose="point"/></div></div>;
 if(scene.kind==="privacy"||scene.kind==="safety") return <div style={{position:"absolute",inset:0,display:"grid",placeItems:"center"}}><div style={{width:390,height:420,borderRadius:190,background:T.mint,border:`4px solid ${T.ink}`,display:"grid",placeItems:"center",transform:`scale(${.96+Math.sin(frame/15)*.025})`}}><svg viewBox="0 0 240 260" width="250"><path d="M120 12 L210 55 V130 Q198 205 120 245 Q42 205 30 130 V55Z" fill={T.green} stroke={T.ink} strokeWidth="8"/>{scene.kind==="privacy"?<><rect x="78" y="115" width="84" height="75" rx="12" fill={T.yellow} stroke={T.ink} strokeWidth="7"/><path d="M91 115 V90 Q91 52 120 52 Q149 52 149 90 V115" stroke={T.white} strokeWidth="12" fill="none"/></>:<path d="M72 130 L105 164 L174 90" stroke={T.white} strokeWidth="16" fill="none" strokeLinecap="round"/>}</svg></div><div style={{position:"absolute",right:40,bottom:10,width:180,height:280}}><Person frame={frame} pose="wave" color={T.blue}/></div></div>;
 if(scene.kind==="help"||scene.kind==="kindness") return <div style={{position:"absolute",inset:0}}><div style={{position:"absolute",left:40,bottom:0,width:230,height:330}}><Person frame={frame} pose="offer" color={T.green}/></div><div style={{position:"absolute",right:40,bottom:0,width:230,height:330}}><Person frame={frame+9} pose="offer" color={T.coral}/></div><div style={{...card,left:230,top:130,width:280,textAlign:"center",transform:`translateY(${Math.sin(frame/8)*12}px) rotate(-3deg)`}}><div style={{fontSize:38,fontWeight:900,color:T.green}}>{scene.kind==="help"?"ULURAN TANGAN":"KEBAIKAN KECIL"}</div><div style={{fontSize:18,marginTop:12}}>Perhatian yang terasa nyata</div></div><Arrow frame={frame} left={190} top={310}/></div>;
 if(scene.kind==="respect") return <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",gap:18}}>{[T.green,T.yellow,T.blue,T.coral].map((color,i)=><div key={color} style={{width:112,height:270,border:`3px solid ${T.ink}`,borderRadius:70,background:color,transform:`translateY(${Math.sin(frame/9+i)*22}px) rotate(${(i-1.5)*3}deg)`,display:"grid",placeItems:"center"}}><div style={{width:64,height:64,borderRadius:50,background:"#D99E79",border:`3px solid ${T.ink}`}}/><div style={{width:78,height:105,borderRadius:"40px 40px 18px 18px",background:T.white,border:`3px solid ${T.ink}`}}/></div>)}</div>;
 if(scene.kind==="closing") return <div style={{position:"absolute",inset:0,display:"grid",placeItems:"center"}}><div style={{...card,width:600,textAlign:"center",background:T.green,color:T.white,transform:`scale(${.96+spring({frame,fps:FPS,config:{damping:14}})*.04})`}}><div style={{fontFamily:"Georgia",fontSize:54,fontWeight:900,lineHeight:1.05}}>RUKUN DIMULAI DARI KITA</div><div style={{marginTop:28,fontSize:22,color:T.yellow,letterSpacing:3}}>JAGA • PEDULI • HORMATI</div></div><div style={{position:"absolute",right:70,bottom:0,width:180,height:280}}><Person frame={frame} pose="wave"/></div></div>;
 if(variant%3===0) return <div style={{position:"absolute",inset:0}}><div style={{...card,left:55,top:80,width:300,height:300,background:"#F5D6A8",transform:"rotate(-4deg)"}}><div style={{fontSize:24,fontWeight:900}}>LINGKUNGAN</div><svg viewBox="0 0 230 180" width="100%"><path d="M20 90 L115 15 L210 90 V170 H20Z" fill={T.coral} stroke={T.ink} strokeWidth="7"/><rect x="90" y="105" width="50" height="65" fill={T.green}/></svg></div><div style={{position:"absolute",right:65,bottom:0,width:230,height:340}}><Person frame={frame} pose="wave"/></div><Arrow frame={frame} left={260} top={310}/></div>;
 if(variant%3===1) return <div style={{position:"absolute",inset:0,display:"grid",placeItems:"center"}}><div style={{...card,width:520,textAlign:"center",transform:`rotate(${Math.sin(frame/24)*2}deg)`}}><div style={{fontSize:24,fontWeight:900,color:T.green}}>HUBUNGAN BERTETANGGA</div><div style={{display:"flex",justifyContent:"space-around",alignItems:"center",marginTop:40}}>{["HAK","PEDULI","HORMAT"].map((x,i)=><div key={x} style={{width:120,height:120,borderRadius:60,background:[T.yellow,T.mint,"#F4C8B9"][i],border:`3px solid ${T.ink}`,display:"grid",placeItems:"center",fontSize:20,fontWeight:900,transform:`translateY(${Math.sin(frame/8+i)*9}px)`}}>{x}</div>)}</div></div></div>;
 return <div style={{position:"absolute",inset:0}}><div style={{position:"absolute",left:35,bottom:0,width:230,height:330}}><Person frame={frame} pose="point"/></div><div style={{...card,right:50,top:100,width:340,transform:`translateY(${drift*.2}px)`}}><div style={{fontSize:22,color:T.green,fontWeight:900}}>INGAT INI</div><div style={{fontFamily:"Georgia",fontSize:40,fontWeight:900,marginTop:16}}>Hak dan tanggung jawab berjalan bersama.</div><div style={{height:8,background:T.yellow,marginTop:24,width:170}}/></div><Arrow frame={frame} left={250} top={330}/></div>;
};

const HybridScene:React.FC<{scene:V7Scene;index:number;durationInFrames:number}> = ({scene,index,durationInFrames})=>{
 const frame=useCurrentFrame();
 const intro=spring({frame,fps:FPS,config:{damping:16,stiffness:90}});
 const layout=index%4;
 const titleWords=scene.title.split(" ");
 return <AbsoluteFill style={{background:T.paper,color:T.ink,overflow:"hidden",fontFamily:"Arial, sans-serif"}}>
  <div style={{position:"absolute",inset:0,opacity:.16,backgroundImage:"radial-gradient(#9C8B6D 1px, transparent 1px)",backgroundSize:"24px 24px"}}/>
  <div style={{position:"absolute",top:42,left:54,right:54,display:"flex",justifyContent:"space-between",fontSize:15,fontWeight:900,letterSpacing:3}}><span>ORION CREATIVE / HYBRID EXPLAINER</span><span>{String(index+1).padStart(2,"0")} / {v7Project.scenes.length}</span></div>
  <div style={{position:"absolute",top:90,left:54,right:54,height:6,background:"#29251F22",borderRadius:5}}><div style={{height:"100%",width:`${frame/Math.max(1,durationInFrames-1)*100}%`,background:T.green,borderRadius:5}}/></div>
  <div style={{position:"absolute",left:54,right:54,top:145,opacity:interpolate(frame,[0,14],[0,1],clamp),transform:`translateY(${(1-intro)*30}px)`}}>
   <div style={{fontSize:18,color:T.green,fontWeight:900,letterSpacing:4,marginBottom:18}}>{scene.chapter}</div>
   <div style={{fontFamily:"Georgia, serif",fontSize:layout===1?58:66,fontWeight:900,lineHeight:1.02,letterSpacing:-2,display:"flex",flexWrap:"wrap",gap:"0 .22em"}}>{titleWords.map((word,i)=><span key={i} style={{display:"inline-block",opacity:interpolate(frame,[i*4,i*4+9],[0,1],clamp),transform:`translateY(${interpolate(frame,[i*4,i*4+12],[24,0],clamp)}px)`}}>{scene.emphasis.some(e=>e.toLowerCase().includes(word.toLowerCase())||word.toLowerCase().includes(e.toLowerCase()))?<Highlight frame={frame}>{word}</Highlight>:word}</span>)}</div>
  </div>
  <div style={{position:"absolute",left:0,right:0,top:layout===2?760:700,height:700}}><VisualMetaphor scene={scene} frame={frame} variant={index} durationInFrames={durationInFrames}/></div>
  <div style={{position:"absolute",left:54,right:54,bottom:92,display:"flex",alignItems:"flex-end",gap:22}}>
   <div style={{width:12,height:104,background:scene.accent||T.yellow,borderRadius:8,flexShrink:0}}/>
   <div style={{fontSize:27,fontWeight:700,lineHeight:1.22,maxWidth:850,opacity:interpolate(frame,[28,48],[0,1],clamp),transform:`translateY(${interpolate(frame,[28,48],[22,0],clamp)}px)`}}>{scene.subtitle}</div>
  </div>
  <div style={{position:"absolute",bottom:34,left:54,right:54,display:"flex",justifyContent:"space-between",fontSize:13,fontWeight:900,letterSpacing:2,color:T.muted}}><span>STORY • MOTION • MEANING</span><span>{scene.chapter}</span></div>
 </AbsoluteFill>;
};

export const V8HybridDesignSystem:React.FC=()=> <AbsoluteFill>
 {v7Project.scenes.map((scene,index)=><Sequence key={scene.id} from={scene.start*FPS} durationInFrames={Math.round(scene.duration*FPS)}><HybridScene scene={scene} index={index} durationInFrames={Math.round(scene.duration*FPS)}/></Sequence>)}
 {v7Project.voiceoverSrc?<Audio src={staticFile(v7Project.voiceoverSrc)} volume={1}/>:null}
 {v7Project.musicSrc?<Audio src={staticFile(v7Project.musicSrc)} volume={0.13}/>:null}
</AbsoluteFill>;
export const V8HybridMetadata={id:"ORION-V8-3-HYBRID-DESIGN",durationInFrames:Math.round(v7Project.durationSeconds*FPS),fps:FPS,width:1080,height:1920};
export const V8HybridRegistration:React.FC=()=> <Composition id={V8HybridMetadata.id} component={V8HybridDesignSystem} durationInFrames={V8HybridMetadata.durationInFrames} fps={FPS} width={V8HybridMetadata.width} height={V8HybridMetadata.height}/>;
