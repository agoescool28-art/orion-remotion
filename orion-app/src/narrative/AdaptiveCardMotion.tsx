import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { NarrativeIntent } from "./sceneSchema";

export type CardEntrance =
  | "slide-pop"
  | "stack-build"
  | "flip-reveal"
  | "orbit-in"
  | "float-in";

export type AdaptiveCardItem = {
  id: string;
  eyebrow?: string;
  title: string;
  detail?: string;
  value?: string;
  startFrame?: number;
  endFrame?: number;
  entrance?: CardEntrance;
  accent?: string;
};

export type AdaptiveCardStackProps = {
  items: AdaptiveCardItem[];
  intent: NarrativeIntent;
  startFrame?: number;
  staggerFrames?: number;
  layout?: "vertical" | "grid";
  columns?: 2 | 3;
  skin?: "auto" | "glass" | "editorial" | "industrial" | "organic";
  accent?: string;
  showConnectors?: boolean;
};

type SkinTokens = {
  background: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  accent: string;
  radius: number;
  shadow: string;
};

const SKIN_BY_INTENT: Record<NarrativeIntent, AdaptiveCardStackProps["skin"]> = {
  historical_event: "editorial",
  place_and_origin: "glass",
  person_or_character: "editorial",
  process_or_progression: "industrial",
  cause_and_effect: "glass",
  data_or_numbers: "glass",
  concept_or_transition: "organic",
};

const TOKENS: Record<Exclude<AdaptiveCardStackProps["skin"], "auto" | undefined>, SkinTokens> = {
  glass: {
    background: "rgba(13, 24, 43, .58)",
    surface: "linear-gradient(145deg, rgba(255,255,255,.16), rgba(255,255,255,.055))",
    border: "rgba(210,226,255,.26)",
    text: "#F7F8FC",
    muted: "rgba(232,238,249,.72)",
    accent: "#8CC8FF",
    radius: 28,
    shadow: "0 24px 70px rgba(0,0,0,.28)",
  },
  editorial: {
    background: "#F3EFE5",
    surface: "#FFFCF5",
    border: "#D9D1C2",
    text: "#252A27",
    muted: "#77796F",
    accent: "#B96E50",
    radius: 12,
    shadow: "0 18px 48px rgba(47,39,28,.13)",
  },
  industrial: {
    background: "#101C24",
    surface: "linear-gradient(135deg, #1B303B, #14232D)",
    border: "rgba(173,205,214,.24)",
    text: "#F4F7F5",
    muted: "#A9BBC1",
    accent: "#D8B56C",
    radius: 10,
    shadow: "0 22px 54px rgba(0,0,0,.34)",
  },
  organic: {
    background: "#EDEFE7",
    surface: "linear-gradient(145deg, #FFFFFF, #E4E9DD)",
    border: "#CDD6C8",
    text: "#26352D",
    muted: "#6F7D70",
    accent: "#668A70",
    radius: 34,
    shadow: "0 18px 50px rgba(39,58,43,.14)",
  },
};

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const entranceTransform = (
  type: CardEntrance,
  progress: number,
  index: number,
  frame: number,
): React.CSSProperties["transform"] => {
  const remaining = 1 - progress;
  switch (type) {
    case "stack-build":
      return `translate3d(${index * 9 * remaining}px, ${54 * remaining}px, 0) rotate(${-3 * remaining}deg) scale(${0.9 + progress * 0.1})`;
    case "flip-reveal":
      return `perspective(1100px) rotateY(${-82 * remaining}deg) translateY(${22 * remaining}px) scale(${0.96 + progress * 0.04})`;
    case "orbit-in": {
      const angle = index * 1.15 + frame * 0.012;
      return `translate3d(${Math.cos(angle) * 90 * remaining}px, ${Math.sin(angle) * 70 * remaining}px, 0) scale(${0.78 + progress * 0.22})`;
    }
    case "float-in":
      return `translate3d(0, ${42 * remaining + Math.sin(frame / 13 + index) * 5}px, 0) scale(${0.92 + progress * 0.08})`;
    case "slide-pop":
    default:
      return `translate3d(${(index % 2 === 0 ? -1 : 1) * 105 * remaining}px, ${32 * remaining}px, 0) scale(${0.84 + progress * 0.16})`;
  }
};

const Card: React.FC<{
  item: AdaptiveCardItem;
  index: number;
  baseStart: number;
  staggerFrames: number;
  tokens: SkinTokens;
  fallbackEntrance: CardEntrance;
}> = ({ item, index, baseStart, staggerFrames, tokens, fallbackEntrance }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = item.startFrame ?? baseStart + index * staggerFrames;
  const end = item.endFrame;
  const local = frame - start;
  const visible = frame >= start;
  const enter = spring({
    frame: Math.max(0, local),
    fps,
    config: { damping: 13, stiffness: 150, mass: 0.48 },
  });
  const exit = end === undefined
    ? 1
    : interpolate(frame, [end - 10, end], [1, 0], clamp);
  const opacity = (visible ? interpolate(enter, [0, 1], [0, 1], clamp) : 0) * exit;
  const accent = item.accent ?? tokens.accent;
  const entrance = item.entrance ?? fallbackEntrance;

  return (
    <div
      style={{
        position: "relative",
        minWidth: 0,
        padding: "28px 30px 30px",
        borderRadius: tokens.radius,
        border: `1px solid ${tokens.border}`,
        borderTop: `6px solid ${accent}`,
        background: tokens.surface,
        color: tokens.text,
        boxShadow: tokens.shadow,
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        opacity,
        transform: entranceTransform(entrance, enter, index, frame),
        transformOrigin: "center center",
        transformStyle: "preserve-3d",
        willChange: "transform, opacity",
        overflow: "hidden",
      }}
    >
      <div style={{
        position: "absolute",
        top: 0,
        right: 0,
        width: 92,
        height: 92,
        background: `radial-gradient(circle at top right, ${accent}35, transparent 72%)`,
        pointerEvents: "none",
      }} />
      {item.eyebrow ? (
        <div style={{ color: accent, fontSize: 17, fontWeight: 900, letterSpacing: 2.4, textTransform: "uppercase" }}>
          {item.eyebrow}
        </div>
      ) : null}
      {item.value ? (
        <div style={{ marginTop: 12, color: accent, fontSize: 58, lineHeight: 1, fontWeight: 950, letterSpacing: -2 }}>
          {item.value}
        </div>
      ) : null}
      <div style={{ position: "relative", marginTop: item.eyebrow || item.value ? 13 : 0, fontSize: 31, lineHeight: 1.08, fontWeight: 900 }}>
        {item.title}
      </div>
      {item.detail ? (
        <div style={{ marginTop: 12, color: tokens.muted, fontSize: 21, lineHeight: 1.28, fontWeight: 550 }}>
          {item.detail}
        </div>
      ) : null}
      <div style={{ marginTop: 22, height: 3, width: 54, borderRadius: 4, background: accent, opacity: 0.9 }} />
    </div>
  );
};

export const AdaptiveCardStack: React.FC<AdaptiveCardStackProps> = ({
  items,
  intent,
  startFrame = 0,
  staggerFrames = 7,
  layout = "vertical",
  columns = 2,
  skin = "auto",
  accent,
  showConnectors = false,
}) => {
  const frame = useCurrentFrame();
  const selectedSkin = skin === "auto" ? (SKIN_BY_INTENT[intent] ?? "editorial") : skin;
  const tokens = TOKENS[selectedSkin as keyof typeof TOKENS];
  const activeAccent = accent ?? tokens.accent;
  const { fps } = useVideoConfig();
  const reveal = spring({ frame: Math.max(0, frame - startFrame), fps, config: { damping: 18, stiffness: 95 } });
  const fallbackEntrance: CardEntrance = intent === "process_or_progression"
    ? "stack-build"
    : intent === "cause_and_effect" || intent === "data_or_numbers"
      ? "orbit-in"
      : intent === "person_or_character"
        ? "slide-pop"
        : "float-in";

  return (
    <div style={{
      position: "relative",
      width: "100%",
      display: "flex",
      flexDirection: "column",
      gap: 24,
      padding: 8,
      opacity: interpolate(reveal, [0, 1], [0.92, 1], clamp),
    }}>
      {showConnectors && items.length > 1 ? (
        <div style={{
          position: "absolute",
          left: layout === "grid" ? "50%" : 38,
          top: 38,
          bottom: 38,
          width: 3,
          background: `linear-gradient(180deg, transparent, ${activeAccent}88, transparent)`,
          transform: layout === "grid" ? "translateX(-50%)" : "none",
          zIndex: 0,
        }} />
      ) : null}
      <div style={{
        position: "relative",
        zIndex: 1,
        display: "grid",
        gridTemplateColumns: layout === "grid" ? `repeat(${columns}, minmax(0, 1fr))` : "minmax(0, 1fr)",
        gap: 22,
        alignItems: "stretch",
      }}>
        {items.map((item, index) => (
          <Card
            key={item.id}
            item={item}
            index={index}
            baseStart={startFrame}
            staggerFrames={staggerFrames}
            tokens={{ ...tokens, accent: activeAccent }}
            fallbackEntrance={fallbackEntrance}
          />
        ))}
      </div>
    </div>
  );
};
