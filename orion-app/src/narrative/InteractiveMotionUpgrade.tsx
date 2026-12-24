import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const INTERACTIVE_MOTION_DURATION = 900;

const palette = {
  bg: "#071521",
  panel: "#102738",
  steel: "#7895A4",
  steelLight: "#C5D4D9",
  gold: "#F0C45E",
  green: "#8ED0A6",
  coral: "#F18D78",
  white: "#F7F5EF",
  muted: "#9FB1BD",
};

const beats = [
  { start: 0, end: 145, eyebrow: "01 / MATERIAL HANDLING", text: "KOMPONEN MASUK KE LINI PRODUKSI" },
  { start: 145, end: 330, eyebrow: "02 / OPERATOR ACTION", text: "OPERATOR MENGAMBIL DAN MEMERIKSA" },
  { start: 330, end: 535, eyebrow: "03 / QUALITY GATE", text: "SENSOR MEMINDAI KUALITAS KOMPONEN" },
  { start: 535, end: 730, eyebrow: "04 / DECISION", text: "HASIL PEMERIKSAAN DIVERIFIKASI" },
  { start: 730, end: 900, eyebrow: "05 / RELEASE", text: "KOMPONEN SIAP KE PROSES BERIKUTNYA" },
];

const FactoryActionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const intro = spring({ frame, fps, config: { damping: 18, stiffness: 85 } });
  const partX = interpolate(frame, [0, 145, 330, 535, 730, 900], [115, 265, 390, 535, 680, 820], { extrapolateRight: "clamp" });
  const armReach = interpolate(frame, [145, 205, 265, 330], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scan = interpolate(frame, [330, 385, 500, 535], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const verified = interpolate(frame, [535, 590, 730], [0, 1, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cameraPush = interpolate(frame, [0, 900], [0.92, 1.08]);
  const cameraX = interpolate(frame, [0, 450, 900], [22, -8, -38]);
  const beltOffset = (frame * 3) % 48;
  const activeBeat = beats.find((beat) => frame >= beat.start && frame < beat.end) ?? beats[beats.length - 1];
  const beatProgress = (frame - activeBeat.start) / (activeBeat.end - activeBeat.start);
  const pulse = 0.55 + Math.sin(frame * 0.16) * 0.12;

  return (
    <AbsoluteFill style={{ backgroundColor: palette.bg, color: palette.white, fontFamily: "Arial, sans-serif", overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: 0.16, backgroundImage: "linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", top: 76, left: 68, right: 68, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ color: palette.gold, fontSize: 19, fontWeight: 900, letterSpacing: 4 }}>ORION V9.1 / INTERACTIVE MOTION</span>
        <span style={{ color: palette.muted, fontSize: 18, letterSpacing: 2 }}>FACTORY PROCESS STUDY</span>
      </div>

      <div style={{ position: "absolute", top: 145, left: 68, right: 68, opacity: intro, transform: `translateY(${(1 - intro) * 24}px)` }}>
        <div style={{ color: palette.muted, fontSize: 20, letterSpacing: 3, fontWeight: 800 }}>FROM COMPONENT TO QUALITY CHECK</div>
        <div style={{ marginTop: 10, fontSize: 48, lineHeight: 1.05, fontWeight: 900 }}>Satu proses. Banyak kendali.</div>
      </div>

      <div style={{ position: "absolute", left: 20, right: 20, top: 350, height: 790 }}>
        <svg viewBox="0 0 900 700" width="100%" height="100%">
          <defs>
            <linearGradient id="v91-metal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={palette.steelLight} />
              <stop offset="0.52" stopColor={palette.steel} />
              <stop offset="1" stopColor="#385566" />
            </linearGradient>
            <linearGradient id="v91-scan" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={palette.green} stopOpacity="0" />
              <stop offset="0.5" stopColor={palette.green} stopOpacity="0.8" />
              <stop offset="1" stopColor={palette.green} stopOpacity="0" />
            </linearGradient>
          </defs>

          <g transform={`translate(${cameraX} 0) translate(450 350) scale(${cameraPush}) translate(-450 -350)`}>
            <ellipse cx="450" cy="610" rx="390" ry="35" fill="#020B12" opacity="0.55" />

            {/* Conveyor and moving belt */}
            <path d="M55 520H845L805 585H95Z" fill="#19394B" stroke="#547182" strokeWidth="7" />
            <path d="M90 548H820" stroke={palette.steelLight} strokeWidth="8" strokeDasharray="22 26" strokeDashoffset={-beltOffset} opacity="0.7" />
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <g key={n}>
                <circle cx={120 + n * 130} cy="590" r="23" fill="#203F50" stroke={palette.steel} strokeWidth="7" />
                <circle cx={120 + n * 130} cy="590" r="6" fill={palette.gold} />
              </g>
            ))}

            {/* Operator workstation */}
            <rect x="55" y="235" width="210" height="285" rx="22" fill="#102C3E" stroke="#426276" strokeWidth="6" />
            <rect x="82" y="265" width="156" height="82" rx="12" fill="#173E50" stroke={palette.gold} strokeWidth="4" />
            <path d="M103 310H215M103 328H185" stroke={palette.green} strokeWidth="7" strokeLinecap="round" opacity={pulse} />
            <circle cx="160" cy="388" r="60" fill="#D9B18B" />
            <path d="M101 382Q104 309 171 318Q225 329 216 385Q181 352 101 382" fill="#243D4D" />
            <path d="M104 465Q160 420 216 465L250 520H70Z" fill="#2C7181" stroke="#9CC6CB" strokeWidth="5" />
            <path d={`M205 462L${245 + armReach * 85} ${430 - armReach * 35}`} stroke="#D9B18B" strokeWidth="30" strokeLinecap="round" fill="none" />
            <circle cx={245 + armReach * 85} cy={430 - armReach * 35} r="18" fill="#D9B18B" />

            {/* Part travels along conveyor and changes state */}
            <g transform={`translate(${partX} ${470 - scan * 18}) rotate(${scan * 5})`}>
              <rect x="-58" y="-45" width="116" height="90" rx="13" fill="url(#v91-metal)" stroke={verified ? palette.green : palette.gold} strokeWidth="7" />
              <path d="M-35 -15H35M-35 8H35" stroke="#405C6B" strokeWidth="9" strokeLinecap="round" />
              <circle cx="-30" cy="-28" r="8" fill={palette.white} />
              <circle cx="30" cy="28" r="8" fill={palette.white} />
              {verified > 0.5 && <path d="M-20 0L-4 17L28 -20" fill="none" stroke={palette.green} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />}
            </g>

            {/* Quality gate, scanner and signal */}
            <path d="M510 520V255Q510 220 545 220H655Q690 220 690 255V520" fill="none" stroke="#547182" strokeWidth="20" strokeLinecap="round" />
            <rect x="552" y="238" width="96" height="35" rx="10" fill={palette.gold} opacity="0.9" />
            <path d="M600 275V500" stroke="url(#v91-scan)" strokeWidth={18 + scan * 20} opacity={scan * 0.9} />
            <path d="M535 455H665" stroke={palette.green} strokeWidth="4" strokeDasharray="8 10" opacity={scan} />
            <circle cx="600" cy="300" r={20 + scan * 15} fill="none" stroke={palette.green} strokeWidth="5" opacity={scan * pulse} />

            {/* Status panel */}
            <rect x="710" y="255" width="150" height="175" rx="18" fill="#102C3E" stroke={verified ? palette.green : "#547182"} strokeWidth="6" />
            <circle cx="785" cy="310" r="22" fill={verified ? palette.green : palette.gold} opacity={verified ? 1 : pulse} />
            <path d="M773 310L782 320L800 298" fill="none" stroke={palette.bg} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" opacity={verified} />
            <text x="785" y="370" textAnchor="middle" fill={palette.white} fontSize="19" fontWeight="900">{verified ? "VERIFIED" : "SCANNING"}</text>
            <text x="785" y="399" textAnchor="middle" fill={palette.muted} fontSize="13">QUALITY GATE</text>

            {/* Direction markers */}
            <path d="M290 620H480" stroke={palette.gold} strokeWidth="5" strokeDasharray="10 12" opacity="0.8" />
            <path d="M470 608L490 620L470 632" fill="none" stroke={palette.gold} strokeWidth="5" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      {/* Narrative cue layer: frame-driven, not falsely presented as VO alignment. */}
      <div style={{ position: "absolute", left: 68, right: 68, bottom: 265, padding: "26px 30px", background: "rgba(16,39,56,.96)", borderLeft: `8px solid ${verified > 0.5 ? palette.green : palette.gold}` }}>
        <div style={{ color: palette.muted, fontSize: 17, letterSpacing: 3, fontWeight: 900 }}>{activeBeat.eyebrow}</div>
        <div style={{ marginTop: 12, fontSize: 32, lineHeight: 1.16, fontWeight: 900, color: palette.white }}>{activeBeat.text}</div>
        <div style={{ marginTop: 20, height: 5, background: "#294657" }}>
          <div style={{ width: `${Math.max(0, Math.min(1, beatProgress)) * 100}%`, height: "100%", background: palette.gold }} />
        </div>
      </div>

      <div style={{ position: "absolute", bottom: 145, left: 68, right: 68, display: "flex", justifyContent: "space-between", color: palette.muted, fontSize: 17, letterSpacing: 2 }}>
        <span>CHARACTER → OBJECT → SENSOR → DECISION</span>
        <span>30 FPS / 9:16</span>
      </div>
    </AbsoluteFill>
  );
};

export const InteractiveMotionUpgrade: React.FC = () => <FactoryActionScene />;
