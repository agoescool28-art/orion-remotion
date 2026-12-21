import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AdaptiveCardStack } from "./AdaptiveCardMotion";
import { KineticTypography } from "./KineticTypographyPresets";

export type CharacterAction = "point" | "present" | "tap";

export const CharacterCardInteraction: React.FC<{ action?: CharacterAction }> = ({ action = "point" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({ frame: Math.max(0, frame - 5), fps, config: { damping: 14, stiffness: 110 } });
  const gesture = Math.sin(Math.max(0, frame - 24) * 0.12) * 4;
  const armRotation = action === "present" ? -18 + gesture : action === "tap" ? -42 + Math.sin(frame * 0.24) * 8 : -34 + gesture;
  const glow = interpolate(frame, [18, 34, 48], [0, 1, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 66% 38%, #293F50 0%, #101B27 58%, #080E15 100%)", overflow: "hidden", fontFamily: "Arial, sans-serif" }}>
    <div style={{ position: "absolute", top: 86, left: 70, right: 70, color: "#E8BD69", fontSize: 19, fontWeight: 900, letterSpacing: 4 }}>ORION / CHARACTER INTERACTION</div>
    <div style={{ position: "absolute", top: 150, left: 70, right: 70, color: "#F7F5EF", fontSize: 48, fontWeight: 900, lineHeight: 1.05 }}>KARAKTER MENJELASKAN IDE</div>
    <div style={{ position: "absolute", top: 225, left: 72, right: 72, color: "#A9BAC7", fontSize: 24 }}>Aksi visual memiliki tujuan, bukan sekadar dekorasi.</div>

    <div style={{ position: "absolute", left: 60, bottom: 150, width: 410, height: 780, transform: `translateY(${(1-entrance)*90}px) scale(${0.92+entrance*0.08})`, transformOrigin: "bottom center", opacity: entrance }}>
      <div style={{ position: "absolute", left: 120, top: 90, width: 150, height: 150, borderRadius: "50%", background: "linear-gradient(145deg,#E9B98F,#B87959)", border: "7px solid #F3D4B2", boxShadow: "0 18px 35px #0007" }} />
      <div style={{ position: "absolute", left: 112, top: 75, width: 166, height: 72, borderRadius: "90px 90px 35px 35px", background: "#26313A" }} />
      <div style={{ position: "absolute", left: 147, top: 170, width: 15, height: 9, borderRadius: 9, background: "#28323A" }} />
      <div style={{ position: "absolute", left: 222, top: 170, width: 15, height: 9, borderRadius: 9, background: "#28323A" }} />
      <div style={{ position: "absolute", left: 170, top: 207, width: 48, height: 7, borderRadius: 9, background: "#8E4F43" }} />
      <div style={{ position: "absolute", left: 94, top: 245, width: 205, height: 330, borderRadius: "70px 70px 22px 22px", background: "linear-gradient(145deg,#E8E4D9,#AAB7B7)", boxShadow: "0 30px 55px #0006" }} />
      <div style={{ position: "absolute", left: 154, top: 235, width: 88, height: 35, borderRadius: 15, background: "#D5A17B" }} />
      <div style={{ position: "absolute", left: 108, top: 550, width: 78, height: 220, borderRadius: 32, background: "#273746" }} />
      <div style={{ position: "absolute", left: 205, top: 550, width: 78, height: 220, borderRadius: 32, background: "#273746" }} />
      <div style={{ position: "absolute", left: 70, top: 270, width: 52, height: 255, borderRadius: 28, background: "#D8A17C", transform: "rotate(9deg)", transformOrigin: "top center" }} />
      <div style={{ position: "absolute", left: 267, top: 270, width: 52, height: 255, borderRadius: 28, background: "#D8A17C", transform: `rotate(${armRotation}deg)`, transformOrigin: "top center", boxShadow: "0 8px 18px #0003" }}>
        <div style={{ position: "absolute", right: -5, top: 215, width: 58, height: 42, borderRadius: 24, background: "#D8A17C", transform: "rotate(-8deg)" }} />
      </div>
    </div>

    <div style={{ position: "absolute", top: 390, left: 470, right: 65, opacity: entrance }}>
      <div style={{ opacity: glow, filter: "blur(28px)", position: "absolute", inset: -25, background: "radial-gradient(ellipse,#8CC8FF55,transparent 68%)" }} />
      <AdaptiveCardStack
        intent="concept_or_transition"
        layout="vertical"
        skin="glass"
        startFrame={18}
        staggerFrames={9}
        items={[
          { id: "idea", eyebrow: "IDE UTAMA", title: "Satu gagasan", detail: "Karakter mengarahkan perhatian pada pesan inti.", entrance: "slide-pop", accent: "#E8BD69" },
          { id: "proof", eyebrow: "PENJELASAN", title: "Bukti visual", detail: "Kartu menyajikan informasi yang mendukung narasi.", entrance: "flip-reveal", accent: "#8CC8FF" },
        ]}
      />
      <div style={{ marginTop: 38, textAlign: "center" }}>
        <KineticTypography text="PERHATIKAN POIN INI" preset="highlighter-wipe" startFrame={48} durationFrames={24} fontSize={34} accent="#E8BD69" />
      </div>
    </div>
    <div style={{ position: "absolute", left: 70, right: 70, bottom: 72, display: "flex", justifyContent: "space-between", color: "#82919D", fontSize: 16, letterSpacing: 3 }}>
      <span>CHARACTER-TO-CARD ACTION</span><span>ADAPTIVE STORYTELLING</span>
    </div>
  </AbsoluteFill>;
};

export const CHARACTER_CARD_INTERACTION_DURATION = 180;
