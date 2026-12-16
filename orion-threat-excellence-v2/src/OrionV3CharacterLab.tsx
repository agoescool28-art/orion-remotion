import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

/**
 * ORION V3 — Character & Object Interaction Lab
 * A reusable SVG puppet system for narrative-led educational scenes.
 * Coordinates use a 1080 × 1920 vertical stage.
 */

export type CharacterAction =
  | 'idle'
  | 'walk'
  | 'explain'
  | 'point'
  | 'wash'
  | 'carry';
export type CharacterMood = 'calm' | 'happy' | 'focused' | 'concerned';

export interface PaperCharacterProps {
  x: number;
  y: number;
  scale?: number;
  shirt?: string;
  trousers?: string;
  skin?: string;
  headwear?: 'peci' | 'cap' | 'none';
  headwearColor?: string;
  action?: CharacterAction;
  mood?: CharacterMood;
  enterAt?: number;
}

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

/** Art-directed paper puppet with independently animated limbs. */
export const PaperCharacter: React.FC<PaperCharacterProps> = ({
  x,
  y,
  scale = 1,
  shirt = '#d97757',
  trousers = '#344653',
  skin = '#d99b78',
  headwear = 'peci',
  headwearColor = '#263b43',
  action = 'idle',
  mood = 'calm',
  enterAt = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - enterAt);
  
const headTilt =
  action === 'wash'
    ? Math.sin(local * 0.032) * 2.2 +
      Math.sin(local * 0.011) * 0.8
    : action === 'walk'
      ? Math.sin(local * 0.05) * 1.5
      : Math.sin(local * 0.018) * 0.7;

  const entrance = spring({
    frame: local,
    fps,
    config: { damping: 16, stiffness: 115, mass: 0.8 },
  });
  const bob = Math.sin((local / fps) * 2.4) * 3.5;
  const isWalking = action === 'walk';


const walkPhase = local * 0.28;
const walk = isWalking ? Math.sin(walkPhase) : 0;

// Gerakan badan mengikuti ritme langkah
const bodyBounce = isWalking
  ? Math.abs(Math.sin(walkPhase)) * 5
  : Math.sin(local * 0.08) * 1.5;

// Ayunan tangan berlawanan dengan gerakan kaki
const armWave = isWalking
  ? walk * 22
  : Math.sin(local * 0.12) * 7;

  const washProgress = action === 'wash'
    ? interpolate(local, [75, 112, 215, 250], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 0;
  const washRub = Math.sin(local * 0.72) * 7 * washProgress;
  const washHandX = 49 + washProgress * 141 + washRub;
  const washHandY = 81 + washProgress * 4;
  const washLeftHandX = -49 + washProgress * 205 - washRub;
  const washLeftHandY = 81 + washProgress * 4;
  const elbowWave = Math.sin(local * 0.55) * 9 * washProgress;
const handPulse = Math.sin(local * 0.72) * 5 * washProgress;

  
const armLeft =
  action === 'wash' ? -48 + Math.sin(local * 0.34) * 18 :
  action === 'point' ? -72 :
  action === 'explain' ? -42 + armWave :
  action === 'carry' ? -18 :
  isWalking ? armWave : -12 + armWave;

const armRight =
  action === 'wash' ? 48 + Math.sin(local * 0.34 + 1) * 18 :
  action === 'point' ? 28 :
  action === 'explain' ? 42 - armWave :
  action === 'carry' ? 18 :
  isWalking ? -armWave : 12 - armWave;


  const mouth =
    mood === 'happy' ? 'M -9 8 Q 0 18 9 8' :
    mood === 'concerned' ? 'M -8 13 Q 0 5 8 13' :
    mood === 'focused' ? 'M -7 11 L 7 11' :
    'M -8 9 Q 0 14 8 9';

  return (
    <g transform={`translate(${x} ${y + bodyBounce + (1 - entrance) * 90}) scale(${scale * entrance})`}>
      {/* Soft paper shadow */}
      <ellipse cx="0" cy="184" rx="66" ry="13" fill="#23343a" opacity="0.16" />
      {/* Legs and shoes */}
     
<g>
  {/* Kaki kiri */}
  <g transform={`rotate(${walk * 22} -15 115)`}>
    <path
      d="M -23 111 L -29 157 Q -30 166 -15 166 L -4 166 L -7 111 Z"
      fill={trousers}
    />
    <path
      d="M -30 161 Q -44 164 -42 174 L -8 174 Q -4 166 -15 161 Z"
      fill="#29353a"
    />
  </g>

  {/* Kaki kanan */}
  <g transform={`rotate(${-walk * 22} 15 115)`}>
    <path
      d="M 5 111 L 8 157 Q 8 166 23 166 L 35 166 L 30 111 Z"
      fill={trousers}
    />
    <path
      d="M 9 161 Q 3 166 8 174 L 42 174 Q 43 164 29 161 Z"
      fill="#29353a"
    />
  </g>
</g>

      {/* Body */}
      <path d="M -35 34 Q -37 20 -23 17 L 23 17 Q 37 20 35 34 L 31 119 Q 0 132 -31 119 Z"
        fill={shirt} stroke="#6d5548" strokeOpacity="0.16" strokeWidth="3" />
      <path d="M -24 28 Q 0 38 24 28" fill="none" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="5" />
      {/* Neck */}
      <rect x="-10" y="4" width="20" height="24" rx="8" fill={skin} />
      {/* Arms: shoulder pivot is explicit so motion reads as a gesture */}
      
{action === 'wash' ? (
  <g>
    <path
      d={`M -28 34 Q ${-10 + elbowWave} 52 ${washLeftHandX - 26} ${washLeftHandY - 10} L ${washLeftHandX} ${washLeftHandY}`}
      fill="none"
      stroke={skin}
      strokeWidth="18"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx={washLeftHandX + handPulse}
      cy={washLeftHandY}
      r="11"
      fill={skin}
    />
  </g>
) : (
  <g transform={`rotate(${armLeft} -28 38)`}>
    <path d="M -28 34 Q -44 48 -49 79" fill="none" stroke={skin} strokeWidth="17" strokeLinecap="round" />
    <circle cx="-49" cy="81" r="10" fill={skin} />
  </g>
)}

      {action === 'wash' ? (
        <g>
          <path
            d={`M 28 34 Q 94 43 ${washHandX - 28} ${washHandY - 9} L ${washHandX} ${washHandY}`}
            fill="none" stroke={skin} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round"
          />
          <circle cx={washHandX} cy={washHandY} r="11" fill={skin} stroke="#805d4e" strokeOpacity="0.18" strokeWidth="2" />
          <path d={`M ${washHandX - 7} ${washHandY - 2} q 7 -5 13 0`} fill="none" stroke="#f1c2a6" strokeWidth="3" strokeLinecap="round" />
        </g>
      ) : (
        <g transform={`rotate(${armRight} 28 38)`}>
          <path d="M 28 34 Q 44 48 49 79" fill="none" stroke={skin} strokeWidth="17" strokeLinecap="round" />
          <circle cx="49" cy="81" r="10" fill={skin} />
        </g>
      )}
      {/* Head with subtle rotation */}
<g transform={`rotate(${headTilt} 0 -22)`}>
      <ellipse cx="0" cy="-22" rx="43" ry="48" fill={skin} stroke="#805d4e" strokeOpacity="0.22" strokeWidth="3" />
      {/* Ears */}
      <circle cx="-41" cy="-20" r="9" fill={skin} />
      <circle cx="41" cy="-20" r="9" fill={skin} />
      {/* Hair and headwear */}
      {headwear === 'none' && <path d="M -40 -32 Q -34 -72 0 -70 Q 35 -70 41 -32 Q 20 -48 -2 -43 Q -22 -42 -40 -32" fill="#29353a" />}
      {headwear === 'peci' && (
        <g>
          <path d="M -35 -50 Q 0 -62 35 -50 L 31 -70 Q 0 -83 -31 -70 Z" fill={headwearColor} />
          <path d="M -35 -50 Q 0 -60 35 -50 L 35 -43 Q 0 -34 -35 -43 Z" fill={headwearColor} />
          <path d="M -25 -67 Q 0 -75 25 -67" fill="none" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="3" />
        </g>
      )}
      {headwear === 'cap' && (
        <g>
          <path d="M -38 -48 Q -32 -78 0 -78 Q 33 -78 39 -48 Z" fill={headwearColor} />
          <path d="M -38 -49 Q 0 -38 42 -48 Q 31 -35 0 -38 Q -28 -38 -38 -49" fill={headwearColor} />
        </g>
      )}
      {/* Face */}
      
{/* Animated eyes — natural blinking */}
<ellipse
  cx="-15"
  cy="-22"
  rx="3.8"
  
ry={Math.max(
  0.7,
  5 - Math.max(
    0,
    1 - Math.abs((local % 90) - 30) / 4
  ) * 4.3
)}

  fill="#29353a"
/>
<ellipse
  cx="15"
  cy="-22"
  rx="3.8"
  
ry={Math.max(
  0.7,
  5 - Math.max(
    0,
    1 - Math.abs((local % 90) - 30) / 4
  ) * 4.3
)}

  fill="#29353a"
/>

      <path d={mouth} fill="none" stroke="#70483f" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="-25" cy="-7" r="5" fill="#d77f70" opacity="0.35" />
      <circle cx="25" cy="-7" r="5" fill="#d77f70" opacity="0.35" />
    </g>
    </g>
  );
};

export interface FaucetProps {
  x: number;
  y: number;
  activeFrom?: number;
  activeUntil?: number;
}

/** Faucet, animated stream, droplets, and a filling basin. */
export const InteractiveFaucet: React.FC<FaucetProps> = ({
  x, y, activeFrom = 50, activeUntil = 260,
}) => {
  const frame = useCurrentFrame();
  const active = frame >= activeFrom && frame <= activeUntil;
  const fillProgress = interpolate(
    frame,
    [activeFrom, activeUntil],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const droplets = Array.from({ length: 7 }, (_, i) => {
    const phase = (frame * 1.8 + i * 23) % 95;
    return { dx: Math.sin(i * 8 + frame * 0.035) * 7, dy: phase, opacity: active ? 0.9 : 0 };
  });

  return (
    <g transform={`translate(${x} ${y})`}>
      {/* Wall tile and pipe */}
      <rect x="-100" y="-155" width="300" height="260" rx="20" fill="#d9e5df" />
      <path d="M -22 -155 V -90 Q -22 -64 6 -64 H 95 Q 122 -64 122 -38 V -24"
        fill="none" stroke="#718b88" strokeWidth="23" strokeLinecap="round" />
      <path d="M -22 -155 V -90 Q -22 -64 6 -64 H 95 Q 122 -64 122 -38 V -24"
        fill="none" stroke="#f7f2e8" strokeWidth="9" strokeLinecap="round" />
      <rect x="90" y="-36" width="65" height="20" rx="8" fill="#718b88" />
      <path d="M 122 -20 V 2" stroke="#718b88" strokeWidth="13" strokeLinecap="round" />
      <path d="M 100 -87 H 144" stroke="#526d6b" strokeWidth="11" strokeLinecap="round" />
      <circle cx="122" cy="-87" r="13" fill="#d39b54" />
      <path d="M 122 -87 L 122 -110" stroke="#d39b54" strokeWidth="8" strokeLinecap="round" />
      {/* Water stream */}
      {active && (
        <g>
          <path d="M 122 8 Q 116 40 124 76" stroke="#58a9c4" strokeWidth="9" strokeLinecap="round" opacity="0.75" />
          {droplets.map((drop, i) => (
            <ellipse key={i} cx={122 + drop.dx} cy={12 + drop.dy} rx="4.5" ry="8"
              fill="#4a9fbd" opacity={drop.opacity} />
          ))}
        </g>
      )}
      {/* Basin */}
      <path d="M 25 116 Q 35 205 122 205 Q 210 205 220 116 Z"
        fill="#f0e9dc" stroke="#829b97" strokeWidth="7" />
      <path d={`M 37 150 Q 122 ${150 - fillProgress * 28} 208 150 L 203 177 Q 122 190 42 177 Z`}
        fill="#72b7c8" opacity={0.9} />
      <path d="M 44 119 Q 122 132 201 119" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="122" cy="207" rx="102" ry="9" fill="#293d43" opacity="0.12" />
    </g>
  );
};

const PaperLabel: React.FC<{ x: number; y: number; title: string; detail: string; accent?: string }> = ({
  x, y, title, detail, accent = '#c77a4b',
}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M 0 10 Q 0 0 12 0 H 330 Q 342 0 342 12 V 102 Q 342 114 330 114 H 12 Q 0 114 0 102 Z"
      fill="#fffaf0" stroke="#d6c9b3" strokeWidth="2" />
    <rect x="0" y="0" width="10" height="114" rx="5" fill={accent} />
    <text x="28" y="43" fontSize="27" fontWeight="800" fill="#35474a">{title}</text>
    <text x="28" y="78" fontSize="20" fill="#687777">{detail}</text>
  </g>
);

/** Preview scene: character action and water object tell one coherent story. */
export const OrionV3CharacterLab: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sceneIn = spring({ frame, fps, config: { damping: 18, stiffness: 80 } });
  const camera = interpolate(
    Easing.inOut(Easing.cubic)(clamp(frame / 360)),
    [0, 1], [1, 1.055],
  );
  const washPhase = frame >= 50 && frame < 260;
  const titleOpacity = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: 'clamp' });
  const caption = frame < 50 ? 'AIR BUKAN UNTUK DIHAMBURKAN'
    : frame < 160 ? 'GUNAKAN SECUKUPNYA'
    : 'HEMAT AIR, HINDARI ISRAF';

  return (
    <AbsoluteFill style={{ backgroundColor: '#e9dfcc', overflow: 'hidden', fontFamily: 'Inter, Arial, sans-serif' }}>
      <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{ transform: `scale(${camera})` }}>
        <defs>
          <pattern id="orion-paper-grain" width="38" height="38" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="7" r="1.2" fill="#9d8d74" opacity="0.13" />
            <circle cx="28" cy="24" r="0.9" fill="#9d8d74" opacity="0.12" />
          </pattern>
          <linearGradient id="orion-stage-light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f4eddf" />
            <stop offset="100%" stopColor="#d7c7ab" />
          </linearGradient>
        </defs>
        <rect width="1080" height="1920" fill="url(#orion-stage-light)" />
        <rect width="1080" height="1920" fill="url(#orion-paper-grain)" />
        {/* Environment: wall, floor, and floor shadow */}
        <path d="M 0 1120 H 1080 V 1920 H 0 Z" fill="#c9b89a" />
        <path d="M 0 1120 Q 540 1080 1080 1120" fill="none" stroke="#b6a486" strokeWidth="8" />
        {/* Graphic hierarchy */}
        <g opacity={titleOpacity}>
          <text x="78" y="145" fontSize="27" fontWeight="800" letterSpacing="5" fill="#9a6a48">ORION / INTERACTIVE V3</text>
          <text x="78" y="245" fontSize="76" fontWeight="900" fill="#293f42">WUDU DENGAN</text>
          <text x="78" y="330" fontSize="76" fontWeight="900" fill="#bd7549">BIJAK</text>
          <path d="M 80 370 H 420" stroke="#bd7549" strokeWidth="10" strokeLinecap="round" />
        </g>
        {/* Contextual callout */}
        <g opacity={interpolate(frame, [30, 55], [0, 1], { extrapolateRight: 'clamp' })}>
          <PaperLabel x={90} y={475} title="BUKA KERAN PERLAHAN" detail="Aliran kecil sudah mencukupi" />
        </g>
        {/* Faucet interaction */}
        <g transform={`translate(0 ${(1 - sceneIn) * 60})`}>
          <InteractiveFaucet x={610} y={880} activeFrom={120} activeUntil={230} />
        </g>
        {/* Character demonstrates washing rather than posing */}
        <PaperCharacter
          x={interpolate(frame, [10, 95], [235, 490], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} y={835} scale={1.25}
          shirt="#c77a4b" trousers="#3e5357" skin="#d99b78"
          headwear="peci" action={
  frame >= 10 && frame < 95
    ? 'walk'
    : washPhase
      ? 'wash'
      : 'explain'
}
          mood={frame > 160 ? 'happy' : 'focused'} enterAt={10}
        />
        {/* Contact cue: ripples appear where the hand meets the water stream */}
        <g opacity={frame >= 120 && frame < 260 ? 1 : 0}>
          <ellipse cx="730" cy="946" rx={18 + Math.sin(frame * 0.5) * 7} ry="9"
            fill="none" stroke="#3e91a7" strokeWidth="4" opacity="0.8" />
          <ellipse cx="705" cy="946" rx={15 + Math.sin(frame * 0.5 + 1) * 5} ry="7"
            fill="none" stroke="#3e91a7" strokeWidth="3" opacity="0.7" />
          <circle cx="730" cy="946" r="5" fill="#e7fbff" />
        </g>
        {/* Before/after water-use visual */}
        <g transform={`translate(0 ${interpolate(frame, [145, 190], [80, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })})`}
          opacity={interpolate(frame, [145, 190], [0, 1], { extrapolateRight: 'clamp' })}>
          <PaperLabel x={90} y={1350} title="AIR SECUKUPNYA" detail="Hindari membuka keran penuh" accent="#4b9bad" />
          <g transform="translate(520 1410)">
            <circle cx="0" cy="0" r="62" fill="#dcece7" />
            <path d="M 0 -36 C -26 -2 -32 9 -32 24 A32 32 0 0 0 32 24 C 32 9 26 -2 0 -36Z" fill="#4b9bad" />
            <path d="M 95 0 H 190" stroke="#bd7549" strokeWidth="6" strokeLinecap="round" />
            <path d="M 172 -15 L 190 0 L 172 15" fill="none" stroke="#bd7549" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="260" cy="0" r="62" fill="#dcece7" />
            <path d="M 260 -36 C 234 -2 228 9 228 24 A32 32 0 0 0 292 24 C 292 9 286 -2 260 -36Z" fill="#4b9bad" />
            <path d="M 220 -62 L 300 62" stroke="#bd7549" strokeWidth="8" strokeLinecap="round" />
          </g>
        </g>
        {/* Caption zone */}
        <g transform="translate(0 1650)">
          <rect x="70" y="0" width="940" height="150" rx="26" fill="#293f42" />
          <rect x="70" y="0" width="14" height="150" rx="7" fill="#d99b58" />
          <text x="540" y="92" textAnchor="middle" fontSize="43" fontWeight="900" fill="#fff8e9">{caption}</text>
        </g>
        {/* Small storyboard timeline */}
        <g transform="translate(90 1850)">
          <rect width="900" height="7" rx="4" fill="#b9aa91" />
          <rect width={900 * clamp(frame / 360)} height="7" rx="4" fill="#bd7549" />
          <circle cx={900 * clamp(frame / 360)} cy="3.5" r="12" fill="#bd7549" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export default OrionV3CharacterLab;
