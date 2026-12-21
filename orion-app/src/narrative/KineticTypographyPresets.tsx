import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type MotionPreset =
  | "typewriter" | "tracking" | "letter-wave" | "mask-reveal"
  | "highlighter-wipe" | "blur-in" | "counting" | "spring-pop"
  | "text-morph" | "scramble";

export type KineticTypographyProps = {
  text: string;
  preset: MotionPreset;
  startFrame?: number;
  durationFrames?: number;
  accent?: string;
  color?: string;
  fontSize?: number;
  fontWeight?: number;
  align?: "left" | "center" | "right";
  fromText?: string;
  countFrom?: number;
  countTo?: number;
  suffix?: string;
};

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const deterministicGlyph = (index: number, tick: number) =>
  GLYPHS[(index * 17 + tick * 11 + index * tick * 3) % GLYPHS.length];

export const KineticTypography: React.FC<KineticTypographyProps> = ({
  text,
  preset,
  startFrame = 0,
  durationFrames = 24,
  accent = "#E8BD69",
  color = "#F7F5EF",
  fontSize = 76,
  fontWeight = 900,
  align = "center",
  fromText,
  countFrom = 0,
  countTo = 100,
  suffix = "",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  const progress = interpolate(local, [0, Math.max(1, durationFrames)], [0, 1], clamp);
  const pop = spring({ frame: Math.max(0, local), fps, config: { damping: 25, stiffness: 82, mass: 0.95 } });
  const base: React.CSSProperties = {
    position: "relative", display: "inline-block", maxWidth: "100%",
    color, fontSize, fontWeight, lineHeight: 1.04, textAlign: align,
    letterSpacing: "-0.035em", transformOrigin: "center",
    willChange: "transform, opacity, filter, clip-path",
  };

  if (local < 0) return null;

  if (preset === "counting") {
    const value = Math.round(interpolate(progress, [0, 1], [countFrom, countTo], clamp));
    return <div style={{ ...base, color: accent, fontVariantNumeric: "tabular-nums" }}>{value.toLocaleString("id-ID")}{suffix}</div>;
  }

  if (preset === "typewriter") {
    const chars = Array.from(text);
    const visible = Math.min(chars.length, Math.floor(progress * (chars.length + 1)));
    return <div style={{ ...base, whiteSpace: "pre-wrap" }}>{chars.slice(0, visible).join("")}{progress < 1 ? <span style={{ color: accent, opacity: local % 16 < 8 ? 1 : 0 }}>|</span> : null}</div>;
  }

  if (preset === "tracking") {
    const spacing = interpolate(progress, [0, 1], [fontSize * 0.16, -fontSize * 0.025], clamp);
    return <div style={{ ...base, letterSpacing: spacing }}>{text}</div>;
  }

  if (preset === "letter-wave") {
    return <div style={{ ...base, display: "inline-flex", flexWrap: "wrap", justifyContent: align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center" }}>
      {Array.from(text).map((char, index) => {
        const phase = Math.max(0, local - index * 1.6);
        const y = Math.sin(phase * 0.24) * 6 * (1 - Math.min(1, phase / 14));
        const enter = spring({ frame: Math.max(0, local - index * 1.4), fps, config: { damping: 19, stiffness: 105, mass: 0.72 } });
        return <span key={index} style={{ display: "inline-block", opacity: enter, transform: `translateY(${y + (1-enter)*26}px)` }}>{char === " " ? "\u00a0" : char}</span>;
      })}
    </div>;
  }

  if (preset === "mask-reveal") {
    return <div style={{ ...base, clipPath: `inset(0 ${(1-progress)*100}% 0 0)`, transform: `translateX(${(1-progress)*34}px)` }}>{text}</div>;
  }

  if (preset === "highlighter-wipe") {
    return <div style={{ ...base, padding: "0.08em 0.16em", backgroundImage: `linear-gradient(90deg, ${accent} 0%, ${accent} 100%)`, backgroundRepeat: "no-repeat", backgroundSize: `${progress*100}% 78%`, backgroundPosition: "0 88%", color: progress > 0.88 ? "#111820" : color }}>{text}</div>;
  }

  if (preset === "blur-in") {
    return <div style={{ ...base, opacity: progress, filter: `blur(${(1-progress)*18}px)`, transform: `translateY(${(1-progress)*18}px) scale(${0.97+progress*0.03})` }}>{text}</div>;
  }

  if (preset === "spring-pop") {
    return <div style={{ ...base, opacity: interpolate(pop, [0, 1], [0, 1], clamp), transform: `scale(${0.72+pop*0.28}) translateY(${(1-pop)*22}px)`, textShadow: `0 0 32px ${accent}55` }}>{text}</div>;
  }

  if (preset === "text-morph") {
    const source = Array.from(fromText ?? "");
    const target = Array.from(text);
    const length = Math.max(source.length, target.length);
    const revealCount = Math.floor(progress * (length + 1));
    const morphed = Array.from({ length }, (_, index) => index < revealCount ? (target[index] ?? "") : (source[index] ?? ""));
    return <div style={{ ...base, color: progress > 0.5 ? color : accent }}>{morphed.join("")}</div>;
  }

  if (preset === "scramble") {
    const chars = Array.from(text);
    const settleProgress = Math.min(1, progress / 0.72);
    const settled = Math.min(chars.length, Math.floor(settleProgress * (chars.length + 1)));
    const tick = Math.floor(Math.max(0, local) / 3);
    return <div style={{ ...base, fontVariantNumeric: "tabular-nums" }}>{chars.map((char, index) => <span key={index} style={{ color: index < settled ? color : accent }}>{index < settled || char === " " ? char : deterministicGlyph(index, tick)}</span>)}</div>;
  }

  return <div style={base}>{text}</div>;
};

export const MOTION_PRESET_CATALOG: ReadonlyArray<{ id: MotionPreset; label: string; purpose: string }> = [
  { id: "typewriter", label: "Typewriter", purpose: "Narasi, kutipan, dan urutan instruksi" },
  { id: "tracking", label: "Tracking", purpose: "Judul editorial dan penekanan kata kunci" },
  { id: "letter-wave", label: "Letter Wave", purpose: "Sapaan, transisi, dan aksen ekspresif" },
  { id: "mask-reveal", label: "Mask Reveal", purpose: "Membuka judul atau informasi utama" },
  { id: "highlighter-wipe", label: "Highlighter Wipe", purpose: "Menandai istilah dan poin penting" },
  { id: "blur-in", label: "Blur-in", purpose: "Membangun fokus dan suasana sinematik" },
  { id: "counting", label: "Counting", purpose: "Angka, statistik, target, dan metrik" },
  { id: "spring-pop", label: "Spring Pop", purpose: "Hook, fakta mengejutkan, dan callout" },
  { id: "text-morph", label: "Text Morph", purpose: "Perubahan istilah, tahap, atau kesimpulan" },
  { id: "scramble", label: "Scramble", purpose: "Reveal kode, data, atau istilah final" },
];
