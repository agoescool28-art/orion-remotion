import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const FPS = 30;
const SCENE_FRAMES = 675;
export const CRANE_STABILITY_DURATION = SCENE_FRAMES * 8;

const scenes = [
  { kicker: "PERTANYAAN BESAR", title: "MENGAPA CRANE\nTIDAK TUMBANG?", sub: "Beban berat terangkat tinggi. Mengapa alat sebesar ini tetap seimbang?", tag: "KESEIMBANGAN" },
  { kicker: "01 / PUSAT GRAVITASI", title: "SEMUA BERAWAL\nDARI TITIK BERAT", sub: "Crane harus menjaga proyeksi pusat gravitasinya tetap berada di dalam area tumpuan.", tag: "CENTER OF GRAVITY" },
  { kicker: "02 / MOMEN GAYA", title: "BEBAN BUKAN\nSEKADAR BERAT", sub: "Jarak beban dari pusat putar menciptakan momen yang dapat memiringkan crane.", tag: "LOAD × DISTANCE" },
  { kicker: "03 / PENYEIMBANG", title: "COUNTERWEIGHT\nMELAWAN MOMEN", sub: "Bobot penyeimbang di belakang membantu mengimbangi momen dari beban di depan.", tag: "COUNTERWEIGHT" },
  { kicker: "04 / AREA TUMPUAN", title: "OUTRIGGER\nMEMPERLEBAR TUMPUAN", sub: "Kaki penyangga memperluas bidang tumpu dan membantu mendistribusikan gaya ke tanah.", tag: "SUPPORT BASE" },
  { kicker: "05 / BATAS AMAN", title: "ADA BATAS\nYANG TAK BOLEH DILANGGAR", sub: "Load chart menentukan kapasitas berdasarkan radius, konfigurasi boom, dan kondisi kerja.", tag: "LOAD CHART" },
  { kicker: "06 / KONDISI LAPANGAN", title: "ANGIN DAN GERAKAN\nMENGUBAH RISIKO", sub: "Ayunan beban, angin, tanah lunak, dan gerakan mendadak dapat mengganggu kestabilan.", tag: "DYNAMIC FACTORS" },
  { kicker: "KESIMPULAN", title: "AMAN BUKAN\nKARENA KEBERUNTUNGAN", sub: "Keseimbangan crane lahir dari perhitungan, konfigurasi yang benar, inspeksi, dan operator terlatih.", tag: "ENGINEERING + DISCIPLINE" },
];

const GOLD = "#E6B85C";
const INK = "#101A22";
const PAPER = "#F4F0E7";
const MUTED = "#A9B6BC";
const CYAN = "#62D6D0";
const RED = "#FF786E";

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const CraneIllustration: React.FC<{ scene: number; frame: number; fps: number }> = ({ scene, frame, fps }) => {
  const lift = spring({ frame: Math.max(0, frame - 30), fps, config: { damping: 18, stiffness: 55, mass: 1.1 } });
  const boomAngle = interpolate(lift, [0, 1], [0, -9]);
  const loadY = interpolate(lift, [0, 1], [0, -110]);
  const cableSwing = Math.sin(frame / 22) * (scene === 6 ? 22 : 5);
  const outrigger = scene >= 4 ? 1 : 0.22;
  const counterGlow = scene === 3 ? 1 : 0.18;
  const loadGlow = scene === 2 || scene === 5 ? 1 : 0.18;
  return (
    <svg viewBox="0 0 960 760" width="100%" height="100%" role="img" aria-label="Ilustrasi teknis mobile crane dan beban">
      <defs>
        <linearGradient id="boomGrad" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#F6D98C"/><stop offset="1" stopColor="#C78B37"/></linearGradient>
        <linearGradient id="bodyGrad" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#F2C86E"/><stop offset="1" stopColor="#A96F2D"/></linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="10" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <ellipse cx="465" cy="665" rx="420" ry="34" fill="#02080D" opacity=".45"/>
      <path d="M50 664 H910" stroke="#60717A" strokeWidth="3" strokeDasharray="12 14" opacity=".5"/>
      {/* Outriggers */}
      <g opacity={outrigger}>
        <path d="M395 520 L170 640 L155 650 L390 570 Z" fill="#C98C3E" stroke="#F4C76F" strokeWidth="5"/>
        <path d="M565 520 L800 640 L815 650 L570 570 Z" fill="#C98C3E" stroke="#F4C76F" strokeWidth="5"/>
        <path d="M170 640 V660 M800 640 V660" stroke={CYAN} strokeWidth="14"/>
        <path d="M120 664 H220 M750 664 H850" stroke={CYAN} strokeWidth="9" strokeLinecap="round"/>
      </g>
      {/* chassis */}
      <rect x="250" y="535" width="470" height="86" rx="22" fill="#243640" stroke="#78909A" strokeWidth="5"/>
      <rect x="275" y="610" width="425" height="38" rx="18" fill="#101820" stroke="#536873" strokeWidth="5"/>
      {[310,390,470,550,630].map(x => <circle key={x} cx={x} cy="629" r="17" fill="#6D7D83" stroke="#17242B" strokeWidth="6"/>)}
      {/* cab and counterweight */}
      <path d="M585 450 L680 450 L715 535 L570 535 Z" fill="#D99E43" stroke="#F5D18A" strokeWidth="5"/>
      <path d="M600 463 L660 463 L682 510 L586 510 Z" fill="#28424E" stroke="#8DA8B0" strokeWidth="4"/>
      <rect x="250" y="470" width="125" height="65" rx="12" fill="#B47B38" stroke="#E7B95F" strokeWidth="5" filter={scene === 3 ? "url(#glow)" : undefined}/>
      <rect x="264" y="482" width="96" height="40" rx="8" fill="#E7B95F" opacity={counterGlow}/>
      {/* rotating turret */}
      <path d="M340 470 L650 470 L600 420 L390 420 Z" fill="#D6A24F" stroke="#F5D18A" strokeWidth="5"/>
      <circle cx="490" cy="470" r="26" fill="#31434B" stroke={GOLD} strokeWidth="8"/>
      {/* boom */}
      <g transform="translate(465 430) rotate(-34)">
        <rect x="-38" y="-370" width="76" height="390" rx="12" fill="url(#boomGrad)" stroke="#FFE2A0" strokeWidth="5"/>
        <rect x="-20" y="-350" width="40" height="350" rx="7" fill="#E8B85D" opacity=".8"/>
        <path d="M0 -340 V-8" stroke="#FFF0C5" strokeWidth="4" strokeDasharray="15 13" opacity=".6"/>
        <path d="M-27 -280 H27 M-27 -190 H27 M-27 -100 H27" stroke="#9B682E" strokeWidth="5" opacity=".65"/>
      </g>
      {/* hook and load */}
      <g transform={`translate(265 ${205 + loadY})`}>
        <path d={`M0 0 Q${cableSwing} 95 0 190`} stroke="#DDE6E7" strokeWidth="5" fill="none"/>
        <path d="M0 185 C-24 190 -20 220 0 220 C20 220 24 190 0 190" fill="none" stroke={GOLD} strokeWidth="9"/>
        <rect x="-60" y="224" width="120" height="94" rx="8" fill="#D69B42" stroke="#FFE0A0" strokeWidth="5" filter={loadGlow ? "url(#glow)" : undefined}/>
        <path d="M-45 242 H45 M-45 270 H45 M-45 298 H45" stroke="#8A5B2C" strokeWidth="5"/>
      </g>
      {/* pivot / gravity */}
      <circle cx="490" cy="470" r="8" fill={CYAN}/>
      {scene === 1 && <g><path d="M490 470 V655" stroke={CYAN} strokeWidth="4" strokeDasharray="10 10"/><circle cx="490" cy="590" r="16" fill={CYAN} filter="url(#glow)"/><path d="M470 590 H510" stroke={PAPER} strokeWidth="3"/></g>}
      {scene === 2 && <g><path d="M490 400 H265 V620" stroke={RED} strokeWidth="4" strokeDasharray="9 9" fill="none"/><path d="M265 620 H490" stroke={RED} strokeWidth="4"/><text x="360" y="605" fill={RED} fontSize="25" fontWeight="bold">RADIUS</text></g>}
      {scene === 3 && <g><circle cx="310" cy="500" r="92" fill="none" stroke={GOLD} strokeWidth="5" strokeDasharray="12 12" opacity=".8"/><text x="195" y="390" fill={GOLD} fontSize="24" fontWeight="bold">COUNTERWEIGHT</text></g>}
      {scene === 4 && <g><path d="M160 682 H820" stroke={CYAN} strokeWidth="4" strokeDasharray="12 10"/><text x="385" y="720" fill={CYAN} fontSize="24" fontWeight="bold">WIDER SUPPORT BASE</text></g>}
      {scene === 5 && <g><rect x="675" y="110" width="220" height="180" rx="18" fill="#142630" stroke={GOLD} strokeWidth="3"/><text x="700" y="150" fill={GOLD} fontSize="23" fontWeight="bold">LOAD CHART</text><path d="M705 250 L705 180 L865 180" stroke={PAPER} strokeWidth="3" fill="none"/><path d="M710 235 L750 210 L795 220 L850 185" stroke={CYAN} strokeWidth="6" fill="none"/></g>}
      {scene === 6 && <g><path d="M230 185 Q170 135 225 90 M265 185 Q320 130 265 85" stroke={CYAN} strokeWidth="7" fill="none" strokeLinecap="round"/><path d="M200 220 H300" stroke={CYAN} strokeWidth="4" strokeDasharray="9 8"/></g>}
      {scene === 7 && <g><circle cx="490" cy="470" r="115" fill="none" stroke={CYAN} strokeWidth="5" strokeDasharray="10 12"/><path d="M445 470 L480 505 L545 425" stroke={CYAN} strokeWidth="13" fill="none" strokeLinecap="round" strokeLinejoin="round"/></g>}
    </svg>
  );
};

const CraneScene: React.FC<{ index: number }> = ({ index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scene = scenes[index];
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 90, mass: .8 } });
  const opacity = interpolate(frame, [0, 22, SCENE_FRAMES - 24, SCENE_FRAMES], [0, 1, 1, 0], clamp);
  const titleY = interpolate(enter, [0, 1], [64, 0]);
  const artScale = interpolate(frame, [0, SCENE_FRAMES], [0.94, 1.04], clamp);
  const progress = interpolate(frame, [0, SCENE_FRAMES], [0, 100], clamp);
  const pulse = .65 + Math.sin(frame / 13) * .12;
  return (
    <AbsoluteFill style={{ backgroundColor: INK, color: PAPER, opacity, overflow: "hidden", fontFamily: "Arial, Helvetica, sans-serif" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, #263B45 0%, #14232D 44%, #0B141B 100%)" }}/>
      <AbsoluteFill style={{ opacity: .12, backgroundImage: "linear-gradient(rgba(188,218,219,.25) 1px,transparent 1px),linear-gradient(90deg,rgba(188,218,219,.25) 1px,transparent 1px)", backgroundSize: "64px 64px" }}/>
      <div style={{ position: "absolute", top: 68, left: 72, right: 72, display: "flex", justifyContent: "space-between", color: MUTED, fontSize: 18, letterSpacing: 4, fontWeight: 700 }}>
        <span>ORION / ENGINEERING EXPLAINED</span><span>EP. 01 — CRANE</span>
      </div>
      <div style={{ position: "absolute", top: 125, left: 72, width: 936, height: 2, background: "#60747D" }}>
        <div style={{ height: 2, width: `${progress}%`, background: GOLD }}/>
      </div>
      <div style={{ position: "absolute", top: 190, left: 78, right: 78, color: GOLD, fontSize: 23, fontWeight: 800, letterSpacing: 5 }}>{scene.kicker}</div>
      <div style={{ position: "absolute", top: 245, left: 72, right: 72, fontSize: index === 0 ? 75 : 68, lineHeight: 1.02, fontWeight: 900, letterSpacing: -2.5, whiteSpace: "pre-line", transform: `translateY(${titleY}px)` }}>{scene.title}</div>
      <div style={{ position: "absolute", top: 500, left: 72, right: 72, height: 720, transform: `scale(${artScale})`, transformOrigin: "center top" }}>
        <CraneIllustration scene={index} frame={frame} fps={fps}/>
      </div>
      <div style={{ position: "absolute", left: 82, right: 82, bottom: 255 }}>
        <div style={{ color: CYAN, fontSize: 18, letterSpacing: 4, fontWeight: 800, marginBottom: 18 }}>{scene.tag}</div>
        <div style={{ fontSize: 31, lineHeight: 1.35, color: PAPER, maxWidth: 900 }}>{scene.sub}</div>
      </div>
      <div style={{ position: "absolute", left: 82, right: 82, bottom: 132, height: 3, background: "#43545D" }}>
        <div style={{ width: `${progress}%`, height: 3, background: GOLD }}/>
      </div>
      <div style={{ position: "absolute", left: 82, bottom: 76, color: MUTED, fontSize: 17, letterSpacing: 3 }}>ORION MOTION GRAPHIC / 9:16</div>
      <div style={{ position: "absolute", right: 82, bottom: 68, color: GOLD, fontSize: 25, fontWeight: 800 }}>{String(index + 1).padStart(2, "0")} / 08</div>
      {index === 7 && <div style={{ position: "absolute", right: 84, top: 182, color: CYAN, opacity: pulse, fontSize: 18, letterSpacing: 3 }}>SYSTEM CHECK COMPLETE</div>}
    </AbsoluteFill>
  );
};

export const CraneStabilityEpisode01: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: INK }}>
    {scenes.map((_, index) => (
      <Sequence key={index} from={index * SCENE_FRAMES} durationInFrames={SCENE_FRAMES}>
        <CraneScene index={index}/>
      </Sequence>
    ))}
  </AbsoluteFill>
);
