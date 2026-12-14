import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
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
  fps?: number;
  width?: number;
  height?: number;
  durationInFrames?: number;
  totalDurationInFrames?: number;
  audioFile?: string;
  scenes?: SceneItem[];
}

// ============================================================================
// 8-PRINCIPLE MOTION GRAPHIC PHYSICS HELPERS
// ============================================================================
function useMotionPhysics(frame: number, fps: number, delay = 0) {
  const localFrame = Math.max(0, frame - delay);

  // 1. Easing (Lambat -> Cepat -> Melambat Halus)
  const easeProgress = interpolate(localFrame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1)
  });

  // 2. Spring (Overshoot lalu memantul sebelum diam)
  const springPop = spring({
    frame: localFrame,
    fps,
    config: { damping: 11, stiffness: 175, mass: 0.85 }
  });

  // 3. Squash & Stretch (Memanjang saat meluncur, memipih saat mendarat)
  const squashStretchY = interpolate(
    localFrame,
    [0, 7, 12, 18],
    [1.22, 0.86, 1.07, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const squashStretchX = interpolate(
    localFrame,
    [0, 7, 12, 18],
    [0.84, 1.15, 0.95, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // 4. Follow-through (Bagian sekunder menyusul berhenti 6 frame lebih lambat)
  const followThrough = spring({
    frame: Math.max(0, localFrame - 6),
    fps,
    config: { damping: 9, stiffness: 140, mass: 1 }
  });

  // 6. Floating (Mengambang naik-turun perlahan agar layar hidup)
  const floatY = Math.sin((frame + delay * 3) / 16) * 5;
  const floatRotate = Math.sin((frame + delay * 2) / 24) * 0.6;

  // 7. Sprite (Pergantian cepat ikon/frame klasik setiap 8 frame)
  const spriteIndex = Math.floor(frame / 8) % 4;

  // 8. Motion Trail (Jejak bayangan saat objek bergerak cepat di awal masuk)
  const trailOpacity = interpolate(localFrame, [0, 4, 14], [0, 0.32, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp"
  });
  const trailOffset = interpolate(localFrame, [0, 14], [48, 0], {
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

const MONTH_CONFIG: Record<
  string,
  {
    num: string;
    dateStr: string;
    startOffset: number;
    daysInMonth: number;
    prevMonthDays: number;
  }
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

const ReferenceSubtitleOverlay: React.FC<{
  stepBadge?: string;
  subtitle?: string;
  highlightWords?: string[];
  formulaCard?: string;
}> = ({ stepBadge, subtitle = "", highlightWords = [], formulaCard }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Menggabungkan Spring + Follow-through + Floating + Motion Trail
  const mainPhys = useMotionPhysics(frame, fps, 0);
  const cardPhys = useMotionPhysics(frame, fps, 5); // Follow-through 5 frame

  const renderHighlightedText = (text: string) => {
    if (!highlightWords.length) return <span>{text}</span>;
    const escaped = highlightWords
      .filter(Boolean)
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (!escaped.length) return <span>{text}</span>;

    const regex = new RegExp(`(${escaped.join("|")})`, "gi");
    const parts = text.split(regex);

    return parts.map((part, idx) => {
      const isMatch = highlightWords.some(
        (hw) => hw.toLowerCase() === part.toLowerCase()
      );
      if (isMatch) {
        return (
          <span
            key={idx}
            style={{
              backgroundColor: "#FACC15",
              color: "#064E3B",
              padding: "2px 14px",
              borderRadius: 12,
              fontWeight: 900,
              margin: "0 4px",
              display: "inline-block",
              transform: `scale(${interpolate(mainPhys.followThrough, [0, 1], [0.85, 1])})`
            }}
          >
            {part}
          </span>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div
      style={{
        position: "absolute",
        left: 44,
        right: 44,
        bottom: 120,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        zIndex: 30,
        transform: `translateY(${interpolate(mainPhys.springPop, [0, 1], [40, 0]) + mainPhys.floatY * 0.4}px) scale(${interpolate(
          mainPhys.springPop,
          [0, 1],
          [0.92, 1]
        )})`,
        opacity: interpolate(mainPhys.easeProgress, [0, 1], [0, 1])
      }}
    >
      {/* Formula Card dengan Follow-through + Floating + Motion Trail */}
      {formulaCard ? (
        <div style={{ width: "100%", position: "relative", marginBottom: 18 }}>
          {/* Motion Trail Ghost Layer */}
          {cardPhys.trailOpacity > 0.01 ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: "#107C41",
                borderRadius: 24,
                opacity: cardPhys.trailOpacity,
                transform: `translateY(${cardPhys.trailOffset}px) scale(0.97)`
              }}
            />
          ) : null}

          <div
            style={{
              width: "100%",
              backgroundColor: "#FFFFFF",
              border: "4px solid #107C41",
              borderRadius: 24,
              padding: "24px 30px 20px 30px",
              boxShadow: "0 14px 32px rgba(0,0,0,0.16)",
              position: "relative",
              transform: `translateY(${
                interpolate(cardPhys.followThrough, [0, 1], [28, 0]) + cardPhys.floatY * 0.6
              }px)`
            }}
          >
            {/* Follow-through Badge di sudut kiri atas kartu */}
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
                borderRadius: 10,
                letterSpacing: 1,
                transform: `scaleX(${cardPhys.squashStretchX}) scaleY(${cardPhys.squashStretchY})`
              }}
            >
              {stepBadge || "RUMUS EXCEL"}
            </div>
            <div
              style={{
                fontFamily: "Consolas, 'Courier New', monospace",
                fontSize: formulaCard.length > 34 ? 26 : 32,
                fontWeight: 800,
                color: "#0F5132",
                wordBreak: "break-word"
              }}
            >
              {formulaCard}
            </div>
          </div>
        </div>
      ) : null}

      {/* Step Badge dengan Squash & Stretch + Follow-through */}
      {stepBadge && !formulaCard ? (
        <div
          style={{
            backgroundColor: "#FEF08A",
            color: "#854D0E",
            border: "3px solid #FACC15",
            fontSize: 24,
            fontWeight: 900,
            padding: "6px 24px",
            borderRadius: 14,
            marginBottom: -12,
            zIndex: 2,
            letterSpacing: 1,
            boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
            transform: `translateY(${interpolate(
              cardPhys.followThrough,
              [0, 1],
              [-14, 0]
            )}px) scaleX(${cardPhys.squashStretchX}) scaleY(${cardPhys.squashStretchY})`
          }}
        >
          {stepBadge}
        </div>
      ) : null}

      {/* Subtitle Kapsul Hijau Tua */}
      {subtitle ? (
        <div
          style={{
            backgroundColor: "#0E6B3A",
            color: "#FFFFFF",
            fontSize: 37,
            fontWeight: 800,
            lineHeight: 1.36,
            textAlign: "center",
            padding: "24px 32px",
            borderRadius: 28,
            boxShadow: "0 16px 36px rgba(6, 78, 59, 0.35)",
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

// ============================================================================
// DYNAMIC EXCEL SPREADSHEET ENGINE (DENGAN STAGGER, EASING & ANTI-CLIPPING)
// ============================================================================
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

  // Easing pada pengetikan rumus bertahap
  const rawFormula = state.formulaBar || "";
  const typingProgress = interpolate(
    frame,
    [0, Math.max(15, scene.durationInFrames * 0.55)],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.quad)
    }
  );
  const typedLen = Math.min(rawFormula.length, Math.max(2, Math.floor(typingProgress * rawFormula.length)));
  const animatedFormula =
    state.isTyping ||
    state.stage === "formula-datevalue" ||
    state.stage === "formula-sequence"
      ? rawFormula.slice(0, typedLen)
      : rawFormula;

  // Sprite cursor kedip klasik
  const cursorSprite = Math.floor(frame / 10) % 2 === 0 ? "▌" : "";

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
          <div
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #D1D5DB",
              borderRadius: 6,
              padding: "4px 14px",
              width: 190
            }}
          >
            Aptos Narrow
          </div>
          <div
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #D1D5DB",
              borderRadius: 6,
              padding: "4px 12px"
            }}
          >
            11
          </div>
          <span style={{ fontWeight: 800 }}>B</span>
          <span style={{ fontStyle: "italic" }}>I</span>
          <span style={{ textDecoration: "underline" }}>U</span>
          <span
            style={{
              marginLeft: "auto",
              backgroundColor: "#DCFCE7",
              color: "#166534",
              padding: "4px 14px",
              borderRadius: 8,
              fontWeight: 700,
              fontSize: 19
            }}
          >
            fx AutoSum ▾
          </span>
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
            backgroundColor: "#F0FDF4",
            padding: "0 10px"
          }}
        >
          {nameBoxText}
        </div>
        <div
          style={{
            fontSize: 26,
            fontStyle: "italic",
            fontWeight: 800,
            color: "#107C41",
            padding: "0 6px"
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
            color: "#111827",
            backgroundColor: "#FAFAFA",
            overflow: "hidden",
            whiteSpace: "nowrap"
          }}
        >
          {fxText}
          {state.isTyping ? <span style={{ color: "#107C41" }}>{cursorSprite}</span> : null}
        </div>
      </div>
    </>
  );

  // ==========================================================================
  // RENDER MODE A: DYNAMIC SPREADSHEET DATA (STAGGERED ROWS + ADAPTIVE FONT)
  // ==========================================================================
  if (!isCalendarMode) {
    const colLetters = ["A", "B", "C", "D", "E"];
    const headers =
      state.headers && state.headers.length > 0
        ? state.headers.slice(0, 5)
        : ["Kategori", "Nilai", "Status"];
    const rows =
      state.rows && state.rows.length > 0
        ? state.rows.slice(0, 7)
        : [
            ["Data 1", "85", "Lulus"],
            ["Data 2", "60", "Remedial"],
            ["Data 3", "92", "Lulus"]
          ];

    // Lindungi Row 1 agar activeCell tidak menimpa header
    let activeCell = (state.activeCell || "B2").toUpperCase();
    if (/^[A-E]1$/.test(activeCell)) {
      activeCell = activeCell.replace("1", "2");
    }

    const highlightSet = new Set((state.highlightRange || []).map((c) => c.toUpperCase()));
    const totalGridRows = Math.max(8, rows.length + 2);
    const dynamicGridCols = "56px 1.38fr 1.62fr 1fr 0.95fr 0.85fr";

    // Physics untuk Banner ProTip (Floating + Spring + Motion Trail)
    const bannerPhys = useMotionPhysics(frame, fps, 6);

    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#FFFFFF",
          fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
          color: "#1F2937"
        }}
      >
        {renderRibbonAndFormulaBar(activeCell, animatedFormula || scene.title || "")}

        {/* Column Header Letters A - E */}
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
            color: "#4B5563"
          }}
        >
          <div style={{ borderRight: "1px solid #CBD5E1", height: "100%" }} />
          {colLetters.map((col) => (
            <div
              key={col}
              style={{
                borderRight: "1px solid #CBD5E1",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              {col}
            </div>
          ))}
        </div>

        {/* Dynamic Spreadsheet Rows dengan Stagger Entrance */}
        <div style={{ position: "relative", flex: 1 }}>
          {Array.from({ length: totalGridRows }).map((_, rIdx) => {
            const excelRowNum = rIdx + 1;
            const isHeaderRow = rIdx === 0;
            const dataRow = !isHeaderRow ? rows[rIdx - 1] : null;

            // Stagger delay 2 frame per baris
            const rowPhys = useMotionPhysics(frame, fps, rIdx * 2);

            return (
              <div
                key={excelRowNum}
                style={{
                  display: "grid",
                  gridTemplateColumns: dynamicGridCols,
                  height: 72,
                  borderBottom: "1px solid #CBD5E1",
                  opacity: interpolate(rowPhys.easeProgress, [0, 1], [0.25, 1]),
                  transform: `translateX(${interpolate(rowPhys.easeProgress, [0, 1], [18, 0])}px)`
                }}
              >
                {/* Row Number */}
                <div
                  style={{
                    backgroundColor: "#F3F4F6",
                    borderRight: "1px solid #CBD5E1",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 21,
                    fontWeight: 700,
                    color: "#4B5563"
                  }}
                >
                  {excelRowNum}
                </div>

                {/* Cells A..E */}
                {colLetters.map((colLetter, cIdx) => {
                  const coord = `${colLetter}${excelRowNum}`;
                  const isActive = activeCell === coord || activeCell.includes(coord);
                  const isHighlighted = highlightSet.has(coord);

                  let cellContent = "";
                  if (isHeaderRow && headers[cIdx]) {
                    cellContent = headers[cIdx];
                  } else if (dataRow && dataRow[cIdx] !== undefined) {
                    cellContent = String(dataRow[cIdx]);
                  }

                  if (isActive && state.isTyping && animatedFormula) {
                    cellContent = animatedFormula;
                  }

                  const isErrorVal = cellContent.includes("#N/A") || cellContent.includes("#ERROR");
                  const isSuccessVal =
                    cellContent.toLowerCase() === "lulus" ||
                    cellContent.toLowerCase() === "valid";
                  const isWarnVal = cellContent.toLowerCase() === "remedial";

                  // Sprite badge icon untuk status Lulus/Remedial
                  const statusSprites = ["✓", "★", "✓", "✦"];
                  const warnSprites = ["!", "▲", "!", "◆"];

                  // Adaptive Font Size agar rumus/label panjang tidak terpotong
                  const adaptiveFontSize = isHeaderRow
                    ? 21
                    : cellContent.length > 22
                    ? 16
                    : cellContent.length > 14
                    ? 18
                    : 23;

                  return (
                    <div
                      key={coord}
                      style={{
                        backgroundColor: isHeaderRow
                          ? "#107C41"
                          : isActive
                          ? "#DCFCE7"
                          : isHighlighted
                          ? "#FEF9C3"
                          : isErrorVal
                          ? "#FEE2E2"
                          : "#FFFFFF",
                        color: isHeaderRow
                          ? "#FFFFFF"
                          : isErrorVal
                          ? "#DC2626"
                          : isSuccessVal
                          ? "#15803D"
                          : isWarnVal
                          ? "#B45309"
                          : "#111827",
                        fontSize: adaptiveFontSize,
                        fontWeight: isHeaderRow || isActive ? 800 : 600,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: isHeaderRow ? "center" : "flex-start",
                        padding: "0 10px",
                        borderRight: "1px solid #CBD5E1",
                        border: isActive ? "4px solid #107C41" : undefined,
                        overflow: "hidden",
                        whiteSpace: "nowrap",
                        position: "relative"
                      }}
                    >
                      {isSuccessVal ? (
                        <span style={{ marginRight: 6, fontSize: 18 }}>
                          {statusSprites[rowPhys.spriteIndex]}
                        </span>
                      ) : null}
                      {isWarnVal ? (
                        <span style={{ marginRight: 6, fontSize: 18 }}>
                          {warnSprites[rowPhys.spriteIndex]}
                        </span>
                      ) : null}
                      <span>{cellContent}</span>
                      {isActive ? (
                        <div
                          style={{
                            position: "absolute",
                            right: -4,
                            bottom: -4,
                            width: 12,
                            height: 12,
                            backgroundColor: "#107C41",
                            border: "2px solid #FFFFFF",
                            transform: `scale(${rowPhys.springPop})`
                          }}
                        />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            );
          })}

          {/* Pro-Tip Banner diposisikan di bawah grid (tidak menutupi baris tabel atas/tengah) */}
          {state.proTipBanner ? (
            <div
              style={{
                position: "absolute",
                top: 520,
                left: 52,
                right: 52,
                backgroundColor: "#FFFBEB",
                border: "4px solid #F59E0B",
                borderRadius: 20,
                padding: "20px 28px",
                boxShadow: "0 18px 36px rgba(0,0,0,0.18)",
                textAlign: "center",
                zIndex: 20,
                transform: `translateY(${
                  interpolate(bannerPhys.springPop, [0, 1], [30, 0]) + bannerPhys.floatY * 0.5
                }px) scale(${interpolate(bannerPhys.springPop, [0, 1], [0.9, 1])})`,
                opacity: bannerPhys.easeProgress
              }}
            >
              <div style={{ fontSize: 20, fontWeight: 900, color: "#B45309", marginBottom: 6 }}>
                TIPS PENTING EXCEL
              </div>
              <div style={{ fontSize: 29, fontWeight: 800, color: "#1E293B" }}>
                {state.proTipBanner}
              </div>
            </div>
          ) : null}
        </div>

        {/* Bottom Sheet Tab */}
        <div
          style={{
            height: 64,
            backgroundColor: "#F3F4F6",
            borderTop: "2px solid #D1D5DB",
            display: "flex",
            alignItems: "center",
            padding: "0 28px",
            gap: 24
          }}
        >
          <div
            style={{
              backgroundColor: "#FFFFFF",
              color: "#107C41",
              fontWeight: 800,
              fontSize: 22,
              padding: "10px 26px",
              borderBottom: "4px solid #107C41",
              borderRadius: "6px 6px 0 0"
            }}
          >
            {state.sheetName || "Sheet1"}
          </div>
          <div style={{ fontSize: 26, color: "#6B7280", fontWeight: 700 }}>+</div>
        </div>

        <ReferenceSubtitleOverlay
          stepBadge={scene.stepBadge}
          subtitle={scene.subtitle}
          highlightWords={scene.highlightWords}
          formulaCard={state.formulaCard}
        />
      </AbsoluteFill>
    );
  }

  // ==========================================================================
  // RENDER MODE B: CALENDAR STAGE (KHUSUS TUTORIAL KALENDER OTOMATIS)
  // ==========================================================================
  const stage = state.stage || "calendar-dates";
  const availableMonths = ["May", "February", "August", "December", "March"];
  const cycleIndex = Math.floor(frame / 28) % availableMonths.length;

  const activeMonth =
    stage === "dropdown-demo" || stage === "dimmed-final"
      ? state.activeMonth || availableMonths[cycleIndex]
      : state.activeMonth || "September";

  const { cfg, cells } = buildCalendarMatrix(activeMonth);
  const cols = ["A", "B", "C", "D", "E", "F", "G", "H"];
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const showEmptyGrid =
    stage === "select-d11" ||
    stage === "formula-datevalue" ||
    stage === "result-datevalue" ||
    stage === "formula-sequence";

  const showSerialNumbers = stage === "serial-numbers" || stage === "format-custom";
  const showDimmedOtherMonth =
    stage === "dropdown-demo" || stage === "dimmed-final" || stage === "conditional-rule";
  const isRangeSelected = stage === "format-custom";

  const d11Value =
    stage === "select-d11"
      ? ""
      : stage === "formula-datevalue"
      ? animatedFormula
      : cfg.dateStr;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FFFFFF",
        fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        color: "#1F2937"
      }}
    >
      {renderRibbonAndFormulaBar(state.activeCell || "D1", animatedFormula || activeMonth)}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "58px 90px repeat(7, 1fr)",
          backgroundColor: "#F3F4F6",
          borderBottom: "2px solid #CBD5E1",
          height: 46,
          alignItems: "center",
          textAlign: "center",
          fontSize: 22,
          fontWeight: 700,
          color: "#4B5563"
        }}
      >
        <div style={{ borderRight: "1px solid #CBD5E1", height: "100%" }} />
        {cols.map((col) => (
          <div
            key={col}
            style={{
              borderRight: "1px solid #CBD5E1",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            {col}
          </div>
        ))}
      </div>

      <div style={{ position: "relative", flex: 1 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "58px 90px repeat(7, 1fr)",
            height: 64,
            borderBottom: "1px solid #E5E7EB"
          }}
        >
          <div
            style={{
              backgroundColor: "#F3F4F6",
              borderRight: "1px solid #CBD5E1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 21,
              fontWeight: 600
            }}
          >
            1
          </div>
          <div style={{ borderRight: "1px solid #E5E7EB" }} />
          <div
            style={{
              gridColumn: "3 / 5",
              backgroundColor: "#1E3A5F",
              color: "#FFFFFF",
              fontSize: 28,
              fontWeight: 800,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid #0F172A"
            }}
          >
            2027
          </div>
          <div
            style={{
              gridColumn: "5 / 10",
              backgroundColor: "#DBEAFE",
              color: "#0F172A",
              fontSize: 28,
              fontWeight: 800,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: state.activeCell === "D1" ? "4px solid #107C41" : "2px solid #1E3A5F",
              position: "relative"
            }}
          >
            <span>{activeMonth}</span>
            <span
              style={{
                position: "absolute",
                right: 12,
                backgroundColor: "#FFFFFF",
                border: "1px solid #94A3B8",
                borderRadius: 4,
                padding: "0 8px",
                fontSize: 20
              }}
            >
              ▾
            </span>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "58px 90px repeat(7, 1fr)",
            height: 36,
            borderBottom: "1px solid #E5E7EB"
          }}
        >
          <div
            style={{
              backgroundColor: "#F3F4F6",
              borderRight: "1px solid #CBD5E1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20
            }}
          >
            2
          </div>
          {cols.map((c) => (
            <div key={c} style={{ borderRight: "1px solid #E5E7EB" }} />
          ))}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "58px 90px repeat(7, 1fr)",
            height: 58,
            borderBottom: "2px solid #1F2937"
          }}
        >
          <div
            style={{
              backgroundColor: "#F3F4F6",
              borderRight: "1px solid #CBD5E1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 21,
              fontWeight: 600
            }}
          >
            3
          </div>
          <div style={{ borderRight: "2px solid #1F2937" }} />
          {dayNames.map((d, idx) => {
            const isWeekend = idx >= 5;
            return (
              <div
                key={d}
                style={{
                  backgroundColor: isWeekend ? "#FED7AA" : "#DBEAFE",
                  color: isWeekend ? "#9A3412" : "#1E3A8A",
                  fontSize: 24,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRight: idx === 6 ? "2px solid #1F2937" : "1px solid #64748B"
                }}
              >
                {d}
              </div>
            );
          })}
        </div>

        {[0, 1, 2, 3, 4, 5].map((rowIdx) => (
          <div
            key={rowIdx}
            style={{
              display: "grid",
              gridTemplateColumns: "58px 90px repeat(7, 1fr)",
              height: 82,
              borderBottom: rowIdx === 5 ? "2px solid #1F2937" : "1px solid #64748B"
            }}
          >
            <div
              style={{
                backgroundColor: "#F3F4F6",
                borderRight: "1px solid #CBD5E1",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 21,
                fontWeight: 600
              }}
            >
              {rowIdx + 4}
            </div>
            <div style={{ borderRight: "2px solid #1F2937" }} />
            {[0, 1, 2, 3, 4, 5, 6].map((colIdx) => {
              const cell = cells[rowIdx * 7 + colIdx];
              const isOtherMonth = !cell.isCurrentMonth;
              const dimCell = showDimmedOtherMonth && isOtherMonth;
              const isB4 = rowIdx === 0 && colIdx === 0;

              let cellText = "";
              if (!showEmptyGrid) {
                cellText = showSerialNumbers ? String(cell.serial) : String(cell.day);
              } else if (stage === "formula-sequence" && isB4) {
                cellText = animatedFormula;
              }

              return (
                <div
                  key={colIdx}
                  style={{
                    backgroundColor: dimCell
                      ? "#D1D5DB"
                      : isRangeSelected
                      ? "#DCFCE7"
                      : "#FFFFFF",
                    color: dimCell ? "#6B7280" : "#111827",
                    fontSize: stage === "formula-sequence" && isB4 ? 20 : showSerialNumbers ? 24 : 30,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent:
                      stage === "formula-sequence" && isB4 ? "flex-start" : "center",
                    paddingLeft: stage === "formula-sequence" && isB4 ? 10 : 0,
                    borderRight: colIdx === 6 ? "2px solid #1F2937" : "1px solid #64748B",
                    border:
                      (stage === "formula-sequence" && isB4) || isRangeSelected
                        ? "3px solid #107C41"
                        : undefined,
                    whiteSpace: "nowrap",
                    zIndex: stage === "formula-sequence" && isB4 ? 10 : 1
                  }}
                >
                  {cellText}
                </div>
              );
            })}
          </div>
        ))}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "58px 90px repeat(7, 1fr)",
            height: 36,
            borderBottom: "1px solid #E5E7EB"
          }}
        >
          <div
            style={{
              backgroundColor: "#F3F4F6",
              borderRight: "1px solid #CBD5E1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20
            }}
          >
            10
          </div>
          {cols.map((c) => (
            <div key={c} style={{ borderRight: "1px solid #E5E7EB" }} />
          ))}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "58px 90px repeat(7, 1fr)",
            height: 54,
            borderBottom: "1px solid #E5E7EB"
          }}
        >
          <div
            style={{
              backgroundColor: "#F3F4F6",
              borderRight: "1px solid #CBD5E1",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 21,
              fontWeight: 600
            }}
          >
            11
          </div>
          <div style={{ borderRight: "1px solid #E5E7EB" }} />
          <div
            style={{
              gridColumn: "3 / 5",
              fontSize: 23,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              paddingLeft: 12,
              border: "1px solid #9CA3AF",
              backgroundColor: "#F9FAFB"
            }}
          >
            Tanggal 1:
          </div>
          <div
            style={{
              gridColumn: "5 / 7",
              fontSize: stage === "formula-datevalue" ? 20 : 24,
              fontWeight: 800,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border:
                stage === "select-d11" ||
                stage === "formula-datevalue" ||
                stage === "result-datevalue"
                  ? "4px solid #107C41"
                  : "1px solid #64748B",
              backgroundColor: "#FFFFFF",
              color: "#111827",
              padding: "0 8px",
              overflow: "hidden",
              whiteSpace: "nowrap"
            }}
          >
            {d11Value}
          </div>
        </div>

        {stage === "dropdown-demo" ? (
          <div
            style={{
              position: "absolute",
              top: 64,
              left: 392,
              width: 595,
              backgroundColor: "#FFFFFF",
              border: "2px solid #94A3B8",
              borderRadius: 6,
              boxShadow: "0 18px 36px rgba(0,0,0,0.22)",
              zIndex: 20,
              padding: "8px 0"
            }}
          >
            {Object.keys(MONTH_CONFIG).map((m) => {
              const isSelected = m === activeMonth;
              return (
                <div
                  key={m}
                  style={{
                    padding: "8px 22px",
                    fontSize: 23,
                    fontWeight: isSelected ? 800 : 500,
                    backgroundColor: isSelected ? "#DBEAFE" : "transparent",
                    color: isSelected ? "#1D4ED8" : "#1F2937"
                  }}
                >
                  {m}
                </div>
              );
            })}
          </div>
        ) : null}

        {stage === "format-custom" ? (
          <div
            style={{
              position: "absolute",
              top: 120,
              left: 110,
              right: 110,
              backgroundColor: "#FFFFFF",
              border: "3px solid #64748B",
              borderRadius: 16,
              boxShadow: "0 24px 48px rgba(0,0,0,0.32)",
              padding: 28,
              zIndex: 25
            }}
          >
            <div
              style={{
                fontSize: 24,
                fontWeight: 800,
                color: "#0F172A",
                borderBottom: "2px solid #E2E8F0",
                paddingBottom: 12,
                marginBottom: 18
              }}
            >
              Format Cells — Number → Custom
            </div>
            <div style={{ display: "flex", gap: 24 }}>
              <div
                style={{
                  width: 220,
                  border: "1px solid #CBD5E1",
                  borderRadius: 8,
                  padding: 10,
                  fontSize: 21
                }}
              >
                <div style={{ padding: "6px 10px", color: "#64748B" }}>General</div>
                <div style={{ padding: "6px 10px", color: "#64748B" }}>Number</div>
                <div style={{ padding: "6px 10px", color: "#64748B" }}>Date</div>
                <div
                  style={{
                    padding: "8px 10px",
                    backgroundColor: "#1D4ED8",
                    color: "#FFFFFF",
                    fontWeight: 800,
                    borderRadius: 6
                  }}
                >
                  Custom
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Type:</div>
                <div
                  style={{
                    border: "3px solid #107C41",
                    borderRadius: 8,
                    padding: "12px 18px",
                    fontSize: 32,
                    fontFamily: "Consolas, monospace",
                    fontWeight: 900,
                    color: "#107C41",
                    backgroundColor: "#F0FDF4"
                  }}
                >
                  d
                </div>
                <div style={{ fontSize: 19, color: "#475569", marginTop: 12 }}>
                  Sample: <strong>1</strong> (Menampilkan tanggalnya saja)
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div
        style={{
          height: 64,
          backgroundColor: "#F3F4F6",
          borderTop: "2px solid #D1D5DB",
          display: "flex",
          alignItems: "center",
          padding: "0 28px",
          gap: 24
        }}
      >
        <div
          style={{
            backgroundColor: "#FFFFFF",
            color: "#107C41",
            fontWeight: 800,
            fontSize: 22,
            padding: "10px 26px",
            borderBottom: "4px solid #107C41",
            borderRadius: "6px 6px 0 0"
          }}
        >
          Kalender
        </div>
        <div style={{ fontSize: 26, color: "#6B7280", fontWeight: 700 }}>+</div>
      </div>

      <ReferenceSubtitleOverlay
        stepBadge={scene.stepBadge}
        subtitle={scene.subtitle}
        highlightWords={scene.highlightWords}
        formulaCard={state.formulaCard}
      />
    </AbsoluteFill>
  );
};

// ============================================================================
// CLAUDE-STYLE ADAPTIVE MOTION EXPLAINER (8-PRINCIPLE PHYSICS ENGINE)
// ============================================================================
const GenericMotionStage: React.FC<{ scene: SceneItem; theme: string }> = ({ scene, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titlePhys = useMotionPhysics(frame, fps, 0);
  const badgePhys = useMotionPhysics(frame, fps, 4); // Follow-through badge

  const palette =
    theme === "industrial-carbon"
      ? { bg: "#0F172A", fg: "#F8FAFC", card: "rgba(30, 41, 59, 0.92)", accent: "#F59E0B", sub: "#94A3B8" }
      : theme === "claude-blueprint"
      ? { bg: "#0B1120", fg: "#F1F5F9", card: "rgba(15, 23, 42, 0.94)", accent: "#38BDF8", sub: "#94A3B8" }
      : theme === "islamic-emerald"
      ? { bg: "#064E3B", fg: "#ECFDF5", card: "rgba(6, 95, 70, 0.9)", accent: "#FACC15", sub: "#A7F3D0" }
      : { bg: "#FAF8F5", fg: "#1E293B", card: "#FFFFFF", accent: "#D97706", sub: "#64748B" };

  const layout = scene.layoutType || "step-list";
  const bullets = scene.bullets || [];
  const spriteIcons = ["◆", "▶", "✦", "●"];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.bg,
        color: palette.fg,
        padding: "92px 54px 360px 54px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        fontFamily: "'Segoe UI', Roboto, sans-serif",
        overflow: "hidden"
      }}
    >
      {/* Floating Background Grid */}
      <div
        style={{
          position: "absolute",
          inset: -20,
          backgroundImage: `radial-gradient(${palette.accent}24 2px, transparent 2px)`,
          backgroundSize: "40px 40px",
          opacity: 0.55,
          transform: `translateY(${titlePhys.floatY * 0.8}px)`
        }}
      />

      {scene.imageUrl ? (
        <Img
          src={scene.imageUrl}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.22,
            transform: `scale(${interpolate(frame, [0, scene.durationInFrames], [1, 1.09], {
              easing: Easing.inOut(Easing.ease)
            })})`
          }}
        />
      ) : null}

      <div style={{ zIndex: 2 }}>
        {/* Step Badge dengan Squash & Stretch + Follow-through */}
        {scene.stepBadge ? (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              backgroundColor: palette.accent,
              color: "#0F172A",
              fontSize: 24,
              fontWeight: 900,
              padding: "8px 22px",
              borderRadius: 12,
              marginBottom: 22,
              letterSpacing: 1,
              transform: `translateY(${interpolate(
                badgePhys.followThrough,
                [0, 1],
                [-20, 0]
              )}px) scaleX(${badgePhys.squashStretchX}) scaleY(${badgePhys.squashStretchY})`,
              opacity: badgePhys.easeProgress
            }}
          >
            <span>{spriteIcons[badgePhys.spriteIndex]}</span>
            <span>{scene.stepBadge}</span>
          </div>
        ) : null}

        {/* Judul dengan Easing + Motion Trail */}
        <div style={{ position: "relative" }}>
          {titlePhys.trailOpacity > 0.01 ? (
            <h1
              style={{
                position: "absolute",
                inset: 0,
                fontSize: layout === "hero" ? 68 : 56,
                fontWeight: 900,
                lineHeight: 1.18,
                color: palette.accent,
                opacity: titlePhys.trailOpacity,
                transform: `translateX(${titlePhys.trailOffset}px)`
              }}
            >
              {scene.title}
            </h1>
          ) : null}

          <h1
            style={{
              fontSize: layout === "hero" ? 68 : 56,
              fontWeight: 900,
              lineHeight: 1.18,
              marginBottom: 30,
              transform: `translateX(${interpolate(titlePhys.easeProgress, [0, 1], [36, 0])}px)`,
              opacity: titlePhys.easeProgress
            }}
          >
            {scene.title}
          </h1>
        </div>

        {/* Code Snippet dengan Floating */}
        {scene.codeSnippet ? (
          <div
            style={{
              backgroundColor: "#1E293B",
              color: "#38BDF8",
              padding: 30,
              borderRadius: 20,
              fontFamily: "Consolas, monospace",
              fontSize: 30,
              marginBottom: 28,
              border: "2px solid #334155",
              whiteSpace: "pre-wrap",
              transform: `translateY(${titlePhys.floatY * 0.6}px) scale(${interpolate(
                titlePhys.springPop,
                [0, 1],
                [0.94, 1]
              )})`
            }}
          >
            {scene.codeSnippet}
          </div>
        ) : null}

        {/* LAYOUT: STATS CARDS (Stagger + Squash & Stretch + Floating) */}
        {layout === "stats" && bullets.length > 0 ? (
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 22 }}>
            {bullets.map((b, i) => {
              const itemPhys = useMotionPhysics(frame, fps, 6 + i * 6);
              const [metric, desc] = b.includes("|") ? b.split("|").map((x) => x.trim()) : [b, ""];
              return (
                <div
                  key={i}
                  style={{
                    backgroundColor: palette.card,
                    padding: "26px 34px",
                    borderRadius: 24,
                    borderTop: `8px solid ${palette.accent}`,
                    boxShadow: "0 14px 30px rgba(0,0,0,0.16)",
                    opacity: itemPhys.easeProgress,
                    transform: `translateY(${
                      interpolate(itemPhys.springPop, [0, 1], [36, 0]) + itemPhys.floatY * 0.4
                    }px) scaleX(${itemPhys.squashStretchX}) scaleY(${itemPhys.squashStretchY})`
                  }}
                >
                  <div style={{ fontSize: 54, fontWeight: 900, color: palette.accent }}>
                    {metric}
                  </div>
                  {desc ? (
                    <div style={{ fontSize: 30, fontWeight: 600, color: palette.fg, marginTop: 6 }}>
                      {desc}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : null}

        {/* LAYOUT: COMPARISON (Stagger + Motion Trail) */}
        {layout === "comparison" && bullets.length >= 2 ? (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {bullets.slice(0, 2).map((b, i) => {
              const itemPhys = useMotionPhysics(frame, fps, 6 + i * 7);
              const [head, body] = b.includes("|") ? b.split("|").map((x) => x.trim()) : [`Opsi ${i + 1}`, b];
              const isRight = i === 1;
              return (
                <div
                  key={i}
                  style={{
                    backgroundColor: palette.card,
                    padding: "28px 24px",
                    borderRadius: 22,
                    borderTop: `8px solid ${isRight ? "#22C55E" : "#EF4444"}`,
                    boxShadow: "0 14px 28px rgba(0,0,0,0.16)",
                    opacity: itemPhys.easeProgress,
                    transform: `translateX(${interpolate(
                      itemPhys.springPop,
                      [0, 1],
                      [isRight ? 40 : -40, 0]
                    )}px) translateY(${itemPhys.floatY * 0.35}px)`
                  }}
                >
                  <div
                    style={{
                      fontSize: 28,
                      fontWeight: 900,
                      color: isRight ? "#22C55E" : "#EF4444",
                      marginBottom: 14
                    }}
                  >
                    {head}
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 600, lineHeight: 1.35 }}>{body}</div>
                </div>
              );
            })}
          </div>
        ) : null}

        {/* LAYOUT: TIMELINE / STEP-LIST / HERO / QUOTE (Stagger + Motion Trail + Sprite) */}
        {layout !== "stats" && layout !== "comparison" && bullets.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {bullets.map((b, i) => {
              const itemPhys = useMotionPhysics(frame, fps, 5 + i * 5);
              return (
                <div key={i} style={{ position: "relative" }}>
                  {/* Motion Trail Ghost */}
                  {itemPhys.trailOpacity > 0.01 ? (
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        backgroundColor: palette.accent,
                        borderRadius: 20,
                        opacity: itemPhys.trailOpacity,
                        transform: `translateX(${itemPhys.trailOffset}px)`
                      }}
                    />
                  ) : null}

                  <div
                    style={{
                      backgroundColor: palette.card,
                      padding: "24px 30px",
                      borderRadius: 20,
                      fontSize: 33,
                      fontWeight: 700,
                      borderLeft: `10px solid ${palette.accent}`,
                      boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
                      display: "flex",
                      alignItems: "center",
                      gap: 18,
                      opacity: itemPhys.easeProgress,
                      transform: `translateX(${interpolate(
                        itemPhys.springPop,
                        [0, 1],
                        [42, 0]
                      )}px) translateY(${itemPhys.floatY * 0.3}px)`
                    }}
                  >
                    {layout === "timeline" ? (
                      <span
                        style={{
                          minWidth: 46,
                          height: 46,
                          borderRadius: "50%",
                          backgroundColor: palette.accent,
                          color: "#0F172A",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 24,
                          fontWeight: 900,
                          transform: `scaleX(${itemPhys.squashStretchX}) scaleY(${itemPhys.squashStretchY})`
                        }}
                      >
                        {i + 1}
                      </span>
                    ) : (
                      <span style={{ color: palette.accent, fontSize: 24 }}>
                        {spriteIcons[(itemPhys.spriteIndex + i) % spriteIcons.length]}
                      </span>
                    )}
                    <span>{b}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>

      <ReferenceSubtitleOverlay
        subtitle={scene.subtitle}
        highlightWords={scene.highlightWords}
      />
    </AbsoluteFill>
  );
};

export const DynamicMotionVideo: React.FC<DynamicMotionVideoProps> = (props) => {
  const scenes = Array.isArray(props.scenes) ? props.scenes : [];
  const theme = props.theme || "claude-blueprint";
  const audioFile = (props.audioFile || "").trim();

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1120" }}>
      {audioFile ? <Audio src={staticFile(audioFile)} /> : null}

      {scenes.map((scene, idx) => {
        const from = Math.max(0, Math.round(scene.startFrame || 0));
        const duration = Math.max(15, Math.round(scene.durationInFrames || 60));

        return (
          <Sequence key={scene.id || idx} from={from} durationInFrames={duration}>
            {scene.layoutType === "excel-grid" || theme === "excel-light" ? (
              <ExcelGridStage scene={scene} />
            ) : (
              <GenericMotionStage scene={scene} theme={theme} />
            )}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

export default DynamicMotionVideo;
