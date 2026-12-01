import React from "react";
import {interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";

export type TextMotionPreset =
  | "typewriter" | "tracking" | "letter-wave" | "mask-reveal"
  | "highlighter-wipe" | "blur-in" | "counting" | "spring-pop"
  | "text-morph" | "scramble";

type Props = {
  text: string;
  preset: TextMotionPreset;
  accent?: string;
  color?: string;
  fontSize?: number;
  fontWeight?: number;
  lineHeight?: number;
  letterSpacing?: number;
  startFrame?: number;
  stagger?: number;
  duration?: number;
  morphFrom?: string;
  style?: React.CSSProperties;
};

const clamp = {extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const};
const randomChars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const V7AnimatedText: React.FC<Props> = ({
  text, preset, accent = "#E8B96B", color = "#F7F1E5",
  fontSize = 64, fontWeight = 900, lineHeight = 1.02,
  letterSpacing = -1.5, startFrame = 0, stagger = 2,
  duration = 20, morphFrom, style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = Math.max(0, frame - startFrame);
  const progress = (at: number) => interpolate(at, [0, Math.max(1, duration)], [0, 1], clamp);
  const baseStyle: React.CSSProperties = {fontSize, fontWeight, lineHeight, letterSpacing, ...style};

  if (preset === "counting") {
    const match = text.match(/-?\d+(?:[.,]\d+)?/);
    if (!match) {
      const s = spring({frame: f, fps, config: {damping: 12, stiffness: 130}});
      return <div style={{...baseStyle, color, transform: `scale(${0.85 + s * 0.15})`}}>{text}</div>;
    }
    const raw = match[0].replace(",", ".");
    const target = Number(raw);
    const value = interpolate(f, [0, duration], [0, target], clamp);
    const decimals = raw.includes(".") ? raw.split(".")[1].length : 0;
    const shown = `${text.slice(0, match.index)}${value.toFixed(decimals)}${text.slice((match.index ?? 0) + match[0].length)}`;
    return <div style={{...baseStyle, color: accent, fontVariantNumeric: "tabular-nums"}}>{shown}</div>;
  }

  if (preset === "text-morph") {
    const p = progress(f);
    const blur = (1 - p) * 9;
    return <div style={{...baseStyle, color, position: "relative"}}>
      <div style={{position: "absolute", inset: 0, opacity: 1-p, filter: `blur(${blur}px)`, transform: `translateY(${(1-p)*-12}px)`}}>{morphFrom ?? text}</div>
      <div style={{opacity: p, color: accent, filter: `blur(${blur}px)`, transform: `translateY(${(1-p)*12}px)`}}>{text}</div>
    </div>;
  }

  if (preset === "highlighter-wipe") {
    const p = progress(f);
    return <div style={{...baseStyle, color, display: "inline", backgroundImage: `linear-gradient(transparent 58%, ${accent} 58%, ${accent} 91%, transparent 91%)`, backgroundRepeat: "no-repeat", backgroundSize: `${p*100}% 100%`}}>{text}</div>;
  }

  const words = text.split(" ");
  return <div style={{...baseStyle, color, display: "flex", flexWrap: "wrap", columnGap: "0.2em", rowGap: "0.04em"}}>
    {words.map((word, wi) => {
      const wf = Math.max(0, f - wi * stagger);
      const p = progress(wf);
      const pop = spring({frame: wf, fps, config: {damping: 11, stiffness: 145, mass: 0.65}});
      if (preset === "spring-pop") return <span key={`${wi}-${word}`} style={{display: "inline-block", opacity: pop, transform: `translateY(${(1-pop)*26}px) scale(${0.72+pop*0.28})`}}>{word}</span>;
      if (preset === "mask-reveal") return <span key={`${wi}-${word}`} style={{display: "inline-block", overflow: "hidden", clipPath: `inset(${(1-p)*105}% 0 0 0)`, transform: `translateY(${(1-p)*24}px)`}}>{word}</span>;
      if (preset === "blur-in") return <span key={`${wi}-${word}`} style={{display: "inline-block", opacity: p, filter: `blur(${(1-p)*12}px)`, transform: `translateY(${(1-p)*9}px)`}}>{word}</span>;
      if (preset === "tracking") return <span key={`${wi}-${word}`} style={{display: "inline-block", opacity: p, letterSpacing: `${interpolate(p,[0,1],[fontSize*.16,letterSpacing],clamp)}px`}}>{word}</span>;
      if (preset === "letter-wave") return <span key={`${wi}-${word}`} style={{display: "inline-flex", whiteSpace: "pre"}}>{Array.from(word).map((c,ci)=><span key={ci} style={{display: "inline-block", transform: `translateY(${Math.sin((f-ci*2.1)/3.1)*10}px)`}}>{c}</span>)}</span>;
      if (preset === "typewriter") {
        const visible = Math.floor((wf+1)/2);
        return <span key={`${wi}-${word}`} style={{display: "inline-block", whiteSpace: "pre"}}>{Array.from(word).map((c,ci)=><span key={ci} style={{opacity: ci<visible ? 1 : 0}}>{c}</span>)}</span>;
      }
      if (preset === "scramble") return <span key={`${wi}-${word}`} style={{display: "inline-block", whiteSpace: "pre"}}>{Array.from(word).map((c,ci)=>{
        const settled = wf >= ci*2.4+12;
        const seed = Math.abs(Math.floor(f*3+ci*17+wi*31)) % randomChars.length;
        return <span key={ci} style={{color: settled ? color : accent}}>{settled ? c : randomChars[seed]}</span>;
      })}</span>;
      return <span key={`${wi}-${word}`}>{word}</span>;
    })}
  </div>;
};
