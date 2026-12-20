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
  useVideoConfig,
} from "remotion";
import { buildSmartBeats, type RawBeatInput } from "./skills/smart-auto/planBeats";
import type { SmartBeat } from "./skills/smart-auto";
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
  items?: Array<{
    label: string;
    value: number | string;
    color?: string;
    year?: string;
    note?: string;
  }>;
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
  [key: string]: unknown;
  title?: string;
  theme?: string;
  fps?: number;
  width?: number;
  height?: number;
  durationInFrames?: number;
  totalDurationInFrames?: number;
  audioFile?: string;
  scenes?: SceneItem[];
  rawBeats?: RawBeatInput[];
  smartBeats?: SmartBeat[];
  glossaryOverride?: Record<string, string>;
}
export function sanitizeGlyphs(text = ""): string {
  return String(text)
    .replace(/\uFDFA/g, "SAW")
    .replace(/\uFDFB/g, "Jalla Jalaluhu")
    .replace(/\bif\s+strip\s+error\b/gi, "IFERROR")
    .replace(/\bn-strip\s*a\b/gi, "IFERROR")
    .replace(/\bexel\b/gi, "Excel")
    .replace(/\bkeritariat\b/gi, "kriteria")
    .replace(/\blinknean\b/gi, "VLOOKUP")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
}

export function useMotionPhysics(frame: number, fps: number, delay = 0) {
  const localFrame = Math.max(0, frame - delay);

  const easeProgress = interpolate(localFrame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const anticipationScale =
    localFrame < 5
      ? interpolate(localFrame, [0, 4], [0.84, 0.79], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : spring({
          frame: localFrame - 4,
          fps,
          config: { damping: 11, stiffness: 190, mass: 0.8 },
        });

  const springPop = spring({
    frame: localFrame,
    fps,
    config: { damping: 12, stiffness: 180, mass: 0.82 },
  });

  const followThrough = spring({
    frame: Math.max(0, localFrame - 6),
    fps,
    config: { damping: 11, stiffness: 145, mass: 0.92 },
  });

  const floatY = Math.sin((frame + delay * 3) / 18) * 5;

  return {
    localFrame,
    easeProgress,
    anticipationScale,
    springPop,
    followThrough,
    floatY,
  };
}

const CardSfx: React.FC<{
  type: "whoosh" | "pop";
  delayFrames?: number;
  volume?: number;
}> = ({ type, delayFrames = 0, volume = 0.45 }) => {
  const src =
    type === "whoosh" ? staticFile("sfx/whoosh.wav") : staticFile("sfx/pop.wav");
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
        sub: "#D8D2C5",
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
        sub: "#CBD5E1",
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
        sub: "#CBD5E1",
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
        sub: "#A7F3D0",
      };
  }
}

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
    let activeIndex = words.findIndex(
      (w) => currentTime >= w.start - 0.1 && currentTime <= w.end + 0.25
    );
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
          bottom: 350,
          left: 64,
          right: 64,
          display: "flex",
          justifyContent: "center",
          zIndex: 40,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(7, 14, 12, 0.86)",
            backdropFilter: "blur(8px)",
            border: `2px solid ${palette.accent}`,
            borderRadius: 20,
            padding: "14px 24px",
            textAlign: "center",
            lineHeight: 1.38,
            boxShadow: "0 14px 34px rgba(0,0,0,0.38)",
          }}
        >
          {chunk.map((w, idx) => {
            const isSpoken = currentTime >= w.start;
            const isCurrent =
              currentTime >= w.start && currentTime <= w.end + 0.18;
            return (
              <span
                key={idx}
                style={{
                  fontSize: 31,
                  fontWeight: isCurrent ? 900 : 700,
                  color: isCurrent
                    ? "#FACC15"
                    : isSpoken
                    ? "#FFFFFF"
                    : "#CBD5E1",
                  marginRight: 9,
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
        bottom: 350,
        left: 64,
        right: 64,
        textAlign: "center",
        zIndex: 40,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "inline-block",
          backgroundColor: "rgba(7, 14, 12, 0.86)",
          border: `2px solid ${palette.accent}`,
          borderRadius: 20,
          padding: "14px 24px",
          fontSize: 30,
          fontWeight: 700,
          color: "#FFFFFF",
          lineHeight: 1.38,
        }}
      >
        {sanitizeGlyphs(fallbackSubtitle)}
      </div>
    </div>
  );
};

function renderSkillVisual(scene: SceneItem) {
  switch (scene.skillId) {
    case "pembagian_uang":
      return (
        <PembagianUangScene
          title={sanitizeGlyphs(scene.title)}
          subtitle={sanitizeGlyphs(scene.subtitle)}
          items={scene.items}
          totalLabel={sanitizeGlyphs(scene.totalLabel)}
        />
      );
    case "struk_modal":
      return (
        <StrukModalScene
          title={sanitizeGlyphs(scene.title)}
          subtitle={sanitizeGlyphs(scene.subtitle)}
          items={scene.items}
          totalValue={scene.totalValue}
        />
      );
    case "tumpukan_uang":
      return (
        <TumpukanUangScene
          subtitle={sanitizeGlyphs(scene.subtitle || scene.title)}
          totalValue={scene.totalValue}
        />
      );
    case "perayaan_angka":
      return (
        <PerayaanAngkaScene
          title={sanitizeGlyphs(scene.title)}
          totalValue={scene.totalValue}
        />
      );
    case "grafik_pertumbuhan":
      return (
        <GrafikPertumbuhanScene
          title={sanitizeGlyphs(scene.title)}
          totalValue={scene.totalValue}
        />
      );
    case "lini_masa":
      return (
        <LiniMasaScene
          title={sanitizeGlyphs(scene.title)}
          items={scene.items}
        />
      );
    case "excel_hook":
      return <ExcelHookScene {...(scene as any)} />;
    case "excel_shortcut_pro":
      return <ExcelShortcutStage {...(scene as any)} />;
    case "excel_recap":
      return <ExcelRecapScene {...(scene as any)} />;
    case "gunung_es":
      return (
        <GunungEsScene
          title={sanitizeGlyphs(scene.title)}
          items={scene.items}
        />
      );
    case "berita_utama":
      return (
        <BeritaUtamaScene
          sourceLabel={sanitizeGlyphs(scene.sourceLabel)}
          title={sanitizeGlyphs(scene.title)}
          quoteText={sanitizeGlyphs(scene.quoteText)}
          highlightPhrase={sanitizeGlyphs(scene.highlightPhrase)}
        />
      );
    case "obrolan_teks":
      return <ObrolanTeksScene items={scene.items} />;
    case "lukisan_tinta":
      return (
        <LukisanTintaScene
          title={sanitizeGlyphs(scene.title)}
          subtitle={sanitizeGlyphs(scene.subtitle)}
        />
      );
    case "catatan_riset":
      return (
        <CatatanRisetScene
          title={sanitizeGlyphs(scene.title)}
          highlightPhrase={sanitizeGlyphs(scene.highlightPhrase)}
          subtitle={sanitizeGlyphs(scene.subtitle)}
        />
      );
    case "rute_peta":
      return <RutePetaScene items={scene.items} />;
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

const ExcelSubtitleOverlay: React.FC<{
  stepBadge?: string;
  subtitle?: string;
  highlightWords?: string[];
  formulaCard?: string;
  proTipBanner?: string;
}> = ({ stepBadge, subtitle = "", highlightWords = [], formulaCard, proTipBanner }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 160 } });

  const cleanSub = sanitizeGlyphs(subtitle);
  const cleanCard = sanitizeGlyphs(formulaCard || "");
  const cleanTip = sanitizeGlyphs(proTipBanner || "");

  const renderHighlightedText = (text: string) => {
    if (!highlightWords.length) return <span>{text}</span>;
    const escaped = highlightWords
      .filter(Boolean)
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (!escaped.length) return <span>{text}</span>;
    const regex = new RegExp(`(${escaped.join("|")})`, "gi");
    return text.split(regex).map((part, idx) => {
      const isMatch = highlightWords.some(
        (hw) => hw.toLowerCase() === part.toLowerCase()
      );
      return isMatch ? (
        <span
          key={idx}
          style={{
            backgroundColor: "#FACC15",
            color: "#064E3B",
            padding: "2px 12px",
            borderRadius: 10,
            fontWeight: 900,
            margin: "0 3px",
            display: "inline-block",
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
        left: 56,
        right: 56,
        bottom: 120,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
        zIndex: 35,
        transform: `scale(${interpolate(pop, [0, 1], [0.94, 1])})`,
        opacity: interpolate(pop, [0, 1], [0, 1]),
      }}
    >
      {cleanCard ? (
        <div
          style={{
            width: "100%",
            backgroundColor: "#FFFFFF",
            border: "4px solid #107C41",
            borderRadius: 22,
            padding: "20px 26px 18px 26px",
            position: "relative",
            boxShadow: "0 16px 36px rgba(15,23,42,0.14)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -17,
              left: 24,
              backgroundColor: "#064E3B",
              color: "#FFFFFF",
              fontSize: 19,
              fontWeight: 900,
              padding: "4px 16px",
              borderRadius: 10,
              letterSpacing: 1,
            }}
          >
            {sanitizeGlyphs(stepBadge || "RUMUS EXCEL")}
          </div>
          <div
            style={{
              fontFamily: "Consolas, monospace",
              fontSize: cleanCard.length > 38 ? 24 : 30,
              fontWeight: 800,
              color: "#0F5132",
              wordBreak: "break-word",
            }}
          >
            {cleanCard}
          </div>
        </div>
      ) : null}

      {cleanTip ? (
        <div
          style={{
            width: "100%",
            backgroundColor: "#FEF08A",
            color: "#1E293B",
            border: "2.5px solid #EAB308",
            borderRadius: 14,
            padding: "10px 20px",
            fontSize: 21,
            fontWeight: 800,
            textAlign: "center",
            lineHeight: 1.32,
          }}
        >
          TIPS PENTING EXCEL: {cleanTip}
        </div>
      ) : null}

      {cleanSub ? (
        <div
          style={{
            width: "100%",
            backgroundColor: "#0E6B3A",
            color: "#FFFFFF",
            fontSize: 31,
            fontWeight: 800,
            lineHeight: 1.35,
            textAlign: "center",
            padding: "18px 24px",
            borderRadius: 22,
            border: "3px solid #15803D",
          }}
        >
          {renderHighlightedText(cleanSub)}
        </div>
      ) : null}
    </div>
  );
};

const ExcelGridStage: React.FC<{ scene: SceneItem }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const state: ExcelState = scene.excelState || {
    mode: "spreadsheet",
    sheetName: "Sheet1",
    activeCell: "B2",
    headers: ["Produk", "Jumlah", "Keterangan"],
    rows: [
      ["Produk A", "120", "Valid"],
      ["Produk B", "95", "Valid"],
      ["Produk C", "150", "Terbaik"],
      ["Produk D", "80", "Evaluasi"],
    ],
  };

  const rawFormula = sanitizeGlyphs(state.formulaBar || "");
  const typingProgress = interpolate(
    frame,
    [0, Math.max(15, scene.durationInFrames * 0.55)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const animatedFormula = state.isTyping
    ? rawFormula.slice(0, Math.max(2, Math.floor(typingProgress * rawFormula.length)))
    : rawFormula;

  const colLetters = ["A", "B", "C", "D", "E"];
  const headers =
    state.headers && state.headers.length
      ? state.headers.slice(0, 5).map(sanitizeGlyphs)
      : ["Item", "Nilai", "Status"];
  const rows =
    state.rows && state.rows.length
      ? state.rows.slice(0, 7)
      : [
          ["Produk A", "120", "Valid"],
          ["Produk B", "95", "Valid"],
          ["Produk C", "150", "Terbaik"],
          ["Produk D", "80", "Evaluasi"],
        ];

  let activeCell = (state.activeCell || "B2").toUpperCase();
  if (/^[A-E]1$/.test(activeCell)) activeCell = activeCell.replace("1", "2");
  const totalGridRows = Math.max(8, rows.length + 2);
  const dynamicGridCols = "56px 1.38fr 1.62fr 1fr 0.95fr 0.85fr";
  const sheetLabel = sanitizeGlyphs(state.sheetName || scene.title || "Sheet1");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FFFFFF",
        fontFamily: "'Segoe UI', sans-serif",
        color: "#1F2937",
      }}
    >
      <div
        style={{
          height: 112,
          backgroundColor: "#F3F4F6",
          borderBottom: "2px solid #D1D5DB",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "14px 24px",
        }}
      >
        <div style={{ display: "flex", gap: 26, fontSize: 22, fontWeight: 600 }}>
          <span style={{ color: "#107C41", fontWeight: 800 }}>File</span>
          <span style={{ borderBottom: "4px solid #107C41", paddingBottom: 4 }}>
            Home
          </span>
          <span>Insert</span>
          <span>Formulas</span>
          <span>Data</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 21 }}>
          <div
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #D1D5DB",
              borderRadius: 6,
              padding: "4px 14px",
              width: 190,
            }}
          >
            Aptos Narrow
          </div>
          <div
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #D1D5DB",
              borderRadius: 6,
              padding: "4px 12px",
            }}
          >
            11
          </div>
        </div>
      </div>

      <div
        style={{
          height: 66,
          backgroundColor: "#FFFFFF",
          borderBottom: "2px solid #D1D5DB",
          display: "flex",
          alignItems: "center",
          padding: "0 18px",
          gap: 14,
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
            backgroundColor: "#F0FDF4",
          }}
        >
          {activeCell}
        </div>
        <div
          style={{
            fontSize: 26,
            fontStyle: "italic",
            fontWeight: 800,
            color: "#107C41",
          }}
        >
          fx
        </div>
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
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
          }}
        >
          {animatedFormula || sanitizeGlyphs(scene.title || "")}
        </div>
      </div>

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
          fontWeight: 700,
        }}
      >
        <div />
        {colLetters.map((col) => (
          <div key={col}>{col}</div>
        ))}
      </div>

      <div style={{ flex: 1 }}>
        {Array.from({ length: totalGridRows }).map((_, rIdx) => {
          const excelRowNum = rIdx + 1;
          const isHeaderRow = rIdx === 0;
          const dataRow = !isHeaderRow ? rows[rIdx - 1] : null;
          return (
            <div
              key={excelRowNum}
              style={{
                display: "grid",
                gridTemplateColumns: dynamicGridCols,
                height: 76,
                borderBottom: "1px solid #CBD5E1",
              }}
            >
              <div
                style={{
                  backgroundColor: "#F3F4F6",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 21,
                  fontWeight: 700,
                }}
              >
                {excelRowNum}
              </div>
              {colLetters.map((colLetter, cIdx) => {
                const coord = `${colLetter}${excelRowNum}`;
                const isActive = activeCell === coord;
                const baseCellContent = isHeaderRow
                  ? headers[cIdx] || ""
                  : sanitizeGlyphs(String(dataRow?.[cIdx] ?? ""));
                const isLongFormulaTyping =
                  isActive &&
                  state.isTyping &&
                  Boolean(animatedFormula) &&
                  animatedFormula.length <= 18;
                const cellContent = isLongFormulaTyping
                  ? animatedFormula
                  : baseCellContent;
                const useCompactCellText = cellContent.length > 14;

                return (
                  <div
                    key={coord}
                    style={{
                      backgroundColor: isHeaderRow
                        ? "#107C41"
                        : isActive
                        ? "#DCFCE7"
                        : rIdx % 2 === 0
                        ? "#F8FAFC"
                        : "#FFFFFF",
                      color: isHeaderRow ? "#FFFFFF" : "#111827",
                      fontSize: useCompactCellText ? 17 : 22,
                      fontWeight: isHeaderRow || isActive ? 800 : 600,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: isHeaderRow ? "center" : "flex-start",
                      padding: "0 10px",
                      borderRight: "1px solid #CBD5E1",
                      border: isActive ? "4px solid #107C41" : undefined,
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {cellContent}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      <ExcelSubtitleOverlay
        stepBadge={scene.stepBadge}
        subtitle={scene.subtitle}
        highlightWords={scene.highlightWords}
        formulaCard={state.formulaCard || state.formulaBar}
        proTipBanner={state.proTipBanner}
      />

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 58,
          backgroundColor: "#E5E7EB",
          borderTop: "2px solid #CBD5E1",
          display: "flex",
          alignItems: "center",
          padding: "0 20px",
          gap: 12,
          zIndex: 30,
        }}
      >
        <div
          style={{
            backgroundColor: "#FFFFFF",
            color: "#107C41",
            border: "2px solid #107C41",
            borderRadius: 8,
            padding: "6px 18px",
            fontSize: 21,
            fontWeight: 800,
          }}
        >
          {sheetLabel}
        </div>
        <div style={{ color: "#64748B", fontSize: 20, fontWeight: 700 }}>
          +
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SmartStudioStage: React.FC<{ scene: SceneItem; theme: string }> = ({
  scene,
  theme,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.max(45, scene.durationInFrames);
  const palette = getThemePalette(theme);
  const mainPhys = useMotionPhysics(frame, fps, 0);

  const kicker = sanitizeGlyphs(scene.kicker || scene.stepBadge || "");
  const headline = sanitizeGlyphs(scene.headline || scene.title || "");
  const headlineAccent = sanitizeGlyphs(scene.headlineAccent || "");
  const bullets = (scene.bullets || []).map((b) => sanitizeGlyphs(b)).filter(Boolean);

  const sceneOpacity = interpolate(
    frame,
    [0, 8, Math.max(10, dur - 8), dur],
    [0.05, 1, 1, 0.12],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 35%, ${palette.bgTop} 0%, ${palette.bgBottom} 85%)`,
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        color: palette.fg,
        opacity: sceneOpacity,
      }}
    >
      <CardSfx type="whoosh" delayFrames={1} volume={0.45} />

      <div
        style={{
          position: "absolute",
          top: 265,
          left: 64,
          right: 64,
          textAlign: "center",
          zIndex: 15,
        }}
      >
        {kicker ? (
          <div
            style={{
              display: "inline-block",
              padding: "10px 26px",
              borderRadius: 999,
              border: `2px solid ${palette.accent}`,
              backgroundColor: palette.accentSoft,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: 3,
              color: palette.accent,
              marginBottom: 26,
            }}
          >
            {kicker}
          </div>
        ) : null}

        <div
          style={{
            fontSize: 62,
            fontWeight: 900,
            lineHeight: 1.15,
            color: palette.fg,
            transform: `translateY(${interpolate(
              mainPhys.easeProgress,
              [0, 1],
              [22, 0]
            )}px)`,
          }}
        >
          {headline}
        </div>

        {headlineAccent ? (
          <div
            style={{
              fontSize: 62,
              fontWeight: 900,
              lineHeight: 1.15,
              color: palette.accent,
              marginTop: 8,
            }}
          >
            {headlineAccent}
          </div>
        ) : null}

        {bullets.length > 0 ? (
          <div
            style={{
              marginTop: 48,
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            {bullets.slice(0, 4).map((txt, idx) => {
              const p = useMotionPhysics(frame, fps, 10 + idx * 8);
              return (
                <div
                  key={idx}
                  style={{
                    backgroundColor: palette.cardBg,
                    border: `2.5px solid ${palette.cardBorder}`,
                    borderRadius: 22,
                    padding: "22px 26px",
                    fontSize: 30,
                    fontWeight: 800,
                    textAlign: "left",
                    opacity: p.easeProgress,
                    transform: `translateY(${interpolate(
                      p.easeProgress,
                      [0, 1],
                      [18, 0]
                    )}px)`,
                  }}
                >
                  {txt}
                </div>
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
};
function safeInterpolate(
  frame: number,
  inputRange: number[],
  outputRange: number[],
  extrapolateLeft: "clamp" | "extend" | "identity" = "clamp",
  extrapolateRight: "clamp" | "extend" | "identity" = "clamp"
) {
  if (!Array.isArray(inputRange) || inputRange.length < 2) {
    return outputRange[0] ?? 0;
  }

  const normalizedInput: number[] = [Number(inputRange[0]) || 0];
  const normalizedOutput: number[] = [Number(outputRange[0]) ?? 0];

  for (let i = 1; i < inputRange.length; i++) {
    const prev = normalizedInput[normalizedInput.length - 1];
    const nextRaw = Number(inputRange[i]);
    const next = Number.isFinite(nextRaw) && nextRaw > prev ? nextRaw : prev + 1;
    normalizedInput.push(next);
    normalizedOutput.push(Number(outputRange[i] ?? outputRange[outputRange.length - 1] ?? 0));
  }

  return interpolate(frame, normalizedInput, normalizedOutput, {
    extrapolateLeft,
    extrapolateRight
  });
}
export const DynamicMotionVideo: React.FC<DynamicMotionVideoProps> = (props) => {
  const frame = useCurrentFrame();
  const scenes = Array.isArray(props.scenes) ? props.scenes : [];
  const theme = props.theme || "editorial-emerald";
  const audioFile = (props.audioFile || "").trim();
  const totalFrames = Math.max(1, Number(props.durationInFrames) || 1);
  const globalProgress = Math.min(100, Math.max(0, (frame / totalFrames) * 100));
  const resolvedBeats: SceneItem[] = React.useMemo(() => {
  const baseScenes = Array.isArray(props.scenes) ? props.scenes : [];
  const smartList = Array.isArray(props.smartBeats) ? props.smartBeats : [];

  if (smartList.length > 0) {
    let cursor = 0;
    return smartList.map((beat, i) => {
      const fallback = baseScenes[i];
      const beatRecord = beat as unknown as Record<string, unknown>;

      const hasRange =
        typeof beatRecord.startFrame === "number" &&
        typeof beatRecord.endFrame === "number" &&
        beatRecord.endFrame > beatRecord.startFrame;

      const durationInFrames = Math.max(
        15,
        Math.round(
          typeof beatRecord.durationInFrames === "number"
            ? beatRecord.durationInFrames
            : hasRange
            ? (beatRecord.endFrame as number) - (beatRecord.startFrame as number)
            : fallback?.durationInFrames ?? 90
        )
      );

      const startFrame =
        typeof beatRecord.startFrame === "number"
          ? Math.max(0, Math.round(beatRecord.startFrame))
          : cursor;
      cursor = startFrame + durationInFrames;

      const resolvedId =
        typeof beatRecord.id === "number" ? beatRecord.id : fallback?.id ?? i + 1;

      const resolvedLayoutType =
        (typeof beatRecord.layoutType === "string"
          ? (beatRecord.layoutType as SceneItem["layoutType"])
          : undefined) ??
        fallback?.layoutType ??
        "default";

      const resolvedTitle =
        (typeof beatRecord.title === "string" && beatRecord.title.trim()) ||
        (typeof beatRecord.headline === "string" && beatRecord.headline.trim()) ||
        fallback?.title ||
        "";

      const resolvedSubtitle =
        (typeof beatRecord.subtitle === "string" && beatRecord.subtitle.trim()) ||
        (typeof beatRecord.subheadline === "string" && beatRecord.subheadline.trim()) ||
        fallback?.subtitle ||
        "";

      const resolvedKicker =
        (typeof beatRecord.kicker === "string" && beatRecord.kicker.trim()) ||
        (typeof beatRecord.badge === "string" && beatRecord.badge.trim()) ||
        fallback?.kicker ||
        "";

      return {
        ...(fallback ?? {}),
        id: resolvedId,
        startFrame,
        endFrame: startFrame + durationInFrames,
        durationInFrames,
        layoutType: resolvedLayoutType,
        kicker: sanitizeGlyphs(resolvedKicker),
        title: sanitizeGlyphs(resolvedTitle),
        subtitle: sanitizeGlyphs(resolvedSubtitle),
      } as SceneItem;
    });
  }

  return baseScenes;
}, [props.scenes, props.smartBeats]);
    const activePalette = getThemePalette(theme);
  const fadeInEnd = Math.min(30, Math.max(1, totalFrames - 1));
const fadeOutStart = Math.max(fadeInEnd + 1, totalFrames - 45);
const ambientVolume =
  totalFrames <= 2
    ? 0.11
    : fadeOutStart < totalFrames
    ? interpolate(
        frame,
        [0, fadeInEnd, fadeOutStart, totalFrames],
        [0, 0.11, 0.11, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : interpolate(
        frame,
        [0, fadeInEnd, totalFrames],
        [0, 0.11, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );

  return (
    <AbsoluteFill style={{ backgroundColor: activePalette.bgBottom }}>
      {audioFile ? <Audio src={staticFile(audioFile)} volume={1} /> : null}

      {theme !== "excel-light" ? (
        <Loop durationInFrames={360}>
          <Audio src={staticFile("sfx/ambient_bed.wav")} volume={ambientVolume} />
        </Loop>
      ) : null}

      {resolvedBeats.map((scene, idx) => {
        const from = Math.max(0, Math.round(scene.startFrame || 0));
        const duration = Math.max(15, Math.round(scene.durationInFrames || 60));
        const skillVisual = renderSkillVisual(scene);
        const isExcel =
          scene.layoutType === "excel-grid" ||
          theme === "excel-light" ||
          ["excel_hook", "excel_shortcut_pro", "excel_recap"].includes(
            scene.skillId || ""
          );

        return (
          <Sequence key={scene.id || idx} from={from} durationInFrames={duration}>
            {isExcel && scene.excelState ? (
              <ExcelGridStage scene={scene} />
            ) : skillVisual ? (
              <>
                {skillVisual}
                {theme !== "excel-light" ? (
                  <LiveCaptionFooter
                    words={scene.words}
                    fallbackSubtitle={scene.subtitle}
                    palette={activePalette}
                    sceneStartFrame={scene.startFrame}
                  />
                ) : null}
              </>
            ) : (
              <SmartStudioStage scene={scene} theme={theme} />
            )}
          </Sequence>
        );
      })}

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 6,
          backgroundColor: "rgba(255,255,255,0.14)",
          zIndex: 50,
        }}
      >
        <div
          style={{
            width: `${globalProgress}%`,
            height: "100%",
            backgroundColor: activePalette.accent,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
