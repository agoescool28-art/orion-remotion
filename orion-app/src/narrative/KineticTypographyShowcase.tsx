import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { KineticTypography, MOTION_PRESET_CATALOG, type MotionPreset } from "./KineticTypographyPresets";

const DEMO_TEXT: Record<MotionPreset, string> = {
  typewriter: "CERITA DIMULAI DARI SATU IDE",
  tracking: "BERPIKIR LEBIH JAUH",
  "letter-wave": "GERAKKAN GAGASAN",
  "mask-reveal": "BUKA PERSPEKTIF BARU",
  "highlighter-wipe": "FOKUS PADA HAL PENTING",
  "blur-in": "TEMUKAN MAKNA",
  counting: "85",
  "spring-pop": "INI FAKTA PENTING!",
  "text-morph": "MASALAH MENJADI SOLUSI",
  scramble: "ORION ADAPTIVE ENGINE",
};

const Scene: React.FC<{ preset: MotionPreset; index: number }> = ({ preset, index }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const isCount = preset === "counting";
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, #263D50 0%, #111C28 58%, #080E15 100%)", color: "#F7F5EF", padding: "100px 70px", fontFamily: "Arial, sans-serif", overflow: "hidden" }}>
    <div style={{ display: "flex", justifyContent: "space-between", color: "#E8BD69", fontSize: 19, fontWeight: 800, letterSpacing: 3 }}>
      <span>ORION / MOTION PRESET SYSTEM</span><span>{String(index + 1).padStart(2, "0")} / 10</span>
    </div>
    <div style={{ marginTop: 88, color: "#A9BAC7", fontSize: 24, fontWeight: 700, letterSpacing: 2 }}>{MOTION_PRESET_CATALOG[index].label.toUpperCase()}</div>
    <div style={{ marginTop: 18, fontSize: 26, color: "#A9BAC7" }}>{MOTION_PRESET_CATALOG[index].purpose}</div>
    <div style={{ position: "absolute", left: 60, right: 60, top: 720, minHeight: 300, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <KineticTypography
        text={DEMO_TEXT[preset]}
        preset={preset}
        startFrame={8}
        durationFrames={36}
        fontSize={isCount ? 180 : 76}
        accent="#E8BD69"
        countFrom={0}
        countTo={128}
        suffix={isCount ? "%" : ""}
        fromText={preset === "text-morph" ? "MASALAH MENJADI TANTANGAN" : undefined}
      />
    </div>
    <div style={{ position: "absolute", bottom: 90, left: 70, right: 70, display: "flex", justifyContent: "space-between", color: "#71818D", fontSize: 17, letterSpacing: 2 }}>
      <span>ADAPTIVE TYPOGRAPHY</span><span>FRAME-BASED / DETERMINISTIC</span>
    </div>
    <div style={{ position: "absolute", bottom: 52, left: 70, right: 70, height: 3, background: "#FFFFFF18" }}>
      <div style={{ width: `${progress*100}%`, height: 3, background: "#E8BD69" }} />
    </div>
  </AbsoluteFill>;
};

export const KineticTypographyShowcase: React.FC = () => <AbsoluteFill>
  {MOTION_PRESET_CATALOG.map((item, index) => <Sequence key={item.id} from={index * 54} durationInFrames={54}>
    <Scene preset={item.id} index={index} />
  </Sequence>)}
</AbsoluteFill>;

export const KINETIC_TYPOGRAPHY_SHOWCASE_DURATION = MOTION_PRESET_CATALOG.length * 54;
