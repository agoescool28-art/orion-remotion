import React from 'react';
import {
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
} from 'remotion';

export type TextAnimationType =
  | 'typewriter'
  | 'tracking'
  | 'letter-wave'
  | 'mask-reveal'
  | 'highlighter-wipe'
  | 'blur-in'
  | 'counting'
  | 'spring-pop'
  | 'text-morph'
  | 'scramble';

interface TextAnimatorProps {
  text: string;
  secondaryText?: string; // Khusus untuk efek 'text-morph'
  animation: TextAnimationType;
  delay?: number; // Delay dalam frame (default: 0)
  durationInFrames?: number; // Durasi animasi (default: 30 frame / 1 detik)
  highlightColor?: string; // Warna stabilo untuk 'highlighter-wipe'
  className?: string;
  style?: React.CSSProperties;
}

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*';

export const TextAnimator: React.FC<TextAnimatorProps> = ({
  text,
  secondaryText = '',
  animation,
  delay = 0,
  durationInFrames = 30,
  highlightColor = '#FACC15', // Kuning stabilo default
  className = '',
  style = {},
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const activeFrame = Math.max(0, frame - delay);

  // Progress standar 0 -> 1
  const progress = interpolate(
    activeFrame,
    [0, durationInFrames],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // 1. TYPEWRITER
  if (animation === 'typewriter') {
    const charsToShow = Math.floor(progress * text.length);
    const showCursor = activeFrame % 16 < 8 && progress < 1;
    return (
      <span className={className} style={style}>
        {text.slice(0, charsToShow)}
        {showCursor && <span style={{ opacity: 0.8 }}>|</span>}
      </span>
    );
  }

  // 2. TRACKING (Jarak huruf melebar)
  if (animation === 'tracking') {
    const letterSpacing = interpolate(progress, [0, 1], [-0.08, 0.12]);
    const opacity = interpolate(progress, [0, 0.4], [0, 1], {
      extrapolateRight: 'clamp',
    });
    return (
      <span
        className={className}
        style={{
          ...style,
          display: 'inline-block',
          letterSpacing: `${letterSpacing}em`,
          opacity,
        }}
      >
        {text}
      </span>
    );
  }

  // 3. LETTER WAVE (Huruf naik turun bergelombang)
  if (animation === 'letter-wave') {
    return (
      <span className={className} style={{ ...style, display: 'inline-flex' }}>
        {text.split('').map((char, idx) => {
          const wave = Math.sin((activeFrame - idx * 3) * 0.25) * 10;
          const entry = interpolate(activeFrame - idx * 2, [0, 10], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          return (
            <span
              key={idx}
              style={{
                display: 'inline-block',
                transform: `translateY(${wave * entry}px)`,
                opacity: entry,
                whiteSpace: char === ' ' ? 'pre' : 'normal',
              }}
            >
              {char}
            </span>
          );
        })}
      </span>
    );
  }

  // 4. MASK REVEAL (Kata naik dari balik garis)
  if (animation === 'mask-reveal') {
    const spr = spring({
      frame: activeFrame,
      fps,
      config: { damping: 14, stiffness: 120 },
    });
    const translateY = interpolate(spr, [0, 1], [110, 0]);
    return (
      <span
        className={className}
        style={{
          ...style,
          display: 'inline-block',
          overflow: 'hidden',
          verticalAlign: 'bottom',
        }}
      >
        <span
          style={{
            display: 'inline-block',
            transform: `translateY(${translateY}%)`,
          }}
        >
          {text}
        </span>
      </span>
    );
  }

  // 5. HIGHLIGHTER WIPE (Kayak distabilo)
  if (animation === 'highlighter-wipe') {
    const wipeWidth = interpolate(progress, [0, 1], [0, 100]);
    return (
      <span
        className={className}
        style={{
          ...style,
          position: 'relative',
          display: 'inline-block',
          zIndex: 1,
          padding: '0 6px',
        }}
      >
        <span
          style={{
            position: 'absolute',
            left: 0,
            bottom: '10%',
            height: '45%',
            width: `${wipeWidth}%`,
            backgroundColor: highlightColor,
            zIndex: -1,
            borderRadius: '4px',
          }}
        />
        {text}
      </span>
    );
  }

  // 6. BLUR-IN (Buram jadi tajam)
  if (animation === 'blur-in') {
    const blur = interpolate(progress, [0, 1], [16, 0]);
    const scale = interpolate(progress, [0, 1], [1.15, 1]);
    const opacity = interpolate(progress, [0, 0.6], [0, 1], {
      extrapolateRight: 'clamp',
    });
    return (
      <span
        className={className}
        style={{
          ...style,
          display: 'inline-block',
          filter: `blur(${blur}px)`,
          transform: `scale(${scale})`,
          opacity,
        }}
      >
        {text}
      </span>
    );
  }

  // 7. COUNTING (Angka ngitung naik otomatis dari angka di dalam teks)
  if (animation === 'counting') {
    const match = text.match(/([^\d.-]*)([\d.,]+)(.*)/);
    if (!match) return <span className={className} style={style}>{text}</span>;

    const [, prefix, numStr, suffix] = match;
    const cleanNum = parseFloat(numStr.replace(/,/g, ''));
    const decimals = (numStr.split('.')[1] || '').length;
    const currentVal = interpolate(progress, [0, 1], [0, cleanNum]);
    const formatted = currentVal.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

    return (
      <span className={className} style={style}>
        {prefix}
        {formatted}
        {suffix}
      </span>
    );
  }

  // 8. SPRING POP (Muncul terus mantul)
  if (animation === 'spring-pop') {
    const spr = spring({
      frame: activeFrame,
      fps,
      config: { damping: 9, stiffness: 180, mass: 0.8 },
    });
    return (
      <span
        className={className}
        style={{
          ...style,
          display: 'inline-block',
          transform: `scale(${spr})`,
          opacity: Math.min(1, spr * 1.5),
        }}
      >
        {text}
      </span>
    );
  }

  // 9. TEXT MORPH (Kata berubah jadi kata lain)
  if (animation === 'text-morph') {
    const switchPoint = 0.5;
    const isSecond = progress >= switchPoint;
    const localProgress = isSecond
      ? (progress - switchPoint) / (1 - switchPoint)
      : 1 - progress / switchPoint;

    const blur = interpolate(localProgress, [0, 1], [12, 0]);
    const opacity = interpolate(localProgress, [0, 1], [0, 1]);

    return (
      <span
        className={className}
        style={{
          ...style,
          display: 'inline-block',
          filter: `blur(${blur}px)`,
          opacity,
        }}
      >
        {isSecond ? secondaryText || text : text}
      </span>
    );
  }

  // 10. SCRAMBLE (Huruf acak lalu kekunci)
  if (animation === 'scramble') {
    const lockedCount = Math.floor(progress * text.length);
    const scrambled = text
      .split('')
      .map((char, idx) => {
        if (char === ' ') return ' ';
        if (idx < lockedCount) return char;
        // Deterministic pseudo-random berbasis frame & index
        const seed = (activeFrame * 7 + idx * 13) % CHARS.length;
        return CHARS[seed];
      })
      .join('');

    return (
      <span className={className} style={{ ...style, fontVariantNumeric: 'tabular-nums' }}>
        {scrambled}
      </span>
    );
  }

  return <span className={className} style={style}>{text}</span>;
};
