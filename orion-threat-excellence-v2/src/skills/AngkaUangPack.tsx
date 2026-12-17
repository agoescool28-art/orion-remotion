import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export interface SkillSceneProps {
  title?: string;
  subtitle?: string;
  items?: Array<{ label: string; value: number | string; color?: string; year?: string; note?: string }>;
  totalLabel?: string;
  totalValue?: string | number;
  highlightColor?: string;
  accentColor?: string;
}

const FONT = "'Inter', system-ui, -apple-system, sans-serif";

const formatRupiah = (n: number) =>
  "Rp" + Math.round(n).toLocaleString("id-ID");

// 1. PEMBAGIAN UANG (Donut Chart)
export const PembagianUangScene: React.FC<SkillSceneProps> = ({
  title = "Uang Rp100 ke mana?",
  subtitle = "Alokasi berdasarkan kategori",
  items = [
    { label: "Bahan Baku", value: 31, color: "#0f766e" },
    { label: "Operasional", value: 28, color: "#2563eb" },
    { label: "Gaji Tim", value: 14, color: "#f59e0b" },
    { label: "Marketing", value: 9, color: "#8b5cf6" },
    { label: "Sewa & Listrik", value: 8, color: "#ec4899" },
    { label: "Laba Bersih", value: 10, color: "#10b981" },
  ],
  totalLabel = "Rp100",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });
  const radius = 210;
  const stroke = 72;
  const circumference = 2 * Math.PI * radius;

  const numericTotal =
    items.reduce((acc, it) => acc + (typeof it.value === "number" ? it.value : Number(it.value) || 0), 0) || 100;

  let cumulative = 0;
  const palette = ["#0f766e", "#2563eb", "#f59e0b", "#8b5cf6", "#ec4899", "#10b981"];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#f8fafc",
        fontFamily: FONT,
        padding: "110px 72px",
        justifyContent: "space-between",
      }}
    >
      <div>
        <div style={{ fontSize: 66, fontWeight: 900, color: "#0f172a", lineHeight: 1.1 }}>
          {title}
        </div>
        <div style={{ fontSize: 34, color: "#64748b", marginTop: 18, fontWeight: 500 }}>
          {subtitle}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", position: "relative" }}>
        <svg width={560} height={560} viewBox="0 0 560 560" style={{ transform: "rotate(-90deg)" }}>
          <circle cx={280} cy={280} r={radius} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
          {items.map((it, idx) => {
            const val = typeof it.value === "number" ? it.value : Number(it.value) || 0;
            const frac = val / numericTotal;
            const segLen = frac * circumference * progress;
            const offset = -(cumulative / numericTotal) * circumference;
            cumulative += val;
            return (
              <circle
                key={idx}
                cx={280}
                cy={280}
                r={radius}
                fill="none"
                stroke={it.color || palette[idx % palette.length]}
                strokeWidth={stroke}
                strokeDasharray={`${segLen} ${circumference}`}
                strokeDashoffset={offset}
              />
            );
          })}
        </svg>
        <div
          style={{
            position: "absolute",
            textAlign: "center",
            transform: `scale(${interpolate(progress, [0, 1], [0.85, 1])})`,
          }}
        >
          <div style={{ fontSize: 82, fontWeight: 900, color: "#0f172a", letterSpacing: -2 }}>
            {totalLabel}
          </div>
          <div style={{ fontSize: 28, color: "#64748b", fontWeight: 600 }}>Total</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
        {items.map((it, idx) => {
          const itemSpring = spring({ frame: frame - idx * 4, fps, config: { damping: 15 } });
          return (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                opacity: itemSpring,
                transform: `translateY(${interpolate(itemSpring, [0, 1], [24, 0])}px)`,
              }}
            >
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 999,
                  backgroundColor: it.color || palette[idx % palette.length],
                  flexShrink: 0,
                }}
              />
              <div>
                <div style={{ fontSize: 34, fontWeight: 800, color: "#0f172a" }}>
                  Rp{it.value}
                </div>
                <div style={{ fontSize: 26, color: "#64748b", fontWeight: 500 }}>
                  {it.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 2. STRUK MODAL
export const StrukModalScene: React.FC<SkillSceneProps> = ({
  title = "TOKO KAMERA CONTOH",
  subtitle = "Modal peralatan konten (ribu rupiah)",
  items = [
    { label: "Kamera", value: "Rp4.800" },
    { label: "Lensa", value: "Rp2.400" },
    { label: "Lampu", value: "Rp1.360" },
    { label: "Mikrofon", value: "Rp500" },
  ],
  totalValue = "Rp9.060",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slideY = spring({ frame, fps, config: { damping: 15, stiffness: 80 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0f172a",
        fontFamily: "'Courier New', Courier, monospace",
        alignItems: "center",
        justifyContent: "center",
        padding: 72,
      }}
    >
      <div
        style={{
          color: "#94a3b8",
          fontFamily: FONT,
          fontSize: 32,
          marginBottom: 44,
          textAlign: "center",
        }}
      >
        {subtitle}
      </div>

      <div
        style={{
          width: 780,
          backgroundColor: "#fefefe",
          borderRadius: 14,
          padding: "64px 56px",
          boxShadow: "0 40px 90px rgba(0,0,0,0.55)",
          transform: `translateY(${interpolate(slideY, [0, 1], [-180, 0])}px)`,
          opacity: slideY,
        }}
      >
        <div style={{ textAlign: "center", fontSize: 44, fontWeight: 900, color: "#111827", marginBottom: 12 }}>
          {title}
        </div>
        <div style={{ borderBottom: "4px dashed #cbd5e1", margin: "28px 0" }} />

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {items.map((it, idx) => {
            const p = spring({ frame: frame - (idx * 6 + 6), fps, config: { damping: 18 } });
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 38,
                  color: "#1f2937",
                  fontWeight: 700,
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [-20, 0])}px)`,
                }}
              >
                <span>{it.label}</span>
                <span>{String(it.value)}</span>
              </div>
            );
          })}
        </div>

        <div style={{ borderBottom: "4px dashed #111827", margin: "40px 0" }} />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontSize: 34, fontWeight: 800, color: "#475569" }}>TOTAL</span>
          <span style={{ fontSize: 64, fontWeight: 900, color: "#0f172a" }}>{totalValue}</span>
        </div>

        <div style={{ marginTop: 44, display: "flex", justifyContent: "center", gap: 6, height: 84 }}>
          {Array.from({ length: 34 }).map((_, i) => (
            <div
              key={i}
              style={{
                width: i % 3 === 0 ? 10 : 5,
                backgroundColor: i % 5 === 0 ? "transparent" : "#111827",
                height: "100%",
              }}
            />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 3. TUMPUKAN UANG (Isometric Stack + Counter)
export const TumpukanUangScene: React.FC<SkillSceneProps> = ({
  subtitle = "Seperti apa uang Rp1 juta",
  totalValue = 1000000,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const targetNum = typeof totalValue === "number" ? totalValue : Number(String(totalValue).replace(/\D/g, "")) || 1000000;
  const layers = 14;
  const currentNum = interpolate(frame, [0, fps * 1.6], [0, targetNum], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#f8fafc",
        fontFamily: FONT,
        alignItems: "center",
        justifyContent: "space-between",
        padding: "130px 64px",
      }}
    >
      <div style={{ position: "relative", width: 520, height: 820, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
        {Array.from({ length: layers }).map((_, i) => {
          const p = spring({ frame: frame - i * 2, fps, config: { damping: 14, stiffness: 120 } });
          const bottom = i * 44;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                bottom: bottom + interpolate(p, [0, 1], [120, 0]),
                width: 420,
                height: 62,
                backgroundColor: i % 2 === 0 ? "#86efac" : "#4ade80",
                border: "4px solid #15803d",
                borderRadius: 12,
                transform: "skewX(-18deg)",
                opacity: p,
                boxShadow: "12px 12px 0 rgba(21,128,61,0.22)",
              }}
            />
          );
        })}
      </div>

      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 38, color: "#64748b", fontWeight: 600, marginBottom: 16 }}>
          {subtitle}
        </div>
        <div style={{ fontSize: 102, fontWeight: 900, color: "#15803d", letterSpacing: -3 }}>
          {formatRupiah(currentNum)}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 4. PERAYAAN ANGKA (Milestone Plaque)
export const PerayaanAngkaScene: React.FC<SkillSceneProps> = ({
  title = "PENGIKUT",
  totalValue = 100000,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({ frame, fps, config: { damping: 13, stiffness: 100 } });
  const targetNum = typeof totalValue === "number" ? totalValue : Number(String(totalValue).replace(/\D/g, "")) || 100000;
  const displayVal = Math.round(
    interpolate(frame, [0, fps * 1.4], [0, targetNum], { extrapolateRight: "clamp" })
  ).toLocaleString("id-ID");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#020617",
        fontFamily: FONT,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: 720,
          height: 920,
          borderRadius: 42,
          background: "linear-gradient(145deg, #1e293b 0%, #090d16 100%)",
          border: "8px solid #cbd5e1",
          boxShadow: "0 0 120px rgba(255,255,255,0.18), inset 0 0 40px rgba(255,255,255,0.08)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 36,
          transform: `scale(${interpolate(scale, [0, 1], [0.75, 1])})`,
          opacity: scale,
        }}
      >
        <div style={{ fontSize: 120, color: "#f8fafc", textShadow: "0 0 36px rgba(255,255,255,0.6)" }}>
          ★
        </div>
        <div style={{ fontSize: 112, fontWeight: 900, color: "#f8fafc", letterSpacing: -2 }}>
          {displayVal}
        </div>
        <div style={{ fontSize: 38, letterSpacing: 12, color: "#94a3b8", fontWeight: 700, textTransform: "uppercase" }}>
          {title}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 5. GRAFIK PERTUMBUHAN
export const GrafikPertumbuhanScene: React.FC<SkillSceneProps> = ({
  title = "Pengikut",
  totalValue = 100000,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p = interpolate(frame, [0, fps * 1.8], [0, 1], { extrapolateRight: "clamp" });
  const targetNum = typeof totalValue === "number" ? totalValue : Number(String(totalValue).replace(/\D/g, "")) || 100000;
  const shown = Math.round(targetNum * p).toLocaleString("id-ID");

  const pathLength = 1200;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#ffffff",
        fontFamily: FONT,
        padding: "130px 72px",
        justifyContent: "space-between",
      }}
    >
      <div>
        <div style={{ fontSize: 36, color: "#64748b", fontWeight: 600 }}>{title}</div>
        <div style={{ fontSize: 122, fontWeight: 900, color: "#0f172a", letterSpacing: -4, marginTop: 12 }}>
          {shown}
        </div>
      </div>

      <svg width={936} height={760} viewBox="0 0 936 760">
        {[150, 300, 450, 600].map((y) => (
          <line key={y} x1={0} y1={y} x2={936} y2={y} stroke="#e2e8f0" strokeWidth={3} />
        ))}
        <path
          d="M 20 690 C 260 680, 420 660, 560 540 C 700 410, 790 190, 910 60"
          fill="none"
          stroke="#0f172a"
          strokeWidth={14}
          strokeLinecap="round"
          strokeDasharray={pathLength}
          strokeDashoffset={pathLength * (1 - p)}
        />
      </svg>

      <div style={{ height: 40 }} />
    </AbsoluteFill>
  );
};

// 6. LINI MASA (Vertical Timeline)
export const LiniMasaScene: React.FC<SkillSceneProps> = ({
  title = "Dari garasi ke 31 negara",
  items = [
    { year: "2020", label: "Mulai dari garasi rumah", note: "Prototipe pertama dibuat" },
    { year: "2021", label: "500 pesanan pertama", note: "Ludes dalam waktu singkat" },
    { year: "2022", label: "Studio pertama dibuka", note: "Tim berkembang menjadi 6 orang" },
    { year: "2023", label: "Kirim ke seluruh dunia", note: "Tembus pasar ekspor" },
    { year: "2026", label: "Ekspansi regional", note: "Aktif di 31 negara" },
  ],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#f8fafc",
        fontFamily: FONT,
        padding: "110px 68px",
      }}
    >
      <div style={{ fontSize: 64, fontWeight: 900, color: "#0f172a", lineHeight: 1.15, marginBottom: 68 }}>
        {title}
      </div>

      <div style={{ position: "relative", paddingLeft: 130, display: "flex", flexDirection: "column", gap: 38 }}>
        <div
          style={{
            position: "absolute",
            left: 98,
            top: 20,
            bottom: 20,
            width: 6,
            backgroundColor: "#bfdbfe",
            borderRadius: 6,
          }}
        />

        {items.map((it, idx) => {
          const p = spring({ frame: frame - idx * 8, fps, config: { damping: 16 } });
          const isLast = idx === items.length - 1;
          return (
            <div
              key={idx}
              style={{
                position: "relative",
                opacity: p,
                transform: `translateX(${interpolate(p, [0, 1], [40, 0])}px)`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: -130,
                  top: 26,
                  fontSize: 28,
                  fontWeight: 800,
                  color: isLast ? "#2563eb" : "#64748b",
                  width: 82,
                  textAlign: "right",
                }}
              >
                {it.year || `0${idx + 1}`}
              </div>

              <div
                style={{
                  position: "absolute",
                  left: -42,
                  top: 32,
                  width: 26,
                  height: 26,
                  borderRadius: 999,
                  backgroundColor: isLast ? "#2563eb" : "#93c5fd",
                  border: "5px solid #f8fafc",
                }}
              />

              <div
                style={{
                  backgroundColor: isLast ? "#2563eb" : "#ffffff",
                  color: isLast ? "#ffffff" : "#0f172a",
                  borderRadius: 24,
                  padding: "30px 36px",
                  boxShadow: "0 12px 30px rgba(15,23,42,0.06)",
                  border: isLast ? "none" : "2px solid #e2e8f0",
                }}
              >
                <div style={{ fontSize: 36, fontWeight: 800 }}>{it.label}</div>
                {it.note && (
                  <div style={{ fontSize: 26, marginTop: 8, opacity: isLast ? 0.9 : 0.7 }}>
                    {it.note}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
