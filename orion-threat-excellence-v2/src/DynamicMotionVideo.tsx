import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import materiData from './materi.json';

interface WordTiming {
  word: string;
  start: number;
  end: number;
}

interface LineSerie {
  label: string;
  color: string;
  points: number[];
}

interface SceneItem {
  id: number;
  startSec: number;
  endSec: number;
  startFrame: number;
  durationInFrames: number;
  layoutType: string;
  kicker: string;
  title: string;
  highlightWord: string;
  narration: string;
  mediaFile?: string | null;
  statValue: number;
  statPrefix: string;
  statSuffix: string;
  windowTitle: string;
  codeSnippet: string;
  lineSeries: LineSerie[];
  chartData: Array<{ label: string; value: number }>;
  cards: Array<{ badge: string; title: string; desc: string }>;
  steps: Array<{ step: string; title: string; desc: string }>;
  svgIcon: string;
  words: WordTiming[];
}

// ---------------------------------------------------------
// 1. SMART THEME BACKGROUNDS
// ---------------------------------------------------------
const ThemeBackground: React.FC<{ theme: string; accentColor: string }> = ({ theme, accentColor }) => {
  if (theme === 'noir-spotlight') {
    return (
      <AbsoluteFill style={{ backgroundColor: '#050505' }}>
        <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <radialGradient id="noirSpot" cx="50%" cy="12%" r="80%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.24)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.05)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          </defs>
          <polygon points="330,0 750,0 1080,1620 0,1620" fill="url(#noirSpot)" />
          <line x1="110" y1="1540" x2="970" y2="1540" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />
        </svg>
      </AbsoluteFill>
    );
  }

  if (theme === 'tech-window') {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: '#090D16',
          backgroundImage: 'radial-gradient(rgba(56, 189, 248, 0.18) 1.5px, transparent 1.5px)',
          backgroundSize: '36px 36px',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at 50% 42%, ${accentColor}26, transparent 70%)`,
          }}
        />
      </AbsoluteFill>
    );
  }

  if (theme === 'industrial-carbon') {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: '#121316',
          backgroundImage:
            'linear-gradient(rgba(245, 158, 11, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(245, 158, 11, 0.06) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
    );
  }

  if (theme === 'islamic-emerald') {
    return (
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 50% 25%, #064E3B 0%, #022C22 100%)',
        }}
      />
    );
  }

  // Default: editorial-paper
  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#F8FAFC',
        backgroundImage: 'radial-gradient(rgba(15, 23, 42, 0.08) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }}
    />
  );
};

// ---------------------------------------------------------
// 2. VISUAL COMPONENTS (MAC TERMINAL, LINE CHART, SPOTLIGHT, ETC)
// ---------------------------------------------------------
const MacWindowView: React.FC<{ windowTitle: string; codeSnippet: string; frame: number }> = ({
  windowTitle,
  codeSnippet,
  frame,
}) => {
  const textToType = codeSnippet || '$ npm run render:pro\n> Analyzing narration context...\n> Generating motion scenes... OK';
  const visibleCount = Math.min(textToType.length, Math.floor(frame * 1.9));

  return (
    <div
      style={{
        width: '900px',
        backgroundColor: '#161E2E',
        borderRadius: '22px',
        border: '1px solid rgba(148, 163, 184, 0.28)',
        boxShadow: '0 28px 65px rgba(0, 0, 0, 0.65)',
        overflow: 'hidden',
        margin: '0 auto',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '18px 24px',
          backgroundColor: '#0D131F',
          borderBottom: '1px solid rgba(148, 163, 184, 0.15)',
        }}
      >
        <span style={{ width: 15, height: 15, borderRadius: '50%', backgroundColor: '#EF4444' }} />
        <span style={{ width: 15, height: 15, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
        <span style={{ width: 15, height: 15, borderRadius: '50%', backgroundColor: '#10B981' }} />
        <span style={{ color: '#94A3B8', fontSize: 22, marginLeft: 14, fontFamily: 'monospace' }}>
          {windowTitle}
        </span>
      </div>
      <div
        style={{
          padding: '36px',
          fontFamily: 'monospace',
          fontSize: '30px',
          lineHeight: 1.55,
          color: '#E2E8F0',
          minHeight: '360px',
          whiteSpace: 'pre-wrap',
        }}
      >
        {textToType.slice(0, visibleCount)}
        <span style={{ color: '#38BDF8', opacity: frame % 18 < 9 ? 1 : 0 }}>▍</span>
      </div>
    </div>
  );
};

const LineChartView: React.FC<{ series: LineSerie[]; progress: number; isDark: boolean }> = ({
  series,
  progress,
  isDark,
}) => {
  const safeSeries =
    series && series.length > 0
      ? series
      : [
          { label: 'TREN A', color: '#4ADE80', points: [25, 35, 45, 55, 65] },
          { label: 'TREN B', color: '#F87171', points: [20, 40, 68, 85, 98] },
        ];

  const width = 840;
  const height = 420;
  const allPoints = safeSeries.flatMap((s) => s.points);
  const maxVal = Math.max(100, ...allPoints);
  const axisColor = isDark ? 'rgba(255,255,255,0.28)' : 'rgba(15,23,42,0.25)';
  const labelColor = isDark ? '#F8FAFC' : '#0F172A';

  return (
    <div style={{ width, margin: '0 auto', padding: '16px' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <line x1="0" y1={height} x2={width} y2={height} stroke={axisColor} strokeWidth="3" />
        <line x1="0" y1="0" x2="0" y2={height} stroke={axisColor} strokeWidth="3" />
        {safeSeries.map((s, idx) => {
          const pts = s.points.length > 1 ? s.points : [20, 80];
          const stepX = width / (pts.length - 1);
          const d = pts
            .map((val, i) => {
              const x = i * stepX;
              const y = height - (val / maxVal) * height;
              return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
            })
            .join(' ');
          const dashLen = 1500;
          const dashOff = dashLen * (1 - Math.min(1, progress * 1.35));

          return (
            <path
              key={idx}
              d={d}
              fill="none"
              stroke={s.color}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={dashLen}
              strokeDashoffset={dashOff}
            />
          );
        })}
      </svg>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '40px', marginTop: '28px' }}>
        {safeSeries.map((s, idx) => (
          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px', color: labelColor, fontSize: 26, fontWeight: 700 }}>
            <span style={{ width: 18, height: 18, borderRadius: '50%', backgroundColor: s.color }} />
            {s.label}
          </div>
        ))}
      </div>
    </div>
  );
};

const SpotlightFigureView: React.FC<{ svgIcon: string; frame: number; accentColor: string }> = ({
  svgIcon,
  frame,
  accentColor,
}) => {
  const floatY = Math.sin(frame / 14) * 10;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        transform: `translateY(${floatY}px)`,
      }}
    >
      {/* Karakter Siluet Minimalis Bercahaya (Gaya Video 2) */}
      <div
        style={{
          width: 260,
          height: 260,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accentColor}33 0%, transparent 72%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 24,
        }}
      >
        <svg width="160" height="190" viewBox="0 0 120 150">
          <circle cx="60" cy="34" r="22" fill="#FFFFFF" />
          <path d="M25 135 C25 85, 95 85, 95 135 Z" fill="#FFFFFF" />
        </svg>
      </div>
      <div
        style={{ width: 96, height: 96, color: accentColor, opacity: 0.9 }}
        dangerouslySetInnerHTML={{ __html: svgIcon }}
      />
    </div>
  );
};

// ---------------------------------------------------------
// 3. KARAOKE SUBTITLE BAR (SINKRON WHISPER)
// ---------------------------------------------------------
const KaraokeSubtitle: React.FC<{
  words: WordTiming[];
  fallbackText: string;
  currentTimeSec: number;
  isDark: boolean;
  accentColor: string;
}> = ({ words, fallbackText, currentTimeSec, isDark, accentColor }) => {
  const textColor = isDark ? '#F8FAFC' : '#0F172A';
  const bgPill = isDark ? 'rgba(15, 23, 42, 0.78)' : 'rgba(255, 255, 255, 0.92)';

  if (!words || words.length === 0) {
    return (
      <div
        style={{
          position: 'absolute',
          bottom: 130,
          left: 64,
          right: 64,
          backgroundColor: bgPill,
          padding: '22px 30px',
          borderRadius: 20,
          textAlign: 'center',
          fontSize: 32,
          fontWeight: 600,
          color: textColor,
          lineHeight: 1.4,
        }}
      >
        {fallbackText}
      </div>
    );
  }

  // Kelompokkan per 6 kata agar nyaman dibaca di layar HP
  const activeIdx = Math.max(
    0,
    words.findIndex((w) => currentTimeSec >= w.start && currentTimeSec <= w.end + 0.25)
  );
  const chunkIndex = Math.floor((activeIdx === -1 ? 0 : activeIdx) / 6);
  const visibleWords = words.slice(chunkIndex * 6, chunkIndex * 6 + 6);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 130,
        left: 64,
        right: 64,
        backgroundColor: bgPill,
        padding: '22px 28px',
        borderRadius: 22,
        border: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.1)'}`,
        textAlign: 'center',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '10px',
      }}
    >
      {visibleWords.map((w, i) => {
        const isCurrent = currentTimeSec >= w.start - 0.05 && currentTimeSec <= w.end + 0.15;
        return (
          <span
            key={i}
            style={{
              fontSize: 34,
              fontWeight: isCurrent ? 800 : 600,
              color: isCurrent ? accentColor : textColor,
              transform: isCurrent ? 'scale(1.06)' : 'scale(1)',
              transition: 'all 0.1s ease',
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------
// 4. SCENE RENDERER
// ---------------------------------------------------------
const SceneView: React.FC<{
  scene: SceneItem;
  theme: string;
  accentColor: string;
}> = ({ scene, theme, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isDark = theme !== 'editorial-paper';
  const primaryText = isDark ? '#FFFFFF' : '#0F172A';
  const secondaryText = isDark ? '#CBD5E1' : '#475569';
  const cardBg = isDark ? 'rgba(30, 41, 59, 0.72)' : '#FFFFFF';

  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  const progress = Math.min(1, frame / Math.max(1, scene.durationInFrames * 0.75));
  const currentTimeSec = scene.startSec + frame / fps;

  // Render judul dengan kata kunci di-highlight
  const renderTitle = () => {
    if (!scene.highlightWord || !scene.title.toUpperCase().includes(scene.highlightWord.toUpperCase())) {
      return scene.title;
    }
    const parts = scene.title.split(new RegExp(`(${scene.highlightWord})`, 'gi'));
    return parts.map((part, idx) =>
      part.toLowerCase() === scene.highlightWord.toLowerCase() ? (
        <span key={idx} style={{ color: accentColor }}>
          {part}
        </span>
      ) : (
        <span key={idx}>{part}</span>
      )
    );
  };

  return (
    <AbsoluteFill style={{ padding: '110px 64px 280px 64px', justifyContent: 'space-between' }}>
      {/* HEADER KICKER & HEADLINE */}
      <div
        style={{
          textAlign: 'center',
          opacity: enter,
          transform: `translateY(${(1 - enter) * 24}px)`,
        }}
      >
        {scene.kicker && (
          <div
            style={{
              display: 'inline-block',
              padding: '8px 20px',
              borderRadius: 999,
              backgroundColor: `${accentColor}22`,
              color: accentColor,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 3,
              marginBottom: 18,
            }}
          >
            {scene.kicker}
          </div>
        )}
        <h1
          style={{
            fontSize: 58,
            fontWeight: 900,
            color: primaryText,
            lineHeight: 1.18,
            margin: 0,
            letterSpacing: theme === 'noir-spotlight' ? 3 : 0,
          }}
        >
          {renderTitle()}
        </h1>
      </div>

      {/* AREA KONTEN VISUAL UTAMA */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: enter,
          transform: `scale(${0.94 + enter * 0.06})`,
        }}
      >
        {scene.layoutType === 'terminal-code' && (
          <MacWindowView windowTitle={scene.windowTitle} codeSnippet={scene.codeSnippet} frame={frame} />
        )}

        {scene.layoutType === 'line-chart' && (
          <LineChartView series={scene.lineSeries} progress={progress} isDark={isDark} />
        )}

        {scene.layoutType === 'spotlight-figure' && (
          <SpotlightFigureView svgIcon={scene.svgIcon} frame={frame} accentColor={accentColor} />
        )}

        {scene.layoutType === 'hero-stat' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 104, fontWeight: 900, color: accentColor, fontVariantNumeric: 'tabular-nums' }}>
              {scene.statPrefix}
              {Math.round(scene.statValue * progress).toLocaleString('id-ID')}
              {scene.statSuffix}
            </div>
            <div style={{ fontSize: 30, color: secondaryText, marginTop: 16 }}>{scene.kicker}</div>
          </div>
        )}

        {scene.layoutType === 'comparison-cards' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28, width: '100%' }}>
            {(scene.cards.length > 0
              ? scene.cards
              : [
                  { badge: 'SEBELUM', title: 'Pola Lama', desc: scene.narration.slice(0, 60) },
                  { badge: 'SESUDAH', title: 'Pola Baru', desc: 'Lebih terukur dan efektif' },
                ]
            ).map((c, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor: cardBg,
                  borderRadius: 24,
                  padding: '32px 36px',
                  border: `2px solid ${idx === 1 ? accentColor : 'rgba(148,163,184,0.2)'}`,
                }}
              >
                <div style={{ fontSize: 20, fontWeight: 800, color: accentColor, letterSpacing: 2 }}>{c.badge}</div>
                <div style={{ fontSize: 36, fontWeight: 800, color: primaryText, margin: '8px 0' }}>{c.title}</div>
                <div style={{ fontSize: 26, color: secondaryText, lineHeight: 1.4 }}>{c.desc}</div>
              </div>
            ))}
          </div>
        )}

        {scene.layoutType === 'bar-chart' && (
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 36, height: 420, width: '100%' }}>
            {(scene.chartData.length > 0
              ? scene.chartData
              : [
                  { label: 'A', value: 40 },
                  { label: 'B', value: 75 },
                  { label: 'C', value: 95 },
                ]
            ).map((bar, idx) => {
              const maxVal = Math.max(100, ...scene.chartData.map((d) => d.value));
              const barHeight = Math.max(24, (bar.value / maxVal) * 320 * progress);
              return (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 150 }}>
                  <div style={{ fontSize: 26, fontWeight: 800, color: primaryText, marginBottom: 10 }}>
                    {Math.round(bar.value * progress)}
                  </div>
                  <div
                    style={{
                      width: 96,
                      height: barHeight,
                      backgroundColor: idx === scene.chartData.length - 1 ? accentColor : `${accentColor}88`,
                      borderRadius: '16px 16px 6px 6px',
                    }}
                  />
                  <div style={{ fontSize: 22, fontWeight: 700, color: secondaryText, marginTop: 14, textAlign: 'center' }}>
                    {bar.label}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {scene.layoutType === 'timeline' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, width: '100%' }}>
            {(scene.steps.length > 0
              ? scene.steps
              : [{ step: '01', title: scene.title, desc: scene.narration }]
            ).map((st, idx) => {
              const itemOpacity = interpolate(frame, [idx * 10, idx * 10 + 15], [0, 1], { extrapolateRight: 'clamp' });
              return (
                <div
                  key={idx}
                  style={{
                    opacity: itemOpacity,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 24,
                    backgroundColor: cardBg,
                    padding: '24px 30px',
                    borderRadius: 20,
                    borderLeft: `8px solid ${accentColor}`,
                  }}
                >
                  <div style={{ fontSize: 34, fontWeight: 900, color: accentColor }}>{st.step}</div>
                  <div>
                    <div style={{ fontSize: 30, fontWeight: 800, color: primaryText }}>{st.title}</div>
                    <div style={{ fontSize: 24, color: secondaryText, marginTop: 4 }}>{st.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {scene.layoutType === 'split-media' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
            {scene.mediaFile ? (
              <Img
                src={staticFile(scene.mediaFile)}
                style={{
                  width: 820,
                  height: 460,
                  objectFit: 'cover',
                  borderRadius: 28,
                  border: `2px solid ${accentColor}55`,
                }}
              />
            ) : (
              <div
                style={{
                  width: 240,
                  height: 240,
                  borderRadius: '50%',
                  backgroundColor: `${accentColor}1A`,
                  border: `2px solid ${accentColor}55`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: accentColor,
                }}
              >
                <div style={{ width: 120, height: 120 }} dangerouslySetInnerHTML={{ __html: scene.svgIcon }} />
              </div>
            )}
          </div>
        )}
      </div>

      {/* SUBTITLE KARAOKE BAWAH */}
      <KaraokeSubtitle
        words={scene.words}
        fallbackText={scene.narration}
        currentTimeSec={currentTimeSec}
        isDark={isDark}
        accentColor={accentColor}
      />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------
// 5. ROOT COMPOSITION
// ---------------------------------------------------------
export const DynamicMotionVideo: React.FC = () => {
  const scenes = (materiData.scenes || []) as SceneItem[];
  const theme = materiData.theme || 'noir-spotlight';
  const accentColor = materiData.accentColor || '#38BDF8';

  return (
    <AbsoluteFill style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <ThemeBackground theme={theme} accentColor={accentColor} />
      {materiData.audioFile && <Audio src={staticFile(materiData.audioFile)} />}
      {scenes.map((scene) => (
        <Sequence key={scene.id} from={scene.startFrame} durationInFrames={scene.durationInFrames}>
          <SceneView scene={scene} theme={theme} accentColor={accentColor} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
