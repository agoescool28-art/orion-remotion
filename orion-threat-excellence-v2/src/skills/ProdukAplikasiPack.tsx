import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export interface ProdukSceneProps {
  title?: string;
  subtitle?: string;
  badge?: string;
  totalValue?: string | number;
  highlightPhrase?: string;
  items?: Array<{
    label: string;
    value?: number | string;
    note?: string;
    color?: string;
  }>;
}

const FONT = "'Inter', system-ui, -apple-system, sans-serif";

// 1. KARTU HARGA (Pricing / Tier Card Comparison)
export const KartuHargaScene: React.FC<ProdukSceneProps> = ({
  title = "Paket Berlangganan",
  subtitle = "Pilih sesuai kebutuhan tim",
  badge = "PALING POPULER",
  totalValue = "Rp199.000",
  items = [
    { label: "Akses penuh semua fitur" },
    { label: "Export video 1080p tanpa watermark" },
    { label: "Prioritas antrean render otomatis" },
    { label: "Dukungan update template bulanan" },
  ],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #0f172a 0%, #1e293b 100%)",
        fontFamily: FONT,
        alignItems: "center",
        justifyContent: "center",
        padding: "0 72px",
      }}
    >
      <div style={{ textAlign: "center", marginBottom: 42, opacity: pop }}>
        <div style={{ color: "#f8fafc", fontSize: 60, fontWeight: 900 }}>{title}</div>
        <div style={{ color: "#94a3b8", fontSize: 32, marginTop: 10, fontWeight: 600 }}>
          {subtitle}
        </div>
      </div>

      <div
        style={{
          width: "100%",
          backgroundColor: "#ffffff",
          borderRadius: 38,
          padding: "56px 52px",
          border: "5px solid #2563eb",
          boxShadow: "0 36px 90px rgba(37,99,235,0.32)",
          transform: `scale(${interpolate(pop, [0, 1], [0.9, 1])})`,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -26,
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: "#2563eb",
            color: "#ffffff",
            fontSize: 24,
            fontWeight: 900,
            letterSpacing: 2,
            padding: "10px 30px",
            borderRadius: 999,
          }}
        >
          {badge}
        </div>

        <div
          style={{
            textAlign: "center",
            color: "#0f172a",
            fontSize: 78,
            fontWeight: 900,
            marginTop: 18,
            marginBottom: 8,
          }}
        >
          {totalValue}
        </div>
        <div style={{ textAlign: "center", color: "#64748b", fontSize: 28, marginBottom: 42 }}>
          per bulan · bisa berhenti kapan saja
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          {items.slice(0, 5).map((it, idx) => {
            const p = spring({ frame: frame - (idx * 6 + 8), fps, config: { damping: 14 } });
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [-22, 0])}px)`,
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 999,
                    backgroundColor: "#dbeafe",
                    color: "#1d4ed8",
                    fontSize: 26,
                    fontWeight: 900,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  ✓
                </div>
                <div style={{ color: "#1e293b", fontSize: 32, fontWeight: 700 }}>{it.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 2. PRODUK 3D (Isometric Floating Product Box)
export const Produk3DScene: React.FC<ProdukSceneProps> = ({
  title = "Edisi Pro",
  subtitle = "Dirancang untuk performa harian",
  badge = "FITUR UNGGULAN",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 100 } });
  const floatY = Math.sin(frame / 16) * 16;

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 42%, #1e3a8a 0%, #090d16 78%)",
        fontFamily: FONT,
        alignItems: "center",
        justifyContent: "center",
        padding: "0 72px",
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(56,189,248,0.16)",
          border: "2px solid #38bdf8",
          color: "#7dd3fc",
          fontSize: 24,
          fontWeight: 800,
          letterSpacing: 3,
          padding: "10px 28px",
          borderRadius: 999,
          marginBottom: 48,
          opacity: enter,
        }}
      >
        {badge}
      </div>

      {/* Isometric 3D Cube SVG */}
      <svg
        width={520}
        height={520}
        viewBox="0 0 400 400"
        style={{
          transform: `translateY(${floatY}px) scale(${interpolate(enter, [0, 1], [0.8, 1])})`,
          filter: "drop-shadow(0 45px 45px rgba(0,0,0,0.55))",
        }}
      >
        {/* Top Face */}
        <polygon points="200,52 340,128 200,204 60,128" fill="#60a5fa" />
        {/* Left Face */}
        <polygon points="60,128 200,204 200,348 60,272" fill="#2563eb" />
        {/* Right Face */}
        <polygon points="340,128 200,204 200,348 340,272" fill="#1d4ed8" />
        {/* Edge Highlight */}
        <polyline
          points="60,128 200,204 340,128"
          fill="none"
          stroke="#bfdbfe"
          strokeWidth={4}
        />
        <line x1={200} y1={204} x2={200} y2={348} stroke="#93c5fd" strokeWidth={4} />
      </svg>

      <div
        style={{
          color: "#f8fafc",
          fontSize: 72,
          fontWeight: 900,
          textAlign: "center",
          marginTop: 48,
          opacity: enter,
        }}
      >
        {title}
      </div>
      <div
        style={{
          color: "#cbd5e1",
          fontSize: 34,
          fontWeight: 600,
          textAlign: "center",
          marginTop: 14,
          opacity: enter,
        }}
      >
        {subtitle}
      </div>
    </AbsoluteFill>
  );
};

// 3. TAMPILAN APLIKASI (Smartphone Mockup + App Cards)
export const TampilanAplikasiScene: React.FC<ProdukSceneProps> = ({
  title = "Dashboard Aplikasi",
  subtitle = "Pantau semua aktivitas dalam satu layar",
  items = [
    { label: "Total Pesanan", value: "1.284", color: "#2563eb" },
    { label: "Selesai Hari Ini", value: "98%", color: "#10b981" },
    { label: "Waktu Respon", value: "1,2 dtk", color: "#f59e0b" },
  ],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 100 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#f1f5f9",
        fontFamily: FONT,
        alignItems: "center",
        justifyContent: "center",
        padding: "0 64px",
      }}
    >
      <div style={{ textAlign: "center", marginBottom: 42, opacity: enter }}>
        <div style={{ color: "#0f172a", fontSize: 56, fontWeight: 900 }}>{title}</div>
        <div style={{ color: "#475569", fontSize: 30, marginTop: 8, fontWeight: 600 }}>
          {subtitle}
        </div>
      </div>

      {/* Smartphone Frame */}
      <div
        style={{
          width: 660,
          height: 1120,
          backgroundColor: "#0f172a",
          borderRadius: 68,
          padding: 22,
          boxShadow: "0 45px 95px rgba(15,23,42,0.32)",
          transform: `translateY(${interpolate(enter, [0, 1], [90, 0])}px)`,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: "#f8fafc",
            borderRadius: 50,
            padding: "46px 36px",
            display: "flex",
            flexDirection: "column",
            gap: 28,
            overflow: "hidden",
          }}
        >
          {/* Notch */}
          <div
            style={{
              width: 180,
              height: 30,
              backgroundColor: "#0f172a",
              borderRadius: 999,
              alignSelf: "center",
              marginBottom: 14,
            }}
          />

          <div style={{ color: "#0f172a", fontSize: 38, fontWeight: 900 }}>Ringkasan</div>

          {items.slice(0, 4).map((it, idx) => {
            const p = spring({ frame: frame - (idx * 8 + 8), fps, config: { damping: 14 } });
            return (
              <div
                key={idx}
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: 28,
                  padding: "32px 34px",
                  borderLeft: `10px solid ${it.color || "#2563eb"}`,
                  boxShadow: "0 12px 30px rgba(15,23,42,0.06)",
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [32, 0])}px)`,
                }}
              >
                <div style={{ color: "#64748b", fontSize: 26, fontWeight: 700 }}>{it.label}</div>
                <div style={{ color: "#0f172a", fontSize: 54, fontWeight: 900, marginTop: 6 }}>
                  {it.value || "—"}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 4. DEMO LAYAR (Browser / Desktop Window + Action Button)
export const DemoLayarScene: React.FC<ProdukSceneProps> = ({
  title = "alurlayar.app/dashboard",
  subtitle = "Klik satu tombol, laporan langsung jadi",
  badge = "SELESAI ✓",
  items = [
    { label: "Data Penjualan Q4" },
    { label: "Rekap Otomatis PDF" },
    { label: "Kirim ke Tim" },
  ],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 15 } });
  const clicked = frame > fps * 1.1;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0f172a",
        fontFamily: FONT,
        alignItems: "center",
        justifyContent: "center",
        padding: "0 56px",
      }}
    >
      <div
        style={{
          width: "100%",
          backgroundColor: "#ffffff",
          borderRadius: 28,
          overflow: "hidden",
          boxShadow: "0 40px 90px rgba(0,0,0,0.5)",
          transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
        }}
      >
        {/* Browser Header */}
        <div
          style={{
            height: 76,
            backgroundColor: "#e2e8f0",
            display: "flex",
            alignItems: "center",
            padding: "0 28px",
            gap: 14,
          }}
        >
          <div style={{ width: 20, height: 20, borderRadius: 999, backgroundColor: "#ef4444" }} />
          <div style={{ width: 20, height: 20, borderRadius: 999, backgroundColor: "#f59e0b" }} />
          <div style={{ width: 20, height: 20, borderRadius: 999, backgroundColor: "#22c55e" }} />
          <div
            style={{
              flex: 1,
              marginLeft: 18,
              backgroundColor: "#ffffff",
              borderRadius: 12,
              padding: "10px 22px",
              fontSize: 24,
              color: "#475569",
              fontWeight: 700,
            }}
          >
            {title}
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: "54px 48px", display: "flex", flexDirection: "column", gap: 28 }}>
          {items.slice(0, 3).map((it, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: "#f8fafc",
                border: "2px solid #e2e8f0",
                borderRadius: 20,
                padding: "26px 32px",
                fontSize: 32,
                fontWeight: 800,
                color: "#0f172a",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span>{it.label}</span>
              <span style={{ color: clicked ? "#16a34a" : "#94a3b8", fontSize: 30 }}>
                {clicked ? "✓" : "●"}
              </span>
            </div>
          ))}

          <div
            style={{
              marginTop: 22,
              alignSelf: "center",
              backgroundColor: clicked ? "#16a34a" : "#2563eb",
              color: "#ffffff",
              fontSize: 36,
              fontWeight: 900,
              padding: "22px 64px",
              borderRadius: 20,
              transform: `scale(${clicked ? 1.04 : 1})`,
              boxShadow: "0 18px 40px rgba(37,99,235,0.28)",
            }}
          >
            {clicked ? badge : "Proses Sekarang"}
          </div>
        </div>
      </div>

      <div
        style={{
          color: "#e2e8f0",
          fontSize: 36,
          fontWeight: 700,
          textAlign: "center",
          marginTop: 44,
        }}
      >
        {subtitle}
      </div>
    </AbsoluteFill>
  );
};

// 5. PRODUK TERURAI (Exploded Layer Components)
export const ProdukTeruraiScene: React.FC<ProdukSceneProps> = ({
  title = "Komponen Utama",
  items = [
    { label: "Lapisan Atas · Pelindung" },
    { label: "Lapisan Tengah · Mesin Inti" },
    { label: "Lapisan Bawah · Fondasi" },
  ],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const spread = spring({ frame, fps, config: { damping: 14, stiffness: 80 } });
  const colors = ["#38bdf8", "#2563eb", "#1e3a8a"];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0f172a",
        fontFamily: FONT,
        alignItems: "center",
        justifyContent: "center",
        padding: "0 64px",
      }}
    >
      <div
        style={{
          color: "#f8fafc",
          fontSize: 58,
          fontWeight: 900,
          marginBottom: 80,
          textAlign: "center",
        }}
      >
        {title}
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: interpolate(spread, [0, 1], [0, 64]),
          width: "100%",
        }}
      >
        {items.slice(0, 3).map((it, idx) => (
          <div
            key={idx}
            style={{
              width: 780,
              backgroundColor: colors[idx % colors.length],
              borderRadius: 28,
              padding: "42px 44px",
              color: "#ffffff",
              fontSize: 36,
              fontWeight: 900,
              textAlign: "center",
              boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
              transform: `perspective(900px) rotateX(18deg) translateY(${interpolate(
                spread,
                [0, 1],
                [(1 - idx) * 60, 0]
              )}px)`,
            }}
          >
            {it.label}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// 6. BEDAH LAPISAN (Horizontal Cutaway / Stacked Architecture)
export const BedahLapisanScene: React.FC<ProdukSceneProps> = ({
  title = "Struktur Sistem",
  items = [
    { label: "Antarmuka", note: "Mudah dipahami pengguna" },
    { label: "Logika Otomasi", note: "Memproses aturan secara instan" },
    { label: "Basis Data", note: "Menyimpan riwayat dengan aman" },
    { label: "Keamanan", note: "Proteksi berlapis setiap akses" },
  ],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#f8fafc",
        fontFamily: FONT,
        justifyContent: "center",
        padding: "0 68px",
        gap: 32,
      }}
    >
      <div style={{ color: "#0f172a", fontSize: 60, fontWeight: 900, marginBottom: 16 }}>
        {title}
      </div>

      {items.slice(0, 4).map((it, idx) => {
        const p = spring({ frame: frame - idx * 8, fps, config: { damping: 14 } });
        const barColors = ["#0f172a", "#1e3a8a", "#0369a1", "#0f766e"];
        return (
          <div
            key={idx}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 28,
              backgroundColor: "#ffffff",
              borderRadius: 26,
              padding: "30px 36px",
              boxShadow: "0 14px 36px rgba(15,23,42,0.08)",
              opacity: p,
              transform: `translateX(${interpolate(p, [0, 1], [-48, 0])}px)`,
            }}
          >
            <div
              style={{
                width: 82,
                height: 82,
                borderRadius: 20,
                backgroundColor: barColors[idx % barColors.length],
                color: "#ffffff",
                fontSize: 38,
                fontWeight: 900,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              0{idx + 1}
            </div>
            <div>
              <div style={{ color: "#0f172a", fontSize: 38, fontWeight: 900 }}>{it.label}</div>
              {it.note && (
                <div style={{ color: "#475569", fontSize: 28, marginTop: 4, fontWeight: 600 }}>
                  {it.note}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
