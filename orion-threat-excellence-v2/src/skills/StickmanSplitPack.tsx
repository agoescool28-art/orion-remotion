import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export interface StickmanSplitProps {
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
  const strokeW = 10;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} stroke={color} strokeWidth={strokeW} strokeLinecap="round" strokeLinejoin="round" fill="none">
      {/* Head */}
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

// 1. KAMAR JAM MERAH (Late-night room with glowing red clock)
export const KamarJamMerahScene: React.FC<StickmanSplitProps> = ({
  title = "Masih Terjaga",
  subtitle = "Waktu terus berjalan tanpa terasa",
  statValue = "02:30",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  const blink = Math.sin(frame / 8) > 0 ? 1 : 0.4;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #090d16 0%, #1c1917 100%)",
        fontFamily: FONT,
        alignItems: "center",
        justifyContent: "center",
        padding: "0 64px",
      }}
    >
      <div
        style={{
          color: "#ef4444",
          fontSize: 120,
          fontWeight: 900,
          letterSpacing: 8,
          fontFamily: "Consolas, monospace",
          opacity: pop * (0.75 + blink * 0.25),
          textShadow: "0 0 40px rgba(239,68,68,0.65)",
          marginBottom: 48,
        }}
      >
        {statValue}
      </div>

      <svg width={820} height={580} viewBox="0 0 820 580" style={{ opacity: pop }}>
        {/* Room Box */}
        <rect x={40} y={40} width={740} height={480} rx={28} fill="#111827" stroke="#374151" strokeWidth={6} />
        {/* Window */}
        <rect x={540} y={90} width={180} height={180} rx={12} fill="#0f172a" stroke="#4b5563" strokeWidth={4} />
        <circle cx={650} cy={150} r={26} fill="#fef08a" opacity={0.8} />
        {/* Desk */}
        <rect x={120} y={360} width={280} height={18} rx={6} fill="#475569" />
        <line x1={150} y1={378} x2={150} y2={480} stroke="#475569" strokeWidth={12} />
        <line x1={370} y1={378} x2={370} y2={480} stroke="#475569" strokeWidth={12} />
        {/* Laptop Glow */}
        <polygon points="210,360 310,360 340,295 230,295" fill="#94a3b8" />
        <polygon points="220,350 310,350 390,220 180,220" fill="#ef4444" opacity={0.14} />
        {/* Tired Stickman */}
        <StickFigure x={200} y={390} scale={1.35} color="#f8fafc" pose="sit" />
        {/* Floor Line */}
        <line x1={60} y1={480} x2={760} y2={480} stroke="#374151" strokeWidth={6} />
      </svg>

      <div style={{ color: "#f8fafc", fontSize: 64, fontWeight: 900, textAlign: "center", marginTop: 48 }}>
        {title}
      </div>
      <div style={{ color: "#94a3b8", fontSize: 34, fontWeight: 600, textAlign: "center", marginTop: 14 }}>
        {subtitle}
      </div>
    </AbsoluteFill>
  );
};

// 2. SIMULASI BULAN (Monthly Day Counter / Progress Grid)
export const SimulasiBulanScene: React.FC<StickmanSplitProps> = ({
  title = "Simulasi 30 Hari",
  subtitle = "Konsistensi kecil menumpuk jadi hasil besar",
  statValue = "HARI 30",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const filledDays = Math.min(30, Math.floor(interpolate(frame, [0, fps * 2.2], [1, 30], { extrapolateRight: "clamp" })));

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
      <div style={{ color: "#facc15", fontSize: 32, fontWeight: 900, letterSpacing: 4, marginBottom: 12 }}>
        HARI KE-{filledDays}
      </div>
      <div style={{ color: "#f8fafc", fontSize: 60, fontWeight: 900, textAlign: "center", marginBottom: 48 }}>
        {title}
      </div>

      {/* 6 x 5 Day Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(6, 1fr)",
          gap: 18,
          width: "100%",
          maxWidth: 860,
          backgroundColor: "#1e293b",
          padding: 36,
          borderRadius: 34,
          border: "3px solid #334155",
        }}
      >
        {Array.from({ length: 30 }).map((_, idx) => {
          const day = idx + 1;
          const active = day <= filledDays;
          return (
            <div
              key={day}
              style={{
                height: 110,
                borderRadius: 18,
                backgroundColor: active ? "#22c55e" : "#0f172a",
                color: active ? "#052e16" : "#475569",
                fontSize: 34,
                fontWeight: 900,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {day}
            </div>
          );
        })}
      </div>

      <div style={{ color: "#cbd5e1", fontSize: 34, fontWeight: 600, textAlign: "center", marginTop: 46 }}>
        {subtitle}
      </div>
      {statValue ? (
        <div
          style={{
            marginTop: 22,
            backgroundColor: "rgba(34,197,94,0.16)",
            border: "2px solid #22c55e",
            color: "#86efac",
            fontSize: 28,
            fontWeight: 900,
            padding: "12px 32px",
            borderRadius: 999,
          }}
        >
          {statValue}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// 3. DUA KAMAR BERTUMPUK (Top vs Bottom Stacked Comparison)
export const DuaKamarBertumpukScene: React.FC<StickmanSplitProps> = ({
  items = [
    { label: "Fokus Satu Tujuan", note: "Tenang & terarah", color: "#10b981" },
    { label: "Banyak Distraksi", note: "Lelah tanpa hasil", color: "#ef4444" },
  ],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pTop = spring({ frame, fps, config: { damping: 14 } });
  const pBot = spring({ frame: frame - 10, fps, config: { damping: 14 } });

  const top = items[0] || { label: "Pilihan A", note: "", color: "#10b981" };
  const bot = items[1] || { label: "Pilihan B", note: "", color: "#ef4444" };

  return (
    <AbsoluteFill style={{ fontFamily: FONT, backgroundColor: "#0f172a", padding: 56, gap: 36, justifyContent: "center" }}>
      {/* Top Room */}
      <div
        style={{
          flex: 1,
          backgroundColor: "#064e3b",
          borderRadius: 36,
          border: "5px solid #10b981",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 40,
          opacity: pTop,
          transform: `translateY(${interpolate(pTop, [0, 1], [-40, 0])}px)`,
        }}
      >
        <svg width={260} height={240} viewBox="0 0 260 240">
          <StickFigure x={130} y={145} scale={1.15} color="#ecfdf5" pose="stand" />
        </svg>
        <div style={{ color: "#ffffff", fontSize: 52, fontWeight: 900, textAlign: "center" }}>{top.label}</div>
        {top.note && <div style={{ color: "#a7f3d0", fontSize: 32, marginTop: 10, fontWeight: 700 }}>{top.note}</div>}
      </div>

      {/* Bottom Room */}
      <div
        style={{
          flex: 1,
          backgroundColor: "#450a0a",
          borderRadius: 36,
          border: "5px solid #ef4444",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 40,
          opacity: pBot,
          transform: `translateY(${interpolate(pBot, [0, 1], [40, 0])}px)`,
        }}
      >
        <svg width={260} height={240} viewBox="0 0 260 240">
          <StickFigure x={130} y={145} scale={1.15} color="#fee2e2" pose="tired" />
        </svg>
        <div style={{ color: "#ffffff", fontSize: 52, fontWeight: 900, textAlign: "center" }}>{bot.label}</div>
        {bot.note && <div style={{ color: "#fecaca", fontSize: 32, marginTop: 10, fontWeight: 700 }}>{bot.note}</div>}
      </div>
    </AbsoluteFill>
  );
};

// 4. LEMBUR VS PULANG (Overtime vs On-Time Split Screen)
export const LemburVsPulangScene: React.FC<StickmanSplitProps> = ({
  title = "Lembur vs Tepat Waktu",
  items = [
    { label: "LEMBUR", value: "21:30", note: "Energi habis" },
    { label: "TEPAT WAKTU", value: "17:00", note: "Kerja efektif" },
  ],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14 } });

  const left = items[0] || { label: "LEMBUR", value: "21:30", note: "Energi habis" };
  const right = items[1] || { label: "TEPAT WAKTU", value: "17:00", note: "Kerja efektif" };

  return (
    <AbsoluteFill style={{ backgroundColor: "#0f172a", fontFamily: FONT, padding: "120px 44px", gap: 36 }}>
      <div style={{ color: "#f8fafc", fontSize: 56, fontWeight: 900, textAlign: "center", opacity: enter }}>
        {title}
      </div>

      <div style={{ flex: 1, display: "flex", gap: 28 }}>
        {/* Left Panel */}
        <div
          style={{
            flex: 1,
            backgroundColor: "#1e1b4b",
            borderRadius: 34,
            border: "4px solid #f43f5e",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 28,
            gap: 24,
            opacity: enter,
          }}
        >
          <div style={{ color: "#fda4af", fontSize: 32, fontWeight: 900, letterSpacing: 2 }}>{left.label}</div>
          <div style={{ color: "#ffffff", fontSize: 64, fontWeight: 900, fontFamily: "Consolas, monospace" }}>
            {left.value}
          </div>
          <svg width={220} height={240} viewBox="0 0 220 240">
            <StickFigure x={110} y={145} scale={1.1} color="#fecdd3" pose="tired" />
          </svg>
          <div style={{ color: "#e2e8f0", fontSize: 30, fontWeight: 700, textAlign: "center" }}>{left.note}</div>
        </div>

        {/* Right Panel */}
        <div
          style={{
            flex: 1,
            backgroundColor: "#064e3b",
            borderRadius: 34,
            border: "4px solid #10b981",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 28,
            gap: 24,
            opacity: enter,
          }}
        >
          <div style={{ color: "#6ee7b7", fontSize: 32, fontWeight: 900, letterSpacing: 2, textAlign: "center" }}>
            {right.label}
          </div>
          <div style={{ color: "#ffffff", fontSize: 64, fontWeight: 900, fontFamily: "Consolas, monospace" }}>
            {right.value}
          </div>
          <svg width={220} height={240} viewBox="0 0 220 240">
            <StickFigure x={110} y={145} scale={1.1} color="#d1fae5" pose="walk" />
          </svg>
          <div style={{ color: "#e2e8f0", fontSize: 30, fontWeight: 700, textAlign: "center" }}>{right.note}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 5. TIMELAPSE RUMAH (Day-to-Night Sky Transition over House)
export const TimelapseRumahScene: React.FC<StickmanSplitProps> = ({
  title = "Waktu Cepat Berlalu",
  subtitle = "Pagi ke malam terasa hanya sekejap",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = interpolate(frame, [0, fps * 2.5], [0, 1], { extrapolateRight: "clamp" });

  const sunX = interpolate(t, [0, 1], [180, 900]);
  const sunY = 480 - Math.sin(t * Math.PI) * 260;
  const isNight = t > 0.65;

  return (
    <AbsoluteFill
      style={{
        background: isNight
          ? "linear-gradient(180deg, #090d16 0%, #1e293b 100%)"
          : "linear-gradient(180deg, #0284c7 0%, #fde68a 100%)",
        fontFamily: FONT,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Sun / Moon */}
      <div
        style={{
          position: "absolute",
          left: sunX - 65,
          top: sunY - 65,
          width: 130,
          height: 130,
          borderRadius: 999,
          backgroundColor: isNight ? "#e2e8f0" : "#facc15",
          boxShadow: isNight ? "0 0 50px rgba(226,232,240,0.6)" : "0 0 70px rgba(250,204,21,0.8)",
        }}
      />

      {/* House SVG */}
      <svg width={820} height={620} viewBox="0 0 820 620" style={{ marginTop: 120 }}>
        {/* Roof */}
        <polygon points="410,120 140,320 680,320" fill="#b91c1c" />
        {/* Walls */}
        <rect x={200} y={320} width={420} height={240} fill="#f8fafc" />
        {/* Door */}
        <rect x={370} y={420} width={80} height={140} fill="#78350f" />
        {/* Windows */}
        <rect x={245} y={370} width={85} height={80} fill={isNight ? "#fef08a" : "#38bdf8"} />
        <rect x={490} y={370} width={85} height={80} fill={isNight ? "#fef08a" : "#38bdf8"} />
        {/* Ground */}
        <rect x={0} y={560} width={820} height={60} fill="#15803d" />
      </svg>

      <div
        style={{
          position: "absolute",
          bottom: 240,
          left: 64,
          right: 64,
          textAlign: "center",
        }}
      >
        <div style={{ color: "#ffffff", fontSize: 64, fontWeight: 900, textShadow: "0 6px 24px rgba(0,0,0,0.5)" }}>
          {title}
        </div>
        <div style={{ color: "#f1f5f9", fontSize: 34, fontWeight: 700, marginTop: 12 }}>
          {subtitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 6. DUA RUANGAN TIMER (Two Rooms Racing Against Timer)
export const DuaRuanganTimerScene: React.FC<StickmanSplitProps> = ({
  title = "Hasil vs Alasan",
  items = [
    { label: "Mulai Sekarang", value: "15:00", color: "#22c55e" },
    { label: "Nanti Saja", value: "00:00", color: "#ef4444" },
  ],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14 } });
  const sec = Math.max(0, 60 - Math.floor(frame / fps) * 4);
  const timerStr = `00:${String(sec).padStart(2, "0")}`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0f172a",
        fontFamily: FONT,
        alignItems: "center",
        justifyContent: "center",
        padding: "0 56px",
        gap: 42,
      }}
    >
      <div style={{ color: "#f8fafc", fontSize: 58, fontWeight: 900, textAlign: "center" }}>{title}</div>

      <div
        style={{
          backgroundColor: "#1e293b",
          border: "4px solid #facc15",
          color: "#facc15",
          fontSize: 78,
          fontWeight: 900,
          fontFamily: "Consolas, monospace",
          padding: "20px 58px",
          borderRadius: 28,
        }}
      >
        {timerStr}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 30, width: "100%", opacity: enter }}>
        {items.slice(0, 2).map((it, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: "#1e293b",
              borderRadius: 30,
              borderLeft: `14px solid ${it.color || (idx === 0 ? "#22c55e" : "#ef4444")}`,
              padding: "36px 40px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ color: "#f8fafc", fontSize: 44, fontWeight: 900 }}>{it.label}</div>
              <div style={{ color: "#94a3b8", fontSize: 28, marginTop: 6, fontWeight: 700 }}>
                {it.value || "—"}
              </div>
            </div>
            <svg width={120} height={150} viewBox="0 0 120 150">
              <StickFigure x={60} y={92} scale={0.72} color="#f8fafc" pose={idx === 0 ? "walk" : "tired"} />
            </svg>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
