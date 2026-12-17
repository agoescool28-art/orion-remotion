import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export interface StickmanSceneProps {
  title?: string;
  subtitle?: string;
  badge?: string;
  statValue?: string;
  statLabel?: string;
  items?: Array<{
    label: string;
    value?: number | string;
    note?: string;
    color?: string;
  }>;
}

const FONT = "'Inter', system-ui, -apple-system, sans-serif";

const StickFigure: React.FC<{
  x: number;
  y: number;
  color?: string;
  scale?: number;
  pose?: "stand" | "sit" | "walk" | "tired";
}> = ({ x, y, color = "#f8fafc", scale = 1, pose = "stand" }) => {
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      stroke={color}
      strokeWidth={10}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <circle cx={0} cy={-95} r={24} fill={color} stroke="none" />
      {pose === "sit" ? (
        <>
          <line x1={0} y1={-70} x2={0} y2={0} />
          <line x1={0} y1={-45} x2={34} y2={-18} />
          <line x1={0} y1={-45} x2={-24} y2={-12} />
          <polyline points="0,0 38,0 44,48" />
          <polyline points="0,0 26,8 30,48" />
        </>
      ) : pose === "tired" ? (
        <>
          <line x1={0} y1={-70} x2={-10} y2={0} />
          <line x1={-4} y1={-45} x2={22} y2={-22} />
          <line x1={-4} y1={-45} x2={-28} y2={-10} />
          <line x1={-10} y1={0} x2={-26} y2={62} />
          <line x1={-10} y1={0} x2={14} y2={62} />
        </>
      ) : pose === "walk" ? (
        <>
          <line x1={0} y1={-70} x2={0} y2={0} />
          <line x1={0} y1={-48} x2={30} y2={-20} />
          <line x1={0} y1={-48} x2={-28} y2={-16} />
          <line x1={0} y1={0} x2={28} y2={62} />
          <line x1={0} y1={0} x2={-26} y2={60} />
        </>
      ) : (
        <>
          <line x1={0} y1={-70} x2={0} y2={0} />
          <line x1={0} y1={-48} x2={32} y2={-20} />
          <line x1={0} y1={-48} x2={-32} y2={-20} />
          <line x1={0} y1={0} x2={-22} y2={64} />
          <line x1={0} y1={0} x2={22} y2={64} />
        </>
      )}
    </g>
  );
};

// 1. SINEMATIK MALAM
export const SinematikMalamScene: React.FC<StickmanSceneProps> = ({
  title = "Di Balik Sunyi",
  subtitle = "Semua perjuangan besar dimulai saat orang lain tertidur",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 80 } });
  const walkX = interpolate(frame, [0, fps * 3], [220, 480], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #020617 0%, #0f172a 65%, #1e293b 100%)",
        fontFamily: FONT,
        overflow: "hidden",
      }}
    >
      {/* Bulan */}
      <div
        style={{
          position: "absolute",
          top: 220,
          right: 170,
          width: 150,
          height: 150,
          borderRadius: 999,
          backgroundColor: "#fef9c3",
          boxShadow: "0 0 80px rgba(254,249,195,0.45)",
          opacity: enter,
        }}
      />

      {/* Siluet Jalan & Lampu */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {/* Tiang Lampu */}
        <line x1={680} y1={720} x2={680} y2={1320} stroke="#475569" strokeWidth={14} />
        <line x1={680} y1={720} x2={590} y2={720} stroke="#475569" strokeWidth={14} />
        <polygon points="590,728 420,1320 760,1320" fill="#fef08a" opacity={0.12} />
        <circle cx={590} cy={728} r={16} fill="#fef08a" />

        {/* Trotoar */}
        <rect x={0} y={1320} width={1080} height={600} fill="#090d16" />
        <line x1={0} y1={1320} x2={1080} y2={1320} stroke="#334155" strokeWidth={6} />

        {/* Stickman berjalan */}
        <StickFigure x={walkX} y={1210} scale={1.7} color="#e2e8f0" pose="walk" />
      </svg>

      <div style={{ position: "absolute", top: 430, left: 72, right: 72, opacity: enter }}>
        <div style={{ color: "#f8fafc", fontSize: 70, fontWeight: 900, lineHeight: 1.15 }}>
          {title}
        </div>
        <div style={{ color: "#94a3b8", fontSize: 34, fontWeight: 600, marginTop: 18, lineHeight: 1.4 }}>
          {subtitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 2. PERUMPAMAAN GELAP
export const PerumpamaanGelapScene: React.FC<StickmanSceneProps> = ({
  title = "Bukan Kurang Waktu",
  subtitle = "Sering kali kita hanya menunda langkah pertama",
  badge = "REFLEKSI",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 100 } });

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 45%, #1f2937 0%, #030712 72%)",
        fontFamily: FONT,
        alignItems: "center",
        justifyContent: "center",
        padding: "0 72px",
      }}
    >
      <div
        style={{
          border: "2px solid #f59e0b",
          color: "#fbbf24",
          fontSize: 24,
          fontWeight: 900,
          letterSpacing: 4,
          padding: "10px 28px",
          borderRadius: 999,
          marginBottom: 42,
          opacity: pop,
        }}
      >
        {badge}
      </div>

      <svg width={460} height={460} viewBox="0 0 460 460" style={{ opacity: pop }}>
        <circle cx={230} cy={230} r={175} fill="#0f172a" stroke="#374151" strokeWidth={4} />
        <StickFigure x={230} y={295} scale={1.55} color="#f8fafc" pose="tired" />
      </svg>

      <div
        style={{
          color: "#f8fafc",
          fontSize: 66,
          fontWeight: 900,
          textAlign: "center",
          marginTop: 48,
          opacity: pop,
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
          marginTop: 18,
          lineHeight: 1.4,
          opacity: pop,
        }}
      >
        {subtitle}
      </div>
    </AbsoluteFill>
  );
};

// 3. SATIR PIPA KOIN
export const SatirPipaKoinScene: React.FC<StickmanSceneProps> = ({
  title = "Uang Masuk & Keluar",
  subtitle = "Kalau pipanya bocor, kerja keras tidak pernah cukup",
  statValue = "BOCOR!",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dropY = (frame * 14) % 420;
  const pop = spring({ frame, fps, config: { damping: 14 } });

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
      <div style={{ color: "#f8fafc", fontSize: 60, fontWeight: 900, textAlign: "center", marginBottom: 42 }}>
        {title}
      </div>

      <svg width={880} height={680} viewBox="0 0 880 680">
        {/* Pipa Horizontal */}
        <rect x={40} y={180} width={800} height={74} rx={16} fill="#475569" stroke="#94a3b8" strokeWidth={5} />
        {/* Celah Bocor */}
        <polygon points="410,254 470,254 452,292 428,292" fill="#0f172a" />

        {/* Koin Jatuh dari Kebocoran */}
        <circle cx={440} cy={300 + dropY} r={26} fill="#facc15" stroke="#ca8a04" strokeWidth={5} />
        <circle cx={440} cy={300 + ((dropY + 210) % 420)} r={22} fill="#facc15" stroke="#ca8a04" strokeWidth={5} />

        {/* Ember Bawah */}
        <polygon points="340,610 540,610 510,665 370,665" fill="#1e293b" stroke="#64748b" strokeWidth={5} />

        {/* Stickman Panik */}
        <StickFigure x={220} y={470} scale={1.35} color="#f8fafc" pose="stand" />
      </svg>

      <div
        style={{
          marginTop: 18,
          backgroundColor: "#dc2626",
          color: "#ffffff",
          fontSize: 34,
          fontWeight: 900,
          letterSpacing: 3,
          padding: "12px 38px",
          borderRadius: 999,
          opacity: pop,
        }}
      >
        {statValue}
      </div>

      <div
        style={{
          color: "#cbd5e1",
          fontSize: 34,
          fontWeight: 600,
          textAlign: "center",
          marginTop: 32,
          lineHeight: 1.4,
        }}
      >
        {subtitle}
      </div>
    </AbsoluteFill>
  );
};

// 4. DUA PANEL HITUNG HARI
export const DuaPanelHitungHariScene: React.FC<StickmanSceneProps> = ({
  title = "Beda Kebiasaan, Beda Hasil",
  items = [
    { label: "Hari 1", value: "+1%", color: "#22c55e" },
    { label: "Hari 365", value: "37x Lipat", color: "#3b82f6" },
  ],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const day = Math.min(365, Math.floor(interpolate(frame, [0, fps * 2], [1, 365], { extrapolateRight: "clamp" })));
  const pop = spring({ frame, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0f172a",
        fontFamily: FONT,
        justifyContent: "center",
        padding: "0 56px",
        gap: 36,
      }}
    >
      <div style={{ color: "#f8fafc", fontSize: 56, fontWeight: 900, textAlign: "center" }}>{title}</div>

      <div style={{ color: "#facc15", fontSize: 82, fontWeight: 900, textAlign: "center", fontFamily: "Consolas, monospace" }}>
        HARI {day}
      </div>

      <div style={{ display: "flex", gap: 28, opacity: pop }}>
        {items.slice(0, 2).map((it, idx) => (
          <div
            key={idx}
            style={{
              flex: 1,
              backgroundColor: "#1e293b",
              borderRadius: 30,
              borderTop: `12px solid ${it.color || (idx === 0 ? "#22c55e" : "#3b82f6")}`,
              padding: "46px 28px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 20,
            }}
          >
            <div style={{ color: "#94a3b8", fontSize: 28, fontWeight: 800 }}>{it.label}</div>
            <div style={{ color: "#ffffff", fontSize: 54, fontWeight: 900, textAlign: "center" }}>
              {it.value || "—"}
            </div>
            <svg width={150} height={180} viewBox="0 0 150 180">
              <StickFigure x={75} y={110} scale={0.85} color="#f8fafc" pose={idx === 0 ? "stand" : "walk"} />
            </svg>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// 5. SOROT LAMPU
export const SorotLampuScene: React.FC<StickmanSceneProps> = ({
  title = "Satu Hal yang Menentukan",
  subtitle = "Fokus di tengah kebisingan adalah keunggulan utama",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const glow = spring({ frame, fps, config: { damping: 14, stiffness: 80 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#020617",
        fontFamily: FONT,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {/* Sorot Lampu Atas */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "12%",
          right: "12%",
          height: 1280,
          background: "linear-gradient(180deg, rgba(250,204,21,0.34) 0%, rgba(250,204,21,0.02) 92%)",
          clipPath: "polygon(38% 0%, 62% 0%, 100% 100%, 0% 100%)",
          opacity: glow,
        }}
      />

      <svg width={420} height={420} viewBox="0 0 420 420" style={{ zIndex: 2, opacity: glow }}>
        <ellipse cx={210} cy={365} rx={120} ry={24} fill="#facc15" opacity={0.28} />
        <StickFigure x={210} y={290} scale={1.55} color="#fefce8" pose="stand" />
      </svg>

      <div
        style={{
          zIndex: 2,
          padding: "0 72px",
          textAlign: "center",
          marginTop: 32,
          opacity: glow,
        }}
      >
        <div style={{ color: "#facc15", fontSize: 64, fontWeight: 900, lineHeight: 1.15 }}>
          {title}
        </div>
        <div style={{ color: "#e2e8f0", fontSize: 34, fontWeight: 600, marginTop: 18, lineHeight: 1.4 }}>
          {subtitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 6. PROGRES VS MENUNDA
export const ProgresVsMenundaScene: React.FC<StickmanSceneProps> = ({
  title = "Progres vs Menunda",
  items = [
    { label: "Mulai Kecil", value: "85%", color: "#22c55e" },
    { label: "Menunggu Sempurna", value: "10%", color: "#ef4444" },
  ],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bar1 = interpolate(frame, [0, fps * 1.4], [0, 85], { extrapolateRight: "clamp" });
  const bar2 = interpolate(frame, [0, fps * 1.4], [0, 10], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0f172a",
        fontFamily: FONT,
        justifyContent: "center",
        padding: "0 68px",
        gap: 48,
      }}
    >
      <div style={{ color: "#f8fafc", fontSize: 62, fontWeight: 900, textAlign: "center" }}>
        {title}
      </div>

      {/* Bar 1 */}
      <div style={{ backgroundColor: "#1e293b", borderRadius: 28, padding: "36px 40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18 }}>
          <span style={{ color: "#f8fafc", fontSize: 36, fontWeight: 900 }}>
            {items[0]?.label || "Mulai Kecil"}
          </span>
          <span style={{ color: "#22c55e", fontSize: 36, fontWeight: 900 }}>
            {Math.round(bar1)}%
          </span>
        </div>
        <div style={{ height: 34, backgroundColor: "#0f172a", borderRadius: 999, overflow: "hidden" }}>
          <div style={{ width: `${bar1}%`, height: "100%", backgroundColor: "#22c55e", borderRadius: 999 }} />
        </div>
      </div>

      {/* Bar 2 */}
      <div style={{ backgroundColor: "#1e293b", borderRadius: 28, padding: "36px 40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18 }}>
          <span style={{ color: "#f8fafc", fontSize: 36, fontWeight: 900 }}>
            {items[1]?.label || "Menunggu Sempurna"}
          </span>
          <span style={{ color: "#ef4444", fontSize: 36, fontWeight: 900 }}>
            {Math.round(bar2)}%
          </span>
        </div>
        <div style={{ height: 34, backgroundColor: "#0f172a", borderRadius: 999, overflow: "hidden" }}>
          <div style={{ width: `${bar2}%`, height: "100%", backgroundColor: "#ef4444", borderRadius: 999 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
