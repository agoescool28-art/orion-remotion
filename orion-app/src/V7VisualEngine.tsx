import React from "react";
import {interpolate} from "remotion";
import type {V7Scene} from "./v7Project";

type Props={scene:V7Scene;frame:number;progress:number};
const I="#211F1A", Y="#E8B928", R="#C85E43", T="#668D80", P="#F2EEE5", WHITE="#FFFCF5";
const clamp={extrapolateLeft:"clamp" as const,extrapolateRight:"clamp" as const};
const reveal=(f:number,s:number,d=16)=>interpolate(f,[s,s+d],[0,1],clamp);
const shadow={filter:"url(#shadow)"};

const House:React.FC<{x:number;y:number;roof:string;scale?:number;tilt?:number}> = ({x,y,roof,scale=1,tilt=0})=>
 <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`} style={shadow}>
  <path d="M-100 -8 L0 -88 L100 -8 V112 H-100Z" fill={WHITE} stroke={I} strokeWidth="6"/>
  <path d="M-118 -4 L0 -105 L118 -4 L96 14 L0 -68 L-96 14Z" fill={roof} stroke={I} strokeWidth="6"/>
  <rect x="-20" y="44" width="40" height="60" fill="#9A7656" stroke={I} strokeWidth="4"/>
  <rect x="-77" y="24" width="34" height="34" fill="#B9D8D1" stroke={I} strokeWidth="4"/>
  <rect x="43" y="24" width="34" height="34" fill="#B9D8D1" stroke={I} strokeWidth="4"/>
 </g>;

const Person:React.FC<{x:number;y:number;shirt:string;f:number;pose?:"wave"|"help"|"walk"|"stop"|"carry"}>=
({x,y,shirt,f,pose="wave"})=>{
 const phase=f/4.2; const bob=Math.abs(Math.sin(phase))*7; const stride=Math.sin(phase)*15;
 const gesture=pose==="stop"?-58:pose==="help"?-28:pose==="carry"?-8:pose==="wave"?-42+Math.sin(f/5)*22:Math.sin(phase)*34;
 const lean=pose==="help"?Math.sin(f/8)*7:pose==="carry"?-5:Math.sin(phase)*2;
 return <g transform={`translate(${x} ${y+bob}) rotate(${lean})`}>
  <ellipse cx="0" cy="82" rx="42" ry="9" fill={I} opacity=".12"/>
  <circle cy="-94" r="27" fill="#D6A07B" stroke={I} strokeWidth="4"/>
  <path d="M-26 -101 Q-22 -136 8 -132 Q30 -124 25 -96 Q5 -116 -26 -101Z" fill="#49382E"/>
  <path d="M-36 -58 Q0 -78 36 -58 L43 25 H-43Z" fill={shirt} stroke={I} strokeWidth="5"/>
  <path d={`M-30 -48 L-54 ${gesture}`} stroke="#D6A07B" strokeWidth="13" strokeLinecap="round"/>
  <path d={`M30 -48 L${pose==="help"?65:55} ${pose==="help"?-4:pose==="carry"?-8:pose==="stop"?-52:gesture+10}`} stroke="#D6A07B" strokeWidth="13" strokeLinecap="round"/>
  <path d={`M-17 25 L${-24+stride} 75`} stroke={I} strokeWidth="13" strokeLinecap="round"/>
  <path d={`M17 25 L${24-stride} 75`} stroke={I} strokeWidth="13" strokeLinecap="round"/>
  <path d={`M${-35+stride} 78 H${-12+stride}`} stroke="#544B42" strokeWidth="10" strokeLinecap="round"/>
  <path d={`M${12-stride} 78 H${35-stride}`} stroke="#544B42" strokeWidth="10" strokeLinecap="round"/>
  {pose==="wave"&&<path d={`M52 -${Math.max(28,Math.abs(gesture))} q22 -24 4 -48`} fill="none" stroke={Y} strokeWidth="6" strokeLinecap="round" opacity=".8"/>}
 </g>;
};

const Sticker:React.FC<{x:number;y:number;f:number;kind:"mic"|"speaker"|"camera"|"clock"|"magnifier"|"heart"|"box";scale?:number}> =
({x,y,f,kind,scale=1})=>{
 const bob=Math.sin((f+x)/8)*7, rot=Math.sin((f+y)/10)*4;
 return <g transform={`translate(${x} ${y+bob}) rotate(${rot}) scale(${scale})`} style={shadow}>
  {kind==="mic"&&<><rect x="-27" y="-65" width="54" height="92" rx="26" fill="#FFFDF7" stroke={I} strokeWidth="7"/>{[-35,-18,0,18].map(y=><path key={y} d={`M-14 ${y} H14`} stroke={I} strokeWidth="4"/>)}<path d="M-48 -8 Q-48 55 0 55 Q48 55 48 -8 M0 55 V90 M-25 90 H25" fill="none" stroke={I} strokeWidth="7" strokeLinecap="round"/></>}
  {kind==="speaker"&&<><rect x="-56" y="-72" width="112" height="145" rx="12" fill="#FFFDF7" stroke={I} strokeWidth="7"/><circle cy="-20" r="28" fill="#A7A39A" stroke={I} strokeWidth="6"/><circle cy="40" r="17" fill="#B9B3A8" stroke={I} strokeWidth="6"/></>}
  {kind==="camera"&&<><rect x="-72" y="-42" width="144" height="88" rx="12" fill="#FFFDF7" stroke={I} strokeWidth="7"/><circle cx="5" cy="2" r="31" fill="#7A7770" stroke={I} strokeWidth="7"/><circle cx="5" cy="2" r="14" fill="#D8D3C8"/><path d="M-48 -42 L-30 -68 H18 L34 -42" fill="#FFFDF7" stroke={I} strokeWidth="6"/></>}
  {kind==="clock"&&<><circle r="61" fill="#FFFDF7" stroke={I} strokeWidth="8"/><path d="M0 -37 V0 L28 20" stroke={I} strokeWidth="8" fill="none" strokeLinecap="round"/>{[0,1,2,3,4,5,6,7].map(i=><circle key={i} cx={Math.sin(i*Math.PI/4)*46} cy={Math.cos(i*Math.PI/4)*46} r="3" fill={I}/>)}</>}
  {kind==="magnifier"&&<><circle cx="-12" cy="-12" r="48" fill="#FFFFFF90" stroke={I} strokeWidth="9"/><path d="M24 24 L75 75" stroke={I} strokeWidth="17" strokeLinecap="round"/><path d="M-38 -26 Q-8 -53 12 -30" stroke="#FFF" strokeWidth="7" fill="none"/></>}
  {kind==="heart"&&<path d="M0 64 C-100 0 -78 -65 -28 -62 Q0 -60 0 -30 Q0 -60 30 -62 C78 -65 100 0 0 64Z" fill={R} stroke={I} strokeWidth="7"/>}
  {kind==="box"&&<><path d="M-58 -32 L0 -62 L58 -32 V42 L0 72 L-58 42Z" fill={Y} stroke={I} strokeWidth="7"/><path d="M-58 -32 L0 0 L58 -32 M0 0 V72" stroke={I} strokeWidth="6" fill="none"/></>}
 </g>;
};

const Paper:React.FC=()=> <><rect width="1080" height="1920" fill={P}/><rect width="1080" height="1920" fill="url(#grid)" opacity=".55"/><path d="M0 340 Q120 280 210 350 T430 340 M660 1550 Q800 1480 930 1555 T1080 1520" stroke={Y} strokeWidth="4" fill="none" opacity=".55"/></>;

const SceneArt:React.FC<Props>=({scene,frame:f})=>{
 const a=reveal(f,0),b=reveal(f,18),c=reveal(f,38),d=reveal(f,58),e=reveal(f,78);
 const wave=(n:number)=>Math.sin((f+n)/8)*8;
 switch(scene.kind){
 case "neighborhood": return <>
  <g opacity={a}><House x={270} y={930} roof={Y} scale={1.2}/><House x={790} y={920} roof={T} scale={1.2}/></g>
  <path d="M380 1000 Q540 850 700 1000" stroke={R} strokeWidth="9" strokeDasharray="15 13" fill="none" opacity={b}/>
  <g opacity={c}><Person x={interpolate(f,[20,95],[350,455],clamp)} y={1200} shirt={R} f={f} pose="walk"/><Person x={interpolate(f,[20,95],[730,625],clamp)} y={1200} shirt={T} f={f+8} pose="wave"/></g>
  <g opacity={d}><path d="M470 1120 Q535 1060 600 1120" stroke={Y} strokeWidth="12" fill="none"/><circle cx="535" cy="1115" r="13" fill={Y}/></g>
  <g opacity={e}><rect x="190" y="1400" width="700" height="95" rx="10" fill={Y} transform={`rotate(-2 540 1450)`}/><text x="540" y="1465" textAnchor="middle" fontSize="38" fontWeight="900" fill={I}>HIDUP BERDAMPINGAN</text></g>
 </>;
 case "definition": return <>
  <g opacity={a}><House x={680} y={780} roof={Y} scale={.95}/><House x={930} y={800} roof={T} scale={.78}/></g>
  <path d="M760 900 H920" stroke={R} strokeWidth="8" strokeDasharray="10 10" opacity={b}/>
  <g opacity={c}><Person x={interpolate(f,[38,100],[680,745],clamp)} y={1150} shirt={R} f={f} pose="walk"/><Person x={interpolate(f,[38,100],[990,925],clamp)} y={1150} shirt={T} f={f+9} pose="wave"/></g>
  <g transform={`translate(720 ${1350+wave(0)})`} opacity={d}><rect x="-150" y="-45" width="300" height="90" fill={Y} stroke={I} strokeWidth="5"/><text textAnchor="middle" y="12" fontSize="30" fontWeight="900" fill={I}>HAK ↔ KEWAJIBAN</text></g>
  <g opacity={e}><path d="M600 520 H1010" stroke={I} strokeWidth="5"/><circle cx="610" cy="520" r="18" fill={Y}/><circle cx="1000" cy="520" r="18" fill={T}/></g>
 </>;
 case "scripture": return <>
  <g transform={`translate(540 ${900+wave(5)})`} opacity={a}>
   <rect x="-420" y="-260" width="840" height="520" rx="14" fill={WHITE} stroke={I} strokeWidth="7" style={shadow}/>
   <path d="M-350 -175 H350" stroke={Y} strokeWidth="16"/>
   <text x="0" y="-75" textAnchor="middle" fontSize="40" fontWeight="900" fill={I}>QS. AN-NISA: 36</text>
   <text x="0" y="15" textAnchor="middle" fontSize="35" fontWeight="800" fill={T}>BERBUAT BAIK</text>
   <text x="0" y="75" textAnchor="middle" fontSize="35" fontWeight="800" fill={T}>KEPADA TETANGGA</text>
   <path d="M-190 145 Q0 195 190 145" stroke={R} strokeWidth="8" fill="none"/>
  </g>
  <Sticker x={175} y={1200} f={f} kind="heart" scale={.8} />
  <Sticker x={900} y={1200} f={f+7} kind="heart" scale={.65}/>
  <g opacity={b}><circle cx="540" cy="1340" r="75" fill={Y} stroke={I} strokeWidth="7"/><path d="M500 1340 L530 1370 L585 1305" stroke={I} strokeWidth="13" fill="none"/></g>
 </>;
 case "speech": return <>
  <g opacity={a}><rect x="70" y="660" width="610" height="280" rx="10" fill={Y} transform="rotate(-3 375 800)"/><text x="370" y="790" textAnchor="middle" fontSize="76" fontWeight="950" fill={I}>JAGA</text><text x="370" y="880" textAnchor="middle" fontSize="76" fontWeight="950" fill={I}>LISAN</text></g>
  <g opacity={b}><path d="M690 740 Q850 650 1010 740 V960 Q850 1030 690 960Z" fill={WHITE} stroke={I} strokeWidth="7"/><text x="850" y="835" textAnchor="middle" fontSize="33" fontWeight="900" fill={R}>JANGAN</text><text x="850" y="890" textAnchor="middle" fontSize="33" fontWeight="900" fill={R}>MENCELA</text></g>
  <Person x={790} y={1300} shirt={T} f={f} pose="stop"/>
  <g opacity={c}><path d="M140 1130 L380 1130" stroke={R} strokeWidth="12"/><path d="M140 1090 L380 1170 M380 1090 L140 1170" stroke={R} strokeWidth="10"/></g>
  <g opacity={d}><rect x="90" y="1450" width="900" height="110" fill={I}/><text x="540" y="1520" textAnchor="middle" fontSize="36" fontWeight="900" fill={WHITE}>KATA-KATA PUNYA DAMPAK</text></g>
 </>;
 case "help": return <>
  <Person x={interpolate(f,[0,72],[170,315],clamp)} y={1160} shirt={T} f={f} pose="help"/>
  <Person x={interpolate(f,[0,72],[620,500],clamp)} y={1160} shirt={R} f={f+8} pose="carry"/>
  <g transform={`translate(${interpolate(f,[0,85],[540,410],clamp)+wave(2)} 1030)`} opacity={a}><rect x="-90" y="-65" width="180" height="125" fill={Y} stroke={I} strokeWidth="7"/><path d="M-90 -20 H90 M-25 -65 V-90 H25 V-65" stroke={I} strokeWidth="7" fill="none"/></g>
  <Sticker x={760} y={800} f={f} kind="box" scale={1.2}/>
  <Sticker x={900} y={1130} f={f+10} kind="heart" scale={.8}/>
  <g opacity={c}><path d="M600 1330 Q750 1220 900 1330" stroke={Y} strokeWidth="12" fill="none" strokeDasharray="14 12"/></g>
  <g opacity={d}><rect x="610" y="1450" width="390" height="85" fill={Y}/><text x="805" y="1505" textAnchor="middle" fontSize="31" fontWeight="900" fill={I}>HADIR & MEMBANTU</text></g>
 </>;
 case "privacy": return <>
  <g opacity={a} transform="translate(680 980)"><rect x="-250" y="-320" width="500" height="620" fill={WHITE} stroke={I} strokeWidth="9"/><path d="M0 -320 V300 M-250 -10 H250" stroke={I} strokeWidth="7"/><rect x="175" y="-30" width="20" height="90" fill={Y}/></g>
  <Sticker x={260} y={840} f={f} kind="magnifier" scale={1.35}/>
  <g opacity={b}><path d="M170 720 L430 980 M430 720 L170 980" stroke={R} strokeWidth="24" strokeLinecap="round"/><path d="M530 600 Q680 520 830 600" stroke={R} strokeWidth="10" strokeDasharray="12 12" fill="none"/></g>
  <g opacity={c}><rect x="110" y="1250" width="860" height="115" fill={Y}/><text x="540" y="1325" textAnchor="middle" fontSize="42" fontWeight="950" fill={I}>KETUK • TUNGGU • HARGAI</text></g>
 </>;
 case "safety": return <>
  <g opacity={a}><path d="M180 850 H900" stroke={I} strokeWidth="12" strokeLinecap="round"/>{[220,540,860].map((x,i)=><g key={x}><circle cx={x} cy="850" r="48" fill={[Y,T,R][i]} stroke={I} strokeWidth="7"/><text x={x} y="865" textAnchor="middle" fontSize="38" fontWeight="900" fill={I}>{i+1}</text></g>)}</g>
  <g opacity={b}><rect x="150" y="1030" width="780" height="120" rx="8" fill={WHITE} stroke={I} strokeWidth="6"/><text x="540" y="1105" textAnchor="middle" fontSize="39" fontWeight="900" fill={I}>BEBAS GANGGUAN</text></g>
  <g opacity={c}><path d="M240 1280 L400 1190 L560 1280 L720 1190 L880 1280" stroke={R} strokeWidth="13" fill="none" strokeLinecap="round" strokeLinejoin="round"/><circle cx="240" cy="1280" r="18" fill={R}/><circle cx="880" cy="1280" r="18" fill={R}/></g>
  <Sticker x={540} y={650} f={f} kind="heart" scale={0.75}/>
  <g opacity={d}><rect x="180" y="1450" width="720" height="90" fill={Y}/><text x="540" y="1510" textAnchor="middle" fontSize="35" fontWeight="900" fill={I}>AMAN • TENANG • NYAMAN</text></g>
 </>;
 case "kindness": return <>
  <g opacity={a}><Sticker x={interpolate(f,[0,95],[230,500],clamp)} y={interpolate(f,[0,95],[900,760],clamp)} f={f} kind="heart" scale={1.0}/><Sticker x={540} y={800} f={f+9} kind="box" scale={1.0}/><Sticker x={interpolate(f,[0,95],[850,590],clamp)} y={interpolate(f,[0,95],[900,760],clamp)} f={f+16} kind="heart" scale={.75}/></g>
  <g opacity={b}><Person x={380} y={1270} shirt={T} f={f} pose="wave"/><Person x={700} y={1270} shirt={R} f={f+10} pose="wave"/></g>
  <g opacity={c}><path d="M260 1100 Q540 950 820 1100" stroke={Y} strokeWidth="12" strokeDasharray="16 12" fill="none"/><circle cx="540" cy="1030" r="20" fill={Y}/></g>
  <g opacity={d}><rect x="160" y="1450" width="760" height="95" fill={Y}/><text x="540" y="1515" textAnchor="middle" fontSize="39" fontWeight="950" fill={I}>KEBAIKAN MENULAR</text></g>
 </>;
 case "respect": return <>
  {[0,1,2].map((i)=><g key={i} opacity={reveal(f,i*17,18)} transform={`translate(${190+i*350} ${950+Math.sin((f+i*9)/8)*8}) rotate(${(i-1)*-3})`}>
    <rect x="-145" y="-210" width="290" height="430" fill={i===1?Y:WHITE} stroke={I} strokeWidth="7" style={shadow}/>
    <circle cy="-90" r="45" fill="#D6A07B" stroke={I} strokeWidth="5"/>
    <path d="M-62 -25 Q0 -75 62 -25 L75 140 H-75Z" fill={[R,T,"#C49B64"][i]} stroke={I} strokeWidth="5"/>
    <text y="185" textAnchor="middle" fontSize="25" fontWeight="900" fill={I}>{["ADIL","SETARA","HORMAT"][i]}</text>
  </g>)}
  <g opacity={c}><path d="M220 1320 H860" stroke={I} strokeWidth="8"/><circle cx="540" cy="1320" r="30" fill={Y} stroke={I} strokeWidth="6"/></g>
 </>;
 case "closing": return <>
  <g opacity={a}><House x={270} y={1130} roof={Y} scale={1.1}/><House x={810} y={1130} roof={T} scale={1.1}/></g>
  <g opacity={b}><Person x={interpolate(f,[20,90],[390,475],clamp)} y={1330} shirt={R} f={f} pose="wave"/><Person x={interpolate(f,[20,90],[690,605],clamp)} y={1330} shirt={T} f={f+8} pose="wave"/></g>
  <g opacity={c}><path d="M400 1040 Q540 920 680 1040" stroke={R} strokeWidth="12" strokeDasharray="14 10" fill="none"/></g>
  <Sticker x={540} y={760} f={f} kind="heart" scale={.8}/>
  <g opacity={d}><rect x="120" y="1480" width="840" height="100" fill={Y}/><text x="540" y="1545" textAnchor="middle" fontSize="39" fontWeight="950" fill={I}>RAWAT KERUKUNAN</text></g>
 </>;
 }
};

export const V7VisualEngine:React.FC<Props>=({scene,frame,progress})=><svg viewBox="0 0 1080 1920" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Adegan ${scene.chapter}`}>
 <defs>
  <pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0 H0 V36" fill="none" stroke="#A99E8B" strokeWidth="1" opacity=".18"/></pattern>
  <filter id="shadow" x="-40%" y="-40%" width="180%" height="180%"><feDropShadow dx="0" dy="12" stdDeviation="7" floodColor="#514637" floodOpacity=".2"/></filter>
 </defs>
 <Paper/>
 <g transform={`translate(${Math.sin(frame/31)*12} ${Math.cos(frame/37)*16}) scale(${1+0.035*Math.sin(progress*Math.PI)})`} style={{transformOrigin:"540px 960px"}}>
  <SceneArt scene={scene} frame={frame} progress={progress}/>
 </g>
 <g opacity=".12"><path d={`M0 ${Math.round(450+progress*260)} H1080`} stroke={Y} strokeWidth="3" strokeDasharray="5 16"/></g>
</svg>;
