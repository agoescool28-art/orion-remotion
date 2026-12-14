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
  choreography?:
    | "hero-prayer-mat"
    | "pose-sequence"
    | "flow-diagram"
    | "arc-ascension"
    | "five-times-dial"
    | "isometric-pillars"
    | "quote-highlight"
    | "split-consequence"
    | "taubat-steps"
    | "mosque-dawn-walk";
  arabicCalligraphy?: string;
  arabicSub?: string;
  kicker?: string;
  headline?: string;
  headlineAccent?: string;
  subKeyword?: string;
  quoteText?: string;
  highlightPhrase?: string;
  sourceLabel?: string;
  motionStyle?: string;
  stepBadge?: string;
  title?: string;
  subtitle?: string;
  highlightWords?: string[];
  bullets?: string[];
  codeSnippet?: string;
  words?: WordTiming[];
  excelState?: ExcelState;
}

export interface DynamicMotionVideoProps {
  title?: string;
  theme?: string;
  fps?: number;
  width?: number;
  height?: number;
  durationInFrames?: number;
  audioFile?: string;
  scenes?: SceneItem[];
}

export function sanitizeGlyphs(text = ""): string {
  return String(text)
    .replace(/\uFDFA/g, "SAW")
    .replace(/\uFDFB/g, "Jalla Jalaluhu");
}

export function useMotionPhysics(frame: number, fps: number, delay = 0) {
  const localFrame = Math.max(0, frame - delay);

  const easeProgress = interpolate(localFrame, [0, 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1)
  });

  const springPop = spring({
    frame: localFrame,
    fps,
    config: { damping: 12, stiffness: 160, mass: 0.9 }
  });

  const followThrough = spring({
    frame: Math.max(0, localFrame - 7),
    fps,
    config: { damping: 10, stiffness: 130, mass: 1 }
  });

  const floatY = Math.sin((frame + delay * 3) / 18) * 7;

  return {
    localFrame,
    easeProgress,
    springPop,
    followThrough,
    floatY
  };
}

const CinematicBackdrop: React.FC<{
  bgTop: string;
  bgBottom: string;
  accent: string;
  showOctagram?: boolean;
  showSpotlight?: boolean;
  dawnProgress?: number;
}> = ({
  bgTop,
  bgBottom,
  accent,
  showOctagram = true,
  showSpotlight = false,
  dawnProgress = 0
}) => {
  const frame = useCurrentFrame();
  const octagramRot = (frame * 0.18) % 360;
  const beamOpacity = 0.2 + Math.sin(frame / 24) * 0.04;

  const particles = [
    { x: 130, y: 280, r: 3, s: 0.55, p: 0 },
    { x: 920, y: 360, r: 4, s: 0.45, p: 14 },
    { x: 220, y: 1220, r: 2.5, s: 0.7, p: 22 },
    { x: 860, y: 1390, r: 3.5, s: 0.5, p: 9 },
    { x: 540, y: 220, r: 3, s: 0.8, p: 19 },
    { x: 170, y: 790, r: 2.5, s: 0.6, p: 31 },
    { x: 910, y: 920, r: 3, s: 0.65, p: 11 },
    { x: 420, y: 1580, r: 3.5, s: 0.5, p: 27 }
  ];

  return (
    <AbsoluteFill
      style={{
        background:
          dawnProgress > 0
            ? `linear-gradient(180deg, #061310 0%, rgba(34, 78, 60, ${
                0.35 + dawnProgress * 0.55
              }) 62%, rgba(105, 84, 46, ${0.15 + dawnProgress * 0.45}) 100%)`
            : `radial-gradient(circle at 50% 35%, ${bgTop} 0%, ${bgBottom} 82%)`,
        overflow: "hidden"
      }}
    >
      {showOctagram ? (
        <svg
          width="900"
          height="900"
          viewBox="0 0 900 900"
          style={{
            position: "absolute",
            left: 90,
            top: 420,
            opacity: 0.14,
            transform: `rotate(${octagramRot}deg)`
          }}
        >
          <rect x="210" y="210" width="480" height="480" fill="none" stroke={accent} strokeWidth="2.5" />
          <rect
            x="210"
            y="210"
            width="480"
            height="480"
            fill="none"
            stroke={accent}
            strokeWidth="2.5"
            transform="rotate(45 450 450)"
          />
          <circle cx="450" cy="450" r="340" fill="none" stroke={accent} strokeWidth="1.5" />
        </svg>
      ) : null}

      {showSpotlight ? (
        <div
          style={{
            position: "absolute",
            top: -80,
            left: "16%",
            width: "68%",
            height: 1220,
            background: `linear-gradient(180deg, ${accent} 0%, rgba(250,204,21,0.03) 85%, transparent 100%)`,
            clipPath: "polygon(36% 0%, 64% 0%, 100% 100%, 0% 100%)",
            opacity: beamOpacity,
            filter: "blur(18px)"
          }}
        />
      ) : null}

      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {particles.map((pt, i) => {
          const dy = ((frame * pt.s + pt.p * 18) % 280) - 140;
          const alpha = 0.22 + Math.sin((frame + pt.p) / 14) * 0.18;
          return (
            <circle key={i} cx={pt.x} cy={pt.y - dy} r={pt.r} fill="#FFFFFF" opacity={Math.max(0.06, alpha)} />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

const KineticHeadline: React.FC<{
  topText?: string;
  accentText?: string;
  size?: number;
  accentColor: string;
  delay?: number;
}> = ({ topText = "", accentText = "", size = 76, accentColor, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phys = useMotionPhysics(frame, fps, delay);

  let cleanTop = sanitizeGlyphs(topText);
  const cleanAccent = sanitizeGlyphs(accentText);

  if (cleanTop && cleanAccent) {
    const escaped = cleanAccent.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const stripped = cleanTop.replace(new RegExp(`\\b${escaped}\\b`, "gi"), "").replace(/\s+/g, " ").trim();
    if (stripped.length >= 3) {
      cleanTop = stripped;
    }
  }

  const charCount = Math.max(
    1,
    Math.floor(
      interpolate(phys.localFrame, [0, 16], [0, cleanTop.length], {
        extrapolateRight: "clamp"
      })
    )
  );

  return (
    <div style={{ textAlign: "center", width: "100%" }}>
      {cleanTop ? (
        <div
          style={{
            fontSize: size,
            fontWeight: 900,
            lineHeight: 1.12,
            color: "#F8FAFC",
            letterSpacing: 1,
            transform: `translateY(${interpolate(phys.easeProgress, [0, 1], [20, 0])}px)`,
            opacity: phys.easeProgress
          }}
        >
          {cleanTop.slice(0, charCount)}
        </div>
      ) : null}
      {cleanAccent ? (
        <div
          style={{
            fontSize: size,
            fontWeight: 900,
            lineHeight: 1.12,
            color: accentColor,
            letterSpacing: 1,
            marginTop: 6,
            transform: `scale(${interpolate(phys.followThrough, [0, 1], [0.88, 1])})`,
            opacity: phys.followThrough
          }}
        >
          {cleanAccent}
        </div>
      ) : null}
    </div>
  );
};
// ============================================================================
// 10 MULTI-BEAT CHOREOGRAPHED CINEMATIC SCENES (FINAL POLISH)
// ============================================================================
const ChoreographedSceneStage: React.FC<{ scene: SceneItem; theme: string }> = ({
  scene,
  theme
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(45, scene.durationInFrames);
  const progress = Math.min(1, Math.max(0, frame / dur));

  const palette =
    theme === "industrial-carbon"
      ? { bgTop: "#1E293B", bgBottom: "#090D16", fg: "#F8FAFC", accent: "#F59E0B", sub: "#CBD5E1" }
      : theme === "editorial-paper"
      ? { bgTop: "#292524", bgBottom: "#12100E", fg: "#FAFAF9", accent: "#F59E0B", sub: "#D6D3D1" }
      : theme === "claude-blueprint"
      ? { bgTop: "#132A4A", bgBottom: "#070E1A", fg: "#F8FAFC", accent: "#38BDF8", sub: "#CBD5E1" }
      : { bgTop: "#0F362C", bgBottom: "#05120E", fg: "#F8FAFC", accent: "#FACC15", sub: "#A7F3D0" };

  const kind = scene.choreography || "hero-prayer-mat";
  const kicker = sanitizeGlyphs(scene.kicker || scene.stepBadge || "");
  const headline = sanitizeGlyphs(scene.headline || scene.title || "");
  const headlineAccent = sanitizeGlyphs(scene.headlineAccent || "");
  const arabic = sanitizeGlyphs(scene.arabicCalligraphy || "");
  const arabicSub = sanitizeGlyphs(scene.arabicSub || "");
  const subKeyword = sanitizeGlyphs(scene.subKeyword || "");
  const bullets = (scene.bullets || []).map((b) => sanitizeGlyphs(b));

  const mainPhys = useMotionPhysics(frame, fps, 0);

  // 1. HERO PRAYER MAT
  if (kind === "hero-prayer-mat") {
    const beat2 = progress > 0.35;
    const beat3 = progress > 0.65;
    const orbCoords = [
      { cx: 190, cy: 760 },
      { cx: 430, cy: 565 },
      { cx: 635, cy: 640 },
      { cx: 880, cy: 720 },
      { cx: 365, cy: 960 }
    ];

    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg }}>
        <CinematicBackdrop bgTop={palette.bgTop} bgBottom={palette.bgBottom} accent={palette.accent} showOctagram={false} showSpotlight={true} />

        <div
          style={{
            position: "absolute",
            top: 140,
            width: "100%",
            textAlign: "center",
            opacity: interpolate(progress, [0, 0.1, 0.32, 0.38], [0, 1, 1, 0])
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: 6, color: palette.accent }}>
            {kicker || "RUBU' IBADAT • KITAB SHALAT"}
          </div>
          <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: 4, color: palette.sub, marginTop: 10 }}>
            {subKeyword || "KEWAJIBAN UTAMA SEORANG MUSLIM"}
          </div>
        </div>

        <svg
          width="1080"
          height="420"
          viewBox="0 0 1080 420"
          style={{
            position: "absolute",
            bottom: 0,
            opacity: interpolate(progress, [0.32, 0.45], [0, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
          }}
        >
          <rect x="200" y="130" width="38" height="290" fill="#0D3B2E" />
          <polygon points="219,88 195,130 243,130" fill="#0D3B2E" />
          <rect x="842" y="130" width="38" height="290" fill="#0D3B2E" />
          <polygon points="861,88 837,130 885,130" fill="#0D3B2E" />
          <path d="M320 260C320 145 540 90 540 90C540 90 760 145 760 260H320Z" fill="#0D3B2E" />
          <rect x="270" y="260" width="540" height="160" fill="#0D3B2E" />
        </svg>

        <div
          style={{
            position: "absolute",
            top: 490,
            width: "100%",
            display: "flex",
            justifyContent: "center",
            transform: `translateY(${mainPhys.floatY}px) scale(${interpolate(mainPhys.springPop, [0, 1], [0.85, 1])})`
          }}
        >
          <svg width="360" height="540" viewBox="0 0 360 540" fill="none">
            <rect x="42" y="36" width="276" height="468" rx="20" fill="#0B4635" stroke={palette.accent} strokeWidth="5" />
            {Array.from({ length: 14 }).map((_, i) => (
              <React.Fragment key={i}>
                <line x1={62 + i * 18} y1="16" x2={62 + i * 18} y2="36" stroke={palette.accent} strokeWidth="3" />
                <line x1={62 + i * 18} y1="504" x2={62 + i * 18} y2="524" stroke={palette.accent} strokeWidth="3" />
              </React.Fragment>
            ))}
            <path d="M95 455V235C95 140 265 140 265 235V455" stroke={palette.accent} strokeWidth="4" />
            <path d="M118 455V245C118 175 242 175 242 245V455" stroke={palette.sub} strokeWidth="2.5" />
          </svg>
        </div>

        {beat2 ? (
          <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
            {orbCoords.map((orb, idx) => {
              const orbProgress = interpolate(progress, [0.35 + idx * 0.04, 0.42 + idx * 0.04], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp"
              });
              return (
                <g key={idx} opacity={orbProgress} transform={`translate(0, ${Math.sin((frame + idx * 10) / 14) * 6})`}>
                  <circle cx={orb.cx} cy={orb.cy} r="32" fill={`${palette.accent}18`} stroke={palette.accent} strokeWidth="2.5" />
                  <circle cx={orb.cx} cy={orb.cy} r="10" fill={palette.accent} />
                </g>
              );
            })}
          </svg>
        ) : null}

        <div style={{ position: "absolute", bottom: 260, width: "100%", padding: "0 50px" }}>
          {!beat2 ? (
            <KineticHeadline topText={headline || "SATU IBADAH"} size={82} accentColor={palette.accent} />
          ) : !beat3 ? (
            <KineticHeadline topText="" accentText="LIMA WAKTU" size={82} accentColor={palette.accent} delay={Math.floor(dur * 0.35)} />
          ) : (
            <KineticHeadline topText="JANGAN PERNAH" accentText="DITINGGALKAN" size={72} accentColor={palette.accent} delay={Math.floor(dur * 0.65)} />
          )}
        </div>
      </AbsoluteFill>
    );
  }

  // 2. POSE MORPHING SEQUENCE
  if (kind === "pose-sequence") {
    const poseIdx = Math.floor(progress * 4) % 4;
    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg }}>
        <CinematicBackdrop bgTop={palette.bgTop} bgBottom={palette.bgBottom} accent={palette.accent} />

        <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontSize: 28, fontWeight: 800, letterSpacing: 4, color: palette.accent, opacity: mainPhys.easeProgress }}>
          {kicker || "DOA  →  UCAPAN  →  PERBUATAN"}
        </div>

        <div style={{ position: "absolute", top: 580, width: "100%", display: "flex", justifyContent: "center" }}>
          <svg width="560" height="480" viewBox="0 0 560 480" fill="none">
            <line x1="80" y1="390" x2="480" y2="390" stroke={palette.accent} strokeWidth="4" />
            {poseIdx === 0 ? (
              <g transform="translate(240, 80)">
                <circle cx="40" cy="36" r="24" fill="#F8FAFC" />
                <path d="M24 72C24 62 56 62 56 72L60 190H20L24 72Z" fill="#F8FAFC" />
                <path d="M46 84L68 124L44 134" stroke="#FDE68A" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="24" y="190" width="32" height="114" rx="14" fill="#F8FAFC" />
              </g>
            ) : poseIdx === 1 ? (
              <g transform="translate(200, 140)">
                <circle cx="132" cy="56" r="24" fill="#F8FAFC" />
                <path d="M32 62C32 46 112 46 112 62L112 94H32V62Z" fill="#F8FAFC" />
                <line x1="94" y1="88" x2="64" y2="165" stroke="#FDE68A" strokeWidth="14" strokeLinecap="round" />
                <rect x="24" y="88" width="32" height="156" rx="14" fill="#F8FAFC" />
              </g>
            ) : poseIdx === 2 ? (
              <g transform="translate(160, 250)">
                <circle cx="215" cy="112" r="22" fill="#F8FAFC" />
                <path d="M74 68C115 44 175 68 196 102L174 122C150 96 108 88 84 106Z" fill="#F8FAFC" />
                <path d="M36 126H92L78 82" stroke="#F8FAFC" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" />
                <line x1="158" y1="106" x2="184" y2="132" stroke="#FDE68A" strokeWidth="13" strokeLinecap="round" />
              </g>
            ) : (
              <g transform="translate(210, 150)">
                <circle cx="48" cy="40" r="24" fill="#F8FAFC" />
                <path d="M30 76C30 66 66 66 66 76L72 178H28L30 76Z" fill="#F8FAFC" />
                <line x1="56" y1="88" x2="112" y2="178" stroke="#FDE68A" strokeWidth="14" strokeLinecap="round" />
                <path d="M36 184H128L116 226H24Z" fill="#F8FAFC" />
              </g>
            )}
          </svg>
        </div>

        <div style={{ position: "absolute", bottom: 260, width: "100%", padding: "0 56px", textAlign: "center" }}>
          {arabic && progress < 0.45 ? (
            <>
              <div style={{ fontSize: 38, color: palette.sub, marginBottom: 8 }}>{arabicSub}</div>
              <div style={{ fontSize: 120, fontWeight: 800, color: palette.accent, direction: "rtl" }}>{arabic}</div>
            </>
          ) : (
            <div style={{ display: "flex", gap: 24, justifyContent: "center" }}>
              {(bullets.length >= 2 ? bullets.slice(0, 2) : ["UCAPAN", "PERBUATAN"]).map((lbl, idx) => (
                <div
                  key={idx}
                  style={{
                    flex: 1,
                    backgroundColor: "rgba(13, 59, 46, 0.85)",
                    border: `3px solid ${palette.accent}`,
                    borderRadius: 22,
                    padding: "24px 20px",
                    fontSize: 32,
                    fontWeight: 900,
                    color: "#FFFFFF"
                  }}
                >
                  {lbl}
                </div>
              ))}
            </div>
          )}
        </div>
      </AbsoluteFill>
    );
  }

  // 3. FLOWCHART DIAGRAM
  if (kind === "flow-diagram") {
    const steps =
      bullets.length >= 2
        ? bullets.slice(0, 3)
        : ["TAKBIRATUL IHRAM", "RANGKAIAN UCAPAN & PERBUATAN", "SALAM"];

    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg, padding: "240px 64px" }}>
        <CinematicBackdrop bgTop={palette.bgTop} bgBottom={palette.bgBottom} accent={palette.accent} />
        <div style={{ zIndex: 2, width: "100%", textAlign: "center" }}>
          <KineticHeadline topText={headline || "TAKBIR →"} accentText={headlineAccent || "SALAM"} size={66} accentColor={palette.accent} />

          <div style={{ marginTop: 90, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            {steps.map((st, idx) => {
              const stepDelay = idx * Math.floor(dur * 0.22);
              const sPhys = useMotionPhysics(frame, fps, stepDelay);
              return (
                <React.Fragment key={idx}>
                  <div
                    style={{
                      width: "100%",
                      backgroundColor: "rgba(11, 59, 46, 0.92)",
                      border: `3px solid ${palette.accent}`,
                      borderRadius: 24,
                      padding: "36px 28px",
                      fontSize: 34,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      opacity: sPhys.easeProgress,
                      transform: `scale(${interpolate(sPhys.springPop, [0, 1], [0.86, 1])})`
                    }}
                  >
                    {st}
                  </div>
                  {idx < steps.length - 1 ? (
                    <div style={{ fontSize: 44, fontWeight: 900, color: palette.accent, opacity: sPhys.followThrough }}>↓</div>
                  ) : null}
                </React.Fragment>
              );
            })}
          </div>

          {subKeyword ? (
            <div style={{ display: "inline-block", marginTop: 54, backgroundColor: "#785C2A", border: `2px solid ${palette.accent}`, borderRadius: 16, padding: "14px 30px", fontSize: 26, fontWeight: 800, color: "#FEF08A" }}>
              + {subKeyword}
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    );
  }

  // 4. ARC ASCENSION
  if (kind === "arc-ascension") {
    const arcProg = interpolate(progress, [0.1, 0.7], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic)
    });
    const dotX = interpolate(arcProg, [0, 1], [150, 910]);
    const dotY = 1280 - arcProg * 680 - Math.sin(arcProg * Math.PI) * 140;

    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg }}>
        <CinematicBackdrop bgTop="#10293D" bgBottom="#061019" accent={palette.accent} />

        <div style={{ position: "absolute", top: 340, width: "100%", padding: "0 48px", textAlign: "center" }}>
          <KineticHeadline topText={headline || "ISRA' MI'RAJ"} size={82} accentColor={palette.accent} />
          {subKeyword ? (
            <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 3, color: palette.accent, marginTop: 18, opacity: interpolate(progress, [0.25, 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
              {subKeyword}
            </div>
          ) : null}
        </div>

        <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="arcGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={palette.accent} stopOpacity="0.05" />
              <stop offset="100%" stopColor={palette.accent} stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <path d="M 150 1280 Q 520 1120 910 600" stroke="url(#arcGrad)" strokeWidth="12" strokeLinecap="round" fill="none" strokeDasharray="1100" strokeDashoffset={1100 * (1 - arcProg)} />
          <circle cx={dotX} cy={dotY} r="28" fill={`${palette.accent}33`} />
          <circle cx={dotX} cy={dotY} r="13" fill="#FFFBEB" />
          <rect x="240" y="1680" width="28" height="240" fill="#0C352B" />
          <rect x="812" y="1680" width="28" height="240" fill="#0C352B" />
          <path d="M340 1790C340 1690 540 1640 540 1640C540 1640 740 1690 740 1790H340Z" fill="#0C352B" />
          <rect x="300" y="1790" width="480" height="130" fill="#0C352B" />
        </svg>

        {progress > 0.55 ? (
          <div style={{ position: "absolute", bottom: 320, width: "100%", textAlign: "center" }}>
            <div style={{ display: "flex", justifyContent: "center", gap: 46, marginBottom: 42 }}>
              {[0, 1, 2, 3, 4].map((i) => {
                const p = interpolate(progress, [0.55 + i * 0.04, 0.62 + i * 0.04], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
                return (
                  <div key={i} style={{ width: 68, height: 68, borderRadius: "50%", border: `3px solid ${palette.accent}`, backgroundColor: `${palette.accent}22`, display: "flex", alignItems: "center", justifyContent: "center", opacity: p, transform: `scale(${0.7 + p * 0.3})` }}>
                    <div style={{ width: 22, height: 22, borderRadius: "50%", backgroundColor: palette.accent }} />
                  </div>
                );
              })}
            </div>
            <KineticHeadline topText={bullets[0] || "PERINTAH LANGSUNG"} size={64} accentColor={palette.accent} delay={Math.floor(dur * 0.55)} />
          </div>
        ) : null}
      </AbsoluteFill>
    );
  }

  // 5. FIVE TIMES DIAL + WEATHER ICONS + QURAN VERSE
  if (kind === "five-times-dial") {
    const handDeg = (frame * 3.2) % 360;
    const showVerse = progress > 0.42;
    const showKeywordCalligraphy = progress > 0.72 && arabic;

    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg }}>
        <CinematicBackdrop bgTop={palette.bgTop} bgBottom={palette.bgBottom} accent={palette.accent} showOctagram={false} />

        {!showVerse ? (
          <div style={{ position: "absolute", top: 300, width: "100%", padding: "0 48px" }}>
            <KineticHeadline topText={headline || "SALAT MEMILIKI"} accentText={headlineAccent || "WAKTU"} size={72} accentColor={palette.accent} />
          </div>
        ) : null}

        <div style={{ position: "absolute", top: showVerse ? 300 : 610, width: "100%", display: "flex", justifyContent: "center", transform: `scale(${showVerse ? 0.72 : 1})` }}>
          <svg width="720" height="560" viewBox="0 0 720 560" fill="none">
            <circle cx="360" cy="280" r="175" fill="#0B2E26" stroke={palette.accent} strokeWidth="7" />
            <circle cx="360" cy="280" r="142" stroke="#38BDF8" strokeWidth="14" strokeDasharray="160 800" strokeDashoffset="40" />
            <circle cx="360" cy="280" r="142" stroke={palette.accent} strokeWidth="14" strokeDasharray="220 800" strokeDashoffset="-160" />
            <circle cx="360" cy="280" r="142" stroke="#EA580C" strokeWidth="14" strokeDasharray="150 800" strokeDashoffset="-420" />
            <line x1="360" y1="280" x2="360" y2="155" stroke={palette.accent} strokeWidth="8" strokeLinecap="round" transform={`rotate(${handDeg} 360 280)`} />
            <circle cx="360" cy="280" r="12" fill={palette.accent} />

            {/* Ikon & Label 5 Fase Waktu */}
            <text x="180" y="95" fill="#CBD5E1" fontSize="22" fontWeight="800" textAnchor="middle">MALAM</text>
            <path d="M184 114C175 114 168 121 168 130C168 139 175 146 184 146C188 146 192 144 195 141C189 141 184 136 184 130C184 124 189 119 195 119C192 116 188 114 184 114Z" fill="#CBD5E1" />

            <text x="540" y="95" fill="#FDE68A" fontSize="22" fontWeight="800" textAnchor="middle">FAJAR</text>
            <path d="M524 134H556M530 134C530 128 534 124 540 124C546 124 550 128 550 134" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" />

            <text x="615" y="340" fill="#FACC15" fontSize="22" fontWeight="800" textAnchor="middle">SIANG</text>
            <circle cx="615" cy="304" r="12" fill="#FACC15" />

            <text x="360" y="535" fill="#FB923C" fontSize="22" fontWeight="800" textAnchor="middle">SORE</text>
            <circle cx="360" cy="496" r="11" fill="#FB923C" />

            <text x="105" y="340" fill="#F87171" fontSize="22" fontWeight="800" textAnchor="middle">SENJA</text>
            <path d="M88 308H122M94 308C94 302 99 298 105 298C111 298 116 302 116 308" stroke="#F87171" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </div>

        {showVerse ? (
          <div style={{ position: "absolute", bottom: 250, width: "100%", padding: "0 54px", textAlign: "center" }}>
            {showKeywordCalligraphy ? (
              <div style={{ fontSize: 112, fontWeight: 900, color: palette.accent, direction: "rtl", marginBottom: 24 }}>{arabic}</div>
            ) : null}

            <div style={{ backgroundColor: "rgba(9, 38, 30, 0.92)", border: `3px solid ${palette.accent}`, borderRadius: 24, padding: "32px 28px" }}>
              {scene.sourceLabel ? (
                <div style={{ fontSize: 24, fontWeight: 900, color: palette.accent, letterSpacing: 3, marginBottom: 14 }}>{scene.sourceLabel}</div>
              ) : null}
              <div style={{ fontSize: 32, fontWeight: 700, lineHeight: 1.45, color: "#F8FAFC" }}>
                "{sanitizeGlyphs(scene.quoteText || subKeyword)}"
              </div>
            </div>
          </div>
        ) : null}
      </AbsoluteFill>
    );
  }

  // 6. ISOMETRIC PILLARS
  if (kind === "isometric-pillars") {
    const pillarBuild = interpolate(progress, [0.15, 0.55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const topDrop = interpolate(pillarBuild, [0, 1], [-140, 0]);

    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg, padding: "260px 60px" }}>
        <CinematicBackdrop bgTop={palette.bgTop} bgBottom={palette.bgBottom} accent={palette.accent} showOctagram={false} />
        <div style={{ zIndex: 2, width: "100%", textAlign: "center" }}>
          <KineticHeadline topText={headline || "RUKUN ISLAM KE-2"} accentText={headlineAccent || "TIANG AGAMA"} size={68} accentColor={palette.accent} />

          <div style={{ marginTop: 60, display: "flex", justifyContent: "center" }}>
            <svg width="520" height="460" viewBox="0 0 520 460" fill="none">
              <polygon points="260,250 430,330 260,410 90,330" fill="#115E49" />
              <polygon points="90,330 260,410 260,434 90,354" fill="#083B2E" />
              <polygon points="430,330 260,410 260,434 430,354" fill="#0B4A3A" />
              <g opacity={pillarBuild}>
                <rect x="236" y={185 + topDrop * 0.4} width="24" height="145" fill="#D97706" />
                <rect x="260" y={185 + topDrop * 0.4} width="24" height="145" fill="#FACC15" />
              </g>
              <g transform={`translate(0, ${topDrop})`} opacity={pillarBuild}>
                <polygon points="260,105 430,185 260,265 90,185" fill="#157359" />
                <polygon points="90,185 260,265 260,288 90,208" fill="#0A4536" />
                <polygon points="430,185 260,265 260,288 430,208" fill="#0E5744" />
                <ellipse cx="260" cy="185" rx="54" ry="26" fill={palette.accent} />
              </g>
            </svg>
          </div>

          {bullets.length > 0 ? (
            <div style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 16 }}>
              {bullets.slice(0, 3).map((b, idx) => (
                <div key={idx} style={{ backgroundColor: "rgba(11, 59, 46, 0.9)", border: `2.5px solid ${palette.accent}`, borderRadius: 18, padding: "20px 24px", fontSize: 30, fontWeight: 800 }}>
                  {b}
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    );
  }

  // 7. QUOTE HIGHLIGHT
  if (kind === "quote-highlight") {
    const rawQuote = sanitizeGlyphs(
      scene.quoteText || subKeyword || "Perbedaan antara seseorang dengan kekufuran adalah meninggalkan salat."
    );
    const quoteWords = rawQuote.split(/\s+/).filter(Boolean);
    const phrase = sanitizeGlyphs(scene.highlightPhrase || "");
    const visibleWordCount = Math.max(
      1,
      Math.floor(
        interpolate(progress, [0.06, 0.48], [1, quoteWords.length], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp"
        })
      )
    );
    const visibleQuote = quoteWords.slice(0, visibleWordCount).join(" ");
    const showOutroBanner = progress > 0.72;
    const parts = phrase && visibleQuote.includes(phrase) ? visibleQuote.split(phrase) : [visibleQuote];

    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg, padding: "230px 64px" }}>
        <CinematicBackdrop bgTop="#1C1914" bgBottom="#080807" accent={palette.accent} showOctagram={false} showSpotlight={true} />

        <div style={{ zIndex: 2, width: "100%", textAlign: "center" }}>
          {arabic ? (
            <div style={{ fontSize: 96, fontWeight: 900, color: palette.accent, direction: "rtl", marginBottom: 16, opacity: showOutroBanner ? 0.35 : 1 }}>
              {arabic}
            </div>
          ) : null}

          <KineticHeadline topText={headline || "MENINGGALKAN SALAT"} size={54} accentColor={palette.accent} />

          {!showOutroBanner ? (
            <>
              <div style={{ marginTop: 95, fontSize: 42, fontWeight: 800, lineHeight: 1.5, color: "#F8FAFC" }}>
                "
                {parts.length > 1 ? (
                  <>
                    {parts[0]}
                    <span style={{ backgroundColor: "#991B1B", borderBottom: "4px solid #EF4444", color: "#FFFFFF", padding: "4px 16px", borderRadius: 10 }}>
                      {phrase}
                    </span>
                    {parts[1]}
                  </>
                ) : (
                  visibleQuote
                )}
                "
              </div>
              {scene.sourceLabel && progress > 0.55 ? (
                <div style={{ marginTop: 34, fontSize: 24, fontWeight: 800, letterSpacing: 3, color: palette.accent }}>
                  {scene.sourceLabel}
                </div>
              ) : null}
            </>
          ) : (
            <div style={{ marginTop: 120 }}>
              <KineticHeadline topText="BUKAN PERKARA" accentText="RINGAN" size={76} accentColor={palette.accent} delay={Math.floor(dur * 0.72)} />
            </div>
          )}

          <div style={{ marginTop: 100, display: "flex", justifyContent: "center" }}>
            <svg width="200" height="280" viewBox="0 0 200 280" fill="none">
              <rect x="24" y="18" width="152" height="244" rx="14" fill="#0B4635" stroke={palette.accent} strokeWidth="4" />
              <path d="M56 235V120C56 75 144 75 144 120V235" stroke={palette.accent} strokeWidth="3" />
            </svg>
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // 8. SPLIT CONSEQUENCE
  if (kind === "split-consequence") {
    const item1 = bullets[0] || "Mengingkari Kewajiban | MURTAD";
    const item2 = bullets[1] || "Malas atau Lalai | Dosa Besar";
    const [rawCond1, law1] = item1.includes("|") ? item1.split("|").map((s) => s.trim()) : [item1, "MURTAD"];
    const [rawCond2, law2] = item2.includes("|") ? item2.split("|").map((s) => s.trim()) : [item2, "Dosa Besar"];
    const cond1 = rawCond1.split(":")[0].trim();
    const cond2 = rawCond2.split(":")[0].trim();
    const showSummaryTable = progress > 0.54;
    const card1Op = interpolate(progress, [0.06, 0.14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const slashOp = interpolate(progress, [0.2, 0.28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const card2Op = interpolate(progress, [0.32, 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg, padding: "220px 56px" }}>
        <CinematicBackdrop bgTop="#16181D" bgBottom="#090A0D" accent={palette.accent} showOctagram={false} />

        <div style={{ zIndex: 2, width: "100%", textAlign: "center" }}>
          <KineticHeadline topText={headline || "DUA KEADAAN,"} accentText={headlineAccent || "DUA KONSEKUENSI"} size={58} accentColor="#FFFFFF" />

          {!showSummaryTable ? (
            <div style={{ marginTop: 64, display: "flex", flexDirection: "column", gap: 36 }}>
              <div style={{ backgroundColor: "rgba(45, 36, 22, 0.85)", border: `3px solid ${palette.accent}`, borderRadius: 28, padding: "44px 32px", opacity: card1Op }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around" }}>
                  <svg width="110" height="170" viewBox="0 0 110 170" fill="none">
                    <circle cx="55" cy="28" r="18" fill="#F8FAFC" />
                    <path d="M38 56H72L76 156H34L38 56Z" fill="#F8FAFC" />
                  </svg>
                  <div style={{ position: "relative", width: 170, height: 170, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <div style={{ width: 160, height: 160, borderRadius: "50%", backgroundColor: "rgba(250,204,21,0.12)", border: `4px solid ${palette.accent}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 900, color: palette.accent }}>
                      الصَّلَاةُ
                    </div>
                    <div style={{ position: "absolute", width: 164, height: 164, borderRadius: "50%", border: "8px solid #EF4444", opacity: slashOp }} />
                    <div style={{ position: "absolute", width: 170, height: 8, backgroundColor: "#EF4444", transform: "rotate(-45deg)", opacity: slashOp }} />
                  </div>
                </div>
                <div style={{ marginTop: 22, fontSize: 30, fontWeight: 900, letterSpacing: 2, color: "#FFFFFF" }}>{cond1.toUpperCase()}</div>
              </div>

              <div style={{ backgroundColor: "rgba(20, 32, 56, 0.85)", border: "3px solid #3B82F6", borderRadius: 28, padding: "44px 32px", opacity: card2Op }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around" }}>
                  <svg width="110" height="170" viewBox="0 0 110 170" fill="none">
                    <circle cx="55" cy="28" r="18" fill="#93C5FD" />
                    <path d="M38 56H72L76 156H34L38 56Z" fill="#93C5FD" />
                  </svg>
                  <svg width="170" height="170" viewBox="0 0 170 170" fill="none">
                    <circle cx="85" cy="85" r="72" stroke={palette.accent} strokeWidth="6" fill="#0F172A" />
                    <line x1="85" y1="85" x2="85" y2="38" stroke={palette.accent} strokeWidth="5" strokeLinecap="round" transform={`rotate(${(frame * 4) % 360} 85 85)`} />
                  </svg>
                </div>
                <div style={{ marginTop: 22, fontSize: 30, fontWeight: 900, letterSpacing: 2, color: "#FFFFFF" }}>{cond2.toUpperCase()}</div>
              </div>
            </div>
          ) : (
            <>
              <div style={{ marginTop: 72, backgroundColor: "#0B2922", border: `3px solid ${palette.accent}`, borderRadius: 26, overflow: "hidden" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", borderBottom: "2px solid #1E4D40", padding: "24px 20px", fontSize: 28, fontWeight: 900, color: palette.accent }}>
                  <div>KEADAAN</div>
                  <div>HUKUM</div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", borderBottom: "2px solid #1E4D40", padding: "44px 24px", alignItems: "center" }}>
                  <div style={{ fontSize: 30, fontWeight: 700, textAlign: "left" }}>{cond1}</div>
                  <div style={{ fontSize: 38, fontWeight: 900, color: "#F87171" }}>{law1}</div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", padding: "44px 24px", alignItems: "center" }}>
                  <div style={{ fontSize: 30, fontWeight: 700, textAlign: "left" }}>{cond2}</div>
                  <div style={{ fontSize: 32, fontWeight: 900, color: palette.accent }}>{law2}</div>
                </div>
              </div>
              <div style={{ marginTop: 48, fontSize: 36, fontWeight: 900, color: palette.accent }}>
                KEDUANYA PERKARA SERIUS — TIDAK BOLEH DIREMEHKAN
              </div>
            </>
          )}
        </div>
      </AbsoluteFill>
    );
  }
  // 9. TAUBAT & QADHA STEPS (KOMPAS ARAH KEMBALI + CHECKLIST BERCAHAYA)
  if (kind === "taubat-steps") {
    const items =
      bullets.length >= 2
        ? bullets.slice(0, 3)
        : ["SADARI BERATNYA DOSA MENINGGALKAN SALAT", "SEGERA BERTAUBAT NASUHA", "QADHA SELURUH SALAT YANG TERLEWAT"];

    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg, padding: "230px 60px" }}>
        <CinematicBackdrop bgTop={palette.bgTop} bgBottom={palette.bgBottom} accent={palette.accent} />

        <div style={{ zIndex: 2, width: "100%", textAlign: "center" }}>
          <KineticHeadline topText={headline || "TAUBAT &"} accentText={headlineAccent || "QADHA SALAT"} size={66} accentColor={palette.accent} />

          {/* Ikon Kompas Arah Kembali Berputar Lembut */}
          <div style={{ marginTop: 48, display: "flex", justifyContent: "center" }}>
            <svg width="210" height="210" viewBox="0 0 210 210" fill="none">
              <circle cx="105" cy="105" r="88" stroke={palette.accent} strokeWidth="5" fill="#0B3B2E" />
              <polygon points="105,32 122,105 105,178 88,105" fill={palette.accent} transform={`rotate(${Math.sin(frame / 18) * 14} 105 105)`} />
              <circle cx="105" cy="105" r="14" fill="#05120E" />
            </svg>
          </div>

          <div style={{ marginTop: 54, display: "flex", flexDirection: "column", gap: 24 }}>
            {items.map((txt, idx) => {
              const stepOp = interpolate(progress, [0.15 + idx * 0.2, 0.28 + idx * 0.2], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp"
              });
              return (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 24,
                    backgroundColor: "rgba(11, 59, 46, 0.92)",
                    border: `3px solid ${palette.accent}`,
                    borderRadius: 22,
                    padding: "28px 28px",
                    opacity: stepOp
                  }}
                >
                  <div style={{ width: 52, height: 52, borderRadius: "50%", backgroundColor: palette.accent, color: "#05120E", fontSize: 30, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {idx + 1}
                  </div>
                  <div style={{ fontSize: 30, fontWeight: 800, textAlign: "left", color: "#FFFFFF" }}>{txt}</div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // 10. MOSQUE DAWN WALK + 5 LIGHT ORBS + END-CARD KALIGRAFI KITAB
  const walkX = interpolate(progress, [0.05, 0.52], [140, 490], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp"
  });
  const stepSwing = Math.sin(frame / 4) * (progress < 0.52 ? 16 : 0);
  const showEndCard = progress > 0.86;
  const endOrbCoords = [
    { cx: 185, cy: 1210 },
    { cx: 365, cy: 1185 },
    { cx: 650, cy: 1185 },
    { cx: 810, cy: 1185 },
    { cx: 970, cy: 1185 }
  ];

  return (
    <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg }}>
      <CinematicBackdrop bgTop={palette.bgTop} bgBottom={palette.bgBottom} accent={palette.accent} showOctagram={showEndCard} dawnProgress={showEndCard ? 0 : progress} />

      {!showEndCard ? (
        <>
          <div style={{ position: "absolute", top: 380, width: "100%", padding: "0 48px" }}>
            {progress < 0.35 ? (
              <KineticHeadline topText="JAGALAH" accentText="SALAT" size={84} accentColor={palette.accent} />
            ) : progress < 0.62 ? (
              <KineticHeadline topText="LIMA WAKTU" size={84} accentColor={palette.accent} delay={Math.floor(dur * 0.35)} />
            ) : (
              <KineticHeadline topText="JANGAN" accentText="TINGGALKAN" size={84} accentColor={palette.accent} delay={Math.floor(dur * 0.62)} />
            )}
          </div>

          <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
            <rect x="0" y="1380" width="1080" height="540" fill="#1C1914" />
            <rect x="275" y="880" width="38" height="500" fill="#0B3B2E" />
            <polygon points="294,830 268,880 320,880" fill="#0B3B2E" />
            <circle cx="294" cy="816" r="10" fill={palette.accent} />
            <path d="M440 1120C440 960 720 890 720 890C720 890 1000 960 1000 1120H440Z" fill="#0B3B2E" />
            <circle cx="720" cy="872" r="12" fill={palette.accent} />
            <rect x="390" y="1120" width="660" height="260" fill="#0B3B2E" />
            {[520, 680, 840].map((wx, idx) => (
              <rect key={idx} x={wx} y="1195" width="44" height="84" rx="22" fill="#FDE68A" />
            ))}
            <polygon points="430,1450 650,1450 675,1520 405,1520" fill="#0B4635" stroke={palette.accent} strokeWidth="4" />

            <g transform={`translate(${walkX}, 1150)`}>
              <circle cx="32" cy="28" r="22" fill="#F8FAFC" />
              <path d="M14 62C14 52 50 52 50 62L56 178H8L14 62Z" fill="#F8FAFC" />
              {progress >= 0.52 ? (
                <path d="M38 78L56 112L36 120" stroke="#FDE68A" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
              ) : null}
              <line x1="24" y1="178" x2={24 - stepSwing} y2="270" stroke="#F8FAFC" strokeWidth="14" strokeLinecap="round" />
              <line x1="40" y1="178" x2={40 + stepSwing} y2="270" stroke="#F8FAFC" strokeWidth="14" strokeLinecap="round" />
            </g>

            {progress > 0.66
              ? endOrbCoords.map((orb, idx) => {
                  const op = interpolate(progress, [0.66 + idx * 0.03, 0.72 + idx * 0.03], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
                  return (
                    <g key={idx} opacity={op}>
                      <circle cx={orb.cx} cy={orb.cy} r="28" fill={`${palette.accent}22`} stroke={palette.accent} strokeWidth="2.5" />
                      <circle cx={orb.cx} cy={orb.cy} r="9" fill={palette.accent} />
                    </g>
                  );
                })
              : null}
          </svg>
        </>
      ) : (
        /* END-CARD KALIGRAFI KITAB PENUTUP */
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 64px", textAlign: "center" }}>
          <div style={{ fontSize: 108, fontWeight: 900, color: palette.accent, direction: "rtl" }}>رُبْعُ الْعِبَادَاتِ</div>
          <div style={{ fontSize: 44, fontWeight: 900, letterSpacing: 6, color: "#FFFFFF", marginTop: 12 }}>RUBU' IBADAT</div>
          <div style={{ width: 520, height: 3, backgroundColor: palette.accent, margin: "44px 0" }} />
          <div style={{ fontSize: 96, fontWeight: 900, color: palette.accent, direction: "rtl" }}>كِتَابُ الصَّلَاةِ</div>
          <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: 6, color: "#CBD5E1", marginTop: 12 }}>KITAB SHALAT</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// EXCEL & CALENDAR ENGINE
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
    const escaped = highlightWords.filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (!escaped.length) return <span>{text}</span>;
    const regex = new RegExp(`(${escaped.join("|")})`, "gi");
    return text.split(regex).map((part, idx) => {
      const isMatch = highlightWords.some((hw) => hw.toLowerCase() === part.toLowerCase());
      return isMatch ? (
        <span key={idx} style={{ backgroundColor: "#FACC15", color: "#064E3B", padding: "2px 14px", borderRadius: 12, fontWeight: 900, margin: "0 4px", display: "inline-block" }}>
          {part}
        </span>
      ) : (
        <span key={idx}>{part}</span>
      );
    });
  };

  return (
    <div style={{ position: "absolute", left: 44, right: 44, bottom: 110, display: "flex", flexDirection: "column", alignItems: "center", zIndex: 30, transform: `scale(${interpolate(pop, [0, 1], [0.92, 1])})`, opacity: interpolate(pop, [0, 1], [0, 1]) }}>
      {formulaCard ? (
        <div style={{ width: "100%", backgroundColor: "#FFFFFF", border: "4px solid #107C41", borderRadius: 24, padding: "24px 30px 20px 30px", marginBottom: 18, position: "relative" }}>
          <div style={{ position: "absolute", top: -18, left: 26, backgroundColor: "#064E3B", color: "#FFFFFF", fontSize: 20, fontWeight: 800, padding: "4px 16px", borderRadius: 10 }}>
            {stepBadge || "RUMUS EXCEL"}
          </div>
          <div style={{ fontFamily: "Consolas, monospace", fontSize: formulaCard.length > 34 ? 26 : 32, fontWeight: 800, color: "#0F5132" }}>
            {formulaCard}
          </div>
        </div>
      ) : null}
      {subtitle ? (
        <div style={{ backgroundColor: "#0E6B3A", color: "#FFFFFF", fontSize: 36, fontWeight: 800, lineHeight: 1.35, textAlign: "center", padding: "22px 30px", borderRadius: 28, border: "3px solid #15803D", maxWidth: "96%" }}>
          {renderHighlightedText(subtitle)}
        </div>
      ) : null}
    </div>
  );
};

const ExcelGridStage: React.FC<{ scene: SceneItem }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const state: ExcelState = scene.excelState || { mode: "spreadsheet", activeCell: "B2", headers: ["Item", "Nilai"], rows: [["Data", "100"]] };
  const isCalendarMode = state.mode === "calendar" || Boolean(state.stage && (!state.headers || state.headers.length === 0));
  const rawFormula = state.formulaBar || "";
  const typingProgress = interpolate(frame, [0, Math.max(15, scene.durationInFrames * 0.55)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const animatedFormula = state.isTyping ? rawFormula.slice(0, Math.max(2, Math.floor(typingProgress * rawFormula.length))) : rawFormula;

  const renderRibbon = (nameBoxText: string, fxText: string) => (
    <>
      <div style={{ height: 108, backgroundColor: "#F3F4F6", borderBottom: "2px solid #D1D5DB", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "12px 24px" }}>
        <div style={{ display: "flex", gap: 26, fontSize: 22, fontWeight: 600 }}>
          <span style={{ color: "#107C41", fontWeight: 800 }}>File</span>
          <span style={{ borderBottom: "4px solid #107C41", paddingBottom: 4 }}>Home</span>
          <span>Insert</span>
          <span>Formulas</span>
          <span>Data</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 21 }}>
          <div style={{ backgroundColor: "#FFFFFF", border: "1px solid #D1D5DB", borderRadius: 6, padding: "4px 14px", width: 190 }}>Aptos Narrow</div>
          <div style={{ backgroundColor: "#FFFFFF", border: "1px solid #D1D5DB", borderRadius: 6, padding: "4px 12px" }}>11</div>
        </div>
      </div>
      <div style={{ height: 64, backgroundColor: "#FFFFFF", borderBottom: "2px solid #D1D5DB", display: "flex", alignItems: "center", padding: "0 18px", gap: 14 }}>
        <div style={{ minWidth: 118, height: 44, border: "2px solid #107C41", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 23, fontWeight: 800, color: "#064E3B", backgroundColor: "#F0FDF4" }}>
          {nameBoxText}
        </div>
        <div style={{ fontSize: 26, fontStyle: "italic", fontWeight: 800, color: "#107C41" }}>fx</div>
        <div style={{ flex: 1, height: 44, border: "1px solid #D1D5DB", borderRadius: 6, display: "flex", alignItems: "center", padding: "0 16px", fontFamily: "Consolas, monospace", fontSize: 22, fontWeight: 700, backgroundColor: "#FAFAFA" }}>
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
    const totalGridRows = Math.max(8, rows.length + 2);
    const dynamicGridCols = "56px 1.38fr 1.62fr 1fr 0.95fr 0.85fr";

    return (
      <AbsoluteFill style={{ backgroundColor: "#FFFFFF", fontFamily: "'Segoe UI', sans-serif", color: "#1F2937" }}>
        {renderRibbon(activeCell, animatedFormula || scene.title || "")}
        <div style={{ display: "grid", gridTemplateColumns: dynamicGridCols, backgroundColor: "#F3F4F6", borderBottom: "2px solid #CBD5E1", height: 44, alignItems: "center", textAlign: "center", fontSize: 22, fontWeight: 700 }}>
          <div />
          {colLetters.map((col) => <div key={col}>{col}</div>)}
        </div>
        <div style={{ flex: 1 }}>
          {Array.from({ length: totalGridRows }).map((_, rIdx) => {
            const excelRowNum = rIdx + 1;
            const isHeaderRow = rIdx === 0;
            const dataRow = !isHeaderRow ? rows[rIdx - 1] : null;
            return (
              <div key={excelRowNum} style={{ display: "grid", gridTemplateColumns: dynamicGridCols, height: 72, borderBottom: "1px solid #CBD5E1" }}>
                <div style={{ backgroundColor: "#F3F4F6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 21, fontWeight: 700 }}>{excelRowNum}</div>
                {colLetters.map((colLetter, cIdx) => {
                  const coord = `${colLetter}${excelRowNum}`;
                  const isActive = activeCell === coord;
                  let cellContent = isHeaderRow ? headers[cIdx] || "" : dataRow?.[cIdx] ?? "";
                  if (isActive && state.isTyping && animatedFormula) cellContent = animatedFormula;
                  return (
                    <div key={coord} style={{ backgroundColor: isHeaderRow ? "#107C41" : isActive ? "#DCFCE7" : "#FFFFFF", color: isHeaderRow ? "#FFFFFF" : "#111827", fontSize: 22, fontWeight: isHeaderRow || isActive ? 800 : 600, display: "flex", alignItems: "center", justifyContent: isHeaderRow ? "center" : "flex-start", padding: "0 10px", borderRight: "1px solid #CBD5E1", border: isActive ? "4px solid #107C41" : undefined }}>
                      {cellContent}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
        <ExcelSubtitleOverlay stepBadge={scene.stepBadge} subtitle={scene.subtitle} highlightWords={scene.highlightWords} formulaCard={state.formulaCard} />
      </AbsoluteFill>
    );
  }

  const activeMonth = state.activeMonth || "September";
  const { cells } = buildCalendarMatrix(activeMonth);
  const cols = ["A", "B", "C", "D", "E", "F", "G", "H"];
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFFFFF", fontFamily: "'Segoe UI', sans-serif" }}>
      {renderRibbon(state.activeCell || "D1", animatedFormula || activeMonth)}
      <div style={{ display: "grid", gridTemplateColumns: "58px 90px repeat(7, 1fr)", backgroundColor: "#F3F4F6", height: 46, alignItems: "center", textAlign: "center", fontSize: 22, fontWeight: 700 }}>
        <div />
        {cols.map((col) => <div key={col}>{col}</div>)}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: "grid", gridTemplateColumns: "58px 90px repeat(7, 1fr)", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>1</div>
          <div />
          <div style={{ gridColumn: "3 / 5", backgroundColor: "#1E3A5F", color: "#FFF", fontSize: 28, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>2027</div>
          <div style={{ gridColumn: "5 / 10", backgroundColor: "#DBEAFE", fontSize: 28, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{activeMonth}</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "58px 90px repeat(7, 1fr)", height: 58 }}>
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
              return (
                <div key={colIdx} style={{ display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 700, borderRight: "1px solid #64748B" }}>
                  {cell.day}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <ExcelSubtitleOverlay stepBadge={scene.stepBadge} subtitle={scene.subtitle} highlightWords={scene.highlightWords} formulaCard={state.formulaCard} />
    </AbsoluteFill>
  );
};

export const DynamicMotionVideo: React.FC<DynamicMotionVideoProps> = (props) => {
  const scenes = Array.isArray(props.scenes) ? props.scenes : [];
  const theme = props.theme || "islamic-emerald";
  const audioFile = (props.audioFile || "").trim();

  return (
    <AbsoluteFill style={{ backgroundColor: "#05120E" }}>
      {audioFile ? <Audio src={staticFile(audioFile)} /> : null}

      {scenes.map((scene, idx) => {
        const from = Math.max(0, Math.round(scene.startFrame || 0));
        const duration = Math.max(15, Math.round(scene.durationInFrames || 60));

        return (
          <Sequence key={scene.id || idx} from={from} durationInFrames={duration}>
            {scene.layoutType === "excel-grid" || theme === "excel-light" ? (
              <ExcelGridStage scene={scene} />
            ) : (
              <ChoreographedSceneStage scene={scene} theme={theme} />
            )}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

export default DynamicMotionVideo;
