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

const STAGE_HEIGHT = 580;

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

  const pulse = Math.sin(frame * 0.12) * 8;
  const rotateSlow = (frame * 1.5) % 360;

  // 1. KINETIC TYPOGRAPHY (Gelombang equalizer audio + tipografi ritmis latar)
  if (styleType === 'kinetic-typography') {
    const words = title.split(' ').filter(Boolean);
    return (
      <div
        style={{
          width: '100%',
          height: STAGE_HEIGHT,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 32,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          border: `2px solid ${accentColor}44`,
        }}
      >
        {/* Bar Equalizer Audio */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', height: 180 }}>
          {Array.from({ length: 18 }).map((_, i) => {
            const barHeight =
              36 + Math.abs(Math.sin(frame * 0.22 + i * 0.7)) * 135 * enter;
            return (
              <div
                key={i}
                style={{
                  width: 16,
                  height: barHeight,
                  borderRadius: 99,
                  backgroundColor: i % 2 === 0 ? accentColor : '#F8FAFC',
                  opacity: 0.9,
                }}
              />
            );
          })}
        </div>

        {/* Gema Kata Ritmis */}
        <div
          style={{
            marginTop: 36,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 16,
            justifyContent: 'center',
            padding: '0 28px',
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
                  fontSize: 48,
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
          height: STAGE_HEIGHT,
          padding: 40,
          borderRadius: 32,
          backgroundColor: 'rgba(15, 23, 42, 0.88)',
          border: `2px solid ${accentColor}44`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: '#94A3B8', fontSize: 24, fontWeight: 700 }}>
            ANALISIS DATA & METRIK
          </span>
          <span
            style={{
              color: accentColor,
              fontSize: 28,
              fontWeight: 900,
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
            height: 390,
            paddingTop: 24,
            borderBottom: '3px solid rgba(148,163,184,0.35)',
          }}
        >
          {items.map((item, idx) => {
            const barProgress = spring({
              frame: Math.max(0, frame - idx * 6),
              fps,
              config: { damping: 14, stiffness: 100 },
            });
            const pct = Math.min(100, Math.max(12, (item.value / maxVal) * 100));
            const currentVal = Math.round(item.value * barProgress);

            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  width: 170,
                  height: '100%',
                  justifyContent: 'flex-end',
                }}
              >
                <span
                  style={{
                    color: '#FFFFFF',
                    fontSize: 32,
                    fontWeight: 900,
                    marginBottom: 12,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {currentVal}
                  {visualData?.metricUnit || '%'}
                </span>
                <div
                  style={{
                    width: 104,
                    height: `${pct * 0.74 * barProgress}%`,
                    background:
                      idx === 1
                        ? 'linear-gradient(180deg, #F43F5E 0%, #9F1239 100%)'
                        : `linear-gradient(180deg, ${accentColor} 0%, #0369A1 100%)`,
                    borderRadius: '18px 18px 0 0',
                    boxShadow: `0 0 28px ${accentColor}44`,
                  }}
                />
                <span
                  style={{
                    color: '#E2E8F0',
                    fontSize: 24,
                    fontWeight: 700,
                    marginTop: 14,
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

  // 3. FLAT 2D VECTOR (Ilustrasi mekanik skala besar & tajam)
  if (styleType === 'flat-2d-vector') {
    return (
      <div
        style={{
          width: '100%',
          height: STAGE_HEIGHT,
          borderRadius: 32,
          backgroundColor: '#1E293B',
          border: `2px solid ${accentColor}33`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
          transform: `scale(${enter})`,
        }}
      >
        <svg width="780" height="520" viewBox="0 0 520 380">
          <circle cx="260" cy="195" r="165" fill={accentColor} fillOpacity="0.12" />
          <circle cx="260" cy="195" r="122" fill={accentColor} fillOpacity="0.2" />

          {/* Roda Gigi Besar Berputar */}
          <g transform={`translate(195, 185) rotate(${rotateSlow})`}>
            <circle cx="0" cy="0" r="78" fill={accentColor} />
            <circle cx="0" cy="0" r="32" fill="#1E293B" />
            {Array.from({ length: 8 }).map((_, i) => (
              <rect
                key={i}
                x="-12"
                y="-96"
                width="24"
                height="26"
                rx="5"
                fill={accentColor}
                transform={`rotate(${i * 45})`}
              />
            ))}
          </g>

          {/* Roda Gigi Kecil Berlawanan Arah */}
          <g transform={`translate(340, 248) rotate(${-rotateSlow * 1.5})`}>
            <circle cx="0" cy="0" r="52" fill="#FACC15" />
            <circle cx="0" cy="0" r="20" fill="#1E293B" />
            {Array.from({ length: 6 }).map((_, i) => (
              <rect
                key={i}
                x="-10"
                y="-66"
                width="20"
                height="20"
                rx="4"
                fill="#FACC15"
                transform={`rotate(${i * 60})`}
              />
            ))}
          </g>

          {/* Indikator Status Melayang */}
          <rect
            x="120"
            y={34 + pulse * 0.5}
            width="280"
            height="50"
            rx="25"
            fill="#0F172A"
            stroke={accentColor}
            strokeWidth="3"
          />
          <circle cx="155" cy={59 + pulse * 0.5} r="9" fill="#22C55E" />
          <text
            x="178"
            y={67 + pulse * 0.5}
            fill="#FFFFFF"
            fontSize="22"
            fontWeight="bold"
            fontFamily="sans-serif"
          >
            SYSTEM ACTIVE
          </text>
        </svg>
      </div>
    );
  }

  // 4. ISOMETRIC (Blok alur kerja 30 derajat skala besar)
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
          height: STAGE_HEIGHT,
          borderRadius: 32,
          backgroundColor: 'rgba(15, 23, 42, 0.8)',
          border: `2px solid ${accentColor}33`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 32,
          padding: '0 24px',
        }}
      >
        {blocks.map((b, idx) => {
          const lift = spring({
            frame: Math.max(0, frame - b.delay),
            fps,
            config: { damping: 12, stiffness: 120 },
          });
          const floatY = Math.sin((frame + idx * 15) * 0.1) * 10;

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
              <svg width="260" height="270" viewBox="0 0 200 200">
                <polygon points="100,15 185,62 100,110 15,62" fill={b.color} />
                <polygon
                  points="15,62 100,110 100,190 15,142"
                  fill={b.color}
                  style={{ filter: 'brightness(0.75)' }}
                />
                <polygon
                  points="185,62 100,110 100,190 185,142"
                  fill={b.color}
                  style={{ filter: 'brightness(0.55)' }}
                />
              </svg>
              <span
                style={{
                  marginTop: 12,
                  padding: '10px 20px',
                  borderRadius: 14,
                  backgroundColor: '#0F172A',
                  border: `2px solid ${b.color}`,
                  color: '#FFFFFF',
                  fontSize: 22,
                  fontWeight: 800,
                  textAlign: 'center',
                  maxWidth: 250,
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

  // 5. WHITEBOARD / LINE DRAWING (Diperbaiki: teks rapi terbungkus di dalam kotak & lingkaran)
  if (styleType === 'whiteboard') {
    const drawProgress = interpolate(frame, [0, Math.min(35, durationInFrames * 0.6)], [800, 0], {
      extrapolateRight: 'clamp',
    });

    const leftText = visualData?.leftLabel || 'MASALAH';
    const rightText = visualData?.rightLabel || 'SOLUSI';

    return (
      <div
        style={{
          width: '100%',
          height: STAGE_HEIGHT,
          borderRadius: 32,
          backgroundColor: '#F8FAFC',
          border: '10px solid #CBD5E1',
          boxShadow: '0 24px 48px rgba(0,0,0,0.45)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '36px 28px',
        }}
      >
        <svg width="860" height="410" viewBox="0 0 860 410">
          {/* Kotak Kiri Lebih Lebar */}
          <rect
            x="30"
            y="105"
            width="280"
            height="190"
            rx="20"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="6"
            strokeDasharray="800"
            strokeDashoffset={drawProgress}
          />
          <foreignObject x="45" y="120" width="250" height="160">
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                color: '#0F172A',
                fontSize: leftText.length > 14 ? 26 : 30,
                fontWeight: 900,
                lineHeight: 1.25,
                wordBreak: 'break-word',
                fontFamily: 'sans-serif',
              }}
            >
              {leftText}
            </div>
          </foreignObject>

          {/* Panah Penghubung di Tengah */}
          <path
            d="M 335 200 L 475 200 M 448 175 L 480 200 L 448 225"
            fill="none"
            stroke="#DC2626"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="800"
            strokeDashoffset={drawProgress}
          />

          {/* Lingkaran Kanan Lebih Besar */}
          <circle
            cx="665"
            cy="200"
            r="155"
            fill="#EFF6FF"
            stroke="#0284C7"
            strokeWidth="7"
            strokeDasharray="800"
            strokeDashoffset={drawProgress}
          />
          <foreignObject x="545" y="120" width="240" height="160">
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                color: '#0284C7',
                fontSize: rightText.length > 14 ? 26 : 30,
                fontWeight: 900,
                lineHeight: 1.25,
                wordBreak: 'break-word',
                fontFamily: 'sans-serif',
              }}
            >
              {rightText}
            </div>
          </foreignObject>
        </svg>

        <span
          style={{
            color: '#475569',
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: '0.08em',
          }}
        >
          SKEMA KONSEP VISUAL
        </span>
      </div>
    );
  }

  // 6. STICK FIGURE / CHARACTER ANIMATION (Skala diperbesar & bubble teks fleksibel)
  if (styleType === 'stick-figure') {
    const armWave = Math.sin(frame * 0.25) * 28;
    const headBob = Math.sin(frame * 0.15) * 6;
    const bubbleText = visualData?.metricValue || 'POIN KUNCI!';

    return (
      <div
        style={{
          width: '100%',
          height: STAGE_HEIGHT,
          borderRadius: 32,
          backgroundColor: 'rgba(15, 23, 42, 0.88)',
          border: `2px solid ${accentColor}44`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="840" height="500" viewBox="0 0 680 420">
          <line x1="60" y1="370" x2="620" y2="370" stroke="#475569" strokeWidth="5" />

          {/* Karakter Stick Figure */}
          <g transform="translate(190, 115)">
            <circle
              cx="0"
              cy={headBob}
              r="42"
              fill="#0F172A"
              stroke={accentColor}
              strokeWidth="7"
            />
            <circle cx="-12" cy={headBob - 5} r="5" fill="#FFFFFF" />
            <circle cx="14" cy={headBob - 5} r="5" fill="#FFFFFF" />
            <line x1="0" y1={42 + headBob} x2="0" y2="160" stroke="#FFFFFF" strokeWidth="7" />
            <line
              x1="0"
              y1="75"
              x2="-65"
              y2="130"
              stroke="#FFFFFF"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <line
              x1="0"
              y1="75"
              x2="95"
              y2={50 + armWave * 0.4}
              stroke={accentColor}
              strokeWidth="7"
              strokeLinecap="round"
            />
            <line
              x1="0"
              y1="160"
              x2="-45"
              y2="250"
              stroke="#FFFFFF"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <line
              x1="0"
              y1="160"
              x2="45"
              y2="250"
              stroke="#FFFFFF"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </g>

          {/* Gelembung Pikiran / Poin */}
          <rect
            x="320"
            y={80 + pulse * 0.5}
            width="300"
            height="145"
            rx="28"
            fill={accentColor}
          />
          <polygon points="320,145 290,165 320,185" fill={accentColor} />
          <foreignObject x="336" y={92 + pulse * 0.5} width="268" height="120">
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                color: '#0F172A',
                fontSize: bubbleText.length > 14 ? 26 : 30,
                fontWeight: 900,
                lineHeight: 1.2,
                fontFamily: 'sans-serif',
              }}
            >
              {bubbleText}
            </div>
          </foreignObject>
        </svg>
      </div>
    );
  }

  // 7. PAPER CUT-OUT / VINTAGE PAPER
  if (styleType === 'paper-cutout') {
    const tilt = Math.sin(frame * 0.08) * 2;
    return (
      <div
        style={{
          width: '100%',
          height: STAGE_HEIGHT,
          borderRadius: 32,
          backgroundColor: '#E7E5E4',
          backgroundImage: 'radial-gradient(#A8A29E 1.5px, transparent 1.5px)',
          backgroundSize: '22px 22px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: 720,
            height: 390,
            backgroundColor: '#D6D3D1',
            borderRadius: 16,
            transform: `rotate(${-4 - tilt}deg) scale(${enter})`,
            boxShadow: '0 16px 32px rgba(0,0,0,0.28)',
          }}
        />
        <div
          style={{
            width: 700,
            height: 370,
            backgroundColor: '#FEF3C7',
            borderRadius: 14,
            padding: 40,
            transform: `rotate(${2 + tilt}deg) scale(${enter})`,
            boxShadow: '0 22px 44px rgba(0,0,0,0.34)',
            border: '3px dashed #B45309',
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
              padding: '8px 22px',
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: '0.1em',
              marginBottom: 22,
            }}
          >
            ARSIP & DOKUMENTASI
          </span>
          <div style={{ color: '#1C1917', fontSize: 44, fontWeight: 900, lineHeight: 1.2 }}>
            {visualData?.metricValue || title}
          </div>
        </div>
      </div>
    );
  }

  // 8. 3D MOTION GRAPHIC
  if (styleType === '3d-motion') {
    const rotY = Math.sin(frame * 0.08) * 24;
    const rotX = Math.cos(frame * 0.06) * 12;

    return (
      <div
        style={{
          width: '100%',
          height: STAGE_HEIGHT,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: '1000px',
        }}
      >
        <div
          style={{
            width: 560,
            height: 430,
            borderRadius: 42,
            background: `linear-gradient(135deg, ${accentColor} 0%, #1E3A8A 60%, #0F172A 100%)`,
            boxShadow: `0 34px 68px rgba(0,0,0,0.68), inset 0 2px 24px rgba(255,255,255,0.45)`,
            transform: `rotateY(${rotY}deg) rotateX(${rotX}deg) scale(${enter})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px solid rgba(255,255,255,0.35)',
            padding: 36,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: 124,
              height: 124,
              borderRadius: '50%',
              background: 'radial-gradient(circle at 30% 30%, #FFFFFF, #38BDF8, #0369A1)',
              boxShadow: '0 14px 28px rgba(0,0,0,0.45)',
              marginBottom: 28,
            }}
          />
          <span style={{ color: '#FFFFFF', fontSize: 42, fontWeight: 900 }}>
            {visualData?.metricValue || '3D ENGINE VIEW'}
          </span>
        </div>
      </div>
    );
  }

  // 10. ABSTRACT / LIQUID / GLITCH
  if (styleType === 'abstract-glitch') {
    const glitchShift = frame % 12 < 3 ? (frame % 2 === 0 ? 14 : -14) : 0;
    const morphRadius = `${40 + Math.sin(frame * 0.1) * 15}% ${
      60 - Math.sin(frame * 0.1) * 15
    }% ${55 + Math.cos(frame * 0.12) * 15}% ${45 - Math.cos(frame * 0.12) * 15}%`;

    return (
      <div
        style={{
          width: '100%',
          height: STAGE_HEIGHT,
          borderRadius: 32,
          backgroundColor: '#090D16',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: 420,
            height: 420,
            borderRadius: morphRadius,
            background: `linear-gradient(45deg, ${accentColor}, #EC4899, #8B5CF6)`,
            filter: 'blur(2px)',
            transform: `rotate(${rotateSlow}deg) scale(${enter})`,
            opacity: 0.85,
          }}
        />
        <div
          style={{
            position: 'absolute',
            fontSize: 56,
            fontWeight: 900,
            color: '#FFFFFF',
            textShadow: `${glitchShift}px 0 #EF4444, ${-glitchShift}px 0 #06B6D4`,
            letterSpacing: '0.06em',
            textAlign: 'center',
            padding: '0 24px',
          }}
        >
          {visualData?.metricValue || 'ALERT'}
        </div>
      </div>
    );
  }

  // 9. MIXED MEDIA / CINEMATIC
  const imgZoom = interpolate(frame, [0, durationInFrames], [1.0, 1.14], {
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        width: '100%',
        height: STAGE_HEIGHT,
        borderRadius: 32,
        overflow: 'hidden',
        position: 'relative',
        border: `2px solid ${accentColor}66`,
        boxShadow: '0 24px 54px rgba(0,0,0,0.55)',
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
            fontSize: 36,
            fontWeight: 800,
          }}
        >
          {title}
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          inset: 18,
          border: '1px solid rgba(255,255,255,0.28)',
          borderRadius: 20,
          pointerEvents: 'none',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          padding: 24,
          background: 'linear-gradient(180deg, transparent 55%, rgba(10,15,28,0.88) 100%)',
        }}
      >
        <span style={{ color: '#FFFFFF', fontSize: 24, fontWeight: 700 }}>
          REC ● 4K MOTION
        </span>
        <span style={{ color: accentColor, fontSize: 24, fontWeight: 800 }}>
          {visualData?.metricValue || 'VISUAL FEED'}
        </span>
      </div>
    </div>
  );
};
