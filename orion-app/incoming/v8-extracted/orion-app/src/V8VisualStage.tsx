import React from "react";
import { interpolate } from "remotion";
import type { V7Scene } from "./v7Project";

const K = {
  paper: "#FFF9EF", ink: "#28251F", yellow: "#E7B83F",
  green: "#668B78", red: "#C96F55", blue: "#7896A8",
  line: "#D8C9AE", skin: "#D7A17C", dark: "#51463B",
};
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const House: React.FC<{ x:number; y:number; color:string; scale?:number; frame:number }> =
({x,y,color,scale=1,frame}) => {
  const bob = Math.sin(frame/10)*2;
  return <g transform={`translate(${x} ${y+bob}) scale(${scale})`} filter="url(#shadow)">
    <path d="M-112 0 L0 -92 L112 0 V126 H-112Z" fill={K.paper} stroke={K.ink} strokeWidth="7"/>
    <path d="M-128 4 L0 -112 L128 4 L108 18 L0 -78 L-108 18Z" fill={color} stroke={K.ink} strokeWidth="6"/>
    <rect x="-25" y="56" width="50" height="70" fill="#B98A62" stroke={K.ink} strokeWidth="5"/>
    <rect x="-83" y="34" width="38" height="38" fill="#B9D4D1" stroke={K.ink} strokeWidth="5"/>
    <rect x="45" y="34" width="38" height="38" fill="#B9D4D1" stroke={K.ink} strokeWidth="5"/>
  </g>;
};

const Person: React.FC<{x:number;y:number;color:string;frame:number;pose?:string;scale?:number}> =
({x,y,color,frame,pose="stand",scale=1}) => {
  const wave = pose === "wave";
  const reach = pose === "help";
  const walk = pose === "walk";
  const swing = Math.sin(frame/5)*13;
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cy="112" rx="42" ry="9" fill="#4A4035" opacity=".15"/>
    <circle cy="-52" r="31" fill={K.skin} stroke={K.ink} strokeWidth="5"/>
    <path d="M-30 -61 Q-23 -98 9 -88 Q33 -79 29 -51 Q5 -66 -30 -61Z" fill={K.dark}/>
    <path d="M-43 50 Q-42 -15 0 -15 Q42 -15 43 50Z" fill={color} stroke={K.ink} strokeWidth="5"/>
    <path d={reach ? "M-32 0 L-78 -36 M32 0 L82 -36" : wave ? "M-32 0 L-60 36 M32 0 L65 -57" : "M-32 0 L-60 34 M32 0 L60 34"}
      fill="none" stroke={K.skin} strokeWidth="13" strokeLinecap="round"/>
    <path d={`M-18 48 L${walk ? -28+swing : -25} 100 M18 48 L${walk ? 28-swing : 25} 100`}
      fill="none" stroke={K.ink} strokeWidth="13" strokeLinecap="round"/>
    {wave ? <path d="M70 -92 Q94 -112 82 -137 M91 -80 Q120 -105 109 -133" fill="none" stroke={K.yellow} strokeWidth="7" strokeLinecap="round"/> : null}
  </g>;
};

const Label: React.FC<{x:number;y:number;text:string;fill?:string}> = ({x,y,text,fill=K.yellow}) =>
  <g transform={`translate(${x} ${y})`}>
    <rect x="-5" y="-35" width={Math.max(150,text.length*15)} height="52" rx="5" fill={fill} stroke={K.ink} strokeWidth="4"/>
    <text x="12" y="0" fontSize="25" fontWeight="900" fill={K.ink}>{text}</text>
  </g>;

const Arrow: React.FC<{x1:number;y1:number;x2:number;y2:number;frame:number;color?:string}> =
({x1,y1,x2,y2,frame,color=K.yellow}) => {
  const reveal = interpolate(frame,[0,22],[0,1],clamp);
  const mx=x1+(x2-x1)*reveal, my=y1+(y2-y1)*reveal;
  return <g stroke={color} strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={`M${x1} ${y1} L${mx} ${my}`}/>
    <path d={`M${mx-24} ${my-18} L${mx} ${my} L${mx-25} ${my+18}`}/>
  </g>;
};

type Props={scene:V7Scene;frame:number;progress:number;phase:number};

export const V8VisualStage:React.FC<Props> = ({scene,frame,progress,phase}) => {
  const slide = interpolate(frame,[0,18],[90,0],clamp);
  const pop = interpolate(frame,[0,16],[.72,1],clamp);
  const pulse = 1 + Math.sin(frame/7)*.025;
  const kind = scene.kind;
  return <svg viewBox="0 0 1000 900" width="100%" height="100%" role="img"
    aria-label={`Visual storytelling: ${scene.title}`}>
    <defs>
      <filter id="shadow" x="-30%" y="-30%" width="160%" height="170%">
        <feDropShadow dx="0" dy="12" stdDeviation="7" floodColor="#3B3025" floodOpacity=".18"/>
      </filter>
      <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.6" fill="#C9B99E"/>
      </pattern>
    </defs>
    <rect x="22" y="22" width="956" height="850" rx="28" fill={K.paper} stroke={K.line} strokeWidth="3"/>
    <rect x="22" y="22" width="956" height="850" rx="28" fill="url(#dots)" opacity=".35"/>

    {kind === "neighborhood" && <>
      <path d="M80 630 Q500 600 920 630" fill="none" stroke={K.green} strokeWidth="18" strokeLinecap="round"/>
      <g transform={`translate(0 ${slide})`}>
        <House x={280} y={360} color={K.yellow} frame={frame}/>
        <House x={720} y={360} color={K.green} frame={frame}/>
      </g>
      <path d="M400 290 C480 210 520 210 600 290" fill="none" stroke={K.red} strokeWidth="9" strokeDasharray="12 16"/>
      <Person x={300} y={700} color={K.red} frame={frame} pose={phase===1?"wave":"stand"}/>
      <Person x={700} y={700} color={K.blue} frame={frame+8} pose={phase===2?"wave":"stand"}/>
      {phase>0 && <Label x={405} y={170} text="HIDUP BERTETANGGA"/>}
      {phase===2 && <Arrow x1={500} y1={390} x2={500} y2={550} frame={frame}/>}
    </>}

    {kind === "definition" && <>
      <g transform={`translate(${slide} 0)`}>
        <House x={260} y={365} color={K.yellow} frame={frame} scale={.85}/>
        <House x={740} y={365} color={K.green} frame={frame} scale={.85}/>
      </g>
      <path d="M370 330 H630" stroke={K.ink} strokeWidth="7" strokeDasharray="14 12"/>
      <circle cx="500" cy="330" r="24" fill={K.yellow} stroke={K.ink} strokeWidth="5"/>
      <Person x={300} y={710} color={K.red} frame={frame} pose="wave"/>
      <Person x={700} y={710} color={K.blue} frame={frame} pose="wave"/>
      {phase===0 && <Label x={380} y={170} text="TINGGAL BERDEKATAN"/>}
      {phase===1 && <Label x={385} y={170} text="SALING BERINTERAKSI" fill={K.green}/>}
      {phase===2 && <Label x={410} y={170} text="HAK & KEWAJIBAN"/>}
    </>}

    {kind === "scripture" && <>
      <rect x="170" y="120" width="660" height="590" rx="22" fill="#F5E6C7" stroke={K.ink} strokeWidth="7" transform={`rotate(${Math.sin(frame/20)*1.5} 500 415)`}/>
      <path d="M220 210 H780 M220 620 H780" stroke={K.yellow} strokeWidth="8"/>
      <text x="500" y="300" textAnchor="middle" fontSize="34" fontWeight="900" fill={K.ink}>QS. AN-NISA: 36</text>
      <text x="500" y="395" textAnchor="middle" fontSize="30" fontWeight="700" fill={K.green}>وَاعْبُدُوا اللَّهَ</text>
      <text x="500" y="455" textAnchor="middle" fontSize="27" fontWeight="800" fill={K.ink}>BERBUAT BAIKLAH</text>
      <text x="500" y="505" textAnchor="middle" fontSize="27" fontWeight="800" fill={K.ink}>KEPADA TETANGGA</text>
      {phase>0 && <Arrow x1={180} y1={745} x2={815} y2={745} frame={frame} color={K.green}/>}
    </>}

    {kind === "speech" && <>
      <Person x={300} y={650} color={K.red} frame={frame} pose={phase===2?"stand":"wave"}/>
      <Person x={700} y={650} color={K.blue} frame={frame+8}/>
      <g transform={`translate(${phase===0?0:slide} 0)`}>
        <path d="M400 200 H760 Q800 200 800 240 V360 Q800 400 760 400 H520 L460 455 V400 H400 Q360 400 360 360 V240 Q360 200 400 200Z"
          fill="#FFF" stroke={K.ink} strokeWidth="7"/>
        <text x="580" y="285" textAnchor="middle" fontSize="33" fontWeight="900" fill={K.ink}>JAGA LISAN</text>
        <text x="580" y="335" textAnchor="middle" fontSize="23" fontWeight="700" fill={K.red}>JANGAN MENCELA</text>
      </g>
      {phase>0 && <g>
        <path d="M465 500 L535 570 M535 500 L465 570" stroke={K.red} strokeWidth="16" strokeLinecap="round"/>
        <Label x={350} y={155} text="KATA-KATA PUNYA DAMPAK" fill={K.yellow}/>
      </g>}
    </>}

    {kind === "help" && <>
      <Person x={270} y={650} color={K.red} frame={frame} pose="help"/>
      <Person x={730} y={650} color={K.blue} frame={frame+4} pose={phase===2?"walk":"help"}/>
      <rect x="420" y="490" width="160" height="130" rx="12" fill="#C89B69" stroke={K.ink} strokeWidth="7" transform={`rotate(${Math.sin(frame/9)*4} 500 550)`}/>
      <path d="M450 490 V450 H550 V490" fill="none" stroke={K.ink} strokeWidth="8"/>
      {phase===0 && <Label x={360} y={190} text="LIHAT KESULITANNYA"/>}
      {phase===1 && <Label x={390} y={190} text="ULURKAN TANGAN" fill={K.green}/>}
      {phase===2 && <g><path d="M410 300 Q500 220 590 300" fill="none" stroke={K.yellow} strokeWidth="12"/><text x="500" y="270" textAnchor="middle" fontSize="32" fontWeight="900">BANTU</text></g>}
    </>}

    {kind === "privacy" && <>
      <rect x="340" y="230" width="320" height="500" fill="#E8D8BD" stroke={K.ink} strokeWidth="9"/>
      <rect x="390" y="300" width="220" height="190" fill="#B8D0C9" stroke={K.ink} strokeWidth="7"/>
      <path d="M500 300 V490 M390 395 H610" stroke={K.ink} strokeWidth="6"/>
      <circle cx="620" cy="610" r="13" fill={K.yellow}/>
      <Person x={220} y={670} color={K.blue} frame={frame} pose={phase===0?"walk":"stand"}/>
      {phase===0 && <path d="M290 520 Q340 470 390 520" stroke={K.red} strokeWidth="9" fill="none" strokeDasharray="10 10"/>}
      {phase>0 && <g>
        <circle cx="500" cy="510" r="175" fill="none" stroke={K.green} strokeWidth="10" strokeDasharray="16 12"/>
        <path d="M400 535 L475 610 L615 440" fill="none" stroke={K.green} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round"/>
        <Label x={360} y={165} text="KETUK • TUNGGU • HORMATI"/>
      </g>}
    </>}

    {kind === "safety" && <>
      <House x={500} y={400} color={K.green} frame={frame} scale={1.15}/>
      <circle cx="500" cy="460" r="300" fill="none" stroke={K.green} strokeWidth="10" strokeDasharray="20 16" opacity=".7"/>
      <g transform={`translate(0 ${phase===0?0:slide})`}>
        <path d="M160 220 L260 320 M260 220 L160 320" stroke={K.red} strokeWidth="18" strokeLinecap="round"/>
        <path d="M740 220 L840 320 M840 220 L740 320" stroke={K.red} strokeWidth="18" strokeLinecap="round"/>
      </g>
      {phase>0 && <Label x={380} y={160} text="BEBAS DARI GANGGUAN" fill={K.green}/>}
      {phase===2 && <g><path d="M445 600 L490 645 L575 550" fill="none" stroke={K.green} strokeWidth="22" strokeLinecap="round"/><text x="500" y="760" textAnchor="middle" fontSize="31" fontWeight="900">RASA AMAN</text></g>}
    </>}

    {kind === "kindness" && <>
      <Person x={250} y={660} color={K.red} frame={frame} pose="wave"/>
      <Person x={750} y={660} color={K.blue} frame={frame+10} pose="wave"/>
      <g transform={`translate(500 ${430+Math.sin(frame/8)*8}) scale(${pop})`}>
        <path d="M0 80 C-150 -20 -115 -130 -30 -100 Q0 -90 0 -55 Q0 -90 30 -100 C115 -130 150 -20 0 80Z" fill={K.red} stroke={K.ink} strokeWidth="7"/>
      </g>
      {phase===0 && <Label x={405} y={170} text="SAPA & SENYUM"/>}
      {phase===1 && <Label x={405} y={170} text="BERBAGI KEBAIKAN" fill={K.green}/>}
      {phase===2 && <g><path d="M350 330 Q500 200 650 330" stroke={K.yellow} strokeWidth="12" fill="none"/><text x="500" y="260" textAnchor="middle" fontSize="30" fontWeight="900">DAMPAK BESAR</text></g>}
    </>}

    {kind === "respect" && <>
      <Person x={250} y={650} color={K.red} frame={frame}/>
      <Person x={500} y={650} color={K.green} frame={frame+4}/>
      <Person x={750} y={650} color={K.blue} frame={frame+8}/>
      <path d="M250 470 H750" stroke={K.yellow} strokeWidth="12" strokeLinecap="round"/>
      {[250,500,750].map((x,i)=><circle key={x} cx={x} cy="470" r="24" fill={[K.red,K.green,K.blue][i]} stroke={K.ink} strokeWidth="5"/>)}
      {phase===0 && <Label x={400} y={180} text="LATAR BELAKANG BERBEDA"/>}
      {phase===1 && <Label x={420} y={180} text="MARTABAT SETARA" fill={K.green}/>}
      {phase===2 && <g><path d="M180 760 H820" stroke={K.ink} strokeWidth="7"/><text x="500" y="820" textAnchor="middle" fontSize="32" fontWeight="900">ADIL • HORMAT • SETARA</text></g>}
    </>}

    {kind === "closing" && <>
      <House x={300} y={380} color={K.yellow} frame={frame}/>
      <House x={700} y={380} color={K.green} frame={frame}/>
      <Person x={300} y={700} color={K.red} frame={frame} pose="wave"/>
      <Person x={700} y={700} color={K.blue} frame={frame} pose="wave"/>
      <path d="M400 330 Q500 220 600 330" fill="none" stroke={K.yellow} strokeWidth="12" strokeDasharray="14 10"/>
      <g transform={`translate(500 180) scale(${pop*pulse})`}>
        <path d="M0 -70 L18 -22 L70 -18 L30 15 L42 67 L0 40 L-42 67 L-30 15 L-70 -18 L-18 -22Z" fill={K.yellow} stroke={K.ink} strokeWidth="6"/>
      </g>
      <Label x={390} y={835} text="RAWAT KERUKUNAN" fill={K.green}/>
    </>}
  </svg>;
};
