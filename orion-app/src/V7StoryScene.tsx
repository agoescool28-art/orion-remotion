import React from "react";
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import type {V7Scene} from "./v7Project";
import {V7AnimatedText} from "./V7TextMotion";
import {V7VisualEngine} from "./V7VisualEngine";

const PAPER="#F2EEE5";
const INK="#201F1B";
const YELLOW="#E8B928";
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};

type Layout="hero"|"split"|"quote"|"type-led"|"object-led"|"diagram"|"collage"|"cards"|"closing";
const layouts:Record<V7Scene["kind"],Layout>={
  neighborhood:"hero",
  definition:"split",
  scripture:"quote",
  speech:"type-led",
  help:"object-led",
  privacy:"diagram",
  safety:"diagram",
  kindness:"collage",
  respect:"cards",
  closing:"closing",
};

const titlePlacement:Record<Layout,React.CSSProperties>={
  hero:{left:68,top:190,width:820},
  split:{left:62,top:360,width:430},
  quote:{left:70,top:205,width:940,textAlign:"center"},
  "type-led":{left:62,top:230,width:940},
  "object-led":{right:62,top:360,width:440,textAlign:"right"},
  diagram:{left:62,top:245,width:500},
  collage:{left:62,top:220,width:900},
  cards:{left:62,top:220,width:900,textAlign:"center"},
  closing:{left:62,top:260,width:950,textAlign:"center"},
};

const subtitlePlacement:Record<Layout,React.CSSProperties>={
  hero:{left:72,top:465,width:650},
  split:{left:62,top:850,width:420},
  quote:{left:100,top:1300,width:880,textAlign:"center"},
  "type-led":{left:70,top:1230,width:880},
  "object-led":{right:68,top:880,width:420,textAlign:"right"},
  diagram:{left:62,top:1300,width:860},
  collage:{left:70,top:1390,width:900},
  cards:{left:90,top:1430,width:900,textAlign:"center"},
  closing:{left:100,top:1450,width:880,textAlign:"center"},
};

export const V7StoryScene:React.FC<{scene:V7Scene;index:number}>=({scene,index})=>{
  const frame=useCurrentFrame();
  const {fps,durationInFrames}=useVideoConfig();
  const layout=layouts[scene.kind];
  const p=interpolate(frame,[0,durationInFrames],[0,1],clamp);
  const enter=spring({frame,fps,config:{damping:17,stiffness:110,mass:.72}});
  const fade=interpolate(frame,[durationInFrames-12,durationInFrames],[1,0],clamp);
  const cameraScale=interpolate(frame,[0,durationInFrames],[1.015,1.075],clamp);
  const cameraX=interpolate(frame,[0,durationInFrames],[12,-12],clamp);
  const titleStyle=titlePlacement[layout];
  const subtitleStyle=subtitlePlacement[layout];
  const titleSize=scene.title.length>30?54:scene.title.length>22?64:76;
  const titleColor=scene.kind==="scripture"?"#201F1B":INK;
  return <AbsoluteFill style={{background:PAPER,color:INK,overflow:"hidden",opacity:fade,fontFamily:"Arial,Helvetica,sans-serif"}}>
    <div style={{position:"absolute",inset:0,transform:`translateX(${cameraX}px) scale(${cameraScale})`,transformOrigin:"50% 50%"}}><V7VisualEngine scene={scene} frame={frame} progress={p}/></div>
    <div style={{position:"absolute",left:64,right:64,top:54,display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:14,fontWeight:900,letterSpacing:3}}>
      <span>ORION / EDITORIAL STORY ENGINE</span>
      <span style={{background:YELLOW,padding:"8px 12px"}}>{String(index+1).padStart(2,"0")}</span>
    </div>
    <div style={{position:"absolute",left:64,right:64,top:94,display:"flex",gap:10,alignItems:"center"}}>
      {Array.from({length:10}).map((_,i)=><span key={i} style={{width:10,height:10,borderRadius:99,background:i<=index?YELLOW:"#B9B1A3",border:"1px solid #25231F",transform:i===index?`scale(${1+Math.sin(frame/5)*.18})`:"scale(1)"}}/>)}
      <div style={{height:3,flex:1,background:"#201F1B20",marginLeft:8}}><div style={{height:"100%",width:`${p*100}%`,background:YELLOW}}/></div>
    </div>
    <div style={{position:"absolute",...titleStyle,transform:`translateY(${(1-enter)*28}px)`,opacity:enter}}>
      <div style={{display:"inline-block",background:YELLOW,padding:"5px 11px",fontSize:16,fontWeight:950,letterSpacing:3,marginBottom:18,color:INK}}>{scene.chapter}</div>
      <V7AnimatedText text={scene.title} preset={scene.textMotion??"spring-pop"} accent={YELLOW} color={titleColor} fontSize={titleSize} fontWeight={950} lineHeight={.98} letterSpacing={-2.6} startFrame={2} stagger={2} duration={30} morphFrom={scene.morphFrom} style={{fontFamily:"Georgia,Times New Roman,serif",textTransform:"uppercase"}}/>
    </div>
    <div style={{position:"absolute",...subtitleStyle,opacity:interpolate(frame,[10,25],[0,1],clamp),fontSize:27,lineHeight:1.32,fontWeight:650,color:"#49453E",textShadow:"0 1px #F2EEE5"}}>
      <V7AnimatedText text={scene.subtitle} preset={scene.subtitleMotion??"mask-reveal"} accent={YELLOW} color="#49453E" fontSize={27} fontWeight={650} lineHeight={1.32} letterSpacing={0} startFrame={14} stagger={1} duration={38}/>
    </div>
    <div style={{position:"absolute",left:66,right:66,bottom:46,display:"flex",justifyContent:"space-between",fontSize:12,letterSpacing:2.5,fontWeight:900,color:"#777064"}}>
      <span>EDUCATIONAL VISUAL STORYTELLING</span><span>ORION V8.3</span>
    </div>
  </AbsoluteFill>;
};
