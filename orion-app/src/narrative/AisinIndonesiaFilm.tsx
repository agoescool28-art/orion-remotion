import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const FPS = 30;
export const AISIN_DURATION = 5004;
const C = {
  bg: "#07151E",
  panel: "#102A38",
  steel: "#8EA6B0",
  light: "#E7ECE8",
  gold: "#E8B957",
  teal: "#58B6AE",
  green: "#91C99A",
  muted: "#9CB0B8",
  coral: "#D9856E",
};

type Chapter = {
  start: number;
  duration: number;
  eyebrow: string;
  title: string;
  emphasis: string;
  detail: string;
  variant: number;
};

const chapters: Chapter[] = [
  { start: 0, duration: 540, eyebrow: "INDUSTRIAL DOCUMENTARY / 01", title: "SEBUAH KENDARAAN", emphasis: "RIBUAN KOMPONEN", detail: "Setiap bagian bekerja bersama dalam satu sistem.", variant: 0 },
  { start: 540, duration: 630, eyebrow: "COMPANY PROFILE / 02", title: "PT AISIN INDONESIA", emphasis: "EJIP · CIKARANG", detail: "Didirikan 3 Juli 1995 · Bekasi, Jawa Barat", variant: 1 },
  { start: 1170, duration: 690, eyebrow: "PRODUCT FAMILY / 03", title: "BODY PART", emphasis: "DOOR LOCK · DOOR HINGE", detail: "Komponen untuk fungsi, keamanan, dan kenyamanan.", variant: 2 },
  { start: 1860, duration: 510, eyebrow: "PRODUCT FAMILY / 04", title: "DRIVE TRAIN", emphasis: "CLUTCH COVER · CLUTCH DISC", detail: "Mendukung pemindahan dan penyaluran tenaga.", variant: 3 },
  { start: 2370, duration: 450, eyebrow: "PRODUCT FAMILY / 05", title: "ENGINE PART", emphasis: "INTAKE MANIFOLD", detail: "Bagian penting dalam sistem mesin kendaraan.", variant: 4 },
  { start: 2820, duration: 750, eyebrow: "MANUFACTURING / 06", title: "KUALITAS DIBANGUN", emphasis: "DI SETIAP PROSES", detail: "Material · Pembentukan · Perakitan · Pemeriksaan", variant: 5 },
  { start: 3570, duration: 720, eyebrow: "OUR JOURNEY / 07", title: "TIGA DEKADE", emphasis: "1995 — 2026", detail: "Perjalanan, perkembangan, dan kerja keras manusia.", variant: 6 },
  { start: 4290, duration: 714, eyebrow: "CLOSING / 08", title: "PT AISIN INDONESIA", emphasis: "SETIAP KOMPONEN PUNYA CERITA", detail: "Dan setiap proses punya arti.", variant: 7 },
];

const MetalPart: React.FC<{ frame: number; variant: number }> = ({ frame, variant }) => {
  const bob = Math.sin(frame * 0.055) * 9;
  const spin = interpolate(frame, [0, 160], [-18, 18], { extrapolateRight: "clamp" });
  const stroke = variant === 7 ? C.gold : C.steel;
  return (
    <svg viewBox="0 0 900 720" width="100%" height="100%">
      <defs>
        <linearGradient id="aisin-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E7ECE8" />
          <stop offset=".42" stopColor="#8EA6B0" />
          <stop offset="1" stopColor="#345564" />
        </linearGradient>
        <linearGradient id="aisin-glow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={C.teal} stopOpacity="0" />
          <stop offset=".5" stopColor={C.teal} stopOpacity=".9" />
          <stop offset="1" stopColor={C.teal} stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="450" cy="590" rx="275" ry="34" fill="#02080D" opacity=".6" />
      {variant === 0 && (
        <g transform={`translate(450 ${350 + bob}) rotate(${spin})`}>
          <path d="M-300 90L-245 -30Q-220 -95 -120 -105H140Q230 -90 280 -5L315 90Z" fill="#183B4A" stroke={C.gold} strokeWidth="8" />
          <path d="M-180 -65H-40V45H-245Z M-15 -65H135L225 45H-15Z" fill="#8CA9B2" opacity=".55" stroke={C.light} strokeWidth="5" />
          <circle cx="-190" cy="95" r="58" fill="#0A1C27" stroke={C.steel} strokeWidth="16" />
          <circle cx="205" cy="95" r="58" fill="#0A1C27" stroke={C.steel} strokeWidth="16" />
          <path d="M-270 20H270" stroke={C.teal} strokeWidth="8" />
        </g>
      )}
      {variant === 1 && (
        <g transform={`translate(450 ${340 + bob})`}>
          <path d="M-245 -145H245V145H-245Z" rx="24" fill="#123243" stroke={C.steel} strokeWidth="8" />
          <path d="M-190 -90H190V85H-190Z" fill="#0A1E2A" stroke={C.gold} strokeWidth="5" />
          <path d="M-140 35L-65 -42L5 35L80 -42L145 35" fill="none" stroke={C.teal} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="0" cy="-5" r="82" fill="none" stroke={C.light} strokeWidth="5" strokeDasharray="12 18" />
          <text x="0" y="215" fill={C.gold} fontSize="34" textAnchor="middle" fontWeight="900">EST. 1995</text>
        </g>
      )}
      {variant === 2 && (
        <g transform={`translate(450 ${350 + bob}) rotate(${spin * .45})`}>
          <rect x="-230" y="-150" width="460" height="300" rx="28" fill="url(#aisin-metal)" stroke={C.gold} strokeWidth="8" />
          <rect x="-175" y="-92" width="350" height="184" rx="16" fill="#193B4B" stroke="#D7E2DF" strokeWidth="6" />
          <path d="M-110 -50V50H-40V-50H30V50H100V-50" fill="none" stroke={C.light} strokeWidth="16" strokeLinecap="round" />
          <circle cx="0" cy="0" r="52" fill="#0A1C27" stroke={C.teal} strokeWidth="10" />
          <path d="M0 -100V-160M0 100V160" stroke={C.gold} strokeWidth="7" strokeDasharray="10 10" />
        </g>
      )}
      {variant === 3 && (
        <g transform={`translate(450 ${350 + bob}) rotate(${spin * 1.5})`}>
          <circle r="185" fill="#173747" stroke={C.steel} strokeWidth="18" />
          <circle r="125" fill="#0A1C27" stroke={C.gold} strokeWidth="14" />
          <circle r="62" fill="url(#aisin-metal)" stroke={C.light} strokeWidth="8" />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x="-14" y="-220" width="28" height="65" rx="7" fill={C.gold} transform={`rotate(${i * 30})`} />)}
          <circle r="18" fill={C.teal} />
        </g>
      )}
      {variant === 4 && (
        <g transform={`translate(450 ${350 + bob})`}>
          <path d="M-190 -150H190L230 -85V125L160 170H-165L-230 105V-95Z" fill="url(#aisin-metal)" stroke={C.gold} strokeWidth="9" />
          <path d="M-135 -80H135V65H-135Z" fill="#102A38" stroke={C.light} strokeWidth="7" />
          {[ -90, -30, 30, 90 ].map((x) => <path key={x} d={`M${x} -80V-170H${x + 25}V-80`} fill="none" stroke={C.teal} strokeWidth="18" strokeLinecap="round" />)}
          <circle cx="-155" cy="120" r="24" fill={C.gold} /><circle cx="155" cy="120" r="24" fill={C.gold} />
        </g>
      )}
      {variant === 5 && (
        <g>
          <path d="M90 500H810L770 570H130Z" fill="#163848" stroke={C.steel} strokeWidth="7" />
          <path d="M130 535H770" stroke={C.light} strokeWidth="7" strokeDasharray="20 25" strokeDashoffset={-frame * 2} />
          {[0,1,2,3,4].map((n) => <g key={n} transform={`translate(${180 + n * 135} ${400 + Math.sin(frame * .07 + n) * 8})`}>
            <rect x="-45" y="-55" width="90" height="95" rx="12" fill="url(#aisin-metal)" stroke={n === 4 ? C.green : C.gold} strokeWidth="6" />
            <path d="M-25 -20H25M-25 5H25" stroke="#355565" strokeWidth="8" strokeLinecap="round" />
          </g>)}
          <path d="M585 120V320M520 180H650" stroke={C.teal} strokeWidth="10" strokeLinecap="round" />
          <path d="M520 320L585 370L650 320" fill="none" stroke={C.green} strokeWidth="8" />
          <rect x="490" y="95" width="190" height="70" rx="16" fill="#153A45" stroke={C.green} strokeWidth="5" />
          <text x="585" y="140" fill={C.green} fontSize="25" textAnchor="middle" fontWeight="900">QC SCAN</text>
        </g>
      )}
      {variant === 6 && (
        <g transform={`translate(450 350)`}>
          <path d="M-280 90H280" stroke={C.steel} strokeWidth="8" />
          <path d="M-250 90V-60H-170V90M-130 90V-130H-50V90M-10 90V-205H70V90M110 90V-155H190V90" fill="#163848" stroke={C.teal} strokeWidth="7" />
          <path d="M-280 145H280" stroke={C.gold} strokeWidth="6" strokeDasharray="12 16" />
          <circle cx="0" cy="-250" r="28" fill={C.gold} />
          <path d="M0 -220V-180" stroke={C.gold} strokeWidth="8" />
        </g>
      )}
      {variant === 7 && (
        <g transform={`translate(450 ${350 + bob})`}>
          <circle r="190" fill="#102D3C" stroke={C.gold} strokeWidth="8" />
          <circle r="150" fill="none" stroke={C.teal} strokeWidth="4" strokeDasharray="12 18" />
          <path d="M-95 0L-25 72L115 -85" fill="none" stroke={C.light} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
          <circle r="220" fill="none" stroke="url(#aisin-glow)" strokeWidth="12" />
        </g>
      )}
    </svg>
  );
};

const ChapterScene: React.FC<{ chapter: Chapter; index: number }> = ({ chapter, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 95, mass: .8 } });
  const reveal = interpolate(frame, [0, 28], [36, 0], { extrapolateRight: "clamp" });
  const pulse = .6 + Math.sin(frame * .12) * .12;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, color: C.light, fontFamily: "Arial, sans-serif", overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: .16, backgroundImage: "linear-gradient(rgba(255,255,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.07) 1px,transparent 1px)", backgroundSize: "58px 58px" }} />
      <div style={{ position: "absolute", top: 62, left: 64, right: 64, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ color: C.gold, fontSize: 18, fontWeight: 900, letterSpacing: 3 }}>AISIN INDONESIA</span>
        <span style={{ color: C.muted, fontSize: 16, letterSpacing: 2 }}>ORION V9 / INDUSTRIAL STORY</span>
      </div>
      <div style={{ position: "absolute", top: 150, left: 64, right: 64, opacity: enter, transform: `translateY(${reveal}px)` }}>
        <div style={{ color: C.teal, fontSize: 18, fontWeight: 900, letterSpacing: 4 }}>{chapter.eyebrow}</div>
        <div style={{ marginTop: 18, fontSize: 52, lineHeight: 1.02, fontWeight: 900, letterSpacing: -1 }}>{chapter.title}</div>
        <div style={{ marginTop: 14, color: C.gold, fontSize: 30, lineHeight: 1.15, fontWeight: 900 }}>{chapter.emphasis}</div>
      </div>
      <div style={{ position: "absolute", top: 430, left: 26, right: 26, height: 690, transform: `scale(${.94 + enter * .06})`, opacity: .98 }}>
        <MetalPart frame={frame} variant={chapter.variant} />
      </div>
      <div style={{ position: "absolute", bottom: 250, left: 64, right: 64, padding: "24px 26px", background: "rgba(16,42,56,.94)", borderLeft: `7px solid ${chapter.variant === 5 ? C.green : C.gold}`, transform: `translateY(${(1-enter)*22}px)` }}>
        <div style={{ color: C.muted, fontSize: 17, letterSpacing: 2, fontWeight: 800 }}> {chapter.detail} </div>
        <div style={{ marginTop: 14, height: 4, background: "#284552" }}>
          <div style={{ width: `${Math.min(100, (frame / chapter.duration) * 100)}%`, height: "100%", background: C.gold, opacity: pulse }} />
        </div>
      </div>
      <div style={{ position: "absolute", bottom: 135, left: 64, right: 64, display: "flex", justifyContent: "space-between", color: C.muted, fontSize: 15, letterSpacing: 2 }}>
        <span>PRECISION · TECHNOLOGY · PEOPLE</span>
        <span>{String(index + 1).padStart(2, "0")} / 08</span>
      </div>
    </AbsoluteFill>
  );
};

export const AisinIndonesiaFilm: React.FC = () => (
  <AbsoluteFill>
    <Audio src={staticFile("aisin_prod.mp3")} />
    {chapters.map((chapter, index) => (
      <Sequence key={chapter.eyebrow} from={chapter.start} durationInFrames={chapter.duration}>
        <ChapterScene chapter={chapter} index={index} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
