import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const V92_DURATION = 900;

const C = {
  bg: "#07131E",
  bg2: "#0C2230",
  panel: "#102B3B",
  line: "#36596B",
  steel: "#A8BBC3",
  steelDark: "#526F7D",
  white: "#F4F3EC",
  muted: "#A6BAC3",
  amber: "#F2BE55",
  cyan: "#5ED6D0",
  green: "#86D7A2",
  red: "#F17F70",
  skin: "#D9AD8B",
  uniform: "#287184",
};

const beats = [
  { from: 0, to: 180, index: "01", label: "MATERIAL IN", title: "KOMPONEN TIBA", sub: "Material bergerak menuju stasiun kerja.", key: "MASUK", color: C.amber },
  { from: 180, to: 360, index: "02", label: "HUMAN ACTION", title: "OPERATOR BERTINDAK", sub: "Tangan mengambil dan memposisikan komponen.", key: "AKSI", color: C.cyan },
  { from: 360, to: 540, index: "03", label: "PRECISION CHECK", title: "KUALITAS DIPINDAI", sub: "Sensor memeriksa permukaan dan dimensi.", key: "SCAN", color: C.cyan },
  { from: 540, to: 720, index: "04", label: "QUALITY DECISION", title: "HASIL DIVERIFIKASI", sub: "Sistem memisahkan hasil sesuai standar.", key: "VALID", color: C.green },
  { from: 720, to: 900, index: "05", label: "NEXT PROCESS", title: "PROSES BERLANJUT", sub: "Komponen lolos diteruskan ke proses berikutnya.", key: "PASS", color: C.green },
];

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const FactoryStory: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const beat = beats.find((b) => f >= b.from && f < b.to) ?? beats[4];
  const local = f - beat.from;
  const progress = (f - beat.from) / (beat.to - beat.from);
  const intro = spring({ frame: f, fps, config: { damping: 18, stiffness: 90 } });
  const cameraScale = interpolate(f, [0, 180, 360, 540, 720, 900], [0.92, 1.03, 1.12, 1.02, 1.10, 0.98], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const cameraX = interpolate(f, [0, 180, 360, 540, 720, 900], [28, -18, -62, -20, -55, 8], clamp);
  const belt = (f * 5) % 54;
  const partX = interpolate(f, [0, 120, 180, 260, 360, 500, 540, 660, 720, 840, 900], [120, 310, 340, 340, 520, 560, 590, 720, 735, 850, 900], clamp);
  const partY = interpolate(f, [0, 170, 210, 300, 360, 540, 650, 720, 900], [0, 0, -72, -72, 0, 0, 0, 0, 0], clamp);
  const lift = interpolate(f, [180, 205, 270, 330, 360], [0, 1, 1, 0, 0], clamp);
  const reach = interpolate(f, [180, 220, 285, 340, 360], [0, 1, 1, 0, 0], clamp);
  const scan = interpolate(f, [360, 390, 500, 540], [0, 1, 1, 0], clamp);
  const scanY = interpolate(f, [360, 540], [300, 510], clamp);
  const pass = interpolate(f, [540, 590, 720], [0, 1, 1], clamp);
  const reject = interpolate(f, [540, 590, 720], [0, 0, 0], clamp);
  const handX = 290 + reach * 105;
  const handY = 360 - lift * 95;
  const wordIn = spring({ frame: Math.max(0, local), fps, config: { damping: 14, stiffness: 130 } });
  const glow = 0.55 + Math.sin(f * 0.14) * 0.12;

  return (
    <AbsoluteFill style={{ background: C.bg, color: C.white, fontFamily: "Arial, Helvetica, sans-serif", overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: 0.18, backgroundImage: "linear-gradient(rgba(160,200,210,.14) 1px, transparent 1px),linear-gradient(90deg,rgba(160,200,210,.14) 1px,transparent 1px)", backgroundSize: "72px 72px" }} />
      <div style={{ position: "absolute", top: 58, left: 64, right: 64, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 18, letterSpacing: 4, fontWeight: 900, color: C.amber }}>ORION / V9.2 STORY SYSTEM</div>
        <div style={{ fontSize: 16, letterSpacing: 2, color: C.muted }}>MANUFACTURING • QUALITY FLOW</div>
      </div>
      <div style={{ position: "absolute", top: 126, left: 64, right: 64, opacity: intro, transform: `translateY(${(1 - intro) * 28}px)` }}>
        <div style={{ fontSize: 17, color: C.muted, letterSpacing: 4, fontWeight: 800 }}>FROM MATERIAL TO CONFIDENCE</div>
        <div style={{ marginTop: 10, fontSize: 54, lineHeight: 1.02, fontWeight: 900, letterSpacing: -1 }}>Kualitas dibangun<br />di setiap gerakan.</div>
      </div>

      <div style={{ position: "absolute", left: 18, right: 18, top: 370, height: 820 }}>
        <svg viewBox="0 0 960 720" width="100%" height="100%">
          <defs>
            <linearGradient id="v92-metal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#E3EDF0" /><stop offset=".45" stopColor={C.steel} /><stop offset="1" stopColor={C.steelDark} />
            </linearGradient>
            <linearGradient id="v92-scan" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={C.cyan} stopOpacity="0" /><stop offset=".5" stopColor={C.cyan} stopOpacity=".9" /><stop offset="1" stopColor={C.cyan} stopOpacity="0" />
            </linearGradient>
            <filter id="v92-glow"><feGaussianBlur stdDeviation="8" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          </defs>
          <g transform={`translate(${cameraX} 0) translate(480 360) scale(${cameraScale}) translate(-480 -360)`}>
            <ellipse cx="480" cy="635" rx="420" ry="34" fill="#02080D" opacity=".65" />
            {/* Factory structure */}
            <path d="M42 180H918M70 180V570M890 180V570" stroke={C.line} strokeWidth="12" fill="none" />
            <path d="M80 205H880" stroke={C.steelDark} strokeWidth="3" strokeDasharray="12 14" />
            <g opacity=".65"><path d="M110 205V250M850 205V250" stroke={C.line} strokeWidth="8" /><circle cx="110" cy="260" r="8" fill={C.amber} /><circle cx="850" cy="260" r="8" fill={C.amber} /></g>

            {/* Conveyor belt and rollers */}
            <path d="M55 510H905L860 590H100Z" fill="#173748" stroke={C.line} strokeWidth="8" />
            <path d="M90 540H870" stroke={C.steel} strokeWidth="7" strokeDasharray="22 32" strokeDashoffset={-belt} opacity=".85" />
            {Array.from({ length: 7 }, (_, i) => <g key={i}><circle cx={130 + i * 112} cy="602" r="25" fill="#183443" stroke={C.steelDark} strokeWidth="8" /><circle cx={130 + i * 112} cy="602" r="7" fill={C.amber} /></g>)}

            {/* Operator body, head, and articulated arm */}
            <g>
              <path d="M120 500Q150 390 260 390Q330 390 355 500L380 560H95Z" fill={C.uniform} stroke="#72AAB5" strokeWidth="7" />
              <path d="M165 392Q170 330 235 330Q300 330 305 392" fill="none" stroke="#173E4C" strokeWidth="25" />
              <circle cx="235" cy="315" r="62" fill={C.skin} />
              <path d="M176 305Q175 230 250 245Q305 254 300 316Q260 280 176 305" fill="#233A46" />
              <path d="M190 318H213" stroke="#233A46" strokeWidth="7" strokeLinecap="round" />
              <path d="M254 318H276" stroke="#233A46" strokeWidth="7" strokeLinecap="round" />
              <path d="M208 348Q235 363 263 346" fill="none" stroke="#8E5E4B" strokeWidth="5" strokeLinecap="round" />
              <path d="M300 420L330 450" stroke="#173E4C" strokeWidth="32" strokeLinecap="round" />
              <path d={`M330 450L${handX} ${handY}`} stroke={C.skin} strokeWidth="34" strokeLinecap="round" fill="none" />
              <circle cx={handX} cy={handY} r="21" fill={C.skin} stroke="#8E5E4B" strokeWidth="4" />
              <path d={`M${handX - 12} ${handY + 5}l18 9m-10 -17l17 8`} stroke="#8E5E4B" strokeWidth="4" strokeLinecap="round" />
              <rect x="158" y="420" width="68" height="42" rx="8" fill="#163B4D" stroke={C.cyan} strokeWidth="4" />
              <circle cx="177" cy="441" r="6" fill={C.green} /><path d="M192 440H213" stroke={C.steel} strokeWidth="5" strokeLinecap="round" />
            </g>

            {/* Moving part: pickup, lift, carry, scan and release */}
            <g transform={`translate(${partX} ${470 + partY}) rotate(${lift * -8})`}>
              <rect x="-65" y="-45" width="130" height="90" rx="14" fill="url(#v92-metal)" stroke={pass ? C.green : C.amber} strokeWidth="7" />
              <path d="M-40 -15H40M-40 8H40" stroke="#405C6B" strokeWidth="10" strokeLinecap="round" />
              <circle cx="-35" cy="-27" r="8" fill={C.white} /><circle cx="35" cy="27" r="8" fill={C.white} />
              {pass > .6 && <path d="M-23 0L-5 18L30 -23" fill="none" stroke={C.green} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />}
            </g>
            {lift > .2 && <path d={`M${partX - 45} ${470 + partY + 60}Q${partX - 10} 560 ${partX + 20} 560`} stroke={C.amber} strokeWidth="3" strokeDasharray="7 9" fill="none" opacity={lift} />}

            {/* Scanner gantry and animated scanning beam */}
            <path d="M485 510V255Q485 220 520 220H665Q700 220 700 255V510" fill="none" stroke="#4D7182" strokeWidth="22" strokeLinecap="round" />
            <rect x="548" y="228" width="90" height="36" rx="10" fill={C.amber} />
            <circle cx="593" cy="246" r="9" fill="#172B35" />
            <rect x="500" y={scanY} width="185" height="70" fill="url(#v92-scan)" opacity={scan * .85} filter="url(#v92-glow)" />
            <path d={`M500 ${scanY + 35}H685`} stroke={C.cyan} strokeWidth="5" opacity={scan} filter="url(#v92-glow)" />
            {scan > .1 && <g opacity={scan}><path d="M520 295H665M520 315H665M520 335H665" stroke={C.cyan} strokeWidth="3" strokeDasharray="5 12" /><circle cx="593" cy={scanY + 35} r="38" fill="none" stroke={C.cyan} strokeWidth="4" /></g>}

            {/* Decision display */}
            <rect x="735" y="260" width="170" height="190" rx="20" fill="#102B3B" stroke={pass > .5 ? C.green : C.line} strokeWidth="7" />
            <circle cx="820" cy="320" r="29" fill={pass > .5 ? C.green : scan > .2 ? C.cyan : C.amber} opacity={glow} />
            <path d="M805 320L817 333L839 305" fill="none" stroke={C.bg} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" opacity={pass} />
            <text x="820" y="385" textAnchor="middle" fill={C.white} fontSize="20" fontWeight="900">{pass > .5 ? "PASS" : scan > .2 ? "SCANNING" : "READY"}</text>
            <text x="820" y="414" textAnchor="middle" fill={C.muted} fontSize="13" letterSpacing="2">QUALITY GATE</text>
            <path d="M755 470H885" stroke={pass > .5 ? C.green : C.line} strokeWidth="5" strokeLinecap="round" />

            {/* Exit chute */}
            <path d="M710 520L870 520L920 585L760 585Z" fill="#173748" stroke={C.line} strokeWidth="6" />
            <path d="M760 548H890" stroke={C.green} strokeWidth="5" strokeDasharray="10 12" opacity={pass} />
            <path d="M860 535L890 550L860 565" stroke={C.green} strokeWidth="5" fill="none" opacity={pass} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      </div>

      {/* Beat-driven editorial typography */}
      <div style={{ position: "absolute", left: 64, right: 64, bottom: 235, padding: "25px 28px 24px", background: "rgba(12,34,48,.96)", borderLeft: `8px solid ${beat.color}`, transform: `translateY(${(1 - wordIn) * 22}px)`, opacity: wordIn }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ color: beat.color, fontSize: 17, letterSpacing: 4, fontWeight: 900 }}>{beat.index} / {beat.label}</div>
          <div style={{ color: C.muted, fontSize: 16, letterSpacing: 2 }}>STORY BEAT</div>
        </div>
        <div style={{ marginTop: 12, display: "flex", alignItems: "baseline", gap: 14 }}>
          <div style={{ fontSize: 42, lineHeight: 1, fontWeight: 900, letterSpacing: -1 }}>{beat.title}</div>
          <div style={{ fontSize: 19, color: beat.color, fontWeight: 900, letterSpacing: 2, opacity: interpolate(local, [0, 12], [0, 1], clamp) }}>{beat.key}</div>
        </div>
        <div style={{ marginTop: 12, fontSize: 21, color: C.muted }}>{beat.sub}</div>
        <div style={{ marginTop: 19, height: 5, background: "#294655", overflow: "hidden" }}>
          <div style={{ width: `${Math.max(0, Math.min(1, progress)) * 100}%`, height: "100%", background: beat.color }} />
        </div>
      </div>

      <div style={{ position: "absolute", bottom: 105, left: 64, right: 64, display: "flex", justifyContent: "space-between", alignItems: "center", color: C.muted, fontSize: 15, letterSpacing: 2 }}>
        <span>HUMAN ACTION  /  OBJECT MOTION  /  QUALITY DECISION</span>
        <span>V9.2 • 9:16 • 30 FPS</span>
      </div>
    </AbsoluteFill>
  );
};

export const InteractiveStorytellingV92: React.FC = () => <FactoryStory />;
