import React from "react";
import {AbsoluteFill,Audio,Composition,Sequence,interpolate,spring,staticFile,useCurrentFrame} from "remotion";
import {v7Project,type V7Scene} from "./v7Project";
const FPS=30;
const K={navy:"#101F49",navy2:"#172B5B",orange:"#F28A55",cyan:"#55C7E8",yellow:"#FFD166",white:"#F8FAFF",muted:"#A9B8D5",ink:"#14213D",green:"#52B788",red:"#F07167"};
const cl={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
const pop=(f:number,d=0)=>spring({frame:Math.max(0,f-d),fps:FPS,config:{damping:15,stiffness:120,mass:.75}});
const fade=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],cl);
const Backdrop:React.FC<{frame:number}>=({frame})=><AbsoluteFill style={{background:"radial-gradient(circle at 50% 35%, #1D3970 0%, #142858 48%, #0C1738 100%)"}}>
<svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{position:"absolute",inset:0,opacity:.18}}>{Array.from({length:17},(_,i)=><path key={"v"+i} d={"M"+(i*70)+" 0 V1920"} stroke="#7BA5E8"/>)}{Array.from({length:28},(_,i)=><path key={"h"+i} d={"M0 "+(i*70)+" H1080"} stroke="#7BA5E8"/>)}</svg>
{Array.from({length:18},(_,i)=>{const x=(i*173+Math.sin(frame*.018+i)*28)%1080;const y=(i*239+frame*(.35+(i%3)*.12))%1920;const r=5+(i%4)*4;return <div key={i} style={{position:"absolute",left:x,top:y,width:r*2,height:r*2,borderRadius:99,background:i%3===0?K.cyan:"#7897C9",opacity:.2,transform:"translate(-50%,-50%)"}}/>;})}
</AbsoluteFill>;
const Tag:React.FC<{children:React.ReactNode;color?:string}>=({children,color=K.orange})=><span style={{display:"inline-block",background:color,color:K.navy,borderRadius:30,padding:"7px 17px",fontSize:17,fontWeight:900,letterSpacing:2}}>{children}</span>;
const Portrait:React.FC<{frame:number;pose:"talk"|"point"|"offer"|"wave"|"listen"|"protect";color?:string}>=({frame,pose,color=K.orange})=>{
const bob=Math.sin(frame*.12)*7;
const arm=pose==="point"?"M65 125 Q100 78 137 73":pose==="wave"?"M65 125 Q88 52 120 36":pose==="offer"?"M65 125 Q103 142 147 112":pose==="listen"?"M65 125 Q42 104 50 78":pose==="protect"?"M65 125 Q48 92 65 72":"M65 125 Q45 145 58 160";
const arm2=pose==="offer"?"M145 125 Q178 143 196 119":pose==="protect"?"M145 125 Q174 94 166 72":"M145 125 Q170 145 164 160";
return <svg viewBox="0 0 220 340" width="100%" height="100%" style={{overflow:"visible"}}><ellipse cx="110" cy="322" rx="48" ry="9" fill="#020817" opacity=".55"/><g transform={"translate(0 "+bob+")"}><path d="M83 220 L77 289 M137 220 L143 289" stroke="#D5E1F5" strokeWidth="22" strokeLinecap="round"/><path d="M60 292 H91 M129 292 H160" stroke="#0A132B" strokeWidth="13" strokeLinecap="round"/><path d="M59 122 Q110 98 161 122 L157 224 Q110 243 63 224Z" fill={color} stroke="#0A132B" strokeWidth="4"/><path d={arm} stroke="#D9A17F" strokeWidth="17" fill="none" strokeLinecap="round"/><path d={arm2} stroke="#D9A17F" strokeWidth="17" fill="none" strokeLinecap="round"/><circle cx="110" cy="76" r="45" fill="#D9A17F" stroke="#0A132B" strokeWidth="4"/><path d="M66 72 Q60 19 111 20 Q160 20 155 74 Q132 43 94 51Z" fill="#352D2C"/><circle cx="94" cy="79" r="4.5" fill="#18233D"/><circle cx="126" cy="79" r="4.5" fill="#18233D"/><path d="M96 99 Q110 109 125 98" stroke="#8C4D3A" strokeWidth="4" fill="none" strokeLinecap="round"/></g></svg>;
};
const Card:React.FC<{frame:number;title:string;detail?:string;type?:"file"|"text"|"audio"|"message"|"check";accent?:string;width?:number}>=({frame,title,detail,type="text",accent=K.orange,width=650})=>{
const p=pop(frame,5);const icons={file:"PNG",text:"TXT",audio:"MP3",message:"CHAT",check:"✓"};
return <div style={{width,width,boxSizing:"border-box",padding:"19px 22px",borderRadius:24,background:K.white,color:K.ink,boxShadow:"0 14px 32px #050D25AA",borderLeft:"9px solid "+accent,opacity:p,transform:"translateY("+(1-p)*55+"px) scale(" +(.96+p*.04)+")",display:"flex",alignItems:"center",gap:18}}><div style={{width:70,height:62,borderRadius:15,background:accent,display:"grid",placeItems:"center",fontSize:18,fontWeight:1000,color:K.navy,flexShrink:0}}>{icons[type]}</div><div style={{minWidth:0,flex:1}}><div style={{fontSize:27,fontWeight:900,lineHeight:1.1}}>{title}</div>{detail?<div style={{fontSize:18,color:"#5C6983",marginTop:7,lineHeight:1.25}}>{detail}</div>:null}</div></div>;
};
const SceneCards:React.FC<{scene:V7Scene;frame:number}>=({scene,frame})=>{
const c=(title:string,detail:string,type:"file"|"text"|"audio"|"message"|"check"="text",accent=K.orange)=><Card frame={frame} title={title} detail={detail} type={type} accent={accent}/>;
switch(scene.kind){
case "neighborhood":return <><div style={{position:"absolute",left:90,top:80}}>{c("LINGKUNGAN KITA","Setiap rumah saling berdekatan","file",K.cyan)}</div><div style={{position:"absolute",left:140,top:330}}>{c("HIDUP BERSAMA","Kehidupan saling memengaruhi","check",K.yellow)}</div></>;
case "definition":return <><div style={{position:"absolute",left:85,top:90}}>{c("HAK TETANGGA","Ada hak yang harus dijaga","file",K.cyan)}</div><div style={{position:"absolute",left:180,top:310}}>{c("KEWAJIBAN","Ada tanggung jawab bersama","check",K.yellow)}</div><div style={{position:"absolute",left:85,top:530}}>{c("KEPEDULIAN","Saling menyapa dan membantu","text",K.green)}</div></>;
case "scripture":return <><div style={{position:"absolute",left:90,top:110}}>{c("QS. AN-NISA: 36","Berbuat baik kepada tetangga dekat maupun jauh","file",K.yellow)}</div><div style={{position:"absolute",left:125,top:360}}><Card frame={frame+22} title="LANDASAN ADAB" detail="Kebaikan kepada tetangga bagian dari tuntunan agama" type="check" accent={K.green}/></div></>;
case "speech":return <><div style={{position:"absolute",left:110,top:100}}>{c("JANGAN MENCELA","Ucapan dapat melukai perasaan","message",K.red)}</div><div style={{position:"absolute",left:175,top:360}}>{c("JAGA KETENANGAN","Hindari gaduh dan mengganggu","check",K.yellow)}</div></>;
case "help":case "kindness":return <><div style={{position:"absolute",left:95,top:80}}>{c("PEDULI","Perhatikan saat tetangga kesulitan","message",K.cyan)}</div><div style={{position:"absolute",left:170,top:340}}>{c("HADIR MEMBANTU","Berbagi sesuai kemampuan","check",K.green)}</div></>;
case "privacy":return <><div style={{position:"absolute",left:110,top:110}}>{c("JAGA PRIVASI","Hormati ruang pribadi tetangga","file",K.cyan)}</div><div style={{position:"absolute",left:175,top:380}}>{c("JANGAN MENGINTIP","Jangan sebarkan cerita pribadi","check",K.red)}</div></>;
case "safety":return <><div style={{position:"absolute",left:110,top:100}}>{c("HAK MERASA AMAN","Bebas dari gangguan dan kebisingan","file",K.cyan)}</div><div style={{position:"absolute",left:160,top:370}}>{c("LINGKUNGAN TENANG","Kita ikut menjaganya","check",K.green)}</div></>;
case "respect":return <><div style={{position:"absolute",left:100,top:100}}>{c("BERBEDA LATAR","Setiap orang punya keadaan berbeda","file",K.cyan)}</div><div style={{position:"absolute",left:170,top:370}}>{c("TETAP SETARA","Hormati tanpa merendahkan","check",K.yellow)}</div></>;
default:return <><div style={{position:"absolute",left:90,top:100}}>{c("JAGA HAK TETANGGA","Jangan mengganggu. Hadirkan kebaikan.","check",K.yellow)}</div></>;
}
};
const SceneVisual:React.FC<{scene:V7Scene;frame:number}>=({scene,frame})=>{
const pose=scene.kind==="speech"?"talk":scene.kind==="help"||scene.kind==="kindness"?"offer":scene.kind==="privacy"||scene.kind==="safety"?"protect":scene.kind==="closing"?"wave":scene.kind==="definition"?"point":"listen";
return <AbsoluteFill>
<div style={{position:"absolute",top:65,left:55,right:55,display:"flex",alignItems:"center",justifyContent:"space-between"}}><Tag>ORION • MOTION STORY</Tag><div style={{fontSize:17,fontWeight:900,color:K.muted,letterSpacing:3}}>ADAB BERTETANGGA</div></div>
<div style={{position:"absolute",top:190,left:58,right:58,color:K.white}}><div style={{fontSize:20,fontWeight:900,letterSpacing:5,color:K.cyan,marginBottom:18}}>{scene.chapter}</div><div style={{fontSize:scene.title.length>27?55:68,fontWeight:1000,lineHeight:1.03,letterSpacing:-1.8,maxWidth:940}}>{scene.title.split(" ").map((word,i)=>{const p=fade(frame,i*4,i*4+9);const hi=scene.emphasis.some(e=>e.toLowerCase().includes(word.toLowerCase()));return <span key={i} style={{display:"inline-block",marginRight:14,color:hi?K.orange:K.white,transform:"translateY("+(1-p)*26+"px)",opacity:p}}>{word}</span>})}</div></div>
<div style={{position:"absolute",top:590,left:0,right:0,height:760}}><div style={{position:"absolute",left:35,top:150,width:250,height:390,filter:"drop-shadow(12px 10px 0 #F28A55)"}}><Portrait frame={frame} pose={pose as "talk"|"point"|"offer"|"wave"|"listen"|"protect"}/></div><SceneCards scene={scene} frame={frame}/></div>
<div style={{position:"absolute",left:55,right:55,bottom:115,padding:"18px 23px",borderRadius:22,background:"#08132FE8",border:"1px solid #FFFFFF22",color:K.white,fontSize:27,fontWeight:700,lineHeight:1.25,textAlign:"center"}}>{scene.subtitle}</div>
<div style={{position:"absolute",left:0,bottom:48,height:7,width={Math.min(100,frame/Math.max(1,scene.duration*FPS)*100)}+"%",background:K.orange}}/>
</AbsoluteFill>;
};
const ClaudeScene:React.FC<{scene:V7Scene}>=({scene})=>{const frame=useCurrentFrame();const zoom=1+Math.sin(frame*.035)*.012;return <AbsoluteFill style={{overflow:"hidden"}}><Backdrop frame={frame}/><div style={{position:"absolute",inset:0,transform:"scale("+zoom+")"}}><SceneVisual scene={scene} frame={frame}/></div></AbsoluteFill>};
const AccentTransition:React.FC<{index:number}>=({index})=>{const f=useCurrentFrame();const x=interpolate(f,[0,7,16,24],[-180,40,1080,1320],cl);const color=index%2===0?K.orange:K.cyan;return <AbsoluteFill style={{zIndex:90,pointerEvents:"none",overflow:"hidden"}}><div style={{position:"absolute",left:x,top:-80,width:42,height:2100,background:color,borderRadius:50,transform:"rotate(12deg)",boxShadow:"0 0 0 5px #FFFFFF33"}}/></AbsoluteFill>};
export const V87ClaudeInspired:React.FC=()=> <AbsoluteFill>
{v7Project.scenes.map((scene,index)=><Sequence key={scene.id} from={scene.start*FPS} durationInFrames={Math.round(scene.duration*FPS)}><ClaudeScene scene={scene}/></Sequence>)}
{v7Project.scenes.slice(1).map((scene,index)=><Sequence key={"transition-"+scene.id} from={Math.max(0,scene.start*FPS-12)} durationInFrames={24}><AccentTransition index={index}/></Sequence>)}
{v7Project.voiceoverSrc?<Audio src={staticFile(v7Project.voiceoverSrc)} volume={1}/>:null}
{v7Project.musicSrc?<Audio src={staticFile(v7Project.musicSrc)} volume={.1}/>:null}
</AbsoluteFill>;
export const V87Meta={id:"ORION-V8-7-CLAUDE-INSPIRED-MOTION",durationInFrames:Math.round(v7Project.durationSeconds*FPS),fps:FPS,width:1080,height:1920};
export const V87Registration:React.FC=()=> <Composition id={V87Meta.id} component={V87ClaudeInspired} durationInFrames={V87Meta.durationInFrames} fps={FPS} width={V87Meta.width} height={V87Meta.height}/>;
