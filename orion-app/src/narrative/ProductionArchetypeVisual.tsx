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
      <path d={line("M600 320h105 M600 370h75 M600 420h90", 12)}/>
      <path d={`M570 490 l35 35 70 -85`} fill="none" stroke={accent} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray="220" strokeDashoffset={220 * (1-p)}/>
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
