import React from "react";
import {
  AbsoluteFill,
  Audio,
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
  stage:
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
  activeMonth?: string;
  activeCell?: string;
  formulaBar?: string;
  formulaCard?: string;
}

export interface SceneItem {
  id: number;
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
  layoutType: string;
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

export interface VideoMateriProps {
  title?: string;
  theme?: string;
  fps?: number;
  width?: number;
  height?: number;
  durationInFrames?: number;
  audioFile?: string;
  scenes?: SceneItem[];
}

const MONTH_CONFIG: Record<
  string,
  {
    num: string;
    dateStr: string;
    startOffset: number; // 0 = Mon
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

  const pop = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 160 }
  });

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
              display: "inline-block"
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
        bottom: 185,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        zIndex: 30,
        transform: `scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
        opacity: interpolate(pop, [0, 1], [0, 1])
      }}
    >
      {/* Kartu Rumus Putih di Atas Subtitle (seperti video contoh) */}
      {formulaCard ? (
        <div
          style={{
            width: "100%",
            backgroundColor: "#FFFFFF",
            border: "4px solid #107C41",
            borderRadius: 24,
            padding: "26px 32px 22px 32px",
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
              borderRadius: 10,
              letterSpacing: 1
            }}
          >
            {stepBadge && stepBadge.includes("RULE") ? "RUMUS RULE" : "RUMUS"}
          </div>
          <div
            style={{
              fontFamily: "Consolas, 'Courier New', monospace",
              fontSize: 34,
              fontWeight: 800,
              color: "#0F5132",
              wordBreak: "break-word"
            }}
          >
            {formulaCard}
          </div>
        </div>
      ) : null}

      {/* Badge Langkah Kuning di Atas Kapsul Hijau */}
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
            boxShadow: "0 4px 12px rgba(0,0,0,0.12)"
          }}
        >
          {stepBadge}
        </div>
      ) : null}

      {/* Kapsul Subtitle Hijau Tua Khas Tutorial Excel */}
      {subtitle ? (
        <div
          style={{
            backgroundColor: "#0E6B3A",
            color: "#FFFFFF",
            fontSize: 40,
            fontWeight: 800,
            lineHeight: 1.38,
            textAlign: "center",
            padding: "28px 36px",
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

const ExcelGridStage: React.FC<{ scene: SceneItem }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const state: ExcelState = scene.excelState || {
    stage: "calendar-dates",
    activeMonth: "September",
    activeCell: "B4:H9",
    formulaBar: "=SEQUENCE(6;7;D11-WEEKDAY(D11;2)+1)"
  };

  const stage = state.stage;
  const availableMonths = ["May", "February", "August", "December", "March"];
  const cycleIndex = Math.floor(frame / 28) % availableMonths.length;

  const activeMonth =
    stage === "dropdown-demo" || stage === "dimmed-final"
      ? state.activeMonth || availableMonths[cycleIndex]
      : state.activeMonth || "September";

  const { cfg, cells } = buildCalendarMatrix(activeMonth);
  const cols = ["A", "B", "C", "D", "E", "F", "G", "H"];
  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // Animasi ketikan rumus bertahap
  const rawFormula = state.formulaBar || "";
  const typedLen = Math.min(
    rawFormula.length,
    Math.max(3, Math.floor((frame / Math.max(1, scene.durationInFrames * 0.65)) * rawFormula.length))
  );
  const animatedFormula =
    stage === "formula-datevalue" || stage === "formula-sequence"
      ? rawFormula.slice(0, typedLen)
      : rawFormula;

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
      {/* Top Excel Ribbon Bar */}
      <div
        style={{
          height: 120,
          backgroundColor: "#F3F4F6",
          borderBottom: "2px solid #D1D5DB",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "14px 24px"
        }}
      >
        <div style={{ display: "flex", gap: 28, fontSize: 23, fontWeight: 600, color: "#374151" }}>
          <span style={{ color: "#107C41", fontWeight: 800 }}>File</span>
          <span style={{ borderBottom: "4px solid #107C41", paddingBottom: 4, color: "#111827" }}>
            Home
          </span>
          <span>Insert</span>
          <span>Page Layout</span>
          <span>Formulas</span>
          <span>Data</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 22, color: "#4B5563" }}>
          <div
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #D1D5DB",
              borderRadius: 6,
              padding: "4px 16px",
              width: 210
            }}
          >
            Aptos Narrow
          </div>
          <div
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #D1D5DB",
              borderRadius: 6,
              padding: "4px 14px"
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
              fontSize: 20
            }}
          >
            Conditional Formatting ▾
          </span>
        </div>
      </div>

      {/* Name Box & Formula Bar (fx) */}
      <div
        style={{
          height: 68,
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
            width: 130,
            height: 46,
            border: "1px solid #D1D5DB",
            borderRadius: 6,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 24,
            fontWeight: 700,
            color: "#111827"
          }}
        >
          {state.activeCell || "D1"}
        </div>
        <div
          style={{
            fontSize: 26,
            fontStyle: "italic",
            fontWeight: 700,
            color: "#107C41",
            padding: "0 8px"
          }}
        >
          fx
        </div>
        <div
          style={{
            flex: 1,
            height: 46,
            border: "1px solid #D1D5DB",
            borderRadius: 6,
            display: "flex",
            alignItems: "center",
            padding: "0 16px",
            fontFamily: "Consolas, monospace",
            fontSize: 24,
            color: "#111827",
            backgroundColor: "#FAFAFA",
            overflow: "hidden",
            whiteSpace: "nowrap"
          }}
        >
          {animatedFormula || activeMonth}
        </div>
      </div>

      {/* Excel Column Headers (A - H) */}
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

      {/* Spreadsheet Rows (1 - 15) */}
      <div style={{ position: "relative", flex: 1 }}>
        {/* Row 1: Header Tahun (B1:C1) & Bulan (D1:H1) */}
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
          {/* B1:C1 Tahun */}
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
          {/* D1:H1 Bulan */}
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
              border:
                state.activeCell === "D1" ? "4px solid #107C41" : "2px solid #1E3A5F",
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

        {/* Row 2: Spacer */}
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

        {/* Row 3: Header Hari (Mon - Sun) */}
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

        {/* Rows 4 - 9: Grid Kalender 6 Minggu x 7 Hari (B4:H9) */}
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

        {/* Row 10: Spacer */}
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

        {/* Row 11: Tanggal 1 (D11:E11) */}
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
          {/* B11:C11 Label "Tanggal 1:" */}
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
          {/* D11:E11 Hasil Tanggal 1 */}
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
          <div style={{ borderRight: "1px solid #E5E7EB" }} />
          <div style={{ borderRight: "1px solid #E5E7EB" }} />
          <div style={{ borderRight: "1px solid #E5E7EB" }} />
        </div>

        {/* Dropdown Menu Bulan (Muncul saat stage dropdown-demo) */}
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

        {/* Modal Format Cells Custom (Muncul saat stage format-custom) */}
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

      {/* Bottom Excel Sheet Tab Bar */}
      <div
        style={{
          height: 68,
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
            fontSize: 23,
            padding: "10px 26px",
            borderBottom: "4px solid #107C41",
            borderRadius: "6px 6px 0 0"
          }}
        >
          Kalender
        </div>
        <div style={{ fontSize: 28, color: "#6B7280", fontWeight: 700 }}>+</div>
      </div>

      {/* Overlay Kartu Rumus & Subtitle Kapsul Hijau-Kuning */}
      <ReferenceSubtitleOverlay
        stepBadge={scene.stepBadge}
        subtitle={scene.subtitle}
        highlightWords={scene.highlightWords}
        formulaCard={state.formulaCard}
      />
    </AbsoluteFill>
  );
};

const GenericMotionStage: React.FC<{ scene: SceneItem; theme: string }> = ({ scene, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120 }
  });

  const isDark = theme === "industrial-carbon" || theme === "claude-blueprint";
  const bg = isDark ? "#0F172A" : "#FAF8F5";
  const fg = isDark ? "#F8FAFC" : "#1E293B";
  const accent =
    theme === "islamic-emerald"
      ? "#059669"
      : theme === "claude-blueprint"
      ? "#38BDF8"
      : "#D97706";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bg,
        color: fg,
        padding: "110px 64px 260px 64px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        fontFamily: "'Segoe UI', Roboto, sans-serif"
      }}
    >
      {scene.imageUrl ? (
        <Img
          src={scene.imageUrl}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.2
          }}
        />
      ) : null}

      <div
        style={{
          zIndex: 2,
          transform: `translateY(${interpolate(enter, [0, 1], [36, 0])}px)`,
          opacity: interpolate(enter, [0, 1], [0, 1])
        }}
      >
        {scene.stepBadge ? (
          <div
            style={{
              display: "inline-block",
              backgroundColor: accent,
              color: "#FFFFFF",
              fontSize: 26,
              fontWeight: 800,
              padding: "8px 22px",
              borderRadius: 12,
              marginBottom: 24
            }}
          >
            {scene.stepBadge}
          </div>
        ) : null}

        <h1
          style={{
            fontSize: 62,
            fontWeight: 900,
            lineHeight: 1.2,
            marginBottom: 32
          }}
        >
          {scene.title}
        </h1>

        {scene.codeSnippet ? (
          <div
            style={{
              backgroundColor: "#1E293B",
              color: "#38BDF8",
              padding: 32,
              borderRadius: 20,
              fontFamily: "Consolas, monospace",
              fontSize: 32,
              marginBottom: 28,
              border: "2px solid #334155"
            }}
          >
            {scene.codeSnippet}
          </div>
        ) : null}

        {scene.bullets && scene.bullets.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {scene.bullets.map((b, i) => (
              <div
                key={i}
                style={{
                  backgroundColor: isDark ? "rgba(30,41,59,0.85)" : "#FFFFFF",
                  padding: "24px 30px",
                  borderRadius: 20,
                  fontSize: 34,
                  fontWeight: 700,
                  borderLeft: `10px solid ${accent}`,
                  boxShadow: "0 10px 25px rgba(0,0,0,0.08)"
                }}
              >
                {b}
              </div>
            ))}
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

export const DynamicMotionVideo: React.FC<VideoMateriProps> = (props) => {
  const scenes = Array.isArray(props.scenes) ? props.scenes : [];
  const theme = props.theme || "excel-light";
  const audioFile = (props.audioFile || "").trim();

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFFFFF" }}>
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
