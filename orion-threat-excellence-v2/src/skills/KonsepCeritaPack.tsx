import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export interface KonsepSceneProps {
  title?: string;
  subtitle?: string;
  headline?: string;
  sourceLabel?: string;
  highlightPhrase?: string;
  quoteText?: string;
  bullets?: string[];
  items?: Array<{
    label: string;
    value?: number | string;
    note?: string;
    year?: string;
    color?: string;
  }>;
}

const FONT = "'Inter', system-ui, -apple-system, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";

// 1. GUNUNG ES (Iceberg: Hasil di permukaan vs usaha/sistem di bawah)
export const GunungEsScene: React.FC<KonsepSceneProps> = ({
  title = "Hasilnya",
  items = [
    { label: "Hasil yang terlihat", note: "Sukses & pencapaian" },
    { label: "Percobaan yang gagal", note: "Iterasi & revisi" },
    { label: "Begadang berhari-hari", note: "Disiplin & latihan" },
    { label: "Sistem di baliknya", note: "Fondasi jangka panjang" },
  ],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const surfaceEnter = spring({ frame, fps, config: { damping: 16, stiffness: 90 } });
  const topLabel = items[0]?.label || title;
  const underItems = items.slice(1, 4);

  return (
    <AbsoluteFill style={{ fontFamily: FONT, overflow: "hidden" }}>
      {/* Langit & Air */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "36%",
          background: "linear-gradient(180deg, #e0f2fe 0%, #bae6fd 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "36%",
          left: 0,
          right: 0,
          bottom: 0,
          background: "linear-gradient(180deg, #0284c7 0%, #0c4a6e 55%, #082f49 100%)",
        }}
      />

      {/* Ilustrasi Gunung Es SVG */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateY(${interpolate(surfaceEnter, [0, 1], [60, 0])}px)`,
        }}
      >
        {/* Puncak di atas air */}
        <polygon points="540,340 385,695 695,695" fill="#f8fafc" />
        <polygon points="540,340 540,695 695,695" fill="#cbd5e1" opacity={0.65} />

        {/* Bagian besar di bawah air */}
        <polygon points="385,695 695,695 835,1030 700,1520 390,1560 220,1110" fill="#bae6fd" opacity={0.32} />
        <polygon points="540,695 695,695 835,1030 700,1520 540,1540" fill="#e0f2fe" opacity={0.2} />

        {/* Garis permukaan air */}
        <line
          x1={0}
          y1={692}
          x2={1080}
          y2={692}
          stroke="#ffffff"
          strokeWidth={5}
          strokeDasharray="18 12"
          opacity={0.75}
        />
      </svg>

      {/* Badge Puncak */}
      <div
        style={{
          position: "absolute",
          top: 520,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: surfaceEnter,
        }}
      >
        <div
          style={{
            backgroundColor: "#ffffff",
            color: "#0f172a",
            fontSize: 40,
            fontWeight: 900,
            padding: "18px 42px",
            borderRadius: 20,
            boxShadow: "0 18px 40px rgba(2,132,199,0.22)",
          }}
        >
          {topLabel}
        </div>
      </div>

      {/* Label Bawah Permukaan */}
      <div
        style={{
          position: "absolute",
          top: 840,
          left: 90,
          right: 90,
          display: "flex",
          flexDirection: "column",
          gap: 115,
          alignItems: "center",
        }}
      >
        {underItems.map((it, idx) => {
          const p = spring({ frame: frame - (idx * 10 + 10), fps, config: { damping: 14 } });
          return (
            <div
              key={idx}
              style={{
                backgroundColor: "#ffffff",
                color: "#0f172a",
                borderRadius: 22,
                padding: "24px 44px",
                textAlign: "center",
                boxShadow: "0 20px 50px rgba(8,47,73,0.45)",
                opacity: p,
                transform: `translateY(${interpolate(p, [0, 1], [32, 0])}px) scale(${interpolate(p, [0, 1], [0.9, 1])})`,
              }}
            >
              <div style={{ fontSize: 38, fontWeight: 900 }}>{it.label}</div>
              {it.note && (
                <div style={{ fontSize: 26, color: "#475569", marginTop: 6, fontWeight: 600 }}>
                  {it.note}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 2. BERITA UTAMA (Newspaper Headline + Highlight)
export const BeritaUtamaScene: React.FC<KonsepSceneProps> = ({
  sourceLabel = "Harian Pagi",
  title = "Perubahan besar dimulai dari satu keputusan kecil.",
  quoteText = "Laporan terbaru menunjukkan bahwa efisiensi meningkat drastis ketika tim mulai menyederhanakan alur kerja harian dan memangkas proses yang tidak perlu.",
  highlightPhrase = "efisiensi meningkat drastis",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({ frame, fps, config: { damping: 16, stiffness: 85 } });
  const hiProgress = interpolate(frame, [fps * 0.6, fps * 1.4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const idx = quoteText.toLowerCase().indexOf(highlightPhrase.toLowerCase());
  const before = idx >= 0 ? quoteText.slice(0, idx) : quoteText;
  const match = idx >= 0 ? quoteText.slice(idx, idx + highlightPhrase.length) : "";
  const after = idx >= 0 ? quoteText.slice(idx + highlightPhrase.length) : "";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0f172a",
        alignItems: "center",
        justifyContent: "center",
        padding: 64,
      }}
    >
      {/* Bayangan koran di belakang */}
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 1460,
          backgroundColor: "#cbd5e1",
          borderRadius: 12,
          transform: "rotate(-2.5deg)",
          opacity: 0.28,
        }}
      />

      <div
        style={{
          width: 900,
          minHeight: 1400,
          backgroundColor: "#faf9f6",
          borderRadius: 10,
          padding: "82px 68px",
          boxShadow: "0 40px 100px rgba(0,0,0,0.55)",
          transform: `translateY(${interpolate(cardEnter, [0, 1], [120, 0])}px)`,
          opacity: cardEnter,
          color: "#111827",
          fontFamily: SERIF,
        }}
      >
        <div
          style={{
            fontSize: 48,
            fontWeight: 900,
            borderBottom: "6px solid #111827",
            paddingBottom: 20,
            marginBottom: 42,
            letterSpacing: -1,
          }}
        >
          {sourceLabel}
        </div>

        <div
          style={{
            fontSize: 70,
            fontWeight: 900,
            lineHeight: 1.14,
            marginBottom: 44,
            letterSpacing: -1.2,
          }}
        >
          {title}
        </div>

        <div style={{ borderTop: "2px solid #9ca3af", marginBottom: 44 }} />

        <div style={{ fontSize: 39, lineHeight: 1.68, color: "#1f2937" }}>
          <span
            style={{
              float: "left",
              fontSize: 120,
              lineHeight: 0.8,
              fontWeight: 900,
              marginRight: 18,
              marginTop: 10,
              color: "#111827",
            }}
          >
            {before.charAt(0)}
          </span>
          {before.slice(1)}
          {match && (
            <span
              style={{
                background: `linear-gradient(90deg, #fef08a ${hiProgress * 100}%, transparent ${hiProgress * 100}%)`,
                fontWeight: 700,
                padding: "2px 6px",
                borderRadius: 6,
              }}
            >
              {match}
            </span>
          )}
          {after}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 3. OBROLAN TEKS (Chat Bubbles)
export const ObrolanTeksScene: React.FC<KonsepSceneProps> = ({
  items = [
    { label: "Udah lihat angkanya belum?" },
    { label: "Belum, emang kenapa?" },
    { label: "Tembus 1 juta!" },
    { label: "Serius? Dalam semalam doang?" },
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
        padding: "120px 68px",
        gap: 38,
      }}
    >
      {items.slice(0, 6).map((msg, idx) => {
        const isRight = idx % 2 === 1;
        const p = spring({ frame: frame - idx * 14, fps, config: { damping: 14, stiffness: 130 } });
        const isHero = idx === 2;
        return (
          <div
            key={idx}
            style={{
              alignSelf: isRight ? "flex-end" : "flex-start",
              maxWidth: "82%",
              backgroundColor: isHero ? "#2563eb" : isRight ? "#0f172a" : "#ffffff",
              color: isHero || isRight ? "#ffffff" : "#0f172a",
              border: isHero || isRight ? "none" : "3px solid #e2e8f0",
              borderRadius: 34,
              borderBottomRightRadius: isRight ? 10 : 34,
              borderBottomLeftRadius: isRight ? 34 : 10,
              padding: isHero ? "34px 48px" : "28px 40px",
              fontSize: isHero ? 56 : 42,
              fontWeight: isHero ? 900 : 700,
              lineHeight: 1.25,
              boxShadow: "0 16px 36px rgba(15,23,42,0.08)",
              opacity: p,
              transform: `translateY(${interpolate(p, [0, 1], [36, 0])}px) scale(${interpolate(p, [0, 1], [0.88, 1])})`,
            }}
          >
            {msg.label}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 4. LUKISAN TINTA (Minimalist Ink-Wash Philosophy)
export const LukisanTintaScene: React.FC<KonsepSceneProps> = ({
  title = "Langkah Tenang",
  subtitle = "Air yang tenang selalu mengalir paling dalam",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const reveal = interpolate(frame, [0, fps * 1.6], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#f4efe6",
        overflow: "hidden",
        fontFamily: SERIF,
      }}
    >
      {/* Matahari merah lembut */}
      <div
        style={{
          position: "absolute",
          top: 410,
          right: 210,
          width: 190,
          height: 190,
          borderRadius: 999,
          backgroundColor: "#c2410c",
          opacity: reveal * 0.78,
          transform: `translateY(${interpolate(reveal, [0, 1], [40, 0])}px)`,
        }}
      />

      {/* Lapisan Pegunungan Tinta */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <path
          d="M 0 1180 Q 240 820 520 1060 T 1080 940 L 1080 1920 L 0 1920 Z"
          fill="#292524"
          opacity={reveal * 0.25}
        />
        <path
          d="M 0 1320 Q 320 980 650 1240 T 1080 1120 L 1080 1920 L 0 1920 Z"
          fill="#1c1917"
          opacity={reveal * 0.48}
        />
        <path
          d="M 0 1480 Q 360 1380 720 1490 T 1080 1440 L 1080 1920 L 0 1920 Z"
          fill="#1c1917"
          opacity={reveal * 0.85}
        />
      </svg>

      {/* Judul Vertikal / Minimalis */}
      <div
        style={{
          position: "absolute",
          top: 240,
          left: 110,
          writingMode: "vertical-rl",
          fontSize: 66,
          letterSpacing: 14,
          color: "#1c1917",
          fontWeight: 700,
          opacity: reveal,
        }}
      >
        {title}
      </div>

      {/* Stempel Merah */}
      <div
        style={{
          position: "absolute",
          bottom: 240,
          left: 110,
          width: 72,
          height: 72,
          backgroundColor: "#b91c1c",
          borderRadius: 8,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#fef2f2",
          fontSize: 34,
          fontWeight: 900,
          opacity: reveal,
        }}
      >
        印
      </div>

      {/* Kutipan Bawah */}
      <div
        style={{
          position: "absolute",
          bottom: 230,
          left: 220,
          right: 110,
          color: "#f5f5f4",
          fontSize: 36,
          lineHeight: 1.5,
          opacity: reveal,
        }}
      >
        {subtitle}
      </div>
    </AbsoluteFill>
  );
};

// 5. CATATAN RISET (Green Grid Board + Pinned Cards)
export const CatatanRisetScene: React.FC<KonsepSceneProps> = ({
  title = "Kebanyakan penonton memutuskan dalam 3 detik pertama.",
  highlightPhrase = "DI SINI MEREKA PERGI",
  subtitle = "Dari 40 ribu data terakhir, penurunan paling tajam terjadi di awal.",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p1 = spring({ frame, fps, config: { damping: 14 } });
  const p2 = spring({ frame: frame - 10, fps, config: { damping: 14 } });
  const p3 = spring({ frame: frame - 20, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#14532d",
        fontFamily: FONT,
        padding: "130px 64px",
        gap: 44,
        justifyContent: "center",
      }}
    >
      {/* Grid Papan Hijau */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.14 }}>
        <defs>
          <pattern id="risetGrid" width={72} height={72} patternUnits="userSpaceOnUse">
            <path d="M 72 0 L 0 0 0 72" fill="none" stroke="#dcfce7" strokeWidth={2} />
          </pattern>
        </defs>
        <rect width={1080} height={1920} fill="url(#risetGrid)" />
      </svg>

      {/* Kartu Judul Atas */}
      <div
        style={{
          backgroundColor: "#fefce8",
          borderRadius: 12,
          padding: "42px 46px",
          transform: `rotate(-1.8deg) scale(${interpolate(p1, [0, 1], [0.9, 1])})`,
          boxShadow: "0 24px 60px rgba(0,0,0,0.4)",
          opacity: p1,
        }}
      >
        <div style={{ fontSize: 44, fontWeight: 900, color: "#1c1917", lineHeight: 1.25 }}>
          {title}
        </div>
      </div>

      {/* Kartu Grafik Tengah */}
      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: 12,
          padding: "42px 46px",
          transform: `rotate(1.4deg) scale(${interpolate(p2, [0, 1], [0.9, 1])})`,
          boxShadow: "0 24px 60px rgba(0,0,0,0.4)",
          opacity: p2,
        }}
      >
        <svg width={820} height={320} viewBox="0 0 820 320">
          <path
            d="M 20 50 Q 150 230 340 250 T 800 280"
            fill="none"
            stroke="#0f172a"
            strokeWidth={10}
            strokeLinecap="round"
          />
          <circle cx={155} cy={175} r={54} fill="none" stroke="#dc2626" strokeWidth={8} />
        </svg>
        <div
          style={{
            marginTop: 12,
            fontSize: 34,
            fontWeight: 900,
            color: "#dc2626",
            letterSpacing: 2,
            textAlign: "center",
          }}
        >
          {highlightPhrase}
        </div>
      </div>

      {/* Stiker Hook + Catatan Bawah */}
      <div
        style={{
          backgroundColor: "#f8fafc",
          borderRadius: 12,
          padding: "38px 46px",
          transform: `rotate(-1deg) scale(${interpolate(p3, [0, 1], [0.9, 1])})`,
          boxShadow: "0 24px 60px rgba(0,0,0,0.4)",
          opacity: p3,
        }}
      >
        <div
          style={{
            display: "inline-block",
            backgroundColor: "#0f172a",
            color: "#fef08a",
            fontSize: 28,
            fontWeight: 900,
            padding: "8px 22px",
            borderRadius: 8,
            marginBottom: 18,
          }}
        >
          HOOK
        </div>
        <div style={{ fontSize: 34, fontWeight: 600, color: "#1e293b", lineHeight: 1.45 }}>
          {subtitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 6. RUTE PETA (Animated Map Route A -> B)
export const RutePetaScene: React.FC<KonsepSceneProps> = ({
  items = [
    { label: "Titik Awal" },
    { label: "Tujuan Utama" },
  ],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = interpolate(frame, [0, fps * 1.8], [0, 1], { extrapolateRight: "clamp" });
  const pathLength = 1400;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#e2e8f0",
        fontFamily: FONT,
        overflow: "hidden",
      }}
    >
      {/* Blok Peta Sederhana */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {Array.from({ length: 8 }).map((_, row) =>
          Array.from({ length: 5 }).map((__, col) => (
            <rect
              key={`${row}-${col}`}
              x={col * 230 - 20}
              y={row * 250 - 10}
              width={185}
              height={200}
              rx={16}
              fill={(row + col) % 3 === 0 ? "#cbd5e1" : "#f1f5f9"}
            />
          ))
        )}

        {/* Jalur Biru Animasi */}
        <path
          d="M 210 1560 L 210 1180 L 650 1180 L 650 690 L 820 690 L 820 420"
          fill="none"
          stroke="#2563eb"
          strokeWidth={24}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={pathLength}
          strokeDashoffset={pathLength * (1 - progress)}
        />

        {/* Titik Awal A */}
        <circle cx={210} cy={1560} r={28} fill="#2563eb" stroke="#ffffff" strokeWidth={10} />

        {/* Pin Tujuan B */}
        <circle
          cx={820}
          cy={420}
          r={34}
          fill="#dc2626"
          stroke="#ffffff"
          strokeWidth={10}
          opacity={progress > 0.78 ? 1 : 0}
        />
      </svg>

      {/* Label Titik A */}
      <div
        style={{
          position: "absolute",
          left: 110,
          bottom: 240,
          backgroundColor: "#ffffff",
          color: "#0f172a",
          padding: "16px 32px",
          borderRadius: 18,
          fontSize: 34,
          fontWeight: 900,
          boxShadow: "0 14px 36px rgba(15,23,42,0.18)",
        }}
      >
        A · {items[0]?.label || "Titik Awal"}
      </div>

      {/* Label Tujuan B */}
      <div
        style={{
          position: "absolute",
          right: 110,
          top: 290,
          backgroundColor: "#dc2626",
          color: "#ffffff",
          padding: "16px 32px",
          borderRadius: 18,
          fontSize: 34,
          fontWeight: 900,
          boxShadow: "0 14px 36px rgba(220,38,38,0.3)",
          opacity: progress > 0.78 ? 1 : 0,
        }}
      >
        B · {items[1]?.label || "Tujuan"}
      </div>
    </AbsoluteFill>
  );
};
