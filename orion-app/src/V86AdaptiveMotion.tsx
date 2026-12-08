import React from "react";
import {
  AbsoluteFill, Audio, Composition, Sequence, interpolate, spring,
  staticFile, useCurrentFrame,
} from "remotion";
import {v7Project, type V7Scene} from "./v7Project";

const FPS=30;
const C={ink:"#29251F",paper:"#F5EBDD",green:"#245B49",yellow:"#F2C84B",coral:"#D96B55",blue:"#4B8FA3",lav:"#B7A4DC",white:"#FFFCF5",skin:"#D99E79"};
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
const ease=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],clamp);
const pop=(f:number,delay=0)=>spring({frame:Math.max(0,f-delay),fps:FPS,config:{damping:13,stiffness:115,mass:.7}});

type PuppetProps={frame:number;pose:"walk"|"talk"|"point"|"offer"|"wave"|"listen"|"protect"|"receive"|"celebrate";color?:string;flip?:boolean};
const Puppet:React.FC<PuppetProps>=({frame,pose,color=C.green,flip=false})=>{
 const step=Math.sin(frame*.24);
 const bob=Math.sin(frame*.12)*5;
 const reach=ease(frame,22,42);
 const swing=Math.sin(frame*.28);
 const lift= Math.sin(frame*.2)*12;
 const leftArm=pose==="point"?"M73 126 Q102 90 128 76":pose==="offer"?`M73 126 Q105 ${142-reach*32+swing*5} ${142+reach*25} ${122+lift*.25}`:pose==="receive"?`M73 126 Q48 ${85+lift} 80 76` :pose==="celebrate"?`M73 126 Q48 ${70+lift} 55 48`:pose==="wave"?`M73 126 Q${95+swing*12} ${58+lift} ${111+swing*10} 34`:pose==="listen"?"M73 126 Q49 108 56 82":pose==="protect"?"M73 126 Q50 100 60 75":pose==="talk"?`M73 126 Q${48+swing*9} ${145+lift} 58 164`:pose==="walk"?`M73 126 Q${48-step*18} ${145+step*10} ${58-step*14} 164`:"M73 126 Q50 145 58 164";
 const rightArm=pose==="offer"?`M145 126 Q${167+reach*20} ${145+lift*.3} ${190+reach*12} 124`:pose==="receive"?`M145 126 Q172 ${85-lift} 140 76`:pose==="celebrate"?`M145 126 Q174 ${70-lift} 165 48`:pose==="point"?"M145 126 Q171 144 162 164":pose==="protect"?"M145 126 Q174 100 166 75":pose==="talk"?`M145 126 Q${174-swing*9} ${145-lift} 164 164`:pose==="walk"?`M145 126 Q${172+step*18} ${145-step*10} ${164+step*14} 164`:`M145 126 Q171 145 164 164`;
 const blink=(Math.sin(frame*.09)>0.985)?0.18:1;
 return <svg viewBox="0 0 220 340" width="100%" height="100%" style={{overflow:"visible",transform:flip?"scaleX(-1)":undefined}}>
  <ellipse cx="110" cy="322" rx={pose==="walk"?48+Math.abs(step)*5:48} ry="9" fill={C.ink} opacity=".18"/>
  <g transform={`translate(${pose==="walk"?step*7:Math.sin(frame*.1)*2} ${bob}) rotate(${pose==="offer"?swing*1.8:pose==="listen"?-2:pose==="celebrate"?swing*3:pose==="walk"?step*2.5:Math.sin(frame*.045)*1.2} 110 170)`}>
   <path d={pose==="walk"?`M83 220 L${74+step*23} 288 M137 220 L${146-step*23} 288`:"M83 220 L77 288 M137 220 L143 288"} stroke="#35465A" strokeWidth="23" fill="none" strokeLinecap="round"/>
   <path d="M60 292 H91 M129 292 H160" stroke={C.ink} strokeWidth="13" strokeLinecap="round"/>
   <path d="M59 122 Q110 98 161 122 L157 224 Q110 243 63 224Z" fill={color} stroke={C.ink} strokeWidth="4"/>
   <path d={leftArm} stroke={C.skin} strokeWidth="17" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
   <path d={rightArm} stroke={C.skin} strokeWidth="17" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
   <circle cx="110" cy="76" r="45" fill={C.skin} stroke={C.ink} strokeWidth="4"/>
   <path d="M66 72 Q60 19 111 20 Q160 20 155 74 Q132 43 94 51Z" fill="#49382D"/>
   <g opacity={blink}><ellipse cx="94" cy="79" rx="4.5" ry="5.5" fill={C.ink}/><ellipse cx="126" cy="79" rx="4.5" ry="5.5" fill={C.ink}/></g>
   <path d={pose==="talk"?`M98 99 Q110 ${112+Math.abs(swing)*9} 123 98`:pose==="celebrate"?"M94 96 Q110 119 128 96":"M96 99 Q110 109 125 98"} stroke="#8C4D3A" strokeWidth="4" fill={pose==="talk"?"#8C4D3A":"none"} strokeLinecap="round"/>
  </g>
 </svg>;
};

const MotionCard:React.FC<{frame:number;label:string;color:string;rotate?:number}> = ({frame,label,color,rotate=0})=>{
 const p=pop(frame,5);
 return <div style={{position:"absolute",padding:"20px 25px",background:color,border:`3px solid ${C.ink}`,borderRadius:22,boxShadow:"8px 9px 0 #29251F",fontSize:25,fontWeight:900,color:C.ink,whiteSpace:"nowrap",transform:`translateY(${(1-p)*75+Math.sin(frame*.16)*7}px) rotate(${rotate+Math.sin(frame*.1)*2}deg) scale(${p})`,opacity:p}}>{label}</div>;
};

const IconBubble:React.FC<{frame:number;type:"heart"|"shield"|"home"|"spark";color:string}> = ({frame,type,color})=>{
 const p=pop(frame,12);
 return <div style={{width:170,height:170,borderRadius:type==="shield"?"35%":"50%",background:color,border:`4px solid ${C.ink}`,display:"grid",placeItems:"center",boxShadow:"8px 9px 0 #29251F",transform:`translateY(${Math.sin(frame*.15)*12}px) rotate(${Math.sin(frame*.08)*8}deg) scale(${p})`}}>
  <svg viewBox="0 0 120 120" width="112" height="112">
   {type==="heart"?<path d="M60 103 C-10 55 20 8 60 39 C100 8 130 55 60 103Z" fill={C.coral} stroke={C.ink} strokeWidth="6"/>:null}
   {type==="shield"?<path d="M60 8 L103 27 V60 Q96 94 60 112 Q24 94 17 60 V27Z" fill={C.green} stroke={C.ink} strokeWidth="6"/>:null}
   {type==="home"?<><path d="M9 56 L60 12 L111 56" fill="none" stroke={C.ink} strokeWidth="10" strokeLinecap="round"/><rect x="23" y="53" width="74" height="58" rx="4" fill={C.coral} stroke={C.ink} strokeWidth="6"/><rect x="51" y="78" width="22" height="33" fill={C.green}/></>:null}
   {type==="spark"?<path d="M60 5 L72 45 L113 60 L72 74 L60 115 L47 74 L7 60 L47 45Z" fill={C.yellow} stroke={C.ink} strokeWidth="6"/>:null}
  </svg>
 </div>;
};

const Background:React.FC<{frame:number;index:number}> = ({frame,index})=>{
 const hues=["#EADFCB","#E6DDF1","#DCEBE5","#F1DED8"];
 const bg=hues[index%hues.length];
 return <AbsoluteFill style={{background:`radial-gradient(circle at ${35+Math.sin(frame/70)*18}% ${28+Math.cos(frame/60)*14}%, #FFFFFF 0%, ${bg} 48%, #D6C8B4 100%)`}}>
  <div style={{position:"absolute",inset:0,opacity:.22,backgroundImage:"radial-gradient(#6D6256 1px, transparent 1px)",backgroundSize:"24px 24px"}}/>
  <div style={{position:"absolute",width:620,height:620,borderRadius:"50%",border:"2px solid #FFFFFF77",right:-210,top:250,transform:`scale(${1+Math.sin(frame/45)*.08})`}}/>
  <div style={{position:"absolute",width:420,height:420,borderRadius:"50%",border:"2px solid #FFFFFF66",left:-210,bottom:160,transform:`scale(${1+Math.cos(frame/38)*.1})`}}/>
 </AbsoluteFill>;
};

const StoryAction:React.FC<{scene:V7Scene;frame:number}> = ({scene,frame})=>{
 const walkX=interpolate(frame,[0,40,75],[720,390,190],clamp);
 const bob=Math.sin(frame*.18)*12;
 const icon=scene.kind==="privacy"||scene.kind==="safety"?"shield":scene.kind==="scripture"?"spark":scene.kind==="neighborhood"||scene.kind==="definition"?"home":"heart";
 if(scene.kind==="neighborhood"||scene.kind==="definition"){
  return <AbsoluteFill>
   <div style={{position:"absolute",left:55,top:150,width:510,height:440,transform:`translateY(${bob}px) rotate(-2deg)`}}><IconBubble frame={frame} type="home" color="#E6B779"/></div>
   <div style={{position:"absolute",left:walkX,top:360,width:310,height:510}}><Puppet frame={frame} pose={scene.kind==="neighborhood"?"walk":"point"}/></div>
   <div style={{position:"absolute",left:130,top:800}}><MotionCard frame={frame} label="HIDUP BERTETANGGA" color={C.yellow}/></div>
   <div style={{position:"absolute",right:65,top:740}}><MotionCard frame={frame+12} label="SALING PEDULI" color="#CFE4D6" rotate={4}/></div>
   {scene.kind==="definition"?<div style={{position:"absolute",left:350,top:260,width:280,height:430}}><Puppet frame={frame+16} pose="wave" color={C.coral} flip/></div>:null}
  </AbsoluteFill>;
 }
 if(scene.kind==="speech"){
  return <AbsoluteFill>
   <svg viewBox="0 0 1080 900" style={{position:"absolute",inset:0,width:"100%",height:"100%"}}>
    <path d={`M250 330 Q520 ${210+Math.sin(frame*.16)*18} 820 340`} fill="none" stroke={C.coral} strokeWidth="8" strokeDasharray="18 18" strokeLinecap="round" opacity={ease(frame,8,24)}/>
    <path d="M765 295 L820 340 L755 360" fill="none" stroke={C.coral} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
   </svg>
   <div style={{position:"absolute",left:55,top:360,width:350,height:520}}><Puppet frame={frame} pose="talk" color={C.coral}/></div>
   <div style={{position:"absolute",right:40,top:360,width:350,height:520}}><Puppet frame={frame+12} pose="listen" color={C.blue} flip/></div>
   <div style={{position:"absolute",left:270,top:210}}><MotionCard frame={frame+10} label="UCAPAN" color={C.yellow}/></div>
   <div style={{position:"absolute",right:240,top:240}}><MotionCard frame={frame+24} label="JAGA PERASAAN" color="#D6E8DC" rotate={3}/></div>
   <div style={{position:"absolute",left:390,top:690}}><IconBubble frame={frame+32} type="heart" color="#F1C9C0"/></div>
  </AbsoluteFill>;
 }
 if(scene.kind==="scripture"){
  return <AbsoluteFill>
   <div style={{position:"absolute",left:75,top:210,width:620,height:470,background:C.white,border:`4px solid ${C.ink}`,borderRadius:32,boxShadow:"12px 13px 0 #29251F",display:"grid",placeItems:"center",transform:`translateY(${Math.sin(frame/13)*10}px) rotate(${Math.sin(frame/40)*1.4}deg)`}}>
    <div style={{textAlign:"center",padding:35}}><div style={{fontSize:25,color:C.green,fontWeight:900,letterSpacing:5}}>LANDASAN AL-QUR'AN</div><div style={{fontSize:58,fontFamily:"serif",marginTop:50,direction:"rtl"}}>وَالْجَارِ ذِي الْقُرْبَىٰ وَالْجَارِ الْجُنُبِ</div><div style={{fontSize:25,fontWeight:900,marginTop:45}}>QS. AN-NISA: 36</div></div>
   </div>
   <div style={{position:"absolute",right:40,bottom:0,width:350,height:560}}><Puppet frame={frame} pose="point"/></div>
   <div style={{position:"absolute",left:95,top:770}}><MotionCard frame={frame+18} label="BERBUAT BAIK" color={C.yellow}/></div>
   <div style={{position:"absolute",left:470,top:890}}><IconBubble frame={frame+28} type="heart" color="#F1C9C0"/></div>
  </AbsoluteFill>;
 }
 if(scene.kind==="help"||scene.kind==="kindness"){
  const transfer=ease(frame,38,56);
  const objectX=interpolate(frame,[0,38,56,75],[410,450,650,650],clamp);
  return <AbsoluteFill>
   <div style={{position:"absolute",left:interpolate(frame,[0,45,75],[20,85,85],clamp),bottom:0,width:350,height:570}}><Puppet frame={frame} pose="offer" color={C.green}/></div>
   <div style={{position:"absolute",right:interpolate(frame,[0,45,75],[10,85,85],clamp),bottom:0,width:350,height:570}}><Puppet frame={frame+8} pose={frame<56?"receive":"celebrate"} color={C.coral} flip/></div>
   <svg viewBox="0 0 1080 900" style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none"}}><path d={`M300 480 Q540 ${390-Math.sin(frame*.1)*25} 780 480`} stroke={C.green} strokeWidth="7" fill="none" strokeDasharray="15 15" opacity={ease(frame,10,30)}/></svg>
   <div style={{position:"absolute",left:objectX,top:510,transform:`translateY(${Math.sin(frame*.22)*8}px) rotate(${transfer*14-7}deg) scale(${interpolate(frame,[0,38,56,70],[.7,.8,1.1,1],clamp)})`}}><MotionCard frame={frame+15} label="BANTUAN" color={C.yellow}/></div>
   <div style={{position:"absolute",left:390,top:270}}><IconBubble frame={frame+10} type="heart" color="#F3CBC2"/></div>
   <div style={{position:"absolute",left:150,top:190}}><MotionCard frame={frame+28} label="TERIMA KASIH" color="#D6E8DC" rotate={-3}/></div>
  </AbsoluteFill>;
 }
 if(scene.kind==="privacy"||scene.kind==="safety"){
  return <AbsoluteFill>
   <div style={{position:"absolute",left:110,top:260}}><IconBubble frame={frame} type="shield" color="#D3E7DB"/></div>
   <div style={{position:"absolute",left:540,top:220,width:390,height:590}}><Puppet frame={frame} pose="protect" color={C.blue}/></div>
   <div style={{position:"absolute",left:170,top:700}}><MotionCard frame={frame+18} label={scene.kind==="privacy"?"JAGA PRIVASI":"RASA AMAN"} color={C.yellow}/></div>
   {scene.kind==="privacy"?<div style={{position:"absolute",right:100,top:850}}><IconBubble frame={frame+30} type="home" color="#E9C7A5"/></div>:<div style={{position:"absolute",left:650,top:850}}><IconBubble frame={frame+24} type="heart" color="#F1C9C0"/></div>}
  </AbsoluteFill>;
 }
 if(scene.kind==="respect"){
  return <AbsoluteFill>
   {[C.green,C.coral,C.blue,C.yellow].map((color,i)=><div key={i} style={{position:"absolute",left:45+i*245,top:390+Math.sin(frame*.15+i)*25,width:210,height:450}}><Puppet frame={frame+i*13} pose={i===0?"wave":i===1?"listen":i===2?"point":"celebrate"} color={color}/></div>)}
   <svg viewBox="0 0 1080 900" style={{position:"absolute",inset:0,width:"100%",height:"100%"}}><path d="M140 560 Q540 260 940 560" fill="none" stroke={C.green} strokeWidth="7" strokeDasharray="16 16" strokeDashoffset={interpolate(frame,[0,55],[420,0],clamp)}/></svg>
   <div style={{position:"absolute",left:190,top:230}}><MotionCard frame={frame+10} label="BERBEDA" color={C.yellow}/></div>
   <div style={{position:"absolute",right:140,top:870}}><MotionCard frame={frame+24} label="TETAP SETARA" color="#D6E8DC" rotate={3}/></div>
  </AbsoluteFill>;
 }
 if(scene.kind==="closing"){
  return <AbsoluteFill>
   <div style={{position:"absolute",left:60,right:60,top:250,textAlign:"center",fontSize:42,fontWeight:900,color:C.green,letterSpacing:3}}>JAGA • PEDULI • HORMATI</div>
   {[C.green,C.coral,C.blue].map((color,i)=><div key={i} style={{position:"absolute",left:80+i*300,bottom:0,width:300,height:540}}><Puppet frame={frame+i*15} pose="wave" color={color}/></div>)}
   <div style={{position:"absolute",left:100,top:650}}><MotionCard frame={frame+20} label="RUKUN DIMULAI DARI KITA" color={C.yellow}/></div>
  </AbsoluteFill>;
 }
 return <AbsoluteFill>
  <div style={{position:"absolute",left:60,top:280,width:360,height:500}}><Puppet frame={frame} pose="talk" color={C.coral}/></div>
  <div style={{position:"absolute",right:100,top:400}}><IconBubble frame={frame+8} type={icon} color={C.yellow}/></div>
  <div style={{position:"absolute",left:150,top:850}}><MotionCard frame={frame+20} label="PILIH KATA YANG BAIK" color="#D6E8DC"/></div>
 </AbsoluteFill>;
};

const KineticHeadline:React.FC<{text:string;emphasis:string[];frame:number}> = ({text,emphasis,frame})=>{
 const words=text.split(" ");
 return <div style={{display:"flex",flexWrap:"wrap",gap:"4px 12px",maxWidth:960,fontFamily:"Georgia,serif",fontSize:words.length>4?66:78,fontWeight:900,lineHeight:.98,letterSpacing:-2}}>
  {words.map((word,i)=>{
   const p=ease(frame,i*3,i*3+10);
   const hi=emphasis.some(e=>e.toLowerCase().includes(word.toLowerCase())||word.toLowerCase().includes(e.toLowerCase()));
   return <span key={i} style={{opacity:p,transform:`translateY(${(1-p)*55}px) rotate(${(1-p)*-5}deg)`,display:"inline-block",background:hi?"linear-gradient(transparent 62%, #F2C84B 62%)":"transparent"}}>{word}</span>;
  })}
 </div>;
};

const MotionAccents:React.FC<{frame:number;index:number}> = ({frame,index})=>{
 const color=[C.coral,C.green,C.blue,C.yellow][index%4];
 return <AbsoluteFill style={{pointerEvents:"none",overflow:"hidden"}}>
  {[0,1,2,3,4,5].map((i)=>{
   const angle=frame*.035+i*Math.PI/3;
   const radius=90+(i%2)*34;
   const x=540+Math.cos(angle)*radius;
   const y=560+Math.sin(angle)*radius;
   const scale=.55+((Math.sin(frame*.12+i)+1)/2)*.55;
   return <div key={i} style={{position:"absolute",left:x,top:y,width:i%3===0?14:9,height:i%3===0?14:9,borderRadius:99,background:i%2===0?color:C.yellow,opacity:.65,transform:`translate(-50%,-50%) scale(${scale})`}}/>;
  })}
  <div style={{position:"absolute",left:32,top:510,width:36,height:36,border:"3px solid #245B4944",borderRadius:"50%",transform:`translateY(${Math.sin(frame*.08)*34}px) scale(${.8+Math.sin(frame*.06)*.15})`}}/>
  <div style={{position:"absolute",right:42,top:790,width:22,height:22,background:color,opacity:.55,transform:`rotate(${frame*2}deg) translateY(${Math.cos(frame*.1)*26}px)`}}/>
 </AbsoluteFill>;
};

const BeatScene:React.FC<{scene:V7Scene;index:number}> = ({scene,index})=>{
 const frame=useCurrentFrame();
 const duration=Math.round(scene.duration*FPS);
 const cameraZoom=interpolate(frame,[0,duration*.22,duration*.48,duration*.76,duration],[.94,1.04,1.12,1.02,1.08],clamp)+Math.sin(frame*.055)*.012;
 const cameraX=Math.sin(frame*.045)*28+interpolate(frame,[0,duration],[18,-18],clamp);
 const cameraY=Math.cos(frame*.038)*18;
 const beat=Math.floor(frame/72)%4;
 const actionScale=[1,1.045,.985,1.025][beat];
 const actionTilt=[0,-1.2,.8,0][beat];
 const subtitleWords=scene.subtitle.split(" ");
 const active=Math.min(subtitleWords.length-1,Math.floor(frame/Math.max(1,duration)*subtitleWords.length));
 return <AbsoluteFill style={{overflow:"hidden",color:C.ink}}>
  <Background frame={frame} index={index}/>
  <MotionAccents frame={frame} index={index}/>
  <div style={{position:"absolute",top:38,left:55,right:55,display:"flex",justifyContent:"space-between",fontSize:16,fontWeight:900,letterSpacing:4,color:C.green,transform:`translateX(${Math.sin(frame*.07)*8}px)`}}><span>ORION • MOTION STORY</span><span>{String(index+1).padStart(2,"0")} / 10</span></div>
  <div style={{position:"absolute",top:82,left:55,right:55,height:7,background:"#29251F22",borderRadius:8}}><div style={{height:"100%",width:`${frame/Math.max(1,duration)*100}%`,background:C.coral,borderRadius:8}}/></div>
  <div style={{position:"absolute",left:55,right:55,top:140,transform:`translateX(${cameraX}px) scale(${cameraZoom})`,transformOrigin:"left top"}}>
   <div style={{fontSize:19,color:C.green,fontWeight:900,letterSpacing:5,marginBottom:18}}>{scene.chapter}</div>
   <KineticHeadline text={scene.title} emphasis={[...scene.emphasis]} frame={frame}/>
  </div>
  <div style={{position:"absolute",inset:"430px 0 250px",transform:`translate(${cameraX}px,${cameraY}px) scale(${cameraZoom*actionScale}) rotate(${actionTilt}deg)`,transformOrigin:"center center"}}>
   <StoryAction scene={scene} frame={frame}/>
  </div>
  <div style={{position:"absolute",left:52,right:52,bottom:112,minHeight:148,padding:"20px 24px",transform:`translateY(${Math.sin(frame*.09)*5}px)`,borderRadius:24,background:"#FFFCF5E8",border:`3px solid ${C.ink}`,boxShadow:"7px 8px 0 #29251F",display:"flex",alignItems:"center",justifyContent:"center",flexWrap:"wrap",gap:"7px 9px",fontSize:35,fontWeight:900,lineHeight:1.15,textAlign:"center"}}>
   {subtitleWords.map((word,i)=><span key={i} style={{opacity:i<=active?1:.35,background:i===active?C.yellow:"transparent",padding:"2px 4px",borderRadius:6,transform:i===active?"translateY(-4px) scale(1.04)":"none"}}>{word}</span>)}
  </div>
  <div style={{position:"absolute",bottom:38,left:55,right:55,display:"flex",justifyContent:"space-between",fontSize:13,fontWeight:900,letterSpacing:3,color:"#776F61"}}><span>STORY • ACTION • MEANING</span><span>{scene.chapter}</span></div>
 </AbsoluteFill>;
};

const ColorTransition:React.FC<{index:number}> = ({index})=>{
 const f=useCurrentFrame();
 const color=[C.green,C.coral,C.blue,C.lav,C.yellow][index%5];
 const x=interpolate(f,[0,7,16,24],[ -240,180,1080,1320],clamp);
 const pulse=interpolate(f,[0,8,16,24],[.65,1,.9,.5],clamp);
 return <AbsoluteFill style={{zIndex:80,pointerEvents:"none",overflow:"hidden"}}>
  <div style={{position:"absolute",left:x,top:-90,width:112,height:2100,background:color,borderRadius:70,transform:"rotate(13deg)",opacity:pulse,boxShadow:"0 0 0 12px #FFFCF566"}}/>
  <div style={{position:"absolute",left:x+34,top:-90,width:12,height:2100,background:C.yellow,borderRadius:20,transform:"rotate(13deg)",opacity:pulse}}/>
 </AbsoluteFill>;
};

export const V86AdaptiveMotion:React.FC=()=> <AbsoluteFill>
 {v7Project.scenes.map((scene,index)=><Sequence key={scene.id} from={scene.start*FPS} durationInFrames={Math.round(scene.duration*FPS)}><BeatScene scene={scene} index={index}/></Sequence>)}
 {v7Project.scenes.slice(1).map((scene,index)=><Sequence key={"transition-"+scene.id} from={Math.max(0,scene.start*FPS-12)} durationInFrames={24}><ColorTransition index={index}/></Sequence>)}
 {v7Project.voiceoverSrc?<Audio src={staticFile(v7Project.voiceoverSrc)} volume={1}/>:null}
 {v7Project.musicSrc?<Audio src={staticFile(v7Project.musicSrc)} volume={.12}/>:null}
</AbsoluteFill>;

export const V86Meta={id:"ORION-V8-6-ADAPTIVE-2D-MOTION",durationInFrames:Math.round(v7Project.durationSeconds*FPS),fps:FPS,width:1080,height:1920};
export const V86Registration:React.FC=()=> <Composition id={V86Meta.id} component={V86AdaptiveMotion} durationInFrames={V86Meta.durationInFrames} fps={FPS} width={V86Meta.width} height={V86Meta.height}/>;
