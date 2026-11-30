import React from 'react';
import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Img,
} from 'remotion';

export type VisualStyleType =
  | 'kinetic-typography'
  | 'infographic'
  | 'flat-2d-vector'
  | 'isometric'
  | 'whiteboard'
  | 'stick-figure'
  | 'paper-cutout'
  | '3d-motion'
  | 'mixed-media'
  | 'abstract-glitch';

export interface VisualItem {
  label: string;
  value: number;
}

export interface VisualStageProps {
  styleType?: VisualStyleType;
  accentColor?: string;
  title?: string;
  imageUrl?: string;
  visualData?: {
    items?: VisualItem[];
    leftLabel?: string;
    rightLabel?: string;
    metricValue?: string;
    metricUnit?: string;
  };
}

export const VisualStage: React.FC<VisualStageProps> = ({
  styleType = 'flat-2d-vector',
  accentColor = '#38BDF8',
  title = '',
  imageUrl,
  visualData,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 110 },
  });

  const pulse = Math.sin(frame * 0.12) * 6;
  const rotateSlow = (frame * 1.5) % 360;

  // 1. KINETIC TYPOGRAPHY (Gelombang equalizer audio + tipografi ritmis latar)
  if (styleType === 'kinetic-typography') {
    const words = title.split(' ').filter(Boolean);
    return (
      <div
        style={{
          width: '100%',
          height: 460,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 28,
          backgroundColor: 'rgba(15, 23, 42, 0.6)',
          border: `1px solid ${accentColor}33`,
        }}
      >
        {/* Bar Equalizer Audio */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', height: 140 }}>
          {Array.from({ length: 16 }).map((_, i) => {
            const barHeight =
              30 + Math.abs(Math.sin(frame * 0.22 + i * 0.7)) * 100 * enter;
            return (
              <div
                key={i}
                style={{
                  width: 14,
                  height: barHeight,
                  borderRadius: 99,
                  backgroundColor: i % 2 === 0 ? accentColor : '#F8FAFC',
                  opacity: 0.85,
                }}
              />
            );
          })}
        </div>

        {/* Gema Kata Ritmis */}
        <div
          style={{
            marginTop: 28,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 14,
            justifyContent: 'center',
            padding: '0 24px',
          }}
        >
          {words.map((w, idx) => {
            const pop = spring({
              frame: Math.max(0, frame - idx * 5),
              fps,
              config: { damping: 10, stiffness: 160 },
            });
            return (
              <span
                key={idx}
                style={{
                  fontSize: 42,
                  fontWeight: 900,
                  color: idx % 2 === 0 ? accentColor : '#FFFFFF',
                  transform: `scale(${pop})`,
                  textTransform: 'uppercase',
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. INFOGRAPHIC / DATA VISUALIZATION (Grafik batang & persentase naik)
  if (styleType === 'infographic') {
    const items: VisualItem[] =
      visualData?.items && visualData.items.length > 0
        ? visualData.items.slice(0, 4)
        : [
            { label: 'Standar', value: 95 },
            { label: 'Aktual', value: 45 },
            { label: 'Target', value: 100 },
          ];
    const maxVal = Math.max(...items.map((d) => d.value), 100);

    return (
      <div
        style={{
          width: '100%',
          height: 460,
          padding: 36,
          borderRadius: 28,
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          border: `2px solid ${accentColor}44`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: '#94A3B8', fontSize: 22, fontWeight: 700 }}>
            ANALISIS DATA & METRIK
          </span>
          <span
            style={{
              color: accentColor,
              fontSize: 24,
              fontWeight: 800,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {visualData?.metricValue || 'LIVE CHART'}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-around',
            height: 290,
            paddingTop: 20,
            borderBottom: '2px solid rgba(148,163,184,0.3)',
          }}
        >
          {items.map((item, idx) => {
            const barProgress = spring({
              frame: Math.max(0, frame - idx * 6),
              fps,
              config: { damping: 14, stiffness: 100 },
            });
            const pct = Math.min(100, Math.max(10, (item.value / maxVal) * 100));
            const currentVal = Math.round(item.value * barProgress);

            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  width: 140,
                  height: '100%',
                  justifyContent: 'flex-end',
                }}
              >
                <span
                  style={{
                    color: '#FFFFFF',
                    fontSize: 28,
                    fontWeight: 800,
                    marginBottom: 10,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {currentVal}
                  {visualData?.metricUnit || '%'}
                </span>
                <div
                  style={{
                    width: 84,
                    height: `${pct * 0.72 * barProgress}%`,
                    background:
                      idx === 1
                        ? 'linear-gradient(180deg, #F43F5E 0%, #9F1239 100%)'
                        : `linear-gradient(180deg, ${accentColor} 0%, #0369A1 100%)`,
                    borderRadius: '14px 14px 0 0',
                    boxShadow: `0 0 24px ${accentColor}44`,
                  }}
                />
                <span
                  style={{
                    color: '#CBD5E1',
                    fontSize: 22,
                    fontWeight: 700,
                    marginTop: 12,
                    textAlign: 'center',
                  }}
                >
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 3. FLAT 2D VECTOR (Ilustrasi mekanik / sistem minimalis warna solid)
  if (styleType === 'flat-2d-vector') {
    return (
      <div
        style={{
          width: '100%',
          height: 460,
          borderRadius: 28,
          backgroundColor: '#1E293B',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
          transform: `scale(${enter})`,
        }}
      >
        <svg width="520" height="380" viewBox="0 0 520 380">
          {/* Lingkaran Latar Solid */}
          <circle cx="260" cy="190" r="150" fill={accentColor} fillOpacity="0.14" />
          <circle cx="260" cy="190" r="110" fill={accentColor} fillOpacity="0.22" />

          {/* Roda Gigi Besar Berputar */}
          <g transform={`translate(210, 175) rotate(${rotateSlow})`}>
            <circle cx="0" cy="0" r="64" fill={accentColor} />
            <circle cx="0" cy="0" r="26" fill="#1E293B" />
            {Array.from({ length: 8 }).map((_, i) => (
              <rect
                key={i}
                x="-10"
                y="-80"
                width="20"
                height="22"
                rx="4"
                fill={accentColor}
                transform={`rotate(${i * 45})`}
              />
            ))}
          </g>

          {/* Roda Gigi Kecil Berlawanan Arah */}
          <g transform={`translate(325, 230) rotate(${-rotateSlow * 1.5})`}>
            <circle cx="0" cy="0" r="42" fill="#FACC15" />
            <circle cx="0" cy="0" r="16" fill="#1E293B" />
            {Array.from({ length: 6 }).map((_, i) => (
              <rect
                key={i}
                x="-8"
                y="-54"
                width="16"
                height="16"
                rx="3"
                fill="#FACC15"
                transform={`rotate(${i * 60})`}
              />
            ))}
          </g>

          {/* Indikator Status Melayang */}
          <rect
            x="140"
            y={55 + pulse * 0.5}
            width="240"
            height="44"
            rx="22"
            fill="#0F172A"
            stroke={accentColor}
            strokeWidth="3"
          />
          <circle cx="170" cy={77 + pulse * 0.5} r="8" fill="#22C55E" />
          <text
            x="192"
            y={84 + pulse * 0.5}
            fill="#FFFFFF"
            fontSize="20"
            fontWeight="bold"
            fontFamily="sans-serif"
          >
            SYSTEM ACTIVE
          </text>
        </svg>
      </div>
    );
  }

  // 4. ISOMETRIC (Blok alur kerja 30 derajat untuk sistem/pabrik)
  if (styleType === 'isometric') {
    const blocks = [
      { label: visualData?.leftLabel || 'INPUT', color: '#0284C7', delay: 0 },
      { label: 'PROSES', color: accentColor, delay: 8 },
      { label: visualData?.rightLabel || 'OUTPUT', color: '#10B981', delay: 16 },
    ];

    return (
      <div
        style={{
          width: '100%',
          height: 460,
          borderRadius: 28,
          backgroundColor: 'rgba(15, 23, 42, 0.75)',
          border: `1px solid ${accentColor}33`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 36,
        }}
      >
        {blocks.map((b, idx) => {
          const lift = spring({
            frame: Math.max(0, frame - b.delay),
            fps,
            config: { damping: 12, stiffness: 120 },
          });
          const floatY = Math.sin((frame + idx * 15) * 0.1) * 8;

          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                transform: `translateY(${(1 - lift) * 60 + floatY}px) scale(${lift})`,
              }}
            >
              {/* Kubus Isometrik SVG */}
              <svg width="210" height="220" viewBox="0 0 200 200">
                {/* Sisi Atas */}
                <polygon points="100,20 180,65 100,110 20,65" fill={b.color} />
                {/* Sisi Kiri */}
                <polygon
                  points="20,65 100,110 100,185 20,140"
                  fill={b.color}
                  style={{ filter: 'brightness(0.75)' }}
                />
                {/* Sisi Kanan */}
                <polygon
                  points="180,65 100,110 100,185 180,140"
                  fill={b.color}
                  style={{ filter: 'brightness(0.55)' }}
                />
              </svg>
              <span
                style={{
                  marginTop: 8,
                  padding: '8px 18px',
                  borderRadius: 12,
                  backgroundColor: '#0F172A',
                  border: `2px solid ${b.color}`,
                  color: '#FFFFFF',
                  fontSize: 22,
                  fontWeight: 800,
                }}
              >
                {b.label}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  // 5. WHITEBOARD / LINE DRAWING (Papan tulis putih dengan garis digambar tangan)
  if (styleType === 'whiteboard') {
    const drawProgress = interpolate(frame, [0, Math.min(35, durationInFrames * 0.6)], [600, 0], {
      extrapolateRight: 'clamp',
    });

    return (
      <div
        style={{
          width: '100%',
          height: 460,
          borderRadius: 28,
          backgroundColor: '#F8FAFC',
          border: '8px solid #CBD5E1',
          boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 28,
        }}
      >
        <svg width="680" height="320" viewBox="0 0 680 320">
          {/* Kotak Diagram Tangan */}
          <rect
            x="40"
            y="90"
            width="160"
            height="110"
            rx="14"
            fill="none"
            stroke="#0F172A"
            strokeWidth="5"
            strokeDasharray="600"
            strokeDashoffset={drawProgress}
          />
          <text x="120" y="152" textAnchor="middle" fill="#0F172A" fontSize="24" fontWeight="bold">
            {visualData?.leftLabel || 'MASALAH'}
          </text>

          {/* Panah Penghubung */}
          <path
            d="M 215 145 L 315 145 M 295 128 L 318 145 L 295 162"
            fill="none"
            stroke="#DC2626"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="600"
            strokeDashoffset={drawProgress}
          />

          {/* Lingkaran Fokus */}
          <circle
            cx="480"
            cy="145"
            r="95"
            fill="none"
            stroke="#0284C7"
            strokeWidth="6"
            strokeDasharray="600"
            strokeDashoffset={drawProgress}
          />
          <text x="480" y="152" textAnchor="middle" fill="#0284C7" fontSize="24" fontWeight="bold">
            {visualData?.rightLabel || 'SOLUSI'}
          </text>
        </svg>
        <span style={{ color: '#475569', fontSize: 22, fontWeight: 700 }}>
          SKEMA KONSEP VISUAL
        </span>
      </div>
    );
  }

  // 6. STICK FIGURE / CHARACTER ANIMATION (Tokoh bergerak menjelaskan)
  if (styleType === 'stick-figure') {
    const armWave = Math.sin(frame * 0.25) * 28;
    const headBob = Math.sin(frame * 0.15) * 5;

    return (
      <div
        style={{
          width: '100%',
          height: 460,
          borderRadius: 28,
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          border: `2px solid ${accentColor}44`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="640" height="400" viewBox="0 0 640 400">
          {/* Lantai */}
          <line x1="80" y1="350" x2="560" y2="350" stroke="#475569" strokeWidth="4" />

          {/* Karakter Stick Figure */}
          <g transform="translate(210, 120)">
            {/* Kepala */}
            <circle
              cx="0"
              cy={headBob}
              r="36"
              fill="#0F172A"
              stroke={accentColor}
              strokeWidth="6"
            />
            {/* Mata */}
            <circle cx="-10" cy={headBob - 4} r="4" fill="#FFFFFF" />
            <circle cx="12" cy={headBob - 4} r="4" fill="#FFFFFF" />
            {/* Badan */}
            <line x1="0" y1={36 + headBob} x2="0" y2="140" stroke="#FFFFFF" strokeWidth="6" />
            {/* Tangan Kiri */}
            <line x1="0" y1="65" x2="-55" y2="115" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
            {/* Tangan Kanan Menunjuk Papan */}
            <line
              x1="0"
              y1="65"
              x2="85"
              y2={45 + armWave * 0.4}
              stroke={accentColor}
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Kaki */}
            <line x1="0" y1="140" x2="-40" y2="225" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
            <line x1="0" y1="140" x2="40" y2="225" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
          </g>

          {/* Gelembung Pikiran / Poin */}
          <rect
            x="330"
            y={85 + pulse * 0.5}
            width="240"
            height="120"
            rx="24"
            fill={accentColor}
          />
          <polygon points="330,145 305,160 330,175" fill={accentColor} />
          <text
            x="450"
            y={152 + pulse * 0.5}
            textAnchor="middle"
            fill="#0F172A"
            fontSize="26"
            fontWeight="900"
          >
            {visualData?.metricValue || 'POIN KUNCI!'}
          </text>
        </svg>
      </div>
    );
  }

  // 7. PAPER CUT-OUT / VINTAGE PAPER (Kolase kertas berlapis dengan bayangan)
  if (styleType === 'paper-cutout') {
    const tilt = Math.sin(frame * 0.08) * 2;
    return (
      <div
        style={{
          width: '100%',
          height: 460,
          borderRadius: 28,
          backgroundColor: '#E7E5E4',
          backgroundImage: 'radial-gradient(#A8A29E 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Layer Kertas Belakang */}
        <div
          style={{
            position: 'absolute',
            width: 580,
            height: 320,
            backgroundColor: '#D6D3D1',
            borderRadius: 12,
            transform: `rotate(${-4 - tilt}deg) scale(${enter})`,
            boxShadow: '0 14px 28px rgba(0,0,0,0.25)',
          }}
        />
        {/* Layer Kertas Utama */}
        <div
          style={{
            width: 560,
            height: 300,
            backgroundColor: '#FEF3C7',
            borderRadius: 10,
            padding: 32,
            transform: `rotate(${2 + tilt}deg) scale(${enter})`,
            boxShadow: '0 18px 36px rgba(0,0,0,0.32)',
            border: '2px dashed #B45309',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          <span
            style={{
              backgroundColor: '#B45309',
              color: '#FEF3C7',
              padding: '6px 18px',
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: '0.1em',
              marginBottom: 18,
            }}
          >
            ARSIP & DOKUMENTASI
          </span>
          <div style={{ color: '#1C1917', fontSize: 38, fontWeight: 900 }}>
            {visualData?.metricValue || title}
          </div>
        </div>
      </div>
    );
  }

  // 8. 3D MOTION GRAPHIC (Objek 3D berputar dengan pencahayaan & bayangan)
  if (styleType === '3d-motion') {
    const rotY = Math.sin(frame * 0.08) * 24;
    const rotX = Math.cos(frame * 0.06) * 12;

    return (
      <div
        style={{
          width: '100%',
          height: 460,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: '1000px',
        }}
      >
        <div
          style={{
            width: 440,
            height: 340,
            borderRadius: 36,
            background: `linear-gradient(135deg, ${accentColor} 0%, #1E3A8A 60%, #0F172A 100%)`,
            boxShadow: `0 30px 60px rgba(0,0,0,0.65), inset 0 2px 20px rgba(255,255,255,0.45)`,
            transform: `rotateY(${rotY}deg) rotateX(${rotX}deg) scale(${enter})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px solid rgba(255,255,255,0.35)',
            padding: 28,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: '50%',
              background: 'radial-gradient(circle at 30% 30%, #FFFFFF, #38BDF8, #0369A1)',
              boxShadow: '0 12px 24px rgba(0,0,0,0.4)',
              marginBottom: 24,
            }}
          />
          <span style={{ color: '#FFFFFF', fontSize: 36, fontWeight: 900 }}>
            {visualData?.metricValue || '3D ENGINE VIEW'}
          </span>
        </div>
      </div>
    );
  }

  // 10. ABSTRACT / LIQUID / GLITCH (Bentuk organik & efek glitch energik)
  if (styleType === 'abstract-glitch') {
    const glitchShift = frame % 12 < 3 ? (frame % 2 === 0 ? 12 : -12) : 0;
    const morphRadius = `${40 + Math.sin(frame * 0.1) * 15}% ${
      60 - Math.sin(frame * 0.1) * 15
    }% ${55 + Math.cos(frame * 0.12) * 15}% ${45 - Math.cos(frame * 0.12) * 15}%`;

    return (
      <div
        style={{
          width: '100%',
          height: 460,
          borderRadius: 28,
          backgroundColor: '#090D16',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Blob Cairan Neon */}
        <div
          style={{
            width: 340,
            height: 340,
            borderRadius: morphRadius,
            background: `linear-gradient(45deg, ${accentColor}, #EC4899, #8B5CF6)`,
            filter: 'blur(2px)',
            transform: `rotate(${rotateSlow}deg) scale(${enter})`,
            opacity: 0.85,
          }}
        />
        {/* Teks Glitch di Tengah */}
        <div
          style={{
            position: 'absolute',
            fontSize: 48,
            fontWeight: 900,
            color: '#FFFFFF',
            textShadow: `${glitchShift}px 0 #EF4444, ${-glitchShift}px 0 #06B6D4`,
            letterSpacing: '0.06em',
          }}
        >
          {visualData?.metricValue || 'ALERT'}
        </div>
      </div>
    );
  }

  // 9. MIXED MEDIA / CINEMATIC (Bingkai foto sinematik dengan HUD teknis)
  const imgZoom = interpolate(frame, [0, durationInFrames], [1.0, 1.14], {
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        width: '100%',
        height: 460,
        borderRadius: 28,
        overflow: 'hidden',
        position: 'relative',
        border: `2px solid ${accentColor}66`,
        boxShadow: '0 20px 50px rgba(0,0,0,0.55)',
        transform: `scale(${enter})`,
      }}
    >
      {imageUrl ? (
        <Img
          src={imageUrl}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${imgZoom})`,
          }}
        />
      ) : (
        <div
          style={{
            width: '100%',
            height: '100%',
            background: `linear-gradient(135deg, #0F172A 0%, #1E293B 100%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: accentColor,
            fontSize: 32,
            fontWeight: 800,
          }}
        >
          {title}
        </div>
      )}

      {/* Overlay Frame HUD Sinematik */}
      <div
        style={{
          position: 'absolute',
          inset: 16,
          border: '1px solid rgba(255,255,255,0.25)',
          borderRadius: 18,
          pointerEvents: 'none',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          padding: 20,
          background: 'linear-gradient(180deg, transparent 55%, rgba(10,15,28,0.85) 100%)',
        }}
      >
        <span style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 700 }}>
          REC ● 4K MOTION
        </span>
        <span style={{ color: accentColor, fontSize: 22, fontWeight: 800 }}>
          {visualData?.metricValue || 'VISUAL FEED'}
        </span>
      </div>
    </div>
  );
};
