import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import type { NarrativeSceneSpec, VisualArchetype } from "./sceneSchema";

type Props = { spec?: NarrativeSceneSpec; accent: string; title: string };

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

export const ProductionArchetypeVisual: React.FC<Props> = ({ spec, accent, title }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [4, 34], [0, 1], clamp);
  const pulse = 1 + Math.sin(frame * 0.12) * 0.035;
  const type: VisualArchetype = spec?.archetype ?? "visual_metaphor";
  const ink = "#24231F";
  const muted = "#8B806E";
  const gold = "#D8B878";
  const line = (d: string, delay = 0) => (
    <path d={d} fill="none" stroke={accent} strokeWidth="12" strokeLinecap="round"
      strokeDasharray="1200" strokeDashoffset={1200 * (1 - interpolate(frame, [delay, delay + 36], [0, 1], clamp))}/>
  );

  const visual: Record<VisualArchetype, React.ReactNode> = {
    cinematic_photo: <g>
      <circle cx="480" cy="380" r="210" fill={accent} opacity=".12" />
      <path d="M130 620 Q480 120 830 620" fill="none" stroke={ink} strokeWidth="5" strokeDasharray="12 18" opacity=".45"/>
      <circle cx="480" cy="380" r={120 * pulse} fill="none" stroke={accent} strokeWidth="14"/>
      <circle cx="480" cy="380" r="24" fill={ink}/>
    </g>,
    character_action: <g>
      <ellipse cx="480" cy="650" rx="180" ry="24" fill={muted} opacity=".3"/>
      <circle cx="390" cy="250" r="72" fill="#D9B18B" stroke={ink} strokeWidth="9"/>
      <path d="M320 350 Q390 300 460 350 L500 570 H285Z" fill="#536F70" stroke={ink} strokeWidth="9"/>
      <path d={`M445 385 L${560 + Math.sin(frame * .1) * 45} ${300 + Math.sin(frame * .1) * 30}`} stroke="#D9B18B" strokeWidth="34" strokeLinecap="round"/>
      <rect x="565" y="250" width="180" height="220" rx="16" fill="#E9DFC9" stroke={ink} strokeWidth="9"/>
      {line("M600 320h105 M600 370h75 M600 420h90", 12)}
      <path d={`M570 490 l35 35 70 -85`} fill="none" stroke={accent} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray="220" strokeDashoffset={220 * (1-p)}/>
    </g>,
    character_split_screen: <g>
      <rect x="48" y="105" width="414" height="570" rx="28" fill="#17232A" stroke={ink} strokeWidth="10"/>
      <rect x="498" y="105" width="414" height="570" rx="28" fill="#263B3B" stroke={ink} strokeWidth="10"/>
      <path d="M480 125V655" stroke={accent} strokeWidth="9" strokeDasharray="16 14" opacity=".9"/>
      <rect x="78" y="135" width="354" height="62" rx="12" fill="#E9DFC9"/>
      <rect x="528" y="135" width="354" height="62" rx="12" fill={accent}/>
      <text x="255" y="176" textAnchor="middle" fontSize="28" fontWeight="900" fill={ink}>KONDISI A</text>
      <text x="705" y="176" textAnchor="middle" fontSize="28" fontWeight="900" fill={ink}>KONDISI B</text>
      <path d="M95 570H415 M545 570H865" stroke="#A99D89" strokeWidth="9" strokeLinecap="round"/>
      <g transform={`translate(255 ${410 + Math.sin(frame*.09)*5})`}>
        <circle cx="0" cy="-115" r="43" fill="#D9B18B" stroke={ink} strokeWidth="8"/>
        <path d="M0 -65V85 M0 -25L-65 25 M0 -25L65 5 M0 85L-48 155 M0 85L48 155" stroke="#F1EBDD" strokeWidth="25" strokeLinecap="round" fill="none"/>
        <path d="M65 5L95 45" stroke="#D9B18B" strokeWidth="22" strokeLinecap="round"/>
      </g>
      <g transform={`translate(705 ${410 + Math.sin(frame*.09+1)*5})`}>
        <circle cx="0" cy="-115" r="43" fill="#D9B18B" stroke={ink} strokeWidth="8"/>
        <path d="M0 -65V85 M0 -25L-65 ${-55 + Math.sin(frame*.11)*18} M0 -25L65 ${-65 + Math.sin(frame*.11+1)*18} M0 85L-48 155 M0 85L48 155" stroke="#F1EBDD" strokeWidth="25" strokeLinecap="round" fill="none"/>
        <path d="M-65 -55l-22 -28 M65 -65l22 -28" stroke="#D9B18B" strokeWidth="20" strokeLinecap="round"/>
      </g>
      <rect x="105" y="490" width="125" height="70" rx="10" fill="#A99D89" stroke={ink} strokeWidth="7"/>
      <rect x="625" y="490" width="160" height="18" rx="8" fill={accent} opacity={p}/>
      <path d={`M565 490H${565 + 260*p}`} stroke={accent} strokeWidth="12" strokeLinecap="round"/>
      <text x="255" y="630" textAnchor="middle" fontSize="23" fontWeight="800" fill="#F1EBDD">SITUASI PERTAMA</text>
      <text x="705" y="630" textAnchor="middle" fontSize="23" fontWeight="800" fill="#F1EBDD">SITUASI PEMBANDING</text>
    </g>,
    animated_diagram: <g>
      {[0,1,2].map((n)=><g key={n}>
        <rect x={110+n*275} y="300" width="180" height="150" rx="18" fill={n===1?accent:"#E9DFC9"} stroke={ink} strokeWidth="8" transform={`translate(0 ${Math.sin(frame*.08+n)*12})`}/>
        <text x={200+n*275} y="390" textAnchor="middle" fontSize="35" fontWeight="900" fill={ink}>{["A","B","C"][n]}</text>
        {n<2 && <path d={`M${300+n*275} 375h65l-18 -18m18 18l-18 18`} fill="none" stroke={ink} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/>}
      </g>)}
    </g>,
    timeline: <g>
      {line("M110 430 H850")}
      {[180,480,780].map((x,n)=><g key={x}>
        <circle cx={x} cy="430" r={24 + (frame%36<18?4:0)} fill={n===1?accent:gold} stroke={ink} strokeWidth="8"/>
        <path d={`M${x} 400V${260-n*25}`} stroke={ink} strokeWidth="6"/>
        <text x={x} y={220-n*25} textAnchor="middle" fontSize="42" fontWeight="900" fill={ink}>{["AWAL","PROSES","HASIL"][n]}</text>
      </g>)}
    </g>,
    map_journey: <g>
      <path d="M130 170 L350 110 520 190 800 140 850 560 620 690 350 610 120 500Z" fill="#E9DFC9" stroke={muted} strokeWidth="8"/>
      {line("M210 520 Q320 360 430 430 T710 250")}
      <circle cx="210" cy="520" r="24" fill={ink}/><circle cx="710" cy="250" r="24" fill={accent}/>
      <circle cx={210+500*p} cy={520-270*p} r="18" fill="#FFFDF7" stroke={ink} strokeWidth="7"/>
    </g>,
    object_transformation: <g>
      <g transform={`translate(480 390) rotate(${frame*1.1}) scale(${pulse})`}>
        <rect x="-150" y="-120" width="300" height="240" rx="24" fill="#D8D0B7" stroke={ink} strokeWidth="10"/>
        <path d="M-100 -60H100 M-100 0H100 M-100 60H100" stroke={accent} strokeWidth="18"/>
      </g>
      {[0,1,2,3].map(n=><circle key={n} cx={180+n*205} cy={610-(n%2)*35} r="18" fill={accent} opacity={p}/>)}
    </g>,
    kinetic_data: <g>
      <text x="160" y="190" fontSize="34" fontWeight="900" fill={muted}>PERUBAHAN</text>
      {[0,1].map(n=><g key={n}>
        <rect x="160" y={260+n*210} width="650" height="90" rx="14" fill="#E9DFC9"/>
        <rect x="160" y={260+n*210} width={650*(n===0?1:.72)*p} height="90" rx="14" fill={n===0?muted:accent}/>
      </g>)}
      <text x="480" y="650" textAnchor="middle" fontSize="76" fontWeight="900" fill={ink}>{Math.round(p*100)}%</text>
    </g>,
    product_exploded_view: <g>
      <circle cx="480" cy="390" r="210" fill={accent} opacity=".10"/>
      <g transform={`translate(480 390) rotate(${frame * .35})`}>
        <rect x="-105" y="-125" width="210" height="250" rx="28" fill="#D8D0B7" stroke={ink} strokeWidth="10"/>
        <rect x="-65" y="-85" width="130" height="170" rx="14" fill="#E9DFC9" stroke={muted} strokeWidth="7"/>
        <circle cx="0" cy="0" r="42" fill={accent} stroke={ink} strokeWidth="8"/>
      </g>
      {line("M250 220L365 300 M595 300L740 205 M250 565L365 485 M595 485L740 580", 8)}
      {[ [210,190],[760,175],[210,600],[770,610] ].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="25" fill={accent} stroke={ink} strokeWidth="7"/>)}
    </g>,
    financial_infographic: <g>
      <text x="480" y="185" textAnchor="middle" fontSize="38" fontWeight="900" fill={muted}>RINGKASAN DATA</text>
      {[0,1,2,3].map((n)=><g key={n}>
        <rect x={145+n*175} y={560-(n+1)*65} width="105" height={(n+1)*65} rx="12" fill={n===3?accent:"#B8AA91"}/>
        <text x={197+n*175} y="610" textAnchor="middle" fontSize="24" fontWeight="800" fill={ink}>{["A","B","C","D"][n]}</text>
      </g>)}
      <path d="M120 560H850" stroke={ink} strokeWidth="8" strokeLinecap="round"/>
      <text x="480" y="700" textAnchor="middle" fontSize="54" fontWeight="900" fill={ink}>{Math.round(p*100)}%</text>
    </g>,
    editorial_storytelling: <g>
      <rect x="185" y="130" width="590" height="540" rx="18" fill="#E9DFC9" stroke={ink} strokeWidth="10"/>
      <rect x="225" y="175" width="510" height="235" rx="12" fill={accent} opacity=".85"/>
      <path d="M260 350L390 235 500 330 590 250 700 350" fill="none" stroke="#F1EBDD" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="225" y="450" width="390" height="18" rx="9" fill={ink} opacity={p}/>
      <rect x="225" y="495" width="470" height="14" rx="7" fill={muted} opacity=".7"/>
      <rect x="225" y="535" width="430" height="14" rx="7" fill={muted} opacity=".55"/>
      <rect x="225" y="575" width={300*p} height="14" rx="7" fill={accent}/>
    </g>,
    visual_metaphor: <g>
      {[0,1,2].map(n=><g key={n} transform={`translate(${280+n*200} 390) rotate(${frame*(n%2?-.8:1)})`}>
        <circle r="105" fill="#E9DFC9" stroke={ink} strokeWidth="10"/>
        {Array.from({length:8},(_,i)=><rect key={i} x="-12" y="-145" width="24" height="42" rx="6" fill={accent} transform={`rotate(${i*45})`}/>)}
        <circle r="30" fill={ink}/>
      </g>)}
    </g>,
  };

  return <svg viewBox="0 0 960 820" width="100%" height="100%" role="img" aria-label={`${type}: ${title}`}>
    <g opacity={p}>{visual[type]}</g>
    <text x="480" y="760" textAnchor="middle" fontSize="28" fontWeight="900" letterSpacing="5" fill={muted}>{type.replace(/_/g," ").toUpperCase()}</text>
  </svg>;
};
