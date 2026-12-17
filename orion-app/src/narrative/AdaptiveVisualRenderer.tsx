import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { directSmartNarrativeScene, type VisualDirectorInput } from "./AdaptiveVisualDirector";
import type { VisualArchetype } from "./sceneSchema";

type DemoInput = VisualDirectorInput & { archetype: VisualArchetype; label: string };

const demos: DemoInput[] = [
  {
    label: "OBJECT TRANSFORMATION",
    title: "Dari bahan menjadi produk",
    narration: "Bahan diperiksa, dibentuk, lalu dirakit menjadi produk siap digunakan.",
    durationFrames: 150, focalSubject: "Komponen produk yang berubah melalui proses produksi",
    intentOverride: "process_or_progression", archetypeOverride: "object_transformation", archetype: "object_transformation",
    cues: [
      { id: "inspect", text: "bahan diperiksa", startFrame: 12, endFrame: 48 },
      { id: "formed", text: "dibentuk", startFrame: 52, endFrame: 88 },
      { id: "assembled", text: "dirakit menjadi produk", startFrame: 92, endFrame: 142 },
    ],
  },
  {
    label: "KINETIC DATA",
    title: "Perbaikan waktu proses",
    narration: "Waktu proses turun 24 persen. Kapasitas produksi pun meningkat.",
    durationFrames: 150, focalSubject: "Perbandingan waktu proses sebelum dan sesudah perbaikan",
    intentOverride: "data_or_numbers", archetypeOverride: "kinetic_data", archetype: "kinetic_data",
    cues: [
      { id: "drop", text: "turun 24 persen", startFrame: 18, endFrame: 78 },
      { id: "capacity", text: "kapasitas produksi meningkat", startFrame: 82, endFrame: 142 },
    ],
  },
  {
    label: "MAP JOURNEY",
    title: "Cikarang menuju Jakarta",
    narration: "Perjalanan dimulai dari Cikarang dan bergerak menuju pusat distribusi di Jakarta.",
    durationFrames: 150, focalSubject: "Rute perjalanan dari Cikarang ke Jakarta",
    intentOverride: "place_and_origin", archetypeOverride: "map_journey", archetype: "map_journey",
    cues: [{ id: "route", text: "Cikarang menuju Jakarta", startFrame: 18, endFrame: 138 }],
  },
  {
    label: "CHARACTER ACTION",
    title: "Pemeriksaan kualitas",
    narration: "Seorang operator memeriksa komponen, menemukan ketidaksesuaian, lalu memberi tanda.",
    durationFrames: 150, focalSubject: "Operator yang memeriksa komponen",
    intentOverride: "person_or_character", archetypeOverride: "character_action", archetype: "character_action",
    cues: [
      { id: "inspect", text: "memeriksa komponen", startFrame: 15, endFrame: 70 },
      { id: "mark", text: "memberi tanda", startFrame: 76, endFrame: 140 },
    ],
  },
  {
    label: "STICKMAN SPLIT SCREEN",
    title: "Lembur atau pulang tepat waktu",
    narration: "Di satu sisi, pekerjaan terus menumpuk. Di sisi lain, pekerjaan diselesaikan dengan alur yang lebih teratur.",
    durationFrames: 150, focalSubject: "Dua karakter dalam dua situasi kerja yang berbeda",
    intentOverride: "cause_and_effect", archetypeOverride: "character_split_screen", archetype: "character_split_screen",
    cues: [
      { id: "overtime", text: "pekerjaan terus menumpuk", startFrame: 16, endFrame: 72 },
      { id: "organized", text: "alur yang lebih teratur", startFrame: 78, endFrame: 142 },
    ],
  },
  {
    label: "VISUAL METAPHOR",
    title: "Kerja sama menggerakkan sistem",
    narration: "Seperti roda yang saling terhubung, kerja sama membuat seluruh sistem bergerak.",
    durationFrames: 150, focalSubject: "Roda-roda yang saling terhubung",
    intentOverride: "concept_or_transition", archetypeOverride: "visual_metaphor", archetype: "visual_metaphor",
    cues: [{ id: "together", text: "seluruh sistem bergerak", startFrame: 25, endFrame: 140 }],
  },
];

const plans = demos.map((d) => directSmartNarrativeScene(d));
const C = { bg: "#071521", panel: "#102738", gold: "#F0C45E", white: "#F7F5EF", muted: "#9FB1BD", green: "#8ED0A6", coral: "#F18D78" };

const useMotion = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 105, mass: 0.8 } });
  return { frame, pop, rise: interpolate(frame, [0, 22], [42, 0], { extrapolateRight: "clamp" }) };
};

const ObjectScene: React.FC = () => {
  const { frame, pop } = useMotion();
  const shift = interpolate(frame, [0, 42, 86, 132], [-180, -70, 55, 145], { extrapolateRight: "clamp" });
  const turn = interpolate(frame, [0, 45, 90, 140], [0, 0, 45, 90], { extrapolateRight: "clamp" });
  return <svg viewBox="0 0 900 700" width="100%" height="100%">
    <defs><linearGradient id="metal" x1="0" x2="1"><stop stopColor="#7F9BA9"/><stop offset=".5" stopColor="#E5D6A7"/><stop offset="1" stopColor="#7893A1"/></linearGradient></defs>
    <ellipse cx="450" cy="570" rx="310" ry="35" fill="#0E3141"/>
    <g transform={`translate(${450 + shift} 330) rotate(${turn}) scale(${0.8 + pop * 0.2})`}>
      <rect x="-130" y="-105" width="260" height="210" rx="24" fill="url(#metal)" stroke={C.gold} strokeWidth="7"/>
      <path d="M-95 -60H95M-95 0H95M-95 60H95" stroke="#405C6B" strokeWidth="12" opacity=".7"/>
      <circle cx="-65" cy="-75" r="12" fill={C.gold}/><circle cx="65" cy="75" r="12" fill={C.gold}/>
    </g>
    {[0,1,2].map((n)=><g key={n} opacity={interpolate(frame,[n*38,n*38+18],[0,.8],{extrapolateLeft:"clamp",extrapolateRight:"clamp"})}>
      <path d={`M${170+n*280} 510v-70l40-30 40 30v70`} fill="none" stroke={n===2?C.green:C.gold} strokeWidth="7" strokeLinecap="round"/>
    </g>)}
    <path d="M150 590H750" stroke="#456273" strokeWidth="3" strokeDasharray="8 12"/>
  </svg>;
};

const DataScene: React.FC = () => {
  const { frame } = useMotion();
  const before = interpolate(frame,[15,75],[0,300],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const after = interpolate(frame,[35,105],[0,228],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const count = Math.round(interpolate(frame,[18,78],[0,24],{extrapolateLeft:"clamp",extrapolateRight:"clamp"}));
  return <svg viewBox="0 0 900 700" width="100%" height="100%">
    <text x="100" y="130" fill={C.muted} fontSize="30" fontWeight="700">SEBELUM</text>
    <text x="100" y="390" fill={C.muted} fontSize="30" fontWeight="700">SESUDAH</text>
    <rect x="100" y="165" width="650" height="100" rx="18" fill="#203B4B"/>
    <rect x="100" y="165" width={before} height="100" rx="18" fill={C.coral}/>
    <rect x="100" y="425" width="650" height="100" rx="18" fill="#203B4B"/>
    <rect x="100" y="425" width={Math.max(0,650-after)} height="100" rx="18" fill={C.green}/>
    <text x="770" y="230" fill={C.white} fontSize="44" textAnchor="end" fontWeight="900">100</text>
    <text x="770" y="490" fill={C.white} fontSize="44" textAnchor="end" fontWeight="900">{Math.max(0,100-count)}</text>
    <circle cx="450" cy="625" r="58" fill="#17384A" stroke={C.gold} strokeWidth="5"/>
    <text x="450" y="640" fill={C.gold} fontSize="42" textAnchor="middle" fontWeight="900">-{count}%</text>
  </svg>;
};

const MapScene: React.FC = () => {
  const { frame } = useMotion();
  const progress = interpolate(frame,[15,132],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  return <svg viewBox="0 0 900 700" width="100%" height="100%">
    <path d="M90 120L260 80 390 150 530 95 790 170 735 330 810 480 610 620 420 550 250 640 110 470 160 300Z" fill="#102E40" stroke="#31566A" strokeWidth="5"/>
    {[0,1,2,3,4,5].map(i=><path key={i} d={`M${130+i*115} 140 Q${210+i*70} 330 ${160+i*110} 570`} stroke="#345267" strokeWidth="2" fill="none" opacity=".7"/>)}
    <path d="M205 450 Q300 350 390 395 T570 300 T720 220" stroke="#375A6D" strokeWidth="13" fill="none" strokeLinecap="round"/>
    <path pathLength="1" d="M205 450 Q300 350 390 395 T570 300 T720 220" stroke={C.gold} strokeWidth="8" fill="none" strokeDasharray="1" strokeDashoffset={1-progress}/>
    <circle cx="205" cy="450" r="22" fill={C.green}/><circle cx="720" cy="220" r="22" fill={C.gold}/>
    <circle cx={205+515*progress} cy={450-230*progress} r="17" fill={C.white} stroke={C.gold} strokeWidth="7"/>
    <text x="205" y="510" fill={C.white} fontSize="28" textAnchor="middle" fontWeight="800">CIKARANG</text>
    <text x="720" y="170" fill={C.white} fontSize="28" textAnchor="middle" fontWeight="800">JAKARTA</text>
  </svg>;
};

const CharacterScene: React.FC = () => {
  const { frame, pop } = useMotion();
  const arm = interpolate(frame,[20,55,82,120],[0,-65,-65,0],{extrapolateRight:"clamp"});
  const mark = interpolate(frame,[78,105],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  return <svg viewBox="0 0 900 700" width="100%" height="100%">
    <ellipse cx="450" cy="600" rx="190" ry="28" fill="#0E3141"/>
    <circle cx="390" cy="190" r="68" fill="#D9B18B"/>
    <path d="M325 175Q330 95 410 112Q465 130 452 188Q420 150 325 175" fill="#243D4D"/>
    <path d="M330 285Q390 245 455 285L500 480H295Z" fill="#2C7181" stroke="#9CC6CB" strokeWidth="5" transform={`translate(0 ${(1-pop)*40})`}/>
    <path d={`M330 315L${490+arm} 365L${530+arm} 300`} stroke="#D9B18B" strokeWidth="36" strokeLinecap="round" fill="none"/>
    <path d="M355 475L335 585M445 475L475 585" stroke="#9EB2BD" strokeWidth="42" strokeLinecap="round"/>
    <rect x="525" y="245" width="190" height="210" rx="20" fill="#17394B" stroke={C.gold} strokeWidth="5"/>
    <rect x="555" y="275" width="130" height="150" rx="10" fill="#244D5D"/>
    <path d="M575 320h90M575 355h70M575 390h80" stroke={C.muted} strokeWidth="8" strokeLinecap="round"/>
    <path d="M610 290l28 28-28 28" stroke={C.green} strokeWidth="8" fill="none" opacity={mark}/>
  </svg>;
};

const SplitScreenScene: React.FC = () => {
  const { frame } = useMotion();
  const left = interpolate(frame,[0,45,90,140],[0,1,1,0],{extrapolateRight:"clamp"});
  const right = interpolate(frame,[0,45,90,140],[0,0,1,1],{extrapolateRight:"clamp"});
  return <svg viewBox="0 0 900 700" width="100%" height="100%">
    <rect x="35" y="55" width="400" height="585" rx="22" fill="#142C3B" stroke={C.coral} strokeWidth="6"/>
    <rect x="465" y="55" width="400" height="585" rx="22" fill="#173D3B" stroke={C.green} strokeWidth="6"/>
    <text x="235" y="115" textAnchor="middle" fill={C.white} fontSize="28" fontWeight="900">LEMBUR</text>
    <text x="665" y="115" textAnchor="middle" fill={C.white} fontSize="28" fontWeight="900">TERATUR</text>
    <path d="M65 535H405M495 535H835" stroke="#78909C" strokeWidth="7"/>
    <g transform={`translate(230 ${360+Math.sin(frame*.1)*5})`}>
      <circle cy="-85" r="38" fill="#D9B18B"/>
      <path d="M0 -45V75M0 -10L-55 30M0 -10L55 15M0 75L-40 135M0 75L40 135" stroke={C.white} strokeWidth="20" strokeLinecap="round" fill="none"/>
      <rect x="-85" y="120" width={90+left*95} height="25" rx="8" fill={C.coral}/>
    </g>
    <g transform={`translate(665 ${360+Math.sin(frame*.1+1)*5})`}>
      <circle cy="-85" r="38" fill="#D9B18B"/>
      <path d="M0 -45V75M0 -10L-55 -45M0 -10L55 -45M0 75L-40 135M0 75L40 135" stroke={C.white} strokeWidth="20" strokeLinecap="round" fill="none"/>
      <path d="M-60 -45l-12 -28M60 -45l12 -28" stroke="#D9B18B" strokeWidth="16" strokeLinecap="round"/>
      <path d="M-75 120H75" stroke={C.green} strokeWidth={10+right*12} strokeLinecap="round"/>
    </g>
    <path d="M450 70V625" stroke={C.gold} strokeWidth="5" strokeDasharray="12 12"/>
  </svg>;
};

const MetaphorScene: React.FC = () => {
  const { frame } = useMotion();
  const rotation = interpolate(frame,[0,140],[0,190]);
  return <svg viewBox="0 0 900 700" width="100%" height="100%">
    {[0,1,2].map((n)=><g key={n} transform={`translate(${300+n*150} 350) rotate(${rotation*(n%2?-.7:1)})`}>
      <circle r="105" fill="#16384A" stroke={n===1?C.green:C.gold} strokeWidth="10"/>
      {Array.from({length:10},(_,i)=><rect key={i} x="-12" y="-142" width="24" height="42" rx="6" fill={n===1?C.green:C.gold} transform={`rotate(${i*36})`}/>)}
      <circle r="34" fill={C.bg} stroke={C.white} strokeWidth="7"/>
    </g>)}
    <path d="M405 350H445M555 350H595" stroke={C.white} strokeWidth="12" strokeLinecap="round"/>
    <path d="M450 350l-15-15v30zM590 350l-15-15v30z" fill={C.white}/>
  </svg>;
};

const ProductExplodedScene: React.FC = () => {
  const { frame } = useMotion();
  const spread = interpolate(frame, [12, 72, 138], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <svg viewBox="0 0 900 700" width="100%" height="100%">
    <ellipse cx="450" cy="590" rx="220" ry="25" fill="#0E3141"/>
    <g transform={`translate(450 360)`}>
      <rect x="-135" y="-95" width="270" height="190" rx="25" fill="#7F9BA9" stroke={C.gold} strokeWidth="8"/>
      <circle r="58" fill={C.bg} stroke={C.white} strokeWidth="8"/>
      <g transform={`translate(0 ${-170*spread}) rotate(${frame*.5})`}>
        <rect x="-75" y="-35" width="150" height="70" rx="12" fill={C.gold} stroke={C.white} strokeWidth="6"/>
      </g>
      <g transform={`translate(0 ${170*spread})`}>
        <rect x="-105" y="-28" width="210" height="56" rx="10" fill={C.green} stroke={C.white} strokeWidth="6"/>
      </g>
    </g>
    <path d={`M450 170V${205+90*spread} M450 550V${515-90*spread}`} stroke={C.gold} strokeWidth="8" strokeDasharray="10 12"/>
  </svg>;
};

const FinanceScene: React.FC = () => {
  const { frame } = useMotion();
  const p = interpolate(frame, [15, 120], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <svg viewBox="0 0 900 700" width="100%" height="100%">
    <text x="110" y="145" fill={C.gold} fontSize="30" fontWeight="900">ALOKASI ANGGARAN</text>
    <rect x="110" y="190" width="680" height="82" rx="15" fill="#203B4B"/>
    <rect x="110" y="190" width={680*p} height="82" rx="15" fill={C.gold}/>
    <path d="M450 275V365L245 450M450 365L655 450" stroke={C.white} strokeWidth="8" fill="none"/>
    <rect x="115" y="450" width="260" height="120" rx="15" fill={C.coral}/>
    <rect x="525" y="450" width="260" height="120" rx="15" fill={C.green}/>
    <text x="245" y="520" fill={C.bg} textAnchor="middle" fontSize="28" fontWeight="900">OPERASIONAL</text>
    <text x="655" y="520" fill={C.bg} textAnchor="middle" fontSize="28" fontWeight="900">TABUNGAN</text>
    <text x="450" y="640" fill={C.white} textAnchor="middle" fontSize="48" fontWeight="900">{Math.round(p*100)}% TERALOKASI</text>
  </svg>;
};

const EditorialScene: React.FC = () => {
  const { frame } = useMotion();
  const p = interpolate(frame, [10, 120], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <svg viewBox="0 0 900 700" width="100%" height="100%">
    <rect x="125" y="75" width="650" height="555" rx="12" fill="#F7F5EF" stroke={C.gold} strokeWidth="8"/>
    <rect x="165" y="120" width="570" height="16" fill={C.coral}/>
    <text x="165" y="205" fill={C.bg} fontSize="28" fontWeight="900">CATATAN REDAKSI</text>
    {[0,1,2].map(i=><rect key={i} x="165" y={245+i*38} width={500-i*45} height="10" rx="5" fill="#8B9AA0" opacity={p}/>)}
    <rect x="165" y="390" width={570*p} height="120" fill="#E9DFC9" stroke={C.bg} strokeWidth="4"/>
    <path d="M195 425H700M195 465H630" stroke={C.gold} strokeWidth="9" strokeLinecap="round"/>
    <circle cx={190+500*p} cy="555" r="24" fill={C.coral}/>
    <text x="450" y="600" fill={C.bg} fontSize="23" textAnchor="middle" fontWeight="900">FAKTA • SUMBER • KONTEKS</text>
  </svg>;
};

const visualByType: Record<VisualArchetype, React.FC> = {
  object_transformation: ObjectScene,
  kinetic_data: DataScene,
  map_journey: MapScene,
  character_action: CharacterScene,
  character_split_screen: SplitScreenScene,\n  product_exploded_view: ProductExplodedScene,\n  financial_infographic: FinanceScene,\n  editorial_storytelling: EditorialScene,
  visual_metaphor: MetaphorScene,
  cinematic_photo: MetaphorScene,
  animated_diagram: DataScene,
  timeline: MapScene,
};

const RendererCard: React.FC<{ item: DemoInput; index: number }> = ({ item, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });
  const activeCue = item.cues?.find((cue) => frame >= cue.startFrame && frame < cue.endFrame);
  const Visual = visualByType[item.archetype];
  const plan = plans[index];
  return <AbsoluteFill style={{ background: C.bg, color: C.white, fontFamily: "Arial, sans-serif", overflow: "hidden" }}>
    <AbsoluteFill style={{ opacity: .12, backgroundImage: "linear-gradient(rgba(255,255,255,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.10) 1px,transparent 1px)", backgroundSize: "64px 64px" }}/>
    <div style={{ position: "absolute", top: 92, left: 70, right: 70, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ color: C.gold, fontSize: 20, fontWeight: 900, letterSpacing: 4 }}>ORION V9.2 / ADAPTIVE RENDERER</span>
      <span style={{ color: C.muted, fontSize: 19 }}>{String(index+1).padStart(2,"0")} / 09</span>
    </div>
    <div style={{ position: "absolute", top: 175, left: 70, right: 70, opacity: enter, transform: `translateY(${(1-enter)*30}px)` }}>
      <div style={{ color: C.muted, fontSize: 20, letterSpacing: 3, fontWeight: 800 }}>{item.label}</div>
      <div style={{ marginTop: 14, fontSize: 54, lineHeight: 1.05, fontWeight: 900 }}>{item.title}</div>
    </div>
    <div style={{ position: "absolute", top: 440, left: 48, right: 48, height: 770, transform: `scale(${.94+enter*.06})` }}>
      <Visual/>
    </div>
    <div style={{ position: "absolute", left: 72, right: 72, bottom: 310, minHeight: 150, padding: "28px 30px", background: "rgba(16,39,56,.94)", borderLeft: `8px solid ${activeCue ? C.gold : C.green}`, opacity: .98 }}>
      <div style={{ color: C.muted, fontSize: 18, letterSpacing: 2, fontWeight: 800 }}>NARASI / KINETIC CUE</div>
      <div style={{ marginTop: 12, fontSize: 37, lineHeight: 1.15, fontWeight: 900, color: activeCue?C.gold:C.white }}>{activeCue?.text ?? item.narration}</div>
    </div>
    <div style={{ position: "absolute", left: 72, right: 72, bottom: 220, height: 5, background: "#244253" }}>
      <div style={{ width: `${(frame/item.durationFrames)*100}%`, height: "100%", background: C.gold }}/>
    </div>
    <div style={{ position: "absolute", left: 72, right: 72, bottom: 145, display: "flex", justifyContent: "space-between", color: C.muted, fontSize: 18 }}>
      <span>VISUAL INTENT: {plan.spec.intent.replace(/_/g," ").toUpperCase()}</span>
      <span>CAMERA: {plan.spec.camera.replace(/_/g," ").toUpperCase()}</span>
    </div>
  </AbsoluteFill>;
};

export const AdaptiveVisualRendererShowcase: React.FC = () => (
  <AbsoluteFill>
    {demos.map((item,index)=><Sequence key={item.label} from={index*item.durationFrames} durationInFrames={item.durationFrames}>
      <RendererCard item={item} index={index}/>
    </Sequence>)}
  </AbsoluteFill>
);

export const ADAPTIVE_VISUAL_RENDERER_DURATION = demos.reduce((sum,item)=>sum+item.durationFrames,0);
