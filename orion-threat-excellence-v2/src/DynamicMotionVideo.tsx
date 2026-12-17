import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Loop,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig
} from "remotion";
import {
  PembagianUangScene,
  StrukModalScene,
  TumpukanUangScene,
  PerayaanAngkaScene,
  GrafikPertumbuhanScene,
  LiniMasaScene,
} from "./skills/AngkaUangPack";
import {
  ExcelHookScene,
  ExcelShortcutStage,
  ExcelRecapScene,
} from "./skills/ExcelShortcutPro";
import {
  GunungEsScene,
  BeritaUtamaScene,
  ObrolanTeksScene,
  LukisanTintaScene,
  CatatanRisetScene,
  RutePetaScene,
} from "./skills/KonsepCeritaPack";
import {
  KartuHargaScene,
  Produk3DScene,
  TampilanAplikasiScene,
  DemoLayarScene,
  ProdukTeruraiScene,
  BedahLapisanScene,
} from "./skills/ProdukAplikasiPack";
import {
  KamarJamMerahScene,
  SimulasiBulanScene,
  DuaKamarBertumpukScene,
  LemburVsPulangScene,
  TimelapseRumahScene,
  DuaRuanganTimerScene,
} from "./skills/StickmanSplitPack";
import {
  SinematikMalamScene,
  PerumpamaanGelapScene,
  SatirPipaKoinScene,
  DuaPanelHitungHariScene,
  SorotLampuScene,
  ProgresVsMenundaScene,
} from "./skills/StickmanPack";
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

export type VisualMotifType =
  | "none"
  | "scholar"
  | "mosque"
  | "struggle"
  | "kitab"
  | "farewell"
  | "chart-growth"
  | "gear-system"
  | "balance-scale"
  | "brain-nodes"
  | "document-shield"
  | "abstract-waves";

export interface SceneItem {
  id: number;
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
  layoutType: string;
  skillId?: string;
  items?: Array<{ label: string; value: number | string; color?: string; year?: string; note?: string }>;
  totalLabel?: string;
  totalValue?: string | number;
  choreography?:
    | "hero-emblem"
    | "timeline-milestone"
    | "route-network"
    | "trio-pillars"
    | "quote-spotlight"
    | "stat-counter"
    | "comparison-matrix"
    | "process-flow"
    | "numbered-roadmap"
    | "legacy-outro";
  visualMotif?: VisualMotifType;
  routeBadgePrefix?: "ETAPE" | "POIN";
  arabicCalligraphy?: string;
  arabicSub?: string;
  kicker?: string;
  headline?: string;
  headlineAccent?: string;
  subKeyword?: string;
  statValue?: string;
  statLabel?: string;
  quoteText?: string;
  highlightPhrase?: string;
  sourceLabel?: string;
  tableHeaders?: string[];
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
    .replace(/\uFDFB/g, "Jalla Jalaluhu")
    .replace(/\s+([,.;:!?])/g, "$1");
}

// ============================================================================
// MOTION PHYSICS ENGINE (ANTICIPATION + EASE-IN-OUT + OVERSHOOT + FOLLOW-THROUGH)
// ============================================================================
export function useMotionPhysics(frame: number, fps: number, delay = 0) {
  const localFrame = Math.max(0, frame - delay);

  const easeProgress = interpolate(localFrame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1)
  });

  const anticipationScale =
    localFrame < 5
      ? interpolate(localFrame, [0, 4], [0.84, 0.79], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp"
        })
      : spring({
          frame: localFrame - 4,
          fps,
          config: { damping: 11, stiffness: 190, mass: 0.8 }
        });

  const springPop = spring({
    frame: localFrame,
    fps,
    config: { damping: 12, stiffness: 180, mass: 0.82 }
  });

  const followThrough = spring({
    frame: Math.max(0, localFrame - 6),
    fps,
    config: { damping: 11, stiffness: 145, mass: 0.92 }
  });

  const floatY = Math.sin((frame + delay * 3) / 18) * 5;

  return {
    localFrame,
    easeProgress,
    anticipationScale,
    springPop,
    followThrough,
    floatY
  };
}

const CardSfx: React.FC<{
  type: "whoosh" | "pop";
  delayFrames?: number;
  volume?: number;
}> = ({ type, delayFrames = 0, volume = 0.45 }) => {
  const src = type === "whoosh" ? staticFile("sfx/whoosh.wav") : staticFile("sfx/pop.wav");
  return (
    <Sequence from={Math.max(0, Math.round(delayFrames))} durationInFrames={30}>
      <Audio src={src} volume={volume} />
    </Sequence>
  );
};

interface PaletteConfig {
  bgTop: string;
  bgBottom: string;
  cardBg: string;
  cardBorder: string;
  fg: string;
  accent: string;
  accentSoft: string;
  sub: string;
}

function renderSkillVisual(scene: SceneItem) {
  switch (scene.skillId) {
    case "pembagian_uang":
      return (
        <PembagianUangScene
          title={scene.title}
          subtitle={scene.subtitle}
          items={scene.items}
          totalLabel={scene.totalLabel}
        />
      );
    case "struk_modal":
      return (
        <StrukModalScene
          title={scene.title}
          subtitle={scene.subtitle}
          items={scene.items}
          totalValue={scene.totalValue}
        />
      );
    case "tumpukan_uang":
      return (
        <TumpukanUangScene
          subtitle={scene.subtitle || scene.title}
          totalValue={scene.totalValue}
        />
      );
    case "perayaan_angka":
      return (
        <PerayaanAngkaScene
          title={scene.title}
          totalValue={scene.totalValue}
        />
      );
    case "grafik_pertumbuhan":
      return (
        <GrafikPertumbuhanScene
          title={scene.title}
          totalValue={scene.totalValue}
        />
      );
    case "lini_masa":
      return (
        <LiniMasaScene
          title={scene.title}
          items={scene.items}
        />
      );
      // Excel Shortcut Pro
    case "excel_hook":
      return <ExcelHookScene {...(scene as any)} />;
    case "excel_shortcut_pro":
      return <ExcelShortcutStage {...(scene as any)} />;
    case "excel_recap":
      return <ExcelRecapScene {...(scene as any)} />;

    // Konsep & Cerita
    case "gunung_es":
      return <GunungEsScene title={scene.title} items={scene.items} />;
    case "berita_utama":
      return (
        <BeritaUtamaScene
          sourceLabel={scene.sourceLabel}
          title={scene.title}
          quoteText={scene.quoteText}
          highlightPhrase={scene.highlightPhrase}
        />
      );
    case "obrolan_teks":
      return <ObrolanTeksScene items={scene.items} />;
    case "lukisan_tinta":
      return <LukisanTintaScene title={scene.title} subtitle={scene.subtitle} />;
    case "catatan_riset":
      return (
        <CatatanRisetScene
          title={scene.title}
          highlightPhrase={scene.highlightPhrase}
          subtitle={scene.subtitle}
        />
      );
    case "rute_peta":
      return <RutePetaScene items={scene.items} />;

    // Produk & Aplikasi
    case "kartu_harga":
      return <KartuHargaScene {...(scene as any)} />;
    case "produk_3d":
      return <Produk3DScene {...(scene as any)} />;
    case "tampilan_aplikasi":
      return <TampilanAplikasiScene {...(scene as any)} />;
    case "demo_layar":
      return <DemoLayarScene {...(scene as any)} />;
    case "produk_terurai":
      return <ProdukTeruraiScene {...(scene as any)} />;
    case "bedah_lapisan":
      return <BedahLapisanScene {...(scene as any)} />;

    // Stickman Split
    case "kamar_jam_merah":
      return <KamarJamMerahScene {...(scene as any)} />;
    case "simulasi_bulan":
      return <SimulasiBulanScene {...(scene as any)} />;
    case "dua_kamar_bertumpuk":
      return <DuaKamarBertumpukScene {...(scene as any)} />;
    case "lembur_vs_pulang":
      return <LemburVsPulangScene {...(scene as any)} />;
    case "timelapse_rumah":
      return <TimelapseRumahScene {...(scene as any)} />;
    case "dua_ruangan_timer":
      return <DuaRuanganTimerScene {...(scene as any)} />;

    // Stickman
    case "sinematik_malam":
      return <SinematikMalamScene {...(scene as any)} />;
    case "perumpamaan_gelap":
      return <PerumpamaanGelapScene {...(scene as any)} />;
    case "satir_pipa_koin":
      return <SatirPipaKoinScene {...(scene as any)} />;
    case "dua_panel_hitung_hari":
      return <DuaPanelHitungHariScene {...(scene as any)} />;
    case "sorot_lampu":
      return <SorotLampuScene {...(scene as any)} />;
    case "progres_vs_menunda":
      return <ProgresVsMenundaScene {...(scene as any)} />;
    default:
      return null;
  }
}

function getThemePalette(theme: string): PaletteConfig {
  switch (theme) {
    case "editorial-emerald":
      return {
        bgTop: "#16382B",
        bgBottom: "#081711",
        cardBg: "rgba(17, 48, 36, 0.9)",
        cardBorder: "#D4AF37",
        fg: "#FAF6EE",
        accent: "#D4AF37",
        accentSoft: "rgba(212, 175, 55, 0.16)",
        sub: "#D8D2C5"
      };
    case "industrial-carbon":
      return {
        bgTop: "#1E293B",
        bgBottom: "#090D16",
        cardBg: "rgba(15, 23, 42, 0.92)",
        cardBorder: "#F59E0B",
        fg: "#F8FAFC",
        accent: "#F59E0B",
        accentSoft: "rgba(245, 158, 11, 0.16)",
        sub: "#CBD5E1"
      };
    case "claude-blueprint":
      return {
        bgTop: "#132A4A",
        bgBottom: "#070E1A",
        cardBg: "rgba(12, 29, 54, 0.92)",
        cardBorder: "#38BDF8",
        fg: "#F8FAFC",
        accent: "#38BDF8",
        accentSoft: "rgba(56, 189, 248, 0.16)",
        sub: "#CBD5E1"
      };
    default:
      return {
        bgTop: "#0F362C",
        bgBottom: "#05120E",
        cardBg: "rgba(11, 59, 46, 0.92)",
        cardBorder: "#FACC15",
        fg: "#F8FAFC",
        accent: "#FACC15",
        accentSoft: "rgba(250, 204, 21, 0.16)",
        sub: "#A7F3D0"
      };
  }
}

// ============================================================================
// UNIVERSAL ADAPTIVE SILHOUETTE & VECTOR MOTIF STAGE (MULTI-TOPIC + SAFE ZONE)
// ============================================================================
const UniversalMotifStage: React.FC<{
  motif?: VisualMotifType;
  palette: PaletteConfig;
  isDenseLayout?: boolean;
}> = ({ motif = "none", palette, isDenseLayout = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!motif || motif === "none") return null;

  const phys = useMotionPhysics(frame, fps, 2);
  // Jika tata letak di atas padat (3 kartu), otomatis turunkan opasitas jadi watermark halus (0.18)
  // Jika area tengah-bawah lega (stat-counter, quote, dll), tampilkan tegas (0.82)
  const targetOpacity = isDenseLayout ? 0.18 : 0.82;
  const opacity = interpolate(phys.easeProgress, [0, 1], [0, targetOpacity]);
  const scale = interpolate(phys.anticipationScale, [0, 1], [0.9, isDenseLayout ? 1.05 : 1]);
  const strokeProgress = interpolate(frame, [0, 65], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        bottom: isDenseLayout ? 440 : 495, // Safe zone tepat di atas kotak subtitle (bottom: 360)
        left: 0,
        right: 0,
        height: 310,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        pointerEvents: "none",
        zIndex: isDenseLayout ? 4 : 12,
        opacity,
        transform: `translateY(${phys.floatY}px) scale(${scale})`
      }}
    >
      {/* Radial Halo Glow lembut */}
      <div
        style={{
          position: "absolute",
          width: 300,
          height: 300,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${palette.accent}2E 0%, transparent 72%)`,
          filter: "blur(18px)"
        }}
      />

      {/* 1. SCHOLAR: Siluet Tokoh Ulama / Ilmuwan */}
      {motif === "scholar" && (
        <svg width="280" height="280" viewBox="0 0 200 200" fill="none">
          <path
            d="M42 178 V96 C42 56 100 26 100 26 C100 26 158 56 158 96 V178"
            stroke={palette.accent}
            strokeWidth="2"
            strokeOpacity="0.55"
            strokeDasharray="5 5"
          />
          <path
            d="M100 54 C86 54 77 64 77 78 C77 88 83 96 90 100 C68 107 52 126 48 168 H152 C148 126 132 107 110 100 C117 96 123 88 123 78 C123 64 114 54 100 54 Z"
            fill={palette.accent}
            fillOpacity="0.9"
          />
          <path
            d="M75 72 C75 56 125 56 125 72 C125 76 75 76 75 72 Z"
            fill={palette.fg}
          />
        </svg>
      )}

      {/* 2. MOSQUE: Kubah Masjid / Madrasah / Rihlah */}
      {motif === "mosque" && (
        <svg width="310" height="270" viewBox="0 0 240 180" fill="none">
          <path
            d="M120 26 C90 48 78 68 78 88 H162 C162 68 150 48 120 26 Z"
            fill={palette.accent}
          />
          <path
            d="M54 92 H186 V156 H136 V122 C136 113 129 106 120 106 C111 106 104 113 104 122 V156 H54 V92 Z"
            fill={palette.accent}
            fillOpacity="0.86"
          />
          <rect x="34" y="62" width="12" height="94" fill={palette.fg} fillOpacity="0.78" />
          <rect x="194" y="62" width="12" height="94" fill={palette.fg} fillOpacity="0.78" />
        </svg>
      )}

      {/* 3. STRUGGLE: Tiga Serangkai / Perjuangan */}
      {motif === "struggle" && (
        <svg width="320" height="270" viewBox="0 0 260 180" fill="none">
          <path
            d="M65 68 C56 68 50 75 50 84 C50 91 54 96 59 99 C44 104 34 118 31 152 H99 C96 118 86 104 71 99 C76 96 80 91 80 84 C80 75 74 68 65 68 Z"
            fill={palette.accent}
            fillOpacity="0.7"
          />
          <path
            d="M195 68 C186 68 180 75 180 84 C180 91 184 96 189 99 C174 104 164 118 161 152 H229 C226 118 216 104 201 99 C206 96 210 91 210 84 C210 75 204 68 195 68 Z"
            fill={palette.accent}
            fillOpacity="0.7"
          />
          <path
            d="M130 50 C119 50 111 59 111 70 C111 79 116 86 122 89 C103 95 90 112 86 155 H174 C170 112 157 95 138 89 C144 86 149 79 149 70 C149 59 141 50 130 50 Z"
            fill={palette.fg}
          />
        </svg>
      )}

      {/* 4. KITAB: Kitab Terbuka & Qalam */}
      {motif === "kitab" && (
        <svg width="300" height="260" viewBox="0 0 220 180" fill="none">
          <path
            d="M110 68 C90 56 58 56 36 66 V136 C58 126 90 126 110 138 C130 126 162 126 184 136 V66 C162 56 130 56 110 68 Z"
            fill={palette.accent}
            fillOpacity="0.88"
          />
          <line x1="110" y1="68" x2="110" y2="138" stroke={palette.bgBottom} strokeWidth="3.5" />
          <path
            d="M158 26 C142 40 132 60 126 84 L134 86 C146 70 162 52 174 32 Z"
            fill={palette.fg}
          />
        </svg>
      )}

      {/* 5. FAREWELL: Masjid Senja & Bulan Sabit */}
      {motif === "farewell" && (
        <svg width="300" height="260" viewBox="0 0 220 180" fill="none">
          <path
            d="M156 32 C144 34 136 45 138 57 C140 68 150 76 162 75 C153 71 148 62 149 52 C150 43 155 36 156 32 Z"
            fill={palette.fg}
          />
          <path
            d="M95 56 C72 74 62 92 62 108 H128 C128 92 118 74 95 56 Z M48 112 H142 V154 H48 V112 Z"
            fill={palette.accent}
            fillOpacity="0.85"
          />
        </svg>
      )}

      {/* 6. CHART-GROWTH: Grafik Pertumbuhan (Bisnis / Statistik / Ekonomi) */}
      {motif === "chart-growth" && (
        <svg width="300" height="260" viewBox="0 0 220 180" fill="none">
          <rect x="44" y="106" width="24" height="44" rx="4" fill={palette.accent} fillOpacity="0.55" />
          <rect x="82" y="84" width="24" height="66" rx="4" fill={palette.accent} fillOpacity="0.75" />
          <rect x="120" y="60" width="24" height="90" rx="4" fill={palette.accent} />
          <path
            d="M40 96 L88 68 L128 74 L176 32"
            stroke={palette.fg}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="220"
            strokeDashoffset={220 * (1 - strokeProgress)}
          />
          <polygon points="182,26 164,30 177,44" fill={palette.fg} opacity={strokeProgress > 0.8 ? 1 : 0} />
        </svg>
      )}

      {/* 7. GEAR-SYSTEM: Roda Gigi & Sistem (Manufaktur / Otomotif / Proses) */}
      {motif === "gear-system" && (
        <svg
          width="270"
          height="270"
          viewBox="0 0 200 200"
          fill="none"
          style={{ transform: `rotate(${(frame * 0.6) % 360}deg)` }}
        >
          <circle cx="100" cy="100" r="46" stroke={palette.accent} strokeWidth="14" strokeDasharray="18 10" />
          <circle cx="100" cy="100" r="24" stroke={palette.fg} strokeWidth="5" />
        </svg>
      )}

      {/* 8. BALANCE-SCALE: Timbangan Keadilan / Regulasi / Hukum */}
      {motif === "balance-scale" && (
        <svg width="300" height="260" viewBox="0 0 220 180" fill="none">
          <rect x="106" y="34" width="8" height="112" rx="4" fill={palette.accent} />
          <rect x="74" y="142" width="72" height="10" rx="5" fill={palette.accent} />
          <line x1="52" y1="54" x2="168" y2="54" stroke={palette.fg} strokeWidth="5" strokeLinecap="round" />
          <path d="M36 94 H68 L52 54 Z" stroke={palette.accent} strokeWidth="3" fill={palette.accentSoft} />
          <path d="M152 94 H184 L168 54 Z" stroke={palette.accent} strokeWidth="3" fill={palette.accentSoft} />
        </svg>
      )}

      {/* 9. BRAIN-NODES: Jaringan Otak / Psikologi / Sains */}
      {motif === "brain-nodes" && (
        <svg width="300" height="260" viewBox="0 0 220 180" fill="none">
          <line x1="65" y1="90" x2="110" y2="52" stroke={palette.accent} strokeWidth="3" />
          <line x1="65" y1="90" x2="110" y2="128" stroke={palette.accent} strokeWidth="3" />
          <line x1="110" y1="52" x2="158" y2="90" stroke={palette.accent} strokeWidth="3" />
          <line x1="110" y1="128" x2="158" y2="90" stroke={palette.accent} strokeWidth="3" />
          <line x1="110" y1="52" x2="110" y2="128" stroke={palette.fg} strokeWidth="2.5" strokeDasharray="4 4" />
          <circle cx="65" cy="90" r="12" fill={palette.accent} />
          <circle cx="110" cy="52" r="14" fill={palette.fg} />
          <circle cx="110" cy="128" r="14" fill={palette.fg} />
          <circle cx="158" cy="90" r="12" fill={palette.accent} />
        </svg>
      )}

      {/* 10. DOCUMENT-SHIELD: Perisai Dokumen & Legalitas */}
      {motif === "document-shield" && (
        <svg width="280" height="260" viewBox="0 0 200 180" fill="none">
          <path
            d="M100 24 L154 46 V92 C154 128 130 152 100 162 C70 152 46 128 46 92 V46 L100 24 Z"
            fill={palette.accent}
            fillOpacity="0.82"
          />
          <path
            d="M78 92 L94 108 L126 74"
            stroke={palette.bgBottom}
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* 11. ABSTRACT-WAVES: Gelombang Geometris Universal */}
      {motif === "abstract-waves" && (
        <svg width="340" height="240" viewBox="0 0 260 160" fill="none">
          <path
            d="M20 95 Q 75 45, 130 95 T 240 95"
            stroke={palette.accent}
            strokeWidth="4"
            fill="none"
          />
          <path
            d="M20 115 Q 75 65, 130 115 T 240 115"
            stroke={palette.fg}
            strokeWidth="2.5"
            strokeOpacity="0.6"
            fill="none"
          />
        </svg>
      )}
    </div>
  );
};

const CinematicBackdrop: React.FC<{
  palette: PaletteConfig;
  showGeometry?: boolean;
  showSpotlight?: boolean;
  horizonGlow?: number;
}> = ({
  palette,
  showGeometry = true,
  showSpotlight = false,
  horizonGlow = 0
}) => {
  const frame = useCurrentFrame();
  const slowRot = (frame * 0.14) % 360;
  const beamOpacity = 0.17 + Math.sin(frame / 24) * 0.04;

  const particles = [
    { x: 140, y: 310, r: 3, s: 0.5, p: 0 },
    { x: 920, y: 390, r: 4, s: 0.42, p: 14 },
    { x: 220, y: 1180, r: 2.5, s: 0.65, p: 22 },
    { x: 860, y: 1320, r: 3.5, s: 0.48, p: 9 },
    { x: 540, y: 270, r: 3, s: 0.72, p: 19 },
    { x: 170, y: 810, r: 2.5, s: 0.55, p: 31 }
  ];

  return (
    <AbsoluteFill
      style={{
        background:
          horizonGlow > 0
            ? `linear-gradient(180deg, ${palette.bgBottom} 0%, ${palette.bgTop} 56%, rgba(234, 179, 8, ${
                0.16 + horizonGlow * 0.34
              }) 100%)`
            : `radial-gradient(circle at 50% 36%, ${palette.bgTop} 0%, ${palette.bgBottom} 84%)`,
        overflow: "hidden"
      }}
    >
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, opacity: 0.055 }}
      >
        <defs>
          <pattern id="studioGrid" width="90" height="90" patternUnits="userSpaceOnUse">
            <path d="M 90 0 L 0 0 0 90" fill="none" stroke={palette.fg} strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill="url(#studioGrid)" />
      </svg>

      {showGeometry ? (
        <svg
          width="860"
          height="860"
          viewBox="0 0 860 860"
          style={{
            position: "absolute",
            left: 110,
            top: 430,
            opacity: 0.11,
            transform: `rotate(${slowRot}deg)`
          }}
        >
          <rect x="200" y="200" width="460" height="460" fill="none" stroke={palette.accent} strokeWidth="2.5" />
          <rect
            x="200"
            y="200"
            width="460"
            height="460"
            fill="none"
            stroke={palette.accent}
            strokeWidth="2.5"
            transform="rotate(45 430 430)"
          />
          <circle cx="430" cy="430" r="330" fill="none" stroke={palette.accent} strokeWidth="1.5" />
        </svg>
      ) : null}

      {showSpotlight ? (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: "18%",
            width: "64%",
            height: 1120,
            background: `linear-gradient(180deg, ${palette.accent} 0%, transparent 90%)`,
            clipPath: "polygon(36% 0%, 64% 0%, 100% 100%, 0% 100%)",
            opacity: beamOpacity,
            filter: "blur(22px)"
          }}
        />
      ) : null}

      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {particles.map((pt, i) => {
          const dy = ((frame * pt.s + pt.p * 18) % 260) - 130;
          const alpha = 0.16 + Math.sin((frame + pt.p) / 14) * 0.12;
          return (
            <circle key={i} cx={pt.x} cy={pt.y - dy} r={pt.r} fill={palette.accent} opacity={Math.max(0.06, alpha)} />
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
  fgColor: string;
  accentColor: string;
  delay?: number;
}> = ({ topText = "", accentText = "", size = 64, fgColor, accentColor, delay = 0 }) => {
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

  return (
    <div style={{ textAlign: "center", width: "100%" }}>
      {cleanTop ? (
        <div
          style={{
            fontSize: size,
            fontWeight: 900,
            lineHeight: 1.15,
            color: fgColor,
            letterSpacing: 1,
            transform: `translateY(${interpolate(phys.easeProgress, [0, 1], [22, 0])}px)`,
            opacity: phys.easeProgress
          }}
        >
          {cleanTop}
        </div>
      ) : null}
      {cleanAccent ? (
        <div
          style={{
            fontSize: size,
            fontWeight: 900,
            lineHeight: 1.15,
            color: accentColor,
            letterSpacing: 1,
            marginTop: 8,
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
// SAFE ZONE CAPTION FOOTER (BOTTOM >= 360px, MARGIN KIRI/KANAN 64px)
// ============================================================================
const LiveCaptionFooter: React.FC<{
  words?: WordTiming[];
  fallbackSubtitle?: string;
  palette: PaletteConfig;
  sceneStartFrame?: number;
}> = ({ words = [], fallbackSubtitle = "", palette, sceneStartFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = (frame + sceneStartFrame) / fps;

  if (!words.length && !fallbackSubtitle) return null;

  if (words.length > 0) {
    let activeIndex = words.findIndex((w) => currentTime >= w.start - 0.1 && currentTime <= w.end + 0.25);
    if (activeIndex < 0) {
      for (let i = words.length - 1; i >= 0; i--) {
        if (currentTime >= words[i].start) {
          activeIndex = i;
          break;
        }
      }
    }
    const centerIdx = activeIndex >= 0 ? activeIndex : 0;
    const windowStart = Math.max(0, Math.floor(centerIdx / 6) * 6);
    const chunk = words.slice(windowStart, windowStart + 6);

    return (
      <div
        style={{
          position: "absolute",
          bottom: 360,
          left: 64,
          right: 64,
          display: "flex",
          justifyContent: "center",
          zIndex: 25
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(7, 14, 12, 0.88)",
            backdropFilter: "blur(8px)",
            border: `2px solid ${palette.accent}`,
            borderRadius: 20,
            padding: "16px 26px",
            textAlign: "center",
            lineHeight: 1.38
          }}
        >
          {chunk.map((w, idx) => {
            const isSpoken = currentTime >= w.start;
            const isCurrent = currentTime >= w.start && currentTime <= w.end + 0.18;
            return (
              <span
                key={idx}
                style={{
                  fontSize: 32,
                  fontWeight: isCurrent ? 900 : 700,
                  color: isCurrent ? "#FACC15" : isSpoken ? "#FFFFFF" : "#CBD5E1",
                  marginRight: 9
                }}
              >
                {sanitizeGlyphs(w.word)}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        bottom: 360,
        left: 64,
        right: 64,
        textAlign: "center",
        zIndex: 25
      }}
    >
      <div
        style={{
          display: "inline-block",
          backgroundColor: "rgba(7, 14, 12, 0.88)",
          borderRadius: 20,
          padding: "16px 26px",
          fontSize: 30,
          fontWeight: 700,
          color: "#FFFFFF",
          lineHeight: 1.38
        }}
      >
        {sanitizeGlyphs(fallbackSubtitle)}
      </div>
    </div>
  );
};

// ============================================================================
// SMART STUDIO CHOREOGRAPHY STAGE (SAFE ZONE: TOP >= 260px, BOTTOM >= 360px, X >= 64px)
// ============================================================================
const SmartStudioStage: React.FC<{ scene: SceneItem; theme: string }> = ({ scene, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(45, scene.durationInFrames);
  const progress = Math.min(1, Math.max(0, frame / dur));

  const palette = getThemePalette(theme);
  const kind = scene.choreography || "hero-emblem";

  const kicker = sanitizeGlyphs(scene.kicker || scene.stepBadge || "");
  const headline = sanitizeGlyphs(scene.headline || scene.title || "");
  const headlineAccent = sanitizeGlyphs(scene.headlineAccent || "");
  const subKeyword = sanitizeGlyphs(scene.subKeyword || "");
  const statValue = sanitizeGlyphs(scene.statValue || "");
  const statLabel = sanitizeGlyphs(scene.statLabel || "");
  const sourceLabel = sanitizeGlyphs(scene.sourceLabel || "");
  const arabic = sanitizeGlyphs(scene.arabicCalligraphy || "");
  const bullets = (scene.bullets || []).map((b) => sanitizeGlyphs(b)).filter(Boolean);

  const mainPhys = useMotionPhysics(frame, fps, 0);

  const sceneOpacity = interpolate(
    frame,
    [0, 8, Math.max(10, dur - 8), dur],
    [0.05, 1, 1, 0.12],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // 1. HERO EMBLEM
  if (kind === "hero-emblem") {
    const tags = subKeyword
      ? subKeyword.split(/•|\||,/).map((t) => t.trim()).filter(Boolean)
      : [];

    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg, opacity: sceneOpacity }}>
        <CinematicBackdrop palette={palette} showGeometry={true} showSpotlight={true} />
        <CardSfx type="whoosh" delayFrames={1} volume={0.48} />

        {kicker ? (
          <div
            style={{
              position: "absolute",
              top: 265,
              left: 64,
              right: 64,
              textAlign: "center",
              opacity: mainPhys.easeProgress
            }}
          >
            <span
              style={{
                display: "inline-block",
                padding: "10px 26px",
                borderRadius: 999,
                border: `2px solid ${palette.accent}`,
                backgroundColor: palette.accentSoft,
                fontSize: 24,
                fontWeight: 800,
                letterSpacing: 3.5,
                color: palette.accent
              }}
            >
              {kicker}
            </span>
          </div>
        ) : null}

        <div
          style={{
            position: "absolute",
            top: 390,
            width: "100%",
            display: "flex",
            justifyContent: "center",
            transform: `translateY(${mainPhys.floatY}px) scale(${mainPhys.anticipationScale})`
          }}
        >
          <svg width="310" height="310" viewBox="0 0 380 380" fill="none">
            <circle cx="190" cy="190" r="168" fill={palette.cardBg} stroke={palette.accent} strokeWidth="4" />
            <circle cx="190" cy="190" r="144" stroke={palette.accent} strokeWidth="1.5" strokeDasharray="8 8" />
            <rect
              x="105"
              y="105"
              width="170"
              height="170"
              rx="18"
              stroke={palette.accent}
              strokeWidth="3"
              transform="rotate(45 190 190)"
            />
            <path
              d="M128 232V172C128 134 252 134 252 172V232"
              stroke={palette.fg}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <line x1="112" y1="232" x2="268" y2="232" stroke={palette.accent} strokeWidth="5" strokeLinecap="round" />
            <circle cx="190" cy="118" r="10" fill={palette.accent} />
          </svg>
        </div>

        <div style={{ position: "absolute", top: 750, left: 64, right: 64 }}>
          <KineticHeadline
            topText={headline}
            accentText={headlineAccent}
            size={64}
            fgColor={palette.fg}
            accentColor={palette.accent}
            delay={4}
          />
        </div>

        {tags.length > 0 ? (
          <div
            style={{
              position: "absolute",
              top: 1010,
              left: 64,
              right: 64,
              display: "flex",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: 16
            }}
          >
            {tags.slice(0, 3).map((tag, idx) => {
              const tagDelay = 14 + idx * 8;
              const tagPhys = useMotionPhysics(frame, fps, tagDelay);
              return (
                <React.Fragment key={idx}>
                  <CardSfx type="pop" delayFrames={tagDelay} volume={0.42} />
                  <div
                    style={{
                      backgroundColor: palette.cardBg,
                      border: `2.5px solid ${palette.accent}`,
                      borderRadius: 16,
                      padding: "14px 26px",
                      fontSize: 28,
                      fontWeight: 900,
                      letterSpacing: 2,
                      color: palette.fg,
                      opacity: tagPhys.easeProgress,
                      transform: `translateY(${interpolate(tagPhys.easeProgress, [0, 1], [16, 0])}px)`
                    }}
                  >
                    {tag}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        ) : null}

        <LiveCaptionFooter
          words={scene.words}
          fallbackSubtitle={scene.subtitle}
          palette={palette}
          sceneStartFrame={scene.startFrame}
        />
      </AbsoluteFill>
    );
  }

  // 2. TIMELINE MILESTONE
  if (kind === "timeline-milestone") {
    const yearBadge = statValue || kicker || "SEJARAH";
    const cards = bullets.length > 0 ? bullets.slice(0, 3) : subKeyword ? [subKeyword] : [];

    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg, opacity: sceneOpacity }}>
        <CinematicBackdrop palette={palette} showGeometry={false} />
        <UniversalMotifStage motif={scene.visualMotif} palette={palette} isDenseLayout={cards.length >= 2} />
        <CardSfx type="whoosh" delayFrames={1} volume={0.45} />

        <div style={{ position: "absolute", top: 265, left: 64, right: 64, textAlign: "center", zIndex: 15 }}>
          <KineticHeadline
            topText={headline}
            accentText={headlineAccent}
            size={58}
            fgColor={palette.fg}
            accentColor={palette.accent}
          />

          <div
            style={{
              marginTop: 34,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "16px 46px",
              borderRadius: 26,
              backgroundColor: palette.cardBg,
              border: `4px solid ${palette.accent}`,
              transform: `scale(${mainPhys.anticipationScale})`
            }}
          >
            <span style={{ fontSize: 70, fontWeight: 900, letterSpacing: 4, color: palette.accent }}>
              {yearBadge}
            </span>
          </div>

          <div
            style={{
              width: 4,
              height: interpolate(mainPhys.easeProgress, [0, 1], [0, 38]),
              backgroundColor: palette.accent,
              margin: "0 auto"
            }}
          />

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {cards.map((item, idx) => {
              const cardDelay = Math.floor(dur * (0.08 + idx * 0.2));
              const cardPhys = useMotionPhysics(frame, fps, cardDelay);
              return (
                <React.Fragment key={idx}>
                  <CardSfx type="pop" delayFrames={cardDelay} volume={0.42} />
                  <div
                    style={{
                      backgroundColor: palette.cardBg,
                      border: `2.5px solid ${palette.cardBorder}`,
                      borderRadius: 20,
                      padding: "20px 26px",
                      fontSize: 30,
                      fontWeight: 800,
                      color: palette.fg,
                      opacity: cardPhys.easeProgress,
                      transform: `translateY(${interpolate(cardPhys.easeProgress, [0, 1], [18, 0])}px)`
                    }}
                  >
                    {item}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        <LiveCaptionFooter
          words={scene.words}
          fallbackSubtitle={scene.subtitle}
          palette={palette}
          sceneStartFrame={scene.startFrame}
        />
      </AbsoluteFill>
    );
  }

  // 3. ROUTE NETWORK (Badge otomatis ETAPE vs POIN sesuai konteks)
  if (kind === "route-network") {
    const stops = bullets.length > 0 ? bullets.slice(0, 4) : subKeyword ? [subKeyword] : [];
    const badgeLabel = scene.routeBadgePrefix || "POIN";

    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg, opacity: sceneOpacity }}>
        <CinematicBackdrop palette={palette} showGeometry={false} />
        <UniversalMotifStage motif={scene.visualMotif} palette={palette} isDenseLayout={stops.length >= 2} />
        <CardSfx type="whoosh" delayFrames={1} volume={0.45} />

        <div style={{ position: "absolute", top: 265, left: 64, right: 64, zIndex: 15 }}>
          <KineticHeadline
            topText={headline}
            accentText={headlineAccent}
            size={58}
            fgColor={palette.fg}
            accentColor={palette.accent}
          />

          <div style={{ marginTop: 42, position: "relative", paddingLeft: 60 }}>
            <div
              style={{
                position: "absolute",
                left: 22,
                top: 24,
                width: 6,
                height: `${interpolate(progress, [0.05, 0.78], [0, 86], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp"
                })}%`,
                backgroundImage: `repeating-linear-gradient(to bottom, ${palette.accent} 0, ${palette.accent} 14px, transparent 14px, transparent 24px)`,
                borderRadius: 4
              }}
            />

            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              {stops.map((stop, idx) => {
                const nodeDelay = Math.floor(dur * (0.06 + idx * 0.18));
                const nodePhys = useMotionPhysics(frame, fps, nodeDelay);
                return (
                  <React.Fragment key={idx}>
                    <CardSfx type="pop" delayFrames={nodeDelay} volume={0.42} />
                    <div
                      style={{
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        opacity: nodePhys.easeProgress,
                        transform: `translateX(${interpolate(nodePhys.easeProgress, [0, 1], [24, 0])}px)`
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          left: -54,
                          width: 38,
                          height: 38,
                          borderRadius: "50%",
                          backgroundColor: palette.accent,
                          border: `4px solid ${palette.bgBottom}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 18,
                          fontWeight: 900,
                          color: palette.bgBottom
                        }}
                      >
                        {idx + 1}
                      </div>

                      <div
                        style={{
                          width: "100%",
                          backgroundColor: palette.cardBg,
                          border: `2.5px solid ${palette.cardBorder}`,
                          borderRadius: 20,
                          padding: "18px 24px"
                        }}
                      >
                        <div style={{ fontSize: 19, fontWeight: 800, color: palette.accent, letterSpacing: 2, marginBottom: 4 }}>
                          {badgeLabel} {idx + 1}
                        </div>
                        <div style={{ fontSize: 30, fontWeight: 800, color: palette.fg, lineHeight: 1.28 }}>
                          {stop}
                        </div>
                      </div>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>

        <LiveCaptionFooter
          words={scene.words}
          fallbackSubtitle={scene.subtitle}
          palette={palette}
          sceneStartFrame={scene.startFrame}
        />
      </AbsoluteFill>
    );
  }

  // 4. TRIO PILLARS
  if (kind === "trio-pillars") {
    const pillars = bullets.length > 0 ? bullets.slice(0, 3) : [headlineAccent || subKeyword || "UTAMA"];

    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg, opacity: sceneOpacity }}>
        <CinematicBackdrop palette={palette} showGeometry={true} />
        <UniversalMotifStage motif={scene.visualMotif} palette={palette} isDenseLayout={pillars.length >= 2} />
        <CardSfx type="whoosh" delayFrames={1} volume={0.45} />

        <div style={{ position: "absolute", top: 265, left: 64, right: 64, textAlign: "center", zIndex: 15 }}>
          {kicker ? (
            <div style={{ fontSize: 23, fontWeight: 800, letterSpacing: 3.5, color: palette.accent, marginBottom: 10 }}>
              {kicker}
            </div>
          ) : null}

          <KineticHeadline
            topText={headline}
            accentText={headlineAccent}
            size={58}
            fgColor={palette.fg}
            accentColor={palette.accent}
          />

          <div style={{ marginTop: 40, display: "flex", flexDirection: "column", gap: 20 }}>
            {pillars.map((item, idx) => {
              const pDelay = Math.floor(dur * (0.08 + idx * 0.2));
              const pPhys = useMotionPhysics(frame, fps, pDelay);
              return (
                <React.Fragment key={idx}>
                  <CardSfx type="pop" delayFrames={pDelay} volume={0.42} />
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 22,
                      backgroundColor: palette.cardBg,
                      border: `3px solid ${palette.cardBorder}`,
                      borderRadius: 22,
                      padding: "22px 26px",
                      opacity: pPhys.easeProgress,
                      transform: `scale(${pPhys.anticipationScale})`
                    }}
                  >
                    <div
                      style={{
                        width: 60,
                        height: 60,
                        borderRadius: 16,
                        backgroundColor: palette.accentSoft,
                        border: `2.5px solid ${palette.accent}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 26,
                        fontWeight: 900,
                        color: palette.accent,
                        flexShrink: 0
                      }}
                    >
                      0{idx + 1}
                    </div>
                    <div style={{ fontSize: 31, fontWeight: 900, color: palette.fg, textAlign: "left", lineHeight: 1.25 }}>
                      {item}
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        <LiveCaptionFooter
          words={scene.words}
          fallbackSubtitle={scene.subtitle}
          palette={palette}
          sceneStartFrame={scene.startFrame}
        />
      </AbsoluteFill>
    );
  }

  // 5. QUOTE SPOTLIGHT
  if (kind === "quote-spotlight") {
    const rawQuote = sanitizeGlyphs(scene.quoteText || subKeyword || headlineAccent || "");
    const quoteWords = rawQuote.split(/\s+/).filter(Boolean);
    const phrase = sanitizeGlyphs(scene.highlightPhrase || "");

    const visibleWordCount = Math.max(
      1,
      Math.floor(
        interpolate(progress, [0.05, 0.52], [1, Math.max(1, quoteWords.length)], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp"
        })
      )
    );
    const visibleQuote = quoteWords.slice(0, visibleWordCount).join(" ");
    const hasPhrase = phrase.length >= 3 && visibleQuote.toLowerCase().includes(phrase.toLowerCase());

    let beforeHighlight = visibleQuote;
    let matchedHighlight = "";
    let afterHighlight = "";

    if (hasPhrase) {
      const idx = visibleQuote.toLowerCase().indexOf(phrase.toLowerCase());
      beforeHighlight = visibleQuote.slice(0, idx);
      matchedHighlight = visibleQuote.slice(idx, idx + phrase.length);
      afterHighlight = visibleQuote.slice(idx + phrase.length);
    }

    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg, opacity: sceneOpacity }}>
        <CinematicBackdrop palette={palette} showGeometry={false} showSpotlight={true} />
        <UniversalMotifStage motif={scene.visualMotif} palette={palette} isDenseLayout={false} />
        <CardSfx type="whoosh" delayFrames={1} volume={0.48} />

        <div style={{ position: "absolute", top: 265, left: 64, right: 64, textAlign: "center", zIndex: 15 }}>
          <KineticHeadline
            topText={headline}
            accentText={headlineAccent}
            size={56}
            fgColor={palette.fg}
            accentColor={palette.accent}
          />

          <div
            style={{
              marginTop: 42,
              backgroundColor: palette.cardBg,
              border: `3px solid ${palette.accent}`,
              borderRadius: 28,
              padding: "36px 32px",
              position: "relative",
              transform: `scale(${mainPhys.anticipationScale})`
            }}
          >
            <div style={{ fontSize: 64, fontWeight: 900, color: palette.accent, lineHeight: 0.6, marginBottom: 16 }}>
              “
            </div>
            <div style={{ fontSize: 35, fontWeight: 800, lineHeight: 1.45, color: palette.fg }}>
              {hasPhrase ? (
                <>
                  {beforeHighlight}
                  <span
                    style={{
                      backgroundColor: palette.accent,
                      color: palette.bgBottom,
                      padding: "4px 14px",
                      borderRadius: 10,
                      fontWeight: 900
                    }}
                  >
                    {matchedHighlight}
                  </span>
                  {afterHighlight}
                </>
              ) : (
                visibleQuote
              )}
            </div>
          </div>

          {sourceLabel ? (
            <div
              style={{
                marginTop: 22,
                fontSize: 25,
                fontWeight: 800,
                letterSpacing: 3,
                color: palette.accent,
                opacity: interpolate(progress, [0.28, 0.44], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
              }}
            >
              — {sourceLabel} —
            </div>
          ) : null}
        </div>

        <LiveCaptionFooter
          words={scene.words}
          fallbackSubtitle={scene.subtitle}
          palette={palette}
          sceneStartFrame={scene.startFrame}
        />
      </AbsoluteFill>
    );
  }

  // 6. STAT COUNTER (Hitung mulus 0 -> target tanpa jeda/lompatan)
  if (kind === "stat-counter") {
    const rawStat = statValue || "60+";
    const numericMatch = rawStat.match(/\d+/);
    const targetNum = numericMatch ? parseInt(numericMatch[0], 10) : 0;
    const prefix = numericMatch ? rawStat.slice(0, numericMatch.index) : "";
    const suffix = numericMatch ? rawStat.slice((numericMatch.index || 0) + numericMatch[0].length) : rawStat;

    // Hitung mulus dari frame 4 sampai frame 42 (1.4 detik) tanpa pernah berhenti di tengah
    const countFrames = Math.min(48, Math.max(24, Math.floor(dur * 0.35)));
    const currentNum = Math.round(
      interpolate(frame, [4, countFrames], [0, targetNum], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic)
      })
    );
    const displayStat = numericMatch ? `${prefix}${currentNum}${suffix}` : rawStat;

    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg, opacity: sceneOpacity }}>
        <CinematicBackdrop palette={palette} showGeometry={true} showSpotlight={true} />
        <UniversalMotifStage motif={scene.visualMotif} palette={palette} isDenseLayout={false} />
        <CardSfx type="whoosh" delayFrames={1} volume={0.48} />

        <div style={{ position: "absolute", top: 265, left: 64, right: 64, textAlign: "center", zIndex: 15 }}>
          <KineticHeadline
            topText={headline}
            accentText={headlineAccent}
            size={58}
            fgColor={palette.fg}
            accentColor={palette.accent}
          />

          <div
            style={{
              marginTop: 38,
              backgroundColor: palette.cardBg,
              border: `4px solid ${palette.accent}`,
              borderRadius: 32,
              padding: "38px 28px",
              transform: `scale(${mainPhys.anticipationScale})`
            }}
          >
            <div style={{ fontSize: 128, fontWeight: 900, lineHeight: 1, color: palette.accent }}>
              {displayStat}
            </div>
            {statLabel ? (
              <div style={{ marginTop: 16, fontSize: 31, fontWeight: 900, letterSpacing: 3, color: palette.fg }}>
                {statLabel}
              </div>
            ) : null}
          </div>

          {bullets.length > 0 ? (
            <div style={{ marginTop: 26, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14 }}>
              {bullets.slice(0, 3).map((b, idx) => {
                const bDelay = Math.floor(dur * (0.14 + idx * 0.12));
                const bPhys = useMotionPhysics(frame, fps, bDelay);
                return (
                  <React.Fragment key={idx}>
                    <CardSfx type="pop" delayFrames={bDelay} volume={0.42} />
                    <div
                      style={{
                        backgroundColor: palette.accentSoft,
                        border: `2px solid ${palette.accent}`,
                        borderRadius: 16,
                        padding: "12px 22px",
                        fontSize: 27,
                        fontWeight: 800,
                        color: palette.fg,
                        opacity: bPhys.easeProgress
                      }}
                    >
                      {b}
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          ) : null}
        </div>

        <LiveCaptionFooter
          words={scene.words}
          fallbackSubtitle={scene.subtitle}
          palette={palette}
          sceneStartFrame={scene.startFrame}
        />
      </AbsoluteFill>
    );
  }

  // 7. COMPARISON MATRIX
  if (kind === "comparison-matrix") {
    const headers = scene.tableHeaders && scene.tableHeaders.length >= 2 ? scene.tableHeaders : ["ASPEK", "KETERANGAN"];
    const rowsData = bullets.length > 0 ? bullets.slice(0, 3) : ["Sebelum | Sesudah"];

    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg, opacity: sceneOpacity }}>
        <CinematicBackdrop palette={palette} showGeometry={false} />
        <UniversalMotifStage motif={scene.visualMotif} palette={palette} isDenseLayout={rowsData.length >= 2} />
        <CardSfx type="whoosh" delayFrames={1} volume={0.45} />

        <div style={{ position: "absolute", top: 265, left: 64, right: 64, textAlign: "center", zIndex: 15 }}>
          <KineticHeadline
            topText={headline}
            accentText={headlineAccent}
            size={56}
            fgColor={palette.fg}
            accentColor={palette.accent}
          />

          <div
            style={{
              marginTop: 44,
              backgroundColor: palette.cardBg,
              border: `3px solid ${palette.accent}`,
              borderRadius: 24,
              overflow: "hidden"
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                backgroundColor: palette.accentSoft,
                borderBottom: `2px solid ${palette.accent}`,
                padding: "20px 18px",
                fontSize: 25,
                fontWeight: 900,
                letterSpacing: 2,
                color: palette.accent
              }}
            >
              <div>{headers[0]}</div>
              <div>{headers[1]}</div>
            </div>

            {rowsData.map((rowStr, idx) => {
              const parts = rowStr.includes("|")
                ? rowStr.split("|").map((s) => s.trim())
                : rowStr.includes(":")
                ? rowStr.split(":").map((s) => s.trim())
                : [rowStr, "—"];
              const rDelay = Math.floor(dur * (0.08 + idx * 0.2));
              const rPhys = useMotionPhysics(frame, fps, rDelay);

              return (
                <React.Fragment key={idx}>
                  <CardSfx type="pop" delayFrames={rDelay} volume={0.42} />
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      borderBottom: idx < rowsData.length - 1 ? `1.5px solid ${palette.accentSoft}` : "none",
                      padding: "26px 20px",
                      alignItems: "center",
                      gap: 14,
                      opacity: rPhys.easeProgress,
                      transform: `translateY(${interpolate(rPhys.easeProgress, [0, 1], [16, 0])}px)`
                    }}
                  >
                    <div style={{ fontSize: 28, fontWeight: 700, color: palette.sub, textAlign: "left", lineHeight: 1.3 }}>
                      {parts[0]}
                    </div>
                    <div style={{ fontSize: 29, fontWeight: 900, color: palette.fg, textAlign: "left", lineHeight: 1.3 }}>
                      {parts[1] || ""}
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        <LiveCaptionFooter
          words={scene.words}
          fallbackSubtitle={scene.subtitle}
          palette={palette}
          sceneStartFrame={scene.startFrame}
        />
      </AbsoluteFill>
    );
  }

  // 8. PROCESS FLOW
  if (kind === "process-flow") {
    const steps = bullets.length > 0 ? bullets.slice(0, 3) : [subKeyword || headlineAccent || "TAHAP UTAMA"];

    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg, opacity: sceneOpacity }}>
        <CinematicBackdrop palette={palette} showGeometry={true} />
        <UniversalMotifStage motif={scene.visualMotif} palette={palette} isDenseLayout={steps.length >= 3} />
        <CardSfx type="whoosh" delayFrames={1} volume={0.45} />

        <div style={{ position: "absolute", top: 265, left: 64, right: 64, textAlign: "center", zIndex: 15 }}>
          <KineticHeadline
            topText={headline}
            accentText={headlineAccent}
            size={58}
            fgColor={palette.fg}
            accentColor={palette.accent}
          />

          <div style={{ marginTop: 44, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            {steps.map((st, idx) => {
              const sDelay = Math.floor(dur * (0.06 + idx * 0.2));
              const sPhys = useMotionPhysics(frame, fps, sDelay);
              return (
                <React.Fragment key={idx}>
                  <CardSfx type="pop" delayFrames={sDelay} volume={0.42} />
                  <div
                    style={{
                      width: "100%",
                      backgroundColor: palette.cardBg,
                      border: `3px solid ${palette.cardBorder}`,
                      borderRadius: 22,
                      padding: "24px 26px",
                      fontSize: 30,
                      fontWeight: 900,
                      color: palette.fg,
                      opacity: sPhys.easeProgress,
                      transform: `scale(${sPhys.anticipationScale})`
                    }}
                  >
                    {st}
                  </div>
                  {idx < steps.length - 1 ? (
                    <div style={{ fontSize: 34, fontWeight: 900, color: palette.accent, opacity: sPhys.followThrough }}>
                      ↓
                    </div>
                  ) : null}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        <LiveCaptionFooter
          words={scene.words}
          fallbackSubtitle={scene.subtitle}
          palette={palette}
          sceneStartFrame={scene.startFrame}
        />
      </AbsoluteFill>
    );
  }

  // 9. NUMBERED ROADMAP
  if (kind === "numbered-roadmap") {
    const items = bullets.length > 0 ? bullets.slice(0, 3) : [subKeyword || "POIN UTAMA"];

    return (
      <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg, opacity: sceneOpacity }}>
        <CinematicBackdrop palette={palette} showGeometry={false} />
        <UniversalMotifStage motif={scene.visualMotif} palette={palette} isDenseLayout={items.length >= 2} />
        <CardSfx type="whoosh" delayFrames={1} volume={0.45} />

        <div style={{ position: "absolute", top: 265, left: 64, right: 64, textAlign: "center", zIndex: 15 }}>
          {kicker ? (
            <div style={{ fontSize: 23, fontWeight: 800, letterSpacing: 3.5, color: palette.accent, marginBottom: 10 }}>
              {kicker}
            </div>
          ) : null}

          <KineticHeadline
            topText={headline}
            accentText={headlineAccent}
            size={58}
            fgColor={palette.fg}
            accentColor={palette.accent}
          />

          <div style={{ marginTop: 42, display: "flex", flexDirection: "column", gap: 20 }}>
            {items.map((txt, idx) => {
              const itemDelay = Math.floor(dur * (0.08 + idx * 0.2));
              const itemPhys = useMotionPhysics(frame, fps, itemDelay);
              const cleanItemText = txt.replace(/^\d+[\.\)\-]\s*/, "");
              return (
                <React.Fragment key={idx}>
                  <CardSfx type="pop" delayFrames={itemDelay} volume={0.42} />
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 22,
                      backgroundColor: palette.cardBg,
                      border: `2.5px solid ${palette.cardBorder}`,
                      borderRadius: 22,
                      padding: "22px 26px",
                      opacity: itemPhys.easeProgress,
                      transform: `translateX(${interpolate(itemPhys.easeProgress, [0, 1], [-22, 0])}px)`
                    }}
                  >
                    <div
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: "50%",
                        backgroundColor: palette.accent,
                        color: palette.bgBottom,
                        fontSize: 28,
                        fontWeight: 900,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0
                      }}
                    >
                      {idx + 1}
                    </div>
                    <div style={{ fontSize: 30, fontWeight: 800, textAlign: "left", color: palette.fg, lineHeight: 1.28 }}>
                      {cleanItemText}
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>

        <LiveCaptionFooter
          words={scene.words}
          fallbackSubtitle={scene.subtitle}
          palette={palette}
          sceneStartFrame={scene.startFrame}
        />
      </AbsoluteFill>
    );
  }

  // 10. LEGACY OUTRO
  return (
    <AbsoluteFill style={{ fontFamily: "'Segoe UI', Roboto, sans-serif", color: palette.fg, opacity: sceneOpacity }}>
      <CinematicBackdrop palette={palette} showGeometry={true} showSpotlight={true} horizonGlow={progress} />
      <UniversalMotifStage motif={scene.visualMotif} palette={palette} isDenseLayout={false} />
      <CardSfx type="whoosh" delayFrames={1} volume={0.48} />

      <div
        style={{
          position: "absolute",
          top: 265,
          bottom: 580,
          left: 64,
          right: 64,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          zIndex: 15
        }}
      >
        {arabic ? (
          <div style={{ fontSize: 82, fontWeight: 900, color: palette.accent, direction: "rtl", marginBottom: 18 }}>
            {arabic}
          </div>
        ) : null}

        {sourceLabel || kicker ? (
          <div
            style={{
              padding: "10px 26px",
              borderRadius: 999,
              border: `2px solid ${palette.accent}`,
              backgroundColor: palette.accentSoft,
              fontSize: 23,
              fontWeight: 800,
              letterSpacing: 3,
              color: palette.accent,
              marginBottom: 24
            }}
          >
            {sourceLabel || kicker}
          </div>
        ) : null}

        <KineticHeadline
          topText={headline || "WARISAN ABADI"}
          accentText={headlineAccent}
          size={64}
          fgColor={palette.fg}
          accentColor={palette.accent}
        />

        <div
          style={{
            width: interpolate(mainPhys.easeProgress, [0, 1], [0, 440]),
            height: 4,
            backgroundColor: palette.accent,
            margin: "28px 0",
            borderRadius: 2
          }}
        />

        {subKeyword ? (
          <div
            style={{
              fontSize: 30,
              fontWeight: 800,
              letterSpacing: 3,
              color: palette.sub,
              lineHeight: 1.4,
              opacity: mainPhys.followThrough
            }}
          >
            {subKeyword}
          </div>
        ) : null}
      </div>

      <LiveCaptionFooter
        words={scene.words}
        fallbackSubtitle={scene.subtitle}
        palette={palette}
        sceneStartFrame={scene.startFrame}
      />
    </AbsoluteFill>
  );
};

// ============================================================================
// EXCEL & CALENDAR ENGINE (PRESERVED & INTACT)
// ============================================================================
const MONTH_CONFIG: Record<
  string,
  { num: string; dateStr: string; startOffset: number; daysInMonth: number; prevMonthDays: number }
> = {
  January: { num: "01", dateStr: "01/01/2027", startOffset: 4, daysInMonth: 31, prevMonthDays: 31 },
  February: { num: "02", dateStr: "01/02/2027", startOffset: 0, daysInMonth: 28, prevMonthDays: 31 },
  March: { num: "03", dateStr: "01/03/2027", startOffset: 0, daysInMonth: 28, prevMonthDays: 28 },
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
    <div style={{ position: "absolute", left: 64, right: 64, bottom: 360, display: "flex", flexDirection: "column", alignItems: "center", zIndex: 30, transform: `scale(${interpolate(pop, [0, 1], [0.92, 1])})`, opacity: interpolate(pop, [0, 1], [0, 1]) }}>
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
        <div style={{ backgroundColor: "#0E6B3A", color: "#FFFFFF", fontSize: 34, fontWeight: 800, lineHeight: 1.35, textAlign: "center", padding: "20px 28px", borderRadius: 26, border: "3px solid #15803D", maxWidth: "96%" }}>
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
  const frame = useCurrentFrame();
  const scenes = Array.isArray(props.scenes) ? props.scenes : [];
  const theme = props.theme || "editorial-emerald";
  const audioFile = (props.audioFile || "").trim();
  const totalFrames = Math.max(1, Number(props.durationInFrames) || 1);
  const globalProgress = Math.min(100, Math.max(0, (frame / totalFrames) * 100));

  const activePalette = getThemePalette(theme);

  // Ambient BGM volume lembut (0.11) dengan fade-out di 45 frame terakhir agar vokal selalu jernih
  const ambientVolume = interpolate(
    frame,
    [0, 30, Math.max(31, totalFrames - 45), totalFrames],
    [0, 0.11, 0.11, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: activePalette.bgBottom }}>
      {audioFile ? <Audio src={staticFile(audioFile)} volume={1} /> : null}

      {/* Ambient BGM otomatis untuk non-Excel agar transisi antarbabak lebih sinematik */}
      {theme !== "excel-light" ? (
        <Loop durationInFrames={360}>
          <Audio src={staticFile("sfx/ambient_bed.wav")} volume={ambientVolume} />
        </Loop>
      ) : null}

      {scenes.map((scene, idx) => {
        const from = Math.max(0, Math.round(scene.startFrame || 0));
        const duration = Math.max(15, Math.round(scene.durationInFrames || 60));
        const skillVisual = renderSkillVisual(scene);

        return (
          <Sequence key={scene.id || idx} from={from} durationInFrames={duration}>
            {skillVisual ? (
              skillVisual
            ) : scene.layoutType === "excel-grid" || theme === "excel-light" ? (
              <ExcelGridStage scene={scene} />
            ) : (
              <SmartStudioStage scene={scene} theme={theme} />
            )}
          </Sequence>
        );
      })}

      {theme !== "excel-light" ? (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 8,
            backgroundColor: "rgba(255,255,255,0.12)",
            zIndex: 50
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${globalProgress}%`,
              backgroundColor: activePalette.accent
            }}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export default DynamicMotionVideo;
