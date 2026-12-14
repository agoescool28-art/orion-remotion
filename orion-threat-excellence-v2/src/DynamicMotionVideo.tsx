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
  useVideoConfig
} from "remotion";
import { GeneratedScenes } from "./GeneratedScenes";

export interface WordTiming {
  word: string;
  start: number;
  end: number;
}

export interface ExcelState {
  mode?: "calendar" | "spreadsheet";
  stage?:
    | "dropdown-demo"
    | "select-d11"
    | "formula-datevalue"
    | "result-datevalue"
    | "formula-sequence"
    | "serial-numbers"
    | "format-custom"
    | "calendar-dates"
    | "conditional-rule"
    | "dimmed-final";
  sheetName?: string;
  activeMonth?: string;
  activeCell?: string;
  formulaBar?: string;
  formulaCard?: string;
  isTyping?: boolean;
  highlightRange?: string[];
  headers?: string[];
  rows?: string[][];
  proTipBanner?: string;
}

export interface SceneItem {
  id: number;
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
  layoutType: string;
  visualMetaphor?: string;
  arabicCalligraphy?: string;
  kicker?: string;
  headline?: string;
  subKeyword?: string;
  motionStyle?:
    | "spring"
    | "easing"
    | "squash-stretch"
    | "follow-through"
    | "stagger"
    | "floating"
    | "sprite"
    | "motion-trail";
  stepBadge?: string;
  title?: string;
  subtitle?: string;
  highlightWords?: string[];
  bullets?: string[];
  codeSnippet?: string;
  imageUrl?: string;
  words?: WordTiming[];
  excelState?: ExcelState;
}

export interface DynamicMotionVideoProps {
  title?: string;
  theme?: string;
  useGeneratedScenes?: boolean;
  fps?: number;
  width?: number;
  height?: number;
  durationInFrames?: number;
  totalDurationInFrames?: number;
  audioFile?: string;
  scenes?: SceneItem[];
}

export function sanitizeGlyphs(text = ""): string {
  return String(text)
    .replace(/\uFDFA/g, "SAW")
    .replace(/\uFDFB/g, "Jalla Jalaluhu");
}

// ============================================================================
// 8-PRINCIPLE MOTION GRAPHIC PHYSICS ENGINE (EXPORTED FOR GENERATED SCENES)
// ============================================================================
export function useMotionPhysics(frame: number, fps: number, delay = 0) {
  const localFrame = Math.max(0, frame - delay);

  // 1. Easing (Lambat -> Cepat -> Melambat Halus)
  const easeProgress = interpolate(localFrame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1)
  });

  // 2. Spring (Overshoot lalu memantul halus sebelum diam)
  const springPop = spring({
    frame: localFrame,
    fps,
    config: { damping: 12, stiffness: 165, mass: 0.9 }
  });

  // 3. Squash & Stretch
  const squashStretchY = interpolate(
    localFrame,
    [0, 7, 13, 20],
    [1.2, 0.88, 1.06, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const squashStretchX = interpolate(
    localFrame,
    [0, 7, 13, 20],
    [0.86, 1.14, 0.96, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // 4. Follow-through (Elemen sekunder menyusul berhenti 6 frame lebih lambat)
  const followThrough = spring({
    frame: Math.max(0, localFrame - 6),
    fps,
    config: { damping: 10, stiffness: 135, mass: 1 }
  });

  // 6. Floating (Gerak melayang sinus lembut)
  const floatY = Math.sin((frame + delay * 3) / 18) * 7;
  const floatRotate = Math.sin((frame + delay * 2) / 26) * 1.4;

  // 7. Sprite (Siklus frame klasik setiap 8 frame)
  const spriteIndex = Math.floor(frame / 8) % 4;

  // 8. Motion Trail (Jejak bayangan saat meluncur cepat)
  const trailOpacity = interpolate(localFrame, [0, 4, 15], [0, 0.3, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp"
  });
  const trailOffset = interpolate(localFrame, [0, 15], [52, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic)
  });

  return {
    localFrame,
    easeProgress,
    springPop,
    squashStretchX,
    squashStretchY,
    followThrough,
    floatY,
    floatRotate,
    spriteIndex,
    trailOpacity,
    trailOffset
  };
}

// ============================================================================
// CINEMATIC SPOTLIGHT CANVAS & FLOATING PARTICLES
// ============================================================================
export const CinematicBackdrop: React.FC<{
  bgTop: string;
  bgBottom: string;
  accent: string;
}> = ({ bgTop, bgBottom, accent }) => {
  const frame = useCurrentFrame();
  const beamPulse = 0.24 + Math.sin(frame / 22) * 0.05;

  const particles = [
    { x: 140, y: 340, r: 3.5, speed: 0.7, phase: 0 },
    { x: 920, y: 420, r: 4.5, speed: 0.5, phase: 12 },
    { x: 260, y: 1280, r: 3, speed: 0.8, phase: 24 },
    { x: 830, y: 1450, r: 4, speed: 0.6, phase: 8 },
    { x: 540, y: 260, r: 3, speed: 0.9, phase: 18 },
    { x: 180, y: 880, r: 2.5, speed: 0.65, phase: 30 },
    { x: 900, y: 980, r: 3.5, speed: 0.75, phase: 15 }
  ];

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 28%, ${bgTop} 0%, ${bgBottom} 78%)`,
        overflow: "hidden"
      }}
    >
      {/* Sorot Cahaya Vertikal Halus (Spotlight Beam) */}
      <div
        style={{
          position: "absolute",
          top: -120,
          left: "18%",
          width: "64%",
          height: 1150,
          background: `linear-gradient(180deg, ${accent} 0%, transparent 100%)`,
          clipPath: "polygon(34% 0%, 66% 0%, 100% 100%, 0% 100%)",
          opacity: beamPulse,
          filter: "blur(24px)"
        }}
      />

      {/* Partikel Cahaya Mengambang */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0 }}
      >
        {particles.map((p, idx) => {
          const dy = ((frame * p.speed + p.phase * 15) % 240) - 120;
          const alpha = 0.25 + Math.sin((frame + p.phase) / 14) * 0.2;
          return (
            <circle
              key={idx}
              cx={p.x}
              cy={p.y - dy}
              r={p.r}
              fill={accent}
              opacity={Math.max(0.08, alpha)}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ============================================================================
// CLAUDE-STYLE KINETIC FALLBACK STAGE (JIKA BUKAN GENERATED TSX)
// ============================================================================
const KineticStageVisual: React.FC<{
  metaphor: string;
  accent: string;
  fg: string;
}> = ({ metaphor, accent, fg }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phys = useMotionPhysics(frame, fps, 2);
  const rot = (frame * 0.9) % 360;
  const strokeDraw = interpolate(frame, [0, 38], [280, 0], { extrapolateRight: "clamp" });

  const key = metaphor.toLowerCase();

  return (
    <div
      style={{
        width: "100%",
        height: 440,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        transform: `translateY(${phys.floatY}px) scaleX(${phys.squashStretchX}) scaleY(${phys.squashStretchY})`,
        opacity: phys.easeProgress
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 340,
          height: 340,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accent}30 0%, transparent 70%)`
        }}
      />

      <svg width="420" height="380" viewBox="0 0 420 380" fill="none">
        <circle
          cx="210"
          cy="190"
          r="158"
          stroke={accent}
          strokeWidth="2"
          strokeDasharray="8 12"
          strokeOpacity="0.4"
          transform={`rotate(${rot} 210 190)`}
        />

        {/sajadah|prayer|ibadah|khusyuk/.test(key) ? (
          /* Sajadah Bercahaya Perspektif */
          <g>
            <polygon
              points="130,90 290,90 330,300 90,300"
              fill={`${accent}22`}
              stroke={accent}
              strokeWidth="4"
            />
            <path
              d="M155 275V165C155 125 265 125 265 165V275"
              stroke={fg}
              strokeWidth="4"
              strokeDasharray="280"
              strokeDashoffset={strokeDraw}
            />
            <circle cx="210" cy="118" r="8" fill={accent} />
          </g>
        ) : /pose|gerakan|takbir|salam|sujud|ruku/.test(key) ? (
          /* Siluet Gerakan Salat (Berdiri -> Ruku -> Sujud) */
          <g transform="translate(150, 80)">
            <circle cx="60" cy="36" r="18" fill={accent} />
            <path
              d="M60 60V145M60 85L30 115M60 85L90 115M60 145L42 215M60 145L78 215"
              stroke={fg}
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line x1="10" y1="224" x2="110" y2="224" stroke={accent} strokeWidth="4" />
          </g>
        ) : /isra|mikraj|langit|ascend|cahaya/.test(key) ? (
          /* Berkas Cahaya Melesat ke Langit */
          <g>
            <path
              d="M250 75C205 78 170 116 170 162C170 210 208 248 256 248C276 248 294 242 308 230C284 234 260 224 245 204C228 180 232 145 256 126C268 117 282 112 296 112C283 91 268 75 250 75Z"
              fill={accent}
            />
            <path
              d="M210 315V145M182 175L210 142L238 175"
              stroke={fg}
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ) : /waktu|jam|clock|5/.test(key) ? (
          /* Jam 5 Fase Waktu */
          <g>
            <circle cx="210" cy="190" r="108" fill={`${accent}18`} stroke={accent} strokeWidth="5" />
            {[0, 72, 144, 216, 288].map((deg, idx) => (
              <circle
                key={idx}
                cx={210 + 82 * Math.cos(((deg - 90) * Math.PI) / 180)}
                cy={190 + 82 * Math.sin(((deg - 90) * Math.PI) / 180)}
                r="10"
                fill={idx === Math.floor(frame / 18) % 5 ? accent : fg}
              />
            ))}
            <line
              x1="210"
              y1="190"
              x2="210"
              y2="122"
              stroke={fg}
              strokeWidth="6"
              strokeLinecap="round"
              transform={`rotate(${(frame * 2.5) % 360} 210 190)`}
            />
          </g>
        ) : /pilar|tiang|rukun|isometrik/.test(key) ? (
          /* Pilar Isometrik Tiang Agama */
          <g>
            <polygon points="210,68 110,120 310,120" fill={accent} />
            <rect x="130" y="128" width="32" height="145" rx="6" fill={fg} opacity="0.9" />
            <rect x="194" y="128" width="32" height="145" rx="6" fill={accent} />
            <rect x="258" y="128" width="32" height="145" rx="6" fill={fg} opacity="0.9" />
            <rect x="102" y="280" width="216" height="18" rx="8" fill={accent} />
          </g>
        ) : (
          /* Kubah Masjid Bercahaya */
          <g>
            <path
              d="M120 220C120 145 210 96 210 96C210 96 300 145 300 220H120Z"
              fill={`${accent}28`}
              stroke={accent}
              strokeWidth="5"
            />
            <circle cx="210" cy="74" r="12" fill={accent} />
            <rect x="105" y="220" width="210" height="84" rx="8" fill={`${fg}14`} stroke={fg} strokeWidth="4" />
            <path d="M184 304V254C184 238 236 238 236 254V304" fill={accent} />
          </g>
        )}
      </svg>
    </div>
  );
};

const KineticCreativeFallbackStage: React.FC<{ scene: SceneItem; theme: string }> = ({
  scene,
  theme
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headPhys = useMotionPhysics(frame, fps, 0);
  const subPhys = useMotionPhysics(frame, fps, 6);
  const listPhys = useMotionPhysics(frame, fps, 10);

  const palette =
    theme === "industrial-carbon"
      ? { bgTop: "#1E293B", bgBottom: "#090D16", fg: "#F8FAFC", accent: "#F59E0B", sub: "#94A3B8" }
      : theme === "islamic-emerald"
      ? { bgTop: "#0F3D32", bgBottom: "#051410", fg: "#F8FAFC", accent: "#FACC15", sub: "#A7F3D0" }
      : theme === "editorial-paper"
      ? { bgTop: "#292524", bgBottom: "#141210", fg: "#FAFAF9", accent: "#F59E0B", sub: "#D6D3D1" }
      : { bgTop: "#132A4A", bgBottom: "#070E1A", fg: "#F8FAFC", accent: "#38BDF8", sub: "#94A3B8" };

  const kicker = sanitizeGlyphs(scene.kicker || scene.stepBadge || "");
  const headline = sanitizeGlyphs(scene.headline || scene.title || "");
  const subKeyword = sanitizeGlyphs(scene.subKeyword || "");
  const arabic = sanitizeGlyphs(scene.arabicCalligraphy || "");
  const bullets = (scene.bullets || []).map((b) => sanitizeGlyphs(b));

  return (
    <AbsoluteFill
      style={{
        color: palette.fg,
        fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        padding: "110px 64px 120px 64px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        textAlign: "center"
      }}
    >
      <CinematicBackdrop
        bgTop={palette.bgTop}
        bgBottom={palette.bgBottom}
        accent={palette.accent}
      />

      {/* Bagian Atas: Kicker + Kinetic Headline Besar (2-4 Kata) */}
      <div style={{ zIndex: 2, width: "100%" }}>
        {kicker ? (
          <div
            style={{
              display: "inline-block",
              color: palette.accent,
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: 4,
              textTransform: "uppercase",
              marginBottom: 16,
              opacity: headPhys.easeProgress,
              transform: `translateY(${interpolate(headPhys.easeProgress, [0, 1], [-18, 0])}px)`
            }}
          >
            {kicker}
          </div>
        ) : null}

        <div style={{ position: "relative" }}>
          {headPhys.trailOpacity > 0.01 ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                fontSize: 74,
                fontWeight: 900,
                lineHeight: 1.12,
                color: palette.accent,
                opacity: headPhys.trailOpacity,
                transform: `translateY(${headPhys.trailOffset}px)`
              }}
            >
              {headline}
            </div>
          ) : null}

          <h1
            style={{
              fontSize: headline.length > 26 ? 58 : 74,
              fontWeight: 900,
              lineHeight: 1.12,
              margin: 0,
              letterSpacing: -0.5,
              transform: `scale(${interpolate(headPhys.springPop, [0, 1], [0.88, 1])})`,
              opacity: headPhys.easeProgress
            }}
          >
            {headline}
          </h1>
        </div>

        {/* Garis Aksen Minimalis (Follow-through) */}
        <div
          style={{
            width: interpolate(subPhys.followThrough, [0, 1], [0, 180]),
            height: 6,
            backgroundColor: palette.accent,
            borderRadius: 4,
            margin: "22px auto 0 auto"
          }}
        />
      </div>

      {/* Bagian Tengah: Ilustrasi Vektor Kustom */}
      <div style={{ zIndex: 2, width: "100%" }}>
        <KineticStageVisual
          metaphor={`${scene.visualMetaphor || ""} ${headline}`}
          accent={palette.accent}
          fg={palette.fg}
        />
      </div>

      {/* Bagian Bawah: Kaligrafi / Kata Kunci Penegas / Poin Singkat Tanpa Kapsul Padat */}
      <div style={{ zIndex: 2, width: "100%", minHeight: 280 }}>
        {arabic ? (
          <div
            style={{
              fontSize: 64,
              fontWeight: 700,
              color: palette.accent,
              marginBottom: 18,
              direction: "rtl",
              opacity: subPhys.easeProgress,
              transform: `translateY(${subPhys.floatY * 0.5}px)`
            }}
          >
            {arabic}
          </div>
        ) : null}

        {subKeyword ? (
          <div
            style={{
              fontSize: 40,
              fontWeight: 800,
              color: palette.sub,
              lineHeight: 1.3,
              marginBottom: 22,
              opacity: subPhys.easeProgress,
              transform: `translateY(${interpolate(subPhys.followThrough, [0, 1], [24, 0])}px)`
            }}
          >
            {subKeyword}
          </div>
        ) : null}

        {bullets.length > 0 ? (
          <div
            style={{
              display: "flex",
              flexDirection: scene.layoutType === "comparison" ? "row" : "column",
              gap: 18,
              justifyContent: "center",
              alignItems: "stretch",
              width: "100%"
            }}
          >
            {bullets.slice(0, 3).map((b, i) => {
              const itemPhys = useMotionPhysics(frame, fps, 8 + i * 6);
              const [leftTitle, rightDesc] = b.includes("|")
                ? b.split("|").map((x) => x.trim())
                : [b, ""];
              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    backgroundColor: "rgba(255,255,255,0.06)",
                    border: `2px solid ${palette.accent}55`,
                    borderRadius: 20,
                    padding: "20px 24px",
                    opacity: itemPhys.easeProgress,
                    transform: `translateY(${interpolate(
                      itemPhys.springPop,
                      [0, 1],
                      [28, 0]
                    )}px)`
                  }}
                >
                  <div
                    style={{
                      fontSize: rightDesc ? 30 : 32,
                      fontWeight: 800,
                      color: rightDesc ? palette.accent : palette.fg
                    }}
                  >
                    {leftTitle}
                  </div>
                  {rightDesc ? (
                    <div
                      style={{
                        fontSize: 26,
                        fontWeight: 500,
                        color: palette.sub,
                        marginTop: 8,
                        lineHeight: 1.35
                      }}
                    >
                      {rightDesc}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

// ============================================================================
// EXCEL & CALENDAR ENGINE (TETAP AKTIF OTOMATIS UNTUK TOPIK SPREADSHEET)
// ============================================================================
const MONTH_CONFIG: Record<
  string,
  { num: string; dateStr: string; startOffset: number; daysInMonth: number; prevMonthDays: number }
> = {
  January: { num: "01", dateStr: "01/01/2027", startOffset: 4, daysInMonth: 31, prevMonthDays: 31 },
  February: { num: "02", dateStr: "01/02/2027", startOffset: 0, daysInMonth: 28, prevMonthDays: 31 },
  March: { num: "03", dateStr: "01/03/2027", startOffset: 0, daysInMonth: 31, prevMonthDays: 28 },
  April: { num: "04", dateStr: "01/04/2027", startOffset: 3, daysInMonth: 30, prevMonthDays: 31 },
  May: { num: "05", dateStr: "01/05/2027", startOffset: 5, daysInMonth: 31, prevMonthDays: 30 },
  June: { num: "06", dateStr: "01/06/2027", startOffset: 1, daysInMonth: 30, prevMonthDays: 31 },
  July: { num: "07", dateStr: "01/07/2027", startOffset: 3, daysInMonth: 31, prevMonthDays: 30 },
  August: { num: "08", dateStr: "01/08/2027", startOffset: 6, daysInMonth: 31, prevMonthDays: 31 },
  September: { num: "09", dateStr: "01/09/2027", startOffset: 2, daysInMonth: 30, prevMonthDays: 31 },
  October: { num: "10", dateStr: "01/10/2027", startOffset: 4, daysInMonth: 31, prevMonthDays: 30 },
  November: { num: "11", dateStr: "01/11/2027", startOffset: 0, daysInMonth: 30, prevMonthDays: 31 },
  December: { num: "12", dateStr: "01/12/2027", startOffset: 2, daysInMonth: 31, prevMonthDays: 30 }
};

function buildCalendarMatrix(monthName: string) {
  const cfg = MONTH_CONFIG[monthName] || MONTH_CONFIG.September;
  const cells: Array<{ day: number; isCurrentMonth: boolean; serial: number }> = [];
  const baseSerial = 46629;
  for (let i = 0; i < 42; i++) {
    if (i < cfg.startOffset) {
      const day = cfg.prevMonthDays - (cfg.startOffset - 1 - i);
      cells.push({ day, isCurrentMonth: false, serial: baseSerial + i });
    } else if (i < cfg.startOffset + cfg.daysInMonth) {
      const day = i - cfg.startOffset + 1;
      cells.push({ day, isCurrentMonth: true, serial: baseSerial + i });
    } else {
      const day = i - (cfg.startOffset + cfg.daysInMonth) + 1;
      cells.push({ day, isCurrentMonth: false, serial: baseSerial + i });
    }
  }
  return { cfg, cells };
}

const ExcelSubtitleOverlay: React.FC<{
  stepBadge?: string;
  subtitle?: string;
  highlightWords?: string[];
  formulaCard?: string;
}> = ({ stepBadge, subtitle = "", highlightWords = [], formulaCard }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 160 } });

  const renderHighlightedText = (text: string) => {
    if (!highlightWords.length) return <span>{text}</span>;
    const escaped = highlightWords
      .filter(Boolean)
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (!escaped.length) return <span>{text}</span>;
    const regex = new RegExp(`(${escaped.join("|")})`, "gi");
    return text.split(regex).map((part, idx) => {
      const isMatch = highlightWords.some((hw) => hw.toLowerCase() === part.toLowerCase());
      return isMatch ? (
        <span
          key={idx}
          style={{
            backgroundColor: "#FACC15",
            color: "#064E3B",
            padding: "2px 14px",
            borderRadius: 12,
            fontWeight: 900,
            margin: "0 4px",
            display: "inline-block"
          }}
        >
          {part}
        </span>
      ) : (
        <span key={idx}>{part}</span>
      );
    });
  };

  return (
    <div
      style={{
        position: "absolute",
        left: 44,
        right: 44,
        bottom: 110,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        zIndex: 30,
        transform: `scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
        opacity: interpolate(pop, [0, 1], [0, 1])
      }}
    >
      {formulaCard ? (
        <div
          style={{
            width: "100%",
            backgroundColor: "#FFFFFF",
            border: "4px solid #107C41",
            borderRadius: 24,
            padding: "24px 30px 20px 30px",
            marginBottom: 18,
            boxShadow: "0 14px 32px rgba(0,0,0,0.16)",
            position: "relative"
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -18,
              left: 26,
              backgroundColor: "#064E3B",
              color: "#FFFFFF",
              fontSize: 20,
              fontWeight: 800,
              padding: "4px 16px",
              borderRadius: 10
            }}
          >
            {stepBadge || "RUMUS EXCEL"}
          </div>
          <div
            style={{
              fontFamily: "Consolas, monospace",
              fontSize: formulaCard.length > 34 ? 26 : 32,
              fontWeight: 800,
              color: "#0F5132"
            }}
          >
            {formulaCard}
          </div>
        </div>
      ) : null}

      {subtitle ? (
        <div
          style={{
            backgroundColor: "#0E6B3A",
            color: "#FFFFFF",
            fontSize: 36,
            fontWeight: 800,
            lineHeight: 1.35,
            textAlign: "center",
            padding: "22px 30px",
            borderRadius: 28,
            border: "3px solid #15803D",
            maxWidth: "96%"
          }}
        >
          {renderHighlightedText(subtitle)}
        </div>
      ) : null}
    </div>
  );
};

const ExcelGridStage: React.FC<{ scene: SceneItem }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const state: ExcelState = scene.excelState || {
    mode: "spreadsheet",
    activeCell: "B2",
    formulaBar: "",
    headers: ["Item", "Nilai"],
    rows: [["Data", "100"]]
  };

  const isCalendarMode =
    state.mode === "calendar" ||
    Boolean(
      state.stage &&
        [
          "dropdown-demo",
          "select-d11",
          "formula-datevalue",
          "result-datevalue",
          "formula-sequence",
          "serial-numbers",
          "format-custom",
          "calendar-dates",
          "conditional-rule",
          "dimmed-final"
        ].includes(state.stage) &&
        (!state.headers || state.headers.length === 0)
    );

  const rawFormula = state.formulaBar || "";
  const typingProgress = interpolate(
    frame,
    [0, Math.max(15, scene.durationInFrames * 0.55)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) }
  );
  const typedLen = Math.min(rawFormula.length, Math.max(2, Math.floor(typingProgress * rawFormula.length)));
  const animatedFormula =
    state.isTyping || state.stage === "formula-datevalue" || state.stage === "formula-sequence"
      ? rawFormula.slice(0, typedLen)
      : rawFormula;

  const renderRibbonAndFormulaBar = (nameBoxText: string, fxText: string) => (
    <>
      <div
        style={{
          height: 108,
          backgroundColor: "#F3F4F6",
          borderBottom: "2px solid #D1D5DB",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "12px 24px"
        }}
      >
        <div style={{ display: "flex", gap: 26, fontSize: 22, fontWeight: 600, color: "#374151" }}>
          <span style={{ color: "#107C41", fontWeight: 800 }}>File</span>
          <span style={{ borderBottom: "4px solid #107C41", paddingBottom: 4, color: "#111827" }}>
            Home
          </span>
          <span>Insert</span>
          <span>Formulas</span>
          <span>Data</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 21, color: "#4B5563" }}>
          <div style={{ backgroundColor: "#FFFFFF", border: "1px solid #D1D5DB", borderRadius: 6, padding: "4px 14px", width: 190 }}>
            Aptos Narrow
          </div>
          <div style={{ backgroundColor: "#FFFFFF", border: "1px solid #D1D5DB", borderRadius: 6, padding: "4px 12px" }}>
            11
          </div>
          <span style={{ fontWeight: 800 }}>B</span>
          <span style={{ fontStyle: "italic" }}>I</span>
          <span style={{ textDecoration: "underline" }}>U</span>
        </div>
      </div>
      <div
        style={{
          height: 64,
          backgroundColor: "#FFFFFF",
          borderBottom: "2px solid #D1D5DB",
          display: "flex",
          alignItems: "center",
          padding: "0 18px",
          gap: 14
        }}
      >
        <div
          style={{
            minWidth: 118,
            height: 44,
            border: "2px solid #107C41",
            borderRadius: 6,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 23,
            fontWeight: 800,
            color: "#064E3B",
            backgroundColor: "#F0FDF4"
          }}
        >
          {nameBoxText}
        </div>
        <div style={{ fontSize: 26, fontStyle: "italic", fontWeight: 800, color: "#107C41" }}>fx</div>
        <div
          style={{
            flex: 1,
            height: 44,
            border: "1px solid #D1D5DB",
            borderRadius: 6,
            display: "flex",
            alignItems: "center",
            padding: "0 16px",
            fontFamily: "Consolas, monospace",
            fontSize: 22,
            fontWeight: 700,
            backgroundColor: "#FAFAFA",
            overflow: "hidden",
            whiteSpace: "nowrap"
          }}
        >
          {fxText}
        </div>
      </div>
    </>
  );

  if (!isCalendarMode) {
    const colLetters = ["A", "B", "C", "D", "E"];
    const headers = state.headers?.length ? state.headers.slice(0, 5) : ["Kategori", "Nilai", "Status"];
    const rows = state.rows?.length ? state.rows.slice(0, 7) : [["Data 1", "85", "Lulus"]];
    let activeCell = (state.activeCell || "B2").toUpperCase();
    if (/^[A-E]1$/.test(activeCell)) activeCell = activeCell.replace("1", "2");
    const highlightSet = new Set((state.highlightRange || []).map((c) => c.toUpperCase()));
    const totalGridRows = Math.max(8, rows.length + 2);
    const dynamicGridCols = "56px 1.38fr 1.62fr 1fr 0.95fr 0.85fr";

    return (
      <AbsoluteFill style={{ backgroundColor: "#FFFFFF", fontFamily: "'Segoe UI', sans-serif", color: "#1F2937" }}>
        {renderRibbonAndFormulaBar(activeCell, animatedFormula || scene.title || "")}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: dynamicGridCols,
            backgroundColor: "#F3F4F6",
            borderBottom: "2px solid #CBD5E1",
            height: 44,
            alignItems: "center",
            textAlign: "center",
            fontSize: 22,
            fontWeight: 700
          }}
        >
          <div style={{ borderRight: "1px solid #CBD5E1", height: "100%" }} />
          {colLetters.map((col) => (
            <div key={col} style={{ borderRight: "1px solid #CBD5E1", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {col}
            </div>
          ))}
        </div>
        <div style={{ position: "relative", flex: 1 }}>
          {Array.from({ length: totalGridRows }).map((_, rIdx) => {
            const excelRowNum = rIdx + 1;
            const isHeaderRow = rIdx === 0;
            const dataRow = !isHeaderRow ? rows[rIdx - 1] : null;
            const rowPhys = useMotionPhysics(frame, fps, rIdx * 2);
            return (
              <div
                key={excelRowNum}
                style={{
                  display: "grid",
                  gridTemplateColumns: dynamicGridCols,
                  height: 72,
                  borderBottom: "1px solid #CBD5E1",
                  opacity: interpolate(rowPhys.easeProgress, [0, 1], [0.25, 1])
                }}
              >
                <div style={{ backgroundColor: "#F3F4F6", borderRight: "1px solid #CBD5E1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 21, fontWeight: 700 }}>
                  {excelRowNum}
                </div>
                {colLetters.map((colLetter, cIdx) => {
                  const coord = `${colLetter}${excelRowNum}`;
                  const isActive = activeCell === coord;
                  const isHighlighted = highlightSet.has(coord);
                  let cellContent = isHeaderRow ? headers[cIdx] || "" : dataRow?.[cIdx] ?? "";
                  if (isActive && state.isTyping && animatedFormula) cellContent = animatedFormula;

                  return (
                    <div
                      key={coord}
                      style={{
                        backgroundColor: isHeaderRow ? "#107C41" : isActive ? "#DCFCE7" : isHighlighted ? "#FEF9C3" : "#FFFFFF",
                        color: isHeaderRow ? "#FFFFFF" : "#111827",
                        fontSize: isHeaderRow ? 21 : cellContent.length > 22 ? 16 : cellContent.length > 14 ? 18 : 23,
                        fontWeight: isHeaderRow || isActive ? 800 : 600,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: isHeaderRow ? "center" : "flex-start",
                        padding: "0 10px",
                        borderRight: "1px solid #CBD5E1",
                        border: isActive ? "4px solid #107C41" : undefined,
                        overflow: "hidden",
                        whiteSpace: "nowrap"
                      }}
                    >
                      {cellContent}
                    </div>
                  );
                })}
              </div>
            );
          })}
          {state.proTipBanner ? (
            <div style={{ position: "absolute", top: 520, left: 52, right: 52, backgroundColor: "#FFFBEB", border: "4px solid #F59E0B", borderRadius: 20, padding: "20px 28px", textAlign: "center", zIndex: 20 }}>
              <div style={{ fontSize: 20, fontWeight: 900, color: "#B45309" }}>TIPS PENTING EXCEL</div>
              <div style={{ fontSize: 29, fontWeight: 800 }}>{state.proTipBanner}</div>
            </div>
          ) : null}
        </div>
        <ExcelSubtitleOverlay stepBadge={scene.stepBadge} subtitle={scene.subtitle} highlightWords={scene.highlightWords} formulaCard={state.formulaCard} />
      </AbsoluteFill>
    );
  }

  // Calendar Mode
  const stage = state.stage || "calendar-dates";
  const activeMonth = state.activeMonth || "September";
  const { cfg, cells } = buildCalendarMatrix(activeMonth);
  const cols = ["A", "B", "C", "D", "E", "F", "G", "H"];
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const showEmptyGrid = ["select-d11", "formula-datevalue", "result-datevalue", "formula-sequence"].includes(stage);
  const showSerialNumbers = stage === "serial-numbers" || stage === "format-custom";
  const d11Value = stage === "select-d11" ? "" : stage === "formula-datevalue" ? animatedFormula : cfg.dateStr;

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFFFFF", fontFamily: "'Segoe UI', sans-serif" }}>
      {renderRibbonAndFormulaBar(state.activeCell || "D1", animatedFormula || activeMonth)}
      <div style={{ display: "grid", gridTemplateColumns: "58px 90px repeat(7, 1fr)", backgroundColor: "#F3F4F6", borderBottom: "2px solid #CBD5E1", height: 46, alignItems: "center", textAlign: "center", fontSize: 22, fontWeight: 700 }}>
        <div />
        {cols.map((col) => <div key={col}>{col}</div>)}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: "grid", gridTemplateColumns: "58px 90px repeat(7, 1fr)", height: 64, borderBottom: "1px solid #E5E7EB" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>1</div>
          <div />
          <div style={{ gridColumn: "3 / 5", backgroundColor: "#1E3A5F", color: "#FFF", fontSize: 28, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>2027</div>
          <div style={{ gridColumn: "5 / 10", backgroundColor: "#DBEAFE", fontSize: 28, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{activeMonth}</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "58px 90px repeat(7, 1fr)", height: 58, borderBottom: "2px solid #1F2937" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>3</div>
          <div />
          {dayNames.map((d, idx) => (
            <div key={d} style={{ backgroundColor: idx >= 5 ? "#FED7AA" : "#DBEAFE", fontSize: 24, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{d}</div>
          ))}
        </div>
        {[0, 1, 2, 3, 4, 5].map((rowIdx) => (
          <div key={rowIdx} style={{ display: "grid", gridTemplateColumns: "58px 90px repeat(7, 1fr)", height: 82, borderBottom: "1px solid #64748B" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>{rowIdx + 4}</div>
            <div />
            {[0, 1, 2, 3, 4, 5, 6].map((colIdx) => {
              const cell = cells[rowIdx * 7 + colIdx];
              const isB4 = rowIdx === 0 && colIdx === 0;
              const txt = !showEmptyGrid ? (showSerialNumbers ? String(cell.serial) : String(cell.day)) : stage === "formula-sequence" && isB4 ? animatedFormula : "";
              return (
                <div key={colIdx} style={{ display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 700, borderRight: "1px solid #64748B" }}>
                  {txt}
                </div>
              );
            })}
          </div>
        ))}
        <div style={{ display: "grid", gridTemplateColumns: "58px 90px repeat(7, 1fr)", height: 54, marginTop: 24 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>11</div>
          <div />
          <div style={{ gridColumn: "3 / 5", fontSize: 23, fontWeight: 700, display: "flex", alignItems: "center", paddingLeft: 12 }}>Tanggal 1:</div>
          <div style={{ gridColumn: "5 / 7", fontSize: 22, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", border: "3px solid #107C41" }}>{d11Value}</div>
        </div>
      </div>
      <ExcelSubtitleOverlay stepBadge={scene.stepBadge} subtitle={scene.subtitle} highlightWords={scene.highlightWords} formulaCard={state.formulaCard} />
    </AbsoluteFill>
  );
};

// ============================================================================
// MAIN COMPOSITION ROUTER (GENERATIVE TSX -> KINETIC FALLBACK -> EXCEL)
// ============================================================================
export const DynamicMotionVideo: React.FC<DynamicMotionVideoProps> = (props) => {
  const scenes = Array.isArray(props.scenes) ? props.scenes : [];
  const theme = props.theme || "islamic-emerald";
  const audioFile = (props.audioFile || "").trim();
  const isExcel = theme === "excel-light" || scenes.some((s) => s.layoutType === "excel-grid");

  // Jika mode kreatif generatif aktif dan bukan Excel, render komponen kreatif AI kustom
  if (!isExcel && props.useGeneratedScenes) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#061410" }}>
        {audioFile ? <Audio src={staticFile(audioFile)} /> : null}
        <GeneratedScenes scenes={scenes} theme={theme} />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#061410" }}>
      {audioFile ? <Audio src={staticFile(audioFile)} /> : null}

      {scenes.map((scene, idx) => {
        const from = Math.max(0, Math.round(scene.startFrame || 0));
        const duration = Math.max(15, Math.round(scene.durationInFrames || 60));

        return (
          <Sequence key={scene.id || idx} from={from} durationInFrames={duration}>
            {scene.layoutType === "excel-grid" || theme === "excel-light" ? (
              <ExcelGridStage scene={scene} />
            ) : (
              <KineticCreativeFallbackStage scene={scene} theme={theme} />
            )}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

export default DynamicMotionVideo;
