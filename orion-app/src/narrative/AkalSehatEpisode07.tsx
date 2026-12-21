import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AKAL_SEHAT_COPY } from "./akalSehatCopy";
import { validateCopyFields } from "./copyQualityGate";
import { KineticTypography } from "./KineticTypographyPresets";
import { NarrativeMotionCue, ObjectFocusPulse } from "./MotionChoreographyV37";

const FPS = 24;
const DURATION = 1180; // 49.1667s; rounded to the 49.189s source VO.
const C = {
  ink: "#17242B",
  ink2: "#233640",
  paper: "#F4F0E7",
  white: "#FFFCF5",
  muted: "#B9C2C0",
  gold: "#D8B878",
  sage: "#9AB6A0",
  terracotta: "#C77D5D",
  blue: "#8BAFC2",
  line: "rgba(244,240,231,.16)",
};
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const copyIssues = validateCopyFields(AKAL_SEHAT_COPY);
if (copyIssues.length) {
  throw new Error("Bab 07 copy validation failed: " + copyIssues.map((x) => x.id + ":" + x.code).join(", "));
}
const COPY: Record<string, string> = {};
AKAL_SEHAT_COPY.forEach((item) => { COPY[item.id] = item.text; });
const copy = (id: string) => {
  const value = COPY[id];
  if (!value) throw new Error(`Missing canonical copy id: ${id}`);
  return value;
};

type CardEntrance = "left" | "right" | "bottom" | "orbit" | "stack";
type CardData = { id: string; titleId: string; detailId?: string; accent?: string; entrance?: CardEntrance };
type SceneData = {
  number: string;
  titleId: string;
  kicker: string;
  start: number;
  duration: number;
  visual: "opening" | "body" | "activity" | "nourish" | "reading" | "knowledge" | "closing";
  cards?: CardData[];
};
const SCENES: SceneData[] = [
  { number: "01", titleId: "opening-question", kicker: "AL-MAHFUZHAT / BAB 07", start: 0, duration: 120, visual: "opening" },
  { number: "02", titleId: "scene-02-title", kicker: "TUBUH & PIKIRAN", start: 120, duration: 160, visual: "body", cards: [{ id: "quote-1", titleId: "quote-arabic-01" }, { id: "meaning-1", titleId: "quote-id-01" }] },
  { number: "03", titleId: "scene-03-title", kicker: "KESEIMBANGAN HIDUP", start: 280, duration: 180, visual: "activity", cards: [
    { id: "move", titleId: "activity-01", detailId: "activity-01-detail", accent: C.sage },
    { id: "work", titleId: "activity-02", detailId: "activity-02-detail", accent: C.gold },
    { id: "learn", titleId: "activity-03", detailId: "activity-03-detail", accent: C.blue },
  ] },
  { number: "04", titleId: "scene-04-title", kicker: "ASUPAN PIKIRAN", start: 460, duration: 140, visual: "nourish", cards: [{ id: "thought", titleId: "scene-04-key" }] },
  { number: "05", titleId: "scene-05-title", kicker: "TEMAN SEPANJANG WAKTU", start: 600, duration: 180, visual: "reading", cards: [{ id: "quote-2", titleId: "quote-arabic-02" }, { id: "meaning-2", titleId: "quote-id-02" }] },
  { number: "06", titleId: "scene-06-title", kicker: "JENDELA PENGETAHUAN", start: 780, duration: 200, visual: "knowledge", cards: [
    { id: "science", titleId: "knowledge-01", accent: C.sage },
    { id: "history", titleId: "knowledge-02", accent: C.gold },
    { id: "nature", titleId: "knowledge-03", accent: C.blue },
    { id: "ideas", titleId: "knowledge-04", accent: C.terracotta },
  ] },
  { number: "07", titleId: "scene-07-title", kicker: "PENUTUP / BAB 07", start: 980, duration: 200, visual: "closing", cards: [
    { id: "close-1", titleId: "closing-01", accent: C.sage },
    { id: "close-2", titleId: "closing-02", accent: C.gold },
    { id: "close-3", titleId: "closing-03", accent: C.blue },
  ] },
];

const ease = (frame: number, start: number, end: number) =>
  interpolate(frame, [start, Math.max(start + 1, end)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });

const Background: React.FC<{ frame: number; scene: number }> = ({ frame, scene }) => {
  const drift = interpolate(frame, [0, DURATION], [0, -38], clamp);
  const glowX = 220 + (scene % 2) * 620;
  return <AbsoluteFill style={{ background: "linear-gradient(145deg,#17242B 0%,#233640 58%,#142027 100%)", overflow: "hidden" }}>
    <div style={{ position: "absolute", width: 850, height: 850, borderRadius: "50%", left: glowX - 425, top: 520, background: "radial-gradient(circle,rgba(216,184,120,.13),transparent 68%)", transform: `translateY(${Math.sin(frame / 80) * 14}px)` }} />
    <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, opacity: 0.12 }}>
      <g transform={`translate(${drift} 0)`}>
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={i * 100} y1="0" x2={i * 100} y2="1920" stroke={C.line} strokeWidth="1" />)}
        {Array.from({ length: 20 }, (_, i) => <line key={i} x1="0" y1={i * 100} x2="1080" y2={i * 100} stroke={C.line} strokeWidth="1" />)}
      </g>
    </svg>
  </AbsoluteFill>;
};

const Character: React.FC<{ frame: number; action?: "point" | "read" | "walk" | "explain" }> = ({ frame, action = "explain" }) => {
  // Frame-driven performance: no timers, randomness, or external animation state.
  const walking = action === "walk";
  const reading = action === "read";
  const cycle = frame * (walking ? 0.22 : 0.105);
  const step = Math.sin(cycle);
  const bob = Math.abs(Math.sin(cycle)) * (walking ? 9 : 2.5);
  const torsoTilt = reading ? 3 + Math.sin(cycle * 0.55) * 1.4 : walking ? Math.sin(cycle) * 2.8 : Math.sin(cycle * 0.7) * 1.5;
  const gesture = reading ? -25 + Math.sin(cycle) * 5
    : walking ? -18 + step * 22
      : action === "point" ? -48 + Math.sin(cycle * 0.65) * 5
        : -34 + Math.sin(cycle * 0.8) * 25;
  const headTilt = reading ? 7 + Math.sin(cycle * 0.55) * 2 : -2 + Math.sin(cycle * 0.65) * 3;
  const blink = Math.max(0, 1 - Math.abs(((frame + 17) % 91) - 45) / 2.4);
  const appear = spring({ frame: Math.max(0, frame - 8), fps: FPS, config: { damping: 24, stiffness: 78, mass: 1 } });
  const breathe = 1 + Math.sin(frame * 0.07) * 0.009;
  const strideX = walking ? Math.sin(cycle) * 15 : 0;
  return <div style={{ position: "absolute", left: 72, bottom: 235, width: 330, height: 600, opacity: appear, transform: `translate3d(${strideX}px,${(1 - appear) * 55 + bob}px,0) rotate(${torsoTilt}deg) scaleY(${breathe})`, transformOrigin: "50% 100%" }}>
    <svg viewBox="0 0 330 600" width="100%" height="100%">
      <ellipse cx="160" cy="570" rx="115" ry="18" fill="#000" opacity=".22"/>
      <g style={{ transformOrigin: "126px 390px", transform: `rotate(${walking ? step * 15 : 0}deg)` }}>
        <path d="M105 360 L88 550 Q125 572 151 550 L163 390Z" fill="#273C46"/>
        <path d="M88 545 Q120 530 151 548 L158 578 L72 578 Q68 558 88 545Z" fill="#D8B878"/>
      </g>
      <g style={{ transformOrigin: "200px 390px", transform: `rotate(${walking ? -step * 15 : 0}deg)` }}>
        <path d="M169 390 L181 550 Q220 570 245 548 L222 350Z" fill="#304B55"/>
        <path d="M181 546 Q213 531 245 545 L264 578 L177 578Z" fill="#D8B878"/>
      </g>
      <path d="M87 230 Q160 194 235 230 L248 405 Q163 450 72 405Z" fill="#E8E3D8"/>
      <path d="M132 215 L164 265 L198 215" fill="none" stroke="#C77D5D" strokeWidth="12" strokeLinecap="round"/>
      <rect x="130" y="166" width="65" height="72" rx="22" fill="#B97D5B"/>
      <g style={{ transformOrigin: "162px 180px", transform: `rotate(${headTilt}deg)` }}>
        <ellipse cx="162" cy="126" rx="78" ry="92" fill="#C98D6A"/>
        <path d="M85 120 Q83 34 164 28 Q245 32 241 128 Q213 76 167 78 Q121 78 85 120Z" fill="#28343A"/>
        <g style={{ transformOrigin: "162px 135px", transform: `scaleY(${1 - blink * 0.88})` }}>
          <path d="M112 133 Q128 143 141 133 M184 133 Q198 143 212 133" stroke="#28343A" strokeWidth="7" strokeLinecap="round" fill="none"/>
        </g>
        <path d="M145 174 Q164 187 184 174" stroke="#854D42" strokeWidth="6" strokeLinecap="round" fill="none"/>
      </g>
      <g style={{ transformOrigin: "84px 250px", transform: `rotate(${walking ? -step * 20 : reading ? -8 : 10 + Math.sin(cycle) * 8}deg)` }}>
        <path d="M84 250 Q42 285 56 386" stroke="#C98D6A" strokeWidth="32" strokeLinecap="round" fill="none"/>
        <circle cx="56" cy="386" r="16" fill="#C98D6A"/>
      </g>
      <g style={{ transformOrigin: "220px 255px", transform: `rotate(${gesture}deg)` }}>
        <path d="M220 255 Q276 280 282 352" stroke="#C98D6A" strokeWidth="34" strokeLinecap="round" fill="none"/>
        <circle cx="284" cy="357" r="19" fill="#C98D6A"/>
        <path d="M284 357 L315 322" stroke="#C98D6A" strokeWidth="12" strokeLinecap="round"/>
      </g>
    </svg>
  </div>;
};
const Book: React.FC<{ frame: number; compact?: boolean }> = ({ frame, compact = false }) => {
  const open = ease(frame, 10, 44);
  const turn = ease(frame, 44, 66);
  const scale = compact ? 0.78 : 1;
  const pageLift = Math.sin(turn * Math.PI) * 5;
  const focus = ease(frame, 8, 34);
  return <div style={{
    position: "absolute", left: compact ? 390 : 330, top: compact ? 730 : 650,
    width: 430, height: 280,
    transform: `perspective(1100px) scale(${scale}) translateY(${Math.sin(frame / 16) * 4 - pageLift}px) rotateX(${(1-focus) * 3}deg) rotateZ(${Math.sin(frame / 38) * 0.65}deg)` ,
    transformOrigin: "center",
    filter: `drop-shadow(0 18px 24px rgba(0,0,0,${0.12 + focus * 0.12}))`,
  }}>
    <svg viewBox="0 0 430 280" width="100%" height="100%">
      <ellipse cx="215" cy="242" rx="190" ry="24" fill="#000" opacity=".24"/>
      <path d="M215 65 Q125 20 30 58 L30 218 Q125 183 215 232Z" fill="#FFF9EA" stroke="#D8B878" strokeWidth="7"/>
      <path d="M215 65 Q305 20 400 58 L400 218 Q305 183 215 232Z" fill="#F0E5CF" stroke="#D8B878" strokeWidth="7"/>
      <path d={`M215 65 Q${215 - 90 * open} 25 ${30 + 185 * open} 58 L${30 + 185 * open} 218 Q${215 - 90 * open} 185 215 232Z`} fill="#FFFDF7" stroke="#D8B878" strokeWidth="4"/>
      <path d="M215 65 Q305 20 400 58 L400 218 Q305 183 215 232Z" fill="#F0E5CF" stroke="#D8B878" strokeWidth="4"/>
      {[0,1,2].map((i) => <g key={i} opacity={open}>
        <line x1="62" y1={105+i*35} x2="180" y2={105+i*35} stroke="#B8AA92" strokeWidth="5" strokeLinecap="round"/>
        <line x1="250" y1={105+i*35} x2="368" y2={105+i*35} stroke="#B8AA92" strokeWidth="5" strokeLinecap="round"/>
      </g>)}
      <path d="M216 67 Q245 85 250 220" stroke="#D8B878" strokeWidth="4" fill="none" opacity={turn}/>
      <path d="M215 68 Q250 78 250 218" stroke="#C77D5D" strokeWidth="3" fill="none" opacity={turn * 0.75}
        transform={`translate(${Math.sin(turn * Math.PI) * 7},0)`}/>
    </svg>
  </div>;
};

const InfoCard: React.FC<{ data: CardData; index: number; frame: number; count: number; duration: number; lower?: boolean }> = ({ data, index, frame, count, duration, lower = false }) => {
  const start = 14 + index * (count > 2 ? 8 : 13);
  const p = spring({ frame: Math.max(0, frame - start), fps: FPS, config: { damping: 27, stiffness: 82, mass: 1.05 } });
  const fadeOut = interpolate(frame, [duration - 16, duration - 2], [1, 0], clamp);
  const accent = data.accent ?? C.gold;
  const title = copy(data.titleId);
  const signal = 0.5 + 0.5 * Math.sin((frame - start) * 0.16);
  const focusIn = interpolate(frame, [start + 18 + index * 12, start + 30 + index * 12], [0, 1], clamp);
  const focusOut = interpolate(frame, [start + 54 + index * 12, start + 70 + index * 12], [1, 0], clamp);
  const focus = focusIn * focusOut;
  const activeGlow = p * (0.25 + signal * 0.2 + focus * 0.55);
  const isArabic = data.titleId.startsWith("quote-arabic");
  const entrance = data.entrance ?? (index % 4 === 0 ? "left" : index % 4 === 1 ? "right" : index % 4 === 2 ? "bottom" : "orbit");
  const remaining = 1 - p;
  const offset = entrance === "left" ? [-72, 14] : entrance === "right" ? [72, 14] : entrance === "bottom" ? [0, 58] : entrance === "orbit" ? [Math.cos(index * 1.3) * 64, Math.sin(index * 1.3) * 44] : [index * 10, 34];
  const rotation = entrance === "orbit" ? (index % 2 ? 5 : -5) : entrance === "stack" ? -2.5 : 0;
  const left = count > 2 ? 430 + (index % 2) * 285 : 430;
  const top = lower ? (count > 2 ? 1080 + Math.floor(index / 2) * 170 : 1080 + index * 165) : (count > 2 ? 840 + Math.floor(index / 2) * 190 : 890 + index * 170);
  return <div style={{
    position: "absolute", left, top,
    width: count > 2 ? 260 : 560, minHeight: count > 2 ? 145 : 118,
    boxSizing: "border-box", padding: count > 2 ? "24px 22px" : "27px 30px",
    borderRadius: 22, border: "1px solid rgba(255,255,255,.22)",
    borderTop: `5px solid ${accent}`,
    background: "linear-gradient(145deg,rgba(255,252,245,.97),rgba(235,229,215,.94))",
    color: C.ink,
    boxShadow: `0 22px 48px rgba(0,0,0,.22), 0 0 ${10 + signal * 14}px ${accent}${Math.round(activeGlow * 99).toString(16).padStart(2,"0")}` ,
    opacity: p * fadeOut,
    filter: `blur(${remaining * 5}px)`,
    transform: `translate3d(${offset[0] * remaining}px,${offset[1] * remaining - focus * 10}px,0) scale(${0.94+p*0.06+focus*0.018}) rotate(${rotation*remaining}deg)`,
    transformOrigin: "center center",
    willChange: "transform,opacity,filter",
  }}>
    <div style={{ fontSize: isArabic ? 34 : count > 2 ? 27 : 31, fontWeight: 850, lineHeight: 1.28, textAlign: isArabic ? "right" : "left", direction: isArabic ? "rtl" : "ltr", fontFamily: isArabic ? "Noto Naskh Arabic, serif" : "Arial, sans-serif" }}>{title}</div>
    {data.detailId ? <div style={{ marginTop: 12, fontSize: 19, color: "#65716B", lineHeight: 1.25 }}>{copy(data.detailId)}</div> : null}
    {data.id.startsWith("quote") ? <div style={{ marginTop: 14, width: 52, height: 4, borderRadius: 2, background: accent }}/> : null}
    <div style={{ position: "absolute", left: 0, bottom: 0, height: 4, width: `${interpolate(frame, [start + 18 + index * 12, start + 48 + index * 12], [0, 100], clamp)}%`, background: accent, opacity: 0.9, borderRadius: "0 0 22px 22px" }}/>
  </div>;
};

const CardConnectorNetwork: React.FC<{ frame: number; paths: string[]; accent?: string; delay?: number }> = ({ frame, paths, accent = C.gold, delay = 20 }) => {
  const progress = ease(frame, delay, delay + 34);
  return <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
    {paths.map((d, index) => <path key={index} d={d} fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeDasharray="620" strokeDashoffset={620 * (1-progress)} opacity={0.55}/>)}
  </svg>;
};
const Scene: React.FC<{ data: SceneData; index: number }> = ({ data, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inP = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 24, stiffness: 80, mass: 1 } });
  const outP = interpolate(frame, [data.duration - 14, data.duration], [0, 1], clamp);
  const title = copy(data.titleId);
  return <AbsoluteFill style={{ overflow: "hidden", color: C.white, opacity: interpolate(frame, [0, 8, data.duration - 10, data.duration], [0, 1, 1, 0], clamp) }}>
    <Background frame={frame} scene={index}/>
    {data.visual === "activity" ? <NarrativeMotionCue mode="activity" delay={24}/> : null}
    {data.visual === "knowledge" ? <NarrativeMotionCue mode="knowledge" delay={34}/> : null}
    {data.visual === "reading" ? <NarrativeMotionCue mode="reading" delay={38}/> : null}
    {data.visual === "closing" ? <NarrativeMotionCue mode="closing" delay={42}/> : null}
    {data.visual === "opening" || data.visual === "nourish" || data.visual === "reading"
      ? <ObjectFocusPulse x={545} y={790} frameOffset={24}/>
      : null}
    <div style={{ position: "absolute", left: 72, top: 105, right: 72, display: "flex", justifyContent: "space-between", alignItems: "center", opacity: inP }}>
      <div style={{ color: C.gold, fontSize: 19, fontWeight: 900, letterSpacing: 3 }}>ORION CREATIVE / {data.kicker}</div>
      <div style={{ color: C.muted, fontSize: 18, letterSpacing: 2 }}>{data.number}/07</div>
    </div>
    <div style={{ position: "absolute", left: 72, top: 250, right: 72, opacity: inP * (1-outP) }}>
      {data.visual === "opening" ? <>
        <div style={{ color: C.gold, fontSize: 21, fontWeight: 900, letterSpacing: 5, marginBottom: 32 }}>BAB 07</div>
        <KineticTypography text={title} preset="mask-reveal" startFrame={18} durationFrames={40} fontSize={62} color={C.white} align="left"/>
        <div style={{ marginTop: 28, maxWidth: 850 }}>
          <KineticTypography text={copy("opening-label")} preset="highlighter-wipe" startFrame={70} durationFrames={32} fontSize={31} color={C.ink} accent={C.gold} align="left"/>
        </div>
      </> : <>
        <div style={{ color: C.gold, fontSize: 20, fontWeight: 900, letterSpacing: 4, marginBottom: 22 }}>{data.kicker}</div>
        <KineticTypography text={title} preset="tracking" startFrame={8} durationFrames={34} fontSize={54} color={C.white} align="left"/>
      </>}
    </div>

    {data.visual === "opening" ? <Book frame={frame} /> : null}
    {data.visual === "body" ? <>
      <Character frame={frame} action="explain"/>
      <div style={{ position: "absolute", right: 70, top: 650, width: 540, height: 220, borderRadius: 28, border: "1px solid rgba(216,184,120,.5)", background: "rgba(255,255,255,.06)", display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${Math.sin(frame/18)*5}px)` }}>
        <div style={{ padding: 30, textAlign: "center" }}>
          <div style={{ color: C.gold, fontSize: 20, letterSpacing: 4, marginBottom: 15 }}>KUTIPAN 01</div>
          <div style={{ fontSize: 34, lineHeight: 1.5, fontFamily: "Noto Naskh Arabic, serif", direction: "rtl" }}>{copy("quote-arabic-01")}</div>
        </div>
      </div>
      <InfoCard data={{ id: "meaning", titleId: "quote-id-01" }} index={1} frame={frame} count={2} duration={data.duration}/>
    </> : null}
    {data.visual === "activity" ? <>
      <Character frame={frame} action="walk"/>
      <CardConnectorNetwork frame={frame} delay={24} paths={[
        "M340 1440 C420 1260 470 1040 560 912",
        "M340 1440 C500 1230 680 1050 845 912",
        "M340 1440 C420 1340 470 1190 560 1102",
      ]}/>
      {data.cards?.map((card, i) => <InfoCard key={card.id} data={card} index={i} frame={frame} count={3} duration={data.duration}/>)}
      <div style={{ position: "absolute", left: 80, top: 1510, color: C.muted, fontSize: 20, letterSpacing: 2 }}>TUBUH AKTIF  /  PERAN  /  BELAJAR</div>
    </> : null}
    {data.visual === "nourish" ? <>
      <Book frame={frame}/>
      <div style={{ position: "absolute", left: 130, right: 130, top: 1080, textAlign: "center" }}>
        <KineticTypography text={copy("scene-04-key")} preset="letter-wave" startFrame={62} durationFrames={44} fontSize={42} color={C.white}/>
      </div>
      {[0,1,2,3,4,5].map((i) => {
        const p = ease(frame, 40+i*5, 80+i*5);
        return <div key={i} style={{ position: "absolute", left: 390 + i*42, top: 780 - p*100, width: 12, height: 12, borderRadius: "50%", background: i%2 ? C.gold : C.sage, opacity: p, transform: `translateY(${Math.sin(frame/9+i)*8}px)` }}/>;
      })}
    </> : null}
    {data.visual === "reading" ? <>
      <Character frame={frame} action="read"/>
      <Book frame={frame} compact/>
      {data.cards?.map((card, i) => <InfoCard key={card.id} data={card} index={i} frame={frame} count={2} duration={data.duration} lower/>)}
    </> : null}
    {data.visual === "knowledge" ? <>
      <Book frame={frame} compact/>
      <div style={{ position: "absolute", left: 80, top: 820, width: 280, color: C.gold, fontSize: 22, fontWeight: 900, letterSpacing: 3 }}>DARI SATU BUKU</div>
      <CardConnectorNetwork frame={frame} delay={34} paths={[
        "M600 900 C570 980 560 1050 560 1152",
        "M600 900 C700 980 780 1050 845 1152",
        "M600 900 C570 1080 560 1190 560 1322",
        "M600 900 C730 1080 800 1190 845 1322",
      ]}/>
      {data.cards?.map((card, i) => <InfoCard key={card.id} data={card} index={i} frame={frame} count={4} duration={data.duration} lower/>)}
    </> : null}
    {data.visual === "closing" ? <>
      <Character frame={frame} action="read"/>
      <Book frame={frame} compact/>
      {data.cards?.map((card, i) => <InfoCard key={card.id} data={card} index={i} frame={frame} count={3} duration={data.duration} lower/>)}
      <div style={{ position: "absolute", left: 72, right: 72, top: 1470, textAlign: "center" }}>
        <KineticTypography text={title} preset="highlighter-wipe" startFrame={68} durationFrames={38} fontSize={39} color={C.ink} accent={C.gold}/>
      </div>
    </> : null}

    <div style={{ position: "absolute", left: 72, right: 72, bottom: 95, height: 5, background: "rgba(255,255,255,.14)", borderRadius: 5 }}>
      <div style={{ height: "100%", width: `${ease(frame,0,data.duration)*100}%`, background: C.gold, borderRadius: 5 }}/>
    </div>
    <div style={{ position: "absolute", left: 72, right: 72, bottom: 48, display: "flex", justifyContent: "space-between", color: C.muted, fontSize: 15, letterSpacing: 3 }}>
      <span>AL-MAHFUZHAT / BAB 07</span><span>ORION MOTION GRAPHIC</span>
    </div>
  </AbsoluteFill>;
};

export const AkalSehatEpisode07: React.FC = () => (
  <AbsoluteFill>
    {SCENES.map((scene, index) => (
      <Sequence key={scene.number} from={scene.start} durationInFrames={scene.duration}>
        <Scene data={scene} index={index}/>
      </Sequence>
    ))}
    <Audio src={staticFile("audio/teman_baik.mp3")} volume={1}/>
  </AbsoluteFill>
);

export const AKAL_SEHAT_EPISODE_07_DURATION = DURATION;
