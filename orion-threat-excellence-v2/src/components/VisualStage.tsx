import React from 'react';
import {
  useCurrentFrame,
  useVideoConfig,
  spring,
} from 'remotion';

export type VisualLayoutType =
  | 'hero-hook'
  | 'split-comparison'
  | 'process-flow'
  | 'bullet-cards'
  | 'cycle-loop'
  | 'metric-chart';

export type IconKind = 'gear' | 'alert' | 'check' | 'chart' | 'bolt' | 'shield';

export interface ComparisonSide {
  label: string;
  points: string[];
  isPositive?: boolean;
}

export interface ChartItem {
  label: string;
  value: number;
  unit?: string;
}

export interface ContentVisualData {
  leftSide?: ComparisonSide;
  rightSide?: ComparisonSide;
  steps?: {
    title: string;
    detail?: string;
    icon?: IconKind;
  }[];
  metrics?: ChartItem[];
  highlightStat?: string;
}

export interface VisualStageProps {
  layoutType: VisualLayoutType;
  accentColor?: string;
  visualData?: ContentVisualData;
}

// Ikon Vektor Teknis Otomatis
const SmartTechIcon: React.FC<{ kind?: IconKind; color: string; index: number }> = ({
  kind,
  color,
  index,
}) => {
  const autoKinds: IconKind[] = ['bolt', 'gear', 'shield', 'chart'];
  const resolved = kind || autoKinds[index % autoKinds.length];

  if (resolved === 'alert') {
    return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    );
  }
  if (resolved === 'check') {
    return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.8">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    );
  }
  if (resolved === 'chart') {
    return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    );
  }
  if (resolved === 'shield') {
    return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    );
  }
  if (resolved === 'gear') {
    return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    );
  }
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
};

export const VisualStage: React.FC<VisualStageProps> = ({
  layoutType = 'bullet-cards',
  accentColor = '#38BDF8',
  visualData,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // 1. SPLIT COMPARISON
  if (layoutType === 'split-comparison') {
    const left = visualData?.leftSide || {
      label: 'SEBELUM / MASALAH',
      points: ['Proses lambat', 'Banyak pemborosan'],
      isPositive: false,
    };
    const right = visualData?.rightSide || {
      label: 'SESUDAH / SOLUSI',
      points: ['Alur efisien', 'Kualitas terjaga'],
      isPositive: true,
    };

    const leftEnter = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
    const rightEnter = spring({
      frame: Math.max(0, frame - 12),
      fps,
      config: { damping: 14, stiffness: 120 },
    });

    const renderCard = (side: ComparisonSide, progress: number, defaultGood: boolean) => {
      const good = side.isPositive ?? defaultGood;
      const borderColor = good ? '#10B981' : '#EF4444';
      const badgeBg = good ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)';

      return (
        <div
          style={{
            flex: 1,
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            border: `2px solid ${borderColor}`,
            boxShadow: `0 12px 32px ${good ? 'rgba(16,185,129,0.16)' : 'rgba(239,68,68,0.16)'}`,
            borderRadius: 28,
            padding: '28px 32px',
            transform: `translateY(${(1 - progress) * 40}px) scale(${0.95 + progress * 0.05})`,
            opacity: progress,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span
              style={{
                padding: '7px 18px',
                borderRadius: 999,
                backgroundColor: badgeBg,
                color: borderColor,
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: '0.06em',
              }}
            >
              {good ? '✓ ' : '✕ '}
              {side.label}
            </span>
            <SmartTechIcon kind={good ? 'check' : 'alert'} color={borderColor} index={0} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {(side.points || []).slice(0, 3).map((pt, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  fontSize: 28,
                  fontWeight: 600,
                  color: '#F1F5F9',
                }}
              >
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    backgroundColor: borderColor,
                    flexShrink: 0,
                  }}
                />
                <span>{pt}</span>
              </div>
            ))}
          </div>
        </div>
      );
    };

    return (
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 22 }}>
        {renderCard(left, leftEnter, false)}
        {renderCard(right, rightEnter, true)}
      </div>
    );
  }

  // 2. PROCESS FLOW
  if (layoutType === 'process-flow') {
    const steps =
      visualData?.steps && visualData.steps.length > 0
        ? visualData.steps.slice(0, 4)
        : [
            { title: 'Tahap 1: Identifikasi', detail: 'Petakan aliran kerja aktual' },
            { title: 'Tahap 2: Eliminasi', detail: 'Hapus aktivitas tanpa nilai tambah' },
            { title: 'Tahap 3: Standarisasi', detail: 'Kunci proses optimal' },
          ];

    const stepInterval = Math.max(12, Math.floor((durationInFrames * 0.7) / steps.length));

    return (
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {steps.map((st, idx) => {
          const delay = idx * stepInterval;
          const spr = spring({
            frame: Math.max(0, frame - delay),
            fps,
            config: { damping: 14, stiffness: 130 },
          });
          const isCurrent =
            frame >= delay && (idx === steps.length - 1 || frame < (idx + 1) * stepInterval);

          return (
            <React.Fragment key={idx}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 22,
                  padding: '22px 26px',
                  borderRadius: 24,
                  backgroundColor: isCurrent
                    ? 'rgba(14, 116, 144, 0.38)'
                    : 'rgba(15, 23, 42, 0.88)',
                  border: `2px solid ${isCurrent ? accentColor : 'rgba(148,163,184,0.28)'}`,
                  boxShadow: isCurrent ? `0 0 28px ${accentColor}33` : 'none',
                  transform: `translateX(${(1 - spr) * -50}px)`,
                  opacity: spr,
                }}
              >
                <div
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: 16,
                    backgroundColor: isCurrent ? accentColor : '#1E293B',
                    color: isCurrent ? '#0F172A' : '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 28,
                    fontWeight: 900,
                    flexShrink: 0,
                  }}
                >
                  {idx + 1}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
                  <span style={{ color: '#FFFFFF', fontSize: 30, fontWeight: 800 }}>
                    {st.title}
                  </span>
                  {st.detail ? (
                    <span style={{ color: '#CBD5E1', fontSize: 24, fontWeight: 500 }}>
                      {st.detail}
                    </span>
                  ) : null}
                </div>
                <SmartTechIcon
                  kind={st.icon}
                  color={isCurrent ? accentColor : '#64748B'}
                  index={idx}
                />
              </div>

              {idx < steps.length - 1 ? (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    opacity: spr,
                    marginTop: -6,
                    marginBottom: -6,
                  }}
                >
                  <svg width="36" height="28" viewBox="0 0 36 28">
                    <path
                      d="M18 2 L18 22 M9 14 L18 24 L27 14"
                      stroke={accentColor}
                      strokeWidth="4"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>
    );
  }

  // 3. CYCLE LOOP
  if (layoutType === 'cycle-loop') {
    const steps =
      visualData?.steps && visualData.steps.length > 0
        ? visualData.steps.slice(0, 4)
        : [
            { title: 'PLAN', detail: 'Rencanakan perbaikan' },
            { title: 'DO', detail: 'Uji coba di lapangan' },
            { title: 'CHECK', detail: 'Evaluasi hasil' },
            { title: 'ACT', detail: 'Standarisasi' },
          ];

    const ringRotate = (frame * 1.1) % 360;
    const stepInterval = Math.max(10, Math.floor((durationInFrames * 0.65) / steps.length));

    return (
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 28,
        }}
      >
        <div style={{ position: 'relative', width: 230, height: 230 }}>
          <svg
            width="230"
            height="230"
            viewBox="0 0 230 230"
            style={{ transform: `rotate(${ringRotate}deg)` }}
          >
            <circle
              cx="115"
              cy="115"
              r="92"
              fill="none"
              stroke={accentColor}
              strokeWidth="10"
              strokeDasharray="110 34"
              strokeLinecap="round"
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
            }}
          >
            <span style={{ color: accentColor, fontSize: 22, fontWeight: 900 }}>SIKLUS</span>
            <span style={{ color: '#FFFFFF', fontSize: 26, fontWeight: 900 }}>KONTINU</span>
          </div>
        </div>

        <div
          style={{
            width: '100%',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 18,
          }}
        >
          {steps.map((st, idx) => {
            const spr = spring({
              frame: Math.max(0, frame - idx * stepInterval),
              fps,
              config: { damping: 13, stiffness: 130 },
            });
            return (
              <div
                key={idx}
                style={{
                  backgroundColor: 'rgba(15, 23, 42, 0.9)',
                  border: `2px solid ${accentColor}66`,
                  borderRadius: 22,
                  padding: '20px 22px',
                  transform: `scale(${spr})`,
                  opacity: spr,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <span style={{ color: accentColor, fontSize: 24, fontWeight: 900 }}>
                  0{idx + 1}. {st.title}
                </span>
                {st.detail ? (
                  <span style={{ color: '#E2E8F0', fontSize: 23, fontWeight: 500, lineHeight: 1.3 }}>
                    {st.detail}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. METRIC CHART (Diperbaiki: mendukung angka negatif seperti -50% secara proporsional)
  if (layoutType === 'metric-chart') {
    const metrics: ChartItem[] =
      visualData?.metrics && visualData.metrics.length > 0
        ? visualData.metrics.slice(0, 4)
        : [
            { label: 'Sebelum', value: 45, unit: '%' },
            { label: 'Sesudah', value: 90, unit: '%' },
          ];
    const maxVal = Math.max(...metrics.map((m) => Math.abs(m.value)), 100);

    return (
      <div
        style={{
          width: '100%',
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          border: `2px solid ${accentColor}55`,
          borderRadius: 28,
          padding: '32px 36px',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        {visualData?.highlightStat ? (
          <div
            style={{
              alignSelf: 'flex-start',
              padding: '8px 20px',
              borderRadius: 999,
              backgroundColor: `${accentColor}22`,
              color: accentColor,
              fontSize: 24,
              fontWeight: 900,
            }}
          >
            {visualData.highlightStat}
          </div>
        ) : null}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {metrics.map((m, idx) => {
            const spr = spring({
              frame: Math.max(0, frame - idx * 8),
              fps,
              config: { damping: 14, stiffness: 100 },
            });
            const absVal = Math.abs(m.value);
            const widthPct = Math.min(100, Math.max(12, (absVal / maxVal) * 100));
            const animatedVal = Math.round(m.value * spr);
            const isReduction = m.value < 0;

            return (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ color: '#F8FAFC', fontSize: 28, fontWeight: 700 }}>
                    {m.label}
                  </span>
                  <span
                    style={{
                      color: isReduction
                        ? '#38BDF8'
                        : idx === metrics.length - 1
                        ? '#10B981'
                        : accentColor,
                      fontSize: 34,
                      fontWeight: 900,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {animatedVal}
                    {m.unit || '%'}
                  </span>
                </div>
                <div
                  style={{
                    width: '100%',
                    height: 28,
                    backgroundColor: 'rgba(255,255,255,0.12)',
                    borderRadius: 999,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${widthPct * spr}%`,
                      height: '100%',
                      background: isReduction
                        ? 'linear-gradient(90deg, #0284C7, #38BDF8)'
                        : idx === metrics.length - 1
                        ? 'linear-gradient(90deg, #059669, #10B981)'
                        : `linear-gradient(90deg, #0284C7, ${accentColor})`,
                      borderRadius: 999,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 5. BULLET CARDS
  const items =
    visualData?.steps && visualData.steps.length > 0
      ? visualData.steps.slice(0, 4)
      : [];

  if (items.length === 0) return null;

  const interval = Math.max(10, Math.floor((durationInFrames * 0.72) / items.length));

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 18 }}>
      {items.map((item, idx) => {
        const delay = idx * interval;
        const spr = spring({
          frame: Math.max(0, frame - delay),
          fps,
          config: { damping: 13, stiffness: 130 },
        });
        const active =
          frame >= delay && (idx === items.length - 1 || frame < (idx + 1) * interval);

        return (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              padding: '24px 28px',
              borderRadius: 24,
              backgroundColor: active
                ? 'rgba(14, 116, 144, 0.36)'
                : 'rgba(15, 23, 42, 0.88)',
              border: `2px solid ${active ? accentColor : 'rgba(148,163,184,0.25)'}`,
              boxShadow: active ? `0 0 26px ${accentColor}33` : 'none',
              transform: `translateY(${(1 - spr) * 32}px) scale(${0.96 + spr * 0.04})`,
              opacity: spr,
            }}
          >
            <div
              style={{
                padding: '8px 16px',
                borderRadius: 14,
                backgroundColor: active ? accentColor : 'rgba(56, 189, 248, 0.18)',
                color: active ? '#0F172A' : accentColor,
                fontSize: 24,
                fontWeight: 900,
                flexShrink: 0,
              }}
            >
              0{idx + 1}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
              <span style={{ color: '#FFFFFF', fontSize: 30, fontWeight: 800, lineHeight: 1.25 }}>
                {item.title}
              </span>
              {item.detail ? (
                <span style={{ color: '#CBD5E1', fontSize: 24, fontWeight: 500, lineHeight: 1.35 }}>
                  {item.detail}
                </span>
              ) : null}
            </div>
            <SmartTechIcon
              kind={item.icon}
              color={active ? accentColor : '#64748B'}
              index={idx}
            />
          </div>
        );
      })}
    </div>
  );
};
