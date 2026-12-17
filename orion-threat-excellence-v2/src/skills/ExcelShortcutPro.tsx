import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export interface ExcelProSceneProps {
  skillId?: string;
  badge?: string;
  title?: string;
  highlightPill?: string;
  caption?: string;
  windowTitle?: string;
  activeCell?: string;
  formula?: string;
  shortcutKeys?: string[];
  platformLabel?: string;
  headers?: string[];
  rows?: string[][];
  demoMode?: "sum" | "scroll-select" | "flash-fill" | "filter-dropdown" | "today-date" | "preview";
  ctaPrimary?: string;
  handle?: string;
  recapItems?: Array<{ keys: string; label: string }>;
}

const FONT = "'Inter', system-ui, -apple-system, sans-serif";
const LIME = "#bef264";
const BG_TOP = "#0f3d28";
const BG_BOTTOM = "#071a11";

const EmeraldBackdrop: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(circle at 50% 35%, ${BG_TOP} 0%, ${BG_BOTTOM} 82%)`,
      fontFamily: FONT,
      overflow: "hidden",
    }}
  >
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.06 }}>
      <defs>
        <pattern id="proGrid" width={84} height={84} patternUnits="userSpaceOnUse">
          <path d="M 84 0 L 0 0 0 84" fill="none" stroke="#ffffff" strokeWidth={1.5} />
        </pattern>
      </defs>
      <rect width={1080} height={1920} fill="url(#proGrid)" />
    </svg>
    {children}
  </AbsoluteFill>
);

const LimePill: React.FC<{ text: string; size?: number; style?: React.CSSProperties }> = ({
  text,
  size = 44,
  style,
}) => (
  <div
    style={{
      display: "inline-block",
      backgroundColor: LIME,
      color: "#052e16",
      fontWeight: 900,
      fontSize: size,
      padding: "14px 36px",
      borderRadius: 22,
      boxShadow: "0 12px 30px rgba(190,242,100,0.28)",
      ...style,
    }}
  >
    {text}
  </div>
);

const ShortcutDock: React.FC<{ keys: string[]; platform?: string }> = ({
  keys,
  platform = "Windows",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - 6, fps, config: { damping: 14, stiffness: 150 } });

  if (!keys.length) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 185,
        left: 72,
        right: 72,
        backgroundColor: "rgba(9, 14, 12, 0.92)",
        borderRadius: 34,
        border: "2px solid rgba(255,255,255,0.12)",
        padding: "34px 28px 26px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
        transform: `translateY(${interpolate(pop, [0, 1], [60, 0])}px) scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
        opacity: pop,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        {keys.map((k, idx) => (
          <React.Fragment key={idx}>
            <div
              style={{
                backgroundColor: "#f8fafc",
                color: "#0f172a",
                fontSize: 52,
                fontWeight: 900,
                padding: "20px 38px",
                borderRadius: 22,
                borderBottom: "10px solid #cbd5e1",
                minWidth: 112,
                textAlign: "center",
              }}
            >
              {k}
            </div>
            {idx < keys.length - 1 && (
              <span style={{ color: LIME, fontSize: 48, fontWeight: 900 }}>+</span>
            )}
          </React.Fragment>
        ))}
      </div>
      <div
        style={{
          alignSelf: "flex-start",
          marginTop: 18,
          marginLeft: 12,
          color: "#94a3b8",
          fontSize: 22,
          fontWeight: 700,
        }}
      >
        {platform}
      </div>
    </div>
  );
};

// 1. HOOK SCENE (Judul + Pil Limau + Preview Card)
export const ExcelHookScene: React.FC<ExcelProSceneProps> = ({
  title = "EXCEL BISA",
  highlightPill = "NGETIK SENDIRI?!",
  caption = "cukup satu tombol",
  rows = [["Andi"], ["Budi"], ["Citra"], ["Dewi"]],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });

  return (
    <EmeraldBackdrop>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 64px",
          gap: 32,
        }}
      >
        <div
          style={{
            color: "#ffffff",
            fontSize: 88,
            fontWeight: 900,
            letterSpacing: -1,
            textAlign: "center",
            transform: `translateY(${interpolate(enter, [0, 1], [-30, 0])}px)`,
            opacity: enter,
          }}
        >
          {title}
        </div>
        <LimePill
          text={highlightPill}
          size={62}
          style={{ transform: `scale(${interpolate(enter, [0, 1], [0.8, 1])})` }}
        />

        <div
          style={{
            marginTop: 32,
            width: 680,
            backgroundColor: "#ffffff",
            borderRadius: 28,
            padding: "32px 40px",
            boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
            opacity: enter,
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 800, color: "#0f172a", marginBottom: 18 }}>
            Nama Depan
          </div>
          {rows.slice(0, 4).map((r, i) => {
            const p = spring({ frame: frame - (10 + i * 5), fps, config: { damping: 15 } });
            return (
              <div
                key={i}
                style={{
                  fontSize: 34,
                  fontWeight: 700,
                  color: "#1e293b",
                  padding: "14px 0",
                  borderTop: "2px solid #e2e8f0",
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [-24, 0])}px)`,
                }}
              >
                {r[0]}
              </div>
            );
          })}
        </div>

        <div style={{ color: "#e2e8f0", fontSize: 42, fontWeight: 800, marginTop: 18 }}>
          {caption}
        </div>
      </div>
    </EmeraldBackdrop>
  );
};

// 2. FLOATING MACOS EXCEL WINDOW + SHORTCUT DOCK
export const ExcelShortcutStage: React.FC<ExcelProSceneProps> = ({
  badge = "CARA 01",
  windowTitle = "Laporan Kantor - Excel",
  activeCell = "B7",
  formula = "=SUM(B2:B6)",
  caption = "tanpa ngetik rumus!",
  shortcutKeys = ["Alt", "="],
  platformLabel = "Windows",
  headers = ["Bulan", "Penjualan"],
  rows = [
    ["Jan", "120"],
    ["Feb", "85"],
    ["Mar", "150"],
    ["Apr", "95"],
    ["Mei", "110"],
    ["Total", "560"],
  ],
  demoMode = "sum",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const winEnter = spring({ frame, fps, config: { damping: 15, stiffness: 120 } });
  const highlightOn = frame > fps * 1.1;

  return (
    <EmeraldBackdrop>
      {/* Badge Atas */}
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center" }}>
        <LimePill text={badge} size={32} style={{ padding: "10px 28px", borderRadius: 999 }} />
      </div>

      {/* Floating macOS Excel Window */}
      <div
        style={{
          position: "absolute",
          top: 265,
          left: 56,
          right: 56,
          height: 980,
          backgroundColor: "#ffffff",
          borderRadius: 28,
          overflow: "hidden",
          boxShadow: "0 40px 100px rgba(0,0,0,0.55)",
          transform: `scale(${interpolate(winEnter, [0, 1], [0.92, 1])})`,
          opacity: winEnter,
        }}
      >
        {/* Title Bar */}
        <div
          style={{
            height: 64,
            backgroundColor: "#14532d",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 24px",
            color: "#ffffff",
          }}
        >
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ width: 18, height: 18, borderRadius: 999, backgroundColor: "#ef4444" }} />
            <div style={{ width: 18, height: 18, borderRadius: 999, backgroundColor: "#f59e0b" }} />
            <div style={{ width: 18, height: 18, borderRadius: 999, backgroundColor: "#22c55e" }} />
          </div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>{windowTitle}</div>
          <div style={{ width: 70 }} />
        </div>

        {/* Menu Tabs */}
        <div
          style={{
            height: 58,
            backgroundColor: "#f1f5f9",
            display: "flex",
            alignItems: "center",
            gap: 32,
            padding: "0 28px",
            fontSize: 22,
            fontWeight: 700,
            color: "#475569",
            borderBottom: "2px solid #cbd5e1",
          }}
        >
          <span>File</span>
          <span style={{ color: "#15803d", borderBottom: "4px solid #15803d", paddingBottom: 6 }}>
            Home
          </span>
          <span>Insert</span>
          <span>Data</span>
          <span>View</span>
        </div>

        {/* Formula Bar */}
        <div
          style={{
            height: 62,
            backgroundColor: "#ffffff",
            borderBottom: "2px solid #cbd5e1",
            display: "flex",
            alignItems: "center",
            padding: "0 20px",
            gap: 16,
          }}
        >
          <div
            style={{
              minWidth: 96,
              padding: "6px 14px",
              borderRadius: 8,
              border: "2px solid #15803d",
              fontSize: 22,
              fontWeight: 800,
              color: "#15803d",
              textAlign: "center",
            }}
          >
            {activeCell}
          </div>
          <div style={{ fontSize: 24, fontStyle: "italic", fontWeight: 800, color: "#15803d" }}>
            fx
          </div>
          <div style={{ fontSize: 24, fontFamily: "Consolas, monospace", fontWeight: 700, color: "#0f172a" }}>
            {highlightOn ? formula : ""}
          </div>
        </div>

        {/* Grid Header */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "64px 1fr 1fr",
            height: 62,
            backgroundColor: "#f8fafc",
            borderBottom: "2px solid #cbd5e1",
            fontSize: 26,
            fontWeight: 800,
            color: "#0f172a",
            alignItems: "center",
          }}
        >
          <div style={{ textAlign: "center", color: "#64748b" }}>1</div>
          {headers.slice(0, 2).map((h, i) => (
            <div
              key={i}
              style={{
                padding: "0 20px",
                borderLeft: "1px solid #cbd5e1",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span>{h}</span>
              {demoMode === "filter-dropdown" && highlightOn && (
                <span style={{ fontSize: 18, color: "#15803d" }}>▼</span>
              )}
            </div>
          ))}
        </div>

        {/* Grid Rows */}
        {rows.slice(0, 8).map((row, rIdx) => {
          const isLast = rIdx === rows.length - 1;
          const isActiveRow = demoMode === "sum" && isLast && highlightOn;
          const flashFillVisible = demoMode !== "flash-fill" || rIdx === 0 || highlightOn;
          return (
            <div
              key={rIdx}
              style={{
                display: "grid",
                gridTemplateColumns: "64px 1fr 1fr",
                height: 82,
                borderBottom: "1px solid #e2e8f0",
                alignItems: "center",
                fontSize: 28,
                fontWeight: isLast ? 900 : 600,
                color: "#0f172a",
              }}
            >
              <div style={{ textAlign: "center", fontSize: 22, color: "#64748b", backgroundColor: "#f8fafc", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {rIdx + 2}
              </div>
              <div style={{ padding: "0 20px", borderLeft: "1px solid #e2e8f0", height: "100%", display: "flex", alignItems: "center" }}>
                {row[0]}
              </div>
              <div
                style={{
                  padding: "0 20px",
                  borderLeft: "1px solid #e2e8f0",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  backgroundColor: isActiveRow ? LIME : "transparent",
                  border: isActiveRow ? "4px solid #15803d" : undefined,
                }}
              >
                {flashFillVisible ? row[1] || "" : ""}
              </div>
            </div>
          );
        })}
      </div>

      {/* Caption Pil di Atas Dock */}
      {caption && (
        <div style={{ position: "absolute", bottom: 430, left: 0, right: 0, textAlign: "center" }}>
          <LimePill text={caption} size={36} style={{ padding: "12px 32px" }} />
        </div>
      )}

      {/* Shortcut Keyboard Dock */}
      <ShortcutDock keys={shortcutKeys} platform={platformLabel} />
    </EmeraldBackdrop>
  );
};

// 3. RECAP / OUTRO CARD
export const ExcelRecapScene: React.FC<ExcelProSceneProps> = ({
  recapItems = [
    { keys: "Alt + =", label: "Jumlah otomatis" },
    { keys: "Ctrl+Shift+↓", label: "Blok sampai bawah" },
    { keys: "Ctrl + E", label: "Isi otomatis" },
    { keys: "Ctrl+Shift+L", label: "Filter data" },
    { keys: "Ctrl + ;", label: "Tanggal hari ini" },
  ],
  ctaPrimary = "Simpan video ini",
  handle = "@agus.syarif",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <EmeraldBackdrop>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 68px",
          gap: 32,
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(255,255,255,0.06)",
            border: "2px solid rgba(255,255,255,0.14)",
            borderRadius: 34,
            padding: "46px 38px",
            display: "flex",
            flexDirection: "column",
            gap: 28,
          }}
        >
          {recapItems.map((item, idx) => {
            const p = spring({ frame: frame - idx * 5, fps, config: { damping: 14 } });
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [-24, 0])}px)`,
                }}
              >
                <div
                  style={{
                    backgroundColor: "rgba(190,242,100,0.16)",
                    border: `2px solid ${LIME}`,
                    color: LIME,
                    fontSize: 30,
                    fontWeight: 900,
                    padding: "10px 22px",
                    borderRadius: 16,
                  }}
                >
                  {item.keys}
                </div>
                <div style={{ color: "#f8fafc", fontSize: 36, fontWeight: 700 }}>{item.label}</div>
              </div>
            );
          })}
        </div>

        <LimePill
          text={ctaPrimary}
          size={42}
          style={{ textAlign: "center", padding: "24px 36px", borderRadius: 28 }}
        />

        <div
          style={{
            backgroundColor: "#ffffff",
            color: "#0f172a",
            fontSize: 38,
            fontWeight: 900,
            textAlign: "center",
            padding: "22px 36px",
            borderRadius: 28,
          }}
        >
          + Follow {handle}
        </div>
      </div>
    </EmeraldBackdrop>
  );
};
