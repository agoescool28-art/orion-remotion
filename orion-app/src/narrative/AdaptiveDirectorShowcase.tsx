import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { directNarrativeScene, type VisualDirectorInput } from "./AdaptiveVisualDirector";

const examples: VisualDirectorInput[] = [
  {
    title: "Perjalanan seorang tokoh",
    narration: "Prabowo Subianto lahir di Jakarta pada 17 Oktober 1951. Ia kemudian menempuh pendidikan militer.",
    durationFrames: 150,
    focalSubject: "Tokoh dan perjalanan hidupnya",
    cardCount: 2,
    cues: [
      { id: "birth", text: "lahir di Jakarta", startFrame: 12, endFrame: 55 },
      { id: "education", text: "pendidikan militer", startFrame: 62, endFrame: 135 },
    ],
  },
  {
    title: "Proses produksi",
    narration: "Proses dimulai dari pemeriksaan bahan, dilanjutkan perakitan, kemudian inspeksi akhir.",
    durationFrames: 150,
    focalSubject: "Alur produksi",
    cardCount: 3,
  },
  {
    title: "Dampak perbaikan",
    narration: "Waktu proses turun 24 persen sehingga kapasitas produksi meningkat.",
    durationFrames: 150,
    focalSubject: "Perubahan kinerja produksi",
    cardCount: 3,
  },
  {
    title: "Perjalanan menuju lokasi",
    narration: "Perjalanan dimulai dari Cikarang menuju pusat distribusi di Jakarta.",
    durationFrames: 150,
    focalSubject: "Rute Cikarang ke Jakarta",
    cardCount: 2,
  },
  {
    title: "Makna kerja sama",
    narration: "Kerja sama ibarat beberapa roda yang saling terhubung untuk menggerakkan satu sistem.",
    durationFrames: 150,
    focalSubject: "Metafora roda yang saling terhubung",
    cardCount: 4,
  },
];

const plans = examples.map((example) => directNarrativeScene(example));

const COLORS = {
  bg: "#081521",
  panel: "#102333",
  gold: "#E9BD54",
  white: "#F6F4ED",
  muted: "#A8B5BE",
  green: "#8DC6A0",
};

const DirectorCard: React.FC<{
  input: VisualDirectorInput;
  plan: ReturnType<typeof directNarrativeScene>;
  index: number;
}> = ({ input, plan, index }) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pulse = 0.96 + Math.sin(frame / 12) * 0.025;
  const cue = input.cues?.[0];

  return (
    <AbsoluteFill style={{ background: COLORS.bg, color: COLORS.white, fontFamily: "Arial, sans-serif", padding: "92px 66px 90px", overflow: "hidden" }}>
      <AbsoluteFill style={{
        opacity: 0.12,
        backgroundImage: "linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.12) 1px, transparent 1px)",
        backgroundSize: "42px 42px",
      }} />
      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ color: COLORS.gold, fontSize: 18, fontWeight: 900, letterSpacing: 5 }}>ORION V9 / VISUAL DIRECTOR</div>
          <div style={{ color: COLORS.muted, fontSize: 18, fontWeight: 800 }}>{String(index + 1).padStart(2, "0")} / 05</div>
        </div>
        <div style={{ marginTop: 40, opacity: enter, transform: `translateY(${(1 - enter) * 24}px)` }}>
          <div style={{ color: COLORS.muted, fontSize: 19, fontWeight: 800, letterSpacing: 2 }}>NARASI YANG DIBACA</div>
          <div style={{ marginTop: 15, fontSize: 48, lineHeight: 1.06, fontWeight: 950 }}>{input.title}</div>
          <div style={{ marginTop: 20, fontSize: 25, lineHeight: 1.35, color: COLORS.muted }}>{input.narration}</div>
        </div>

        <div style={{
          marginTop: 42,
          padding: "30px 30px 32px",
          background: COLORS.panel,
          border: "1px solid rgba(255,255,255,.15)",
          borderTop: `8px solid ${COLORS.gold}`,
          transform: `scale(${pulse}) translateY(${(1 - enter) * 20}px)`,
          opacity: enter,
        }}>
          <div style={{ color: COLORS.gold, fontSize: 18, fontWeight: 900, letterSpacing: 3 }}>KEPUTUSAN VISUAL</div>
          <div style={{ marginTop: 18, fontSize: 43, fontWeight: 950, lineHeight: 1.05 }}>{plan.spec.archetype.replace(/_/g, " ").toUpperCase()}</div>
          <div style={{ display: "flex", gap: 12, marginTop: 24, flexWrap: "wrap" }}>
            <div style={{ padding: "10px 15px", background: "rgba(233,189,84,.14)", color: COLORS.gold, fontSize: 18, fontWeight: 850 }}>{plan.spec.intent.replace(/_/g, " ")}</div>
            <div style={{ padding: "10px 15px", background: "rgba(141,198,160,.13)", color: COLORS.green, fontSize: 18, fontWeight: 850 }}>CONFIDENCE: {plan.confidence.toUpperCase()}</div>
          </div>
          <div style={{ marginTop: 28, color: COLORS.muted, fontSize: 18, fontWeight: 800 }}>CAMERA / {plan.spec.camera.replace(/_/g, " ").toUpperCase()}</div>
          <div style={{ marginTop: 10, color: COLORS.white, fontSize: 25, lineHeight: 1.25 }}>{plan.spec.actionSummary}</div>
          <div style={{ marginTop: 24, padding: 22, background: "rgba(233,189,84,.09)", border: "1px solid rgba(233,189,84,.25)" }}>
            <div style={{ color: COLORS.gold, fontSize: 17, fontWeight: 900, letterSpacing: 2 }}>ADAPTIVE MOTION DECISION</div>
            <div style={{ marginTop: 12, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
              <div style={{ padding: "10px 14px", background: "rgba(233,189,84,.18)", color: COLORS.gold, fontSize: 22, fontWeight: 900 }}>{plan.motionPlan.preset.toUpperCase()}</div>
              <div style={{ color: COLORS.white, fontSize: 18 }}>CARD: {plan.motionPlan.card.entrance} · {plan.motionPlan.card.layout}</div>
            </div>
            <div style={{ marginTop: 10, color: COLORS.muted, fontSize: 17, lineHeight: 1.3 }}>{plan.motionPlan.presetReason}</div>
            <div style={{ marginTop: 8, color: COLORS.green, fontSize: 16 }}>STAGGER {plan.motionPlan.card.staggerFrames}f · EXIT {plan.motionPlan.card.exitFrames}f · {plan.motionPlan.card.intensity.toUpperCase()}</div>
          </div>
        </div>

        <div style={{ marginTop: 32, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <div style={{ padding: 22, background: "rgba(255,255,255,.045)", borderLeft: `5px solid ${COLORS.gold}` }}>
            <div style={{ color: COLORS.gold, fontSize: 17, fontWeight: 900, letterSpacing: 2 }}>ACTION BEATS</div>
            <div style={{ marginTop: 12, fontSize: 21, fontWeight: 850 }}>{plan.spec.actionBeats.length} gerak terencana</div>
            <div style={{ marginTop: 8, color: COLORS.muted, fontSize: 17 }}>Frame lokal: {plan.spec.actionBeats[0]?.startFrame}–{plan.spec.actionBeats[plan.spec.actionBeats.length - 1]?.endFrame}</div>
          </div>
          <div style={{ padding: 22, background: "rgba(255,255,255,.045)", borderLeft: "5px solid #8DC6A0" }}>
            <div style={{ color: COLORS.green, fontSize: 17, fontWeight: 900, letterSpacing: 2 }}>TRANSISI</div>
            <div style={{ marginTop: 12, fontSize: 20, fontWeight: 850 }}>{plan.spec.transitionIn.replace(/_/g, " ")}</div>
            <div style={{ marginTop: 8, color: COLORS.muted, fontSize: 17 }}>Keluar: {plan.spec.transitionOut.replace(/_/g, " ")}</div>
          </div>
        </div>

        <div style={{ marginTop: "auto", paddingTop: 25, borderTop: "1px solid rgba(255,255,255,.16)" }}>
          <div style={{ color: COLORS.muted, fontSize: 17, fontWeight: 800, letterSpacing: 2 }}>ALASAN PEMILIHAN</div>
          <div style={{ marginTop: 10, fontSize: 20, lineHeight: 1.3 }}>{plan.rationale[0]}</div>
          {cue ? <div style={{ marginTop: 10, color: COLORS.gold, fontSize: 17 }}>VO CUE: “{cue.text}” · {cue.startFrame}–{cue.endFrame} frame</div> : null}
          {plan.warnings.length > 0 ? <div style={{ marginTop: 8, color: "#F2A08A", fontSize: 16 }}>{plan.warnings[0]}</div> : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const AdaptiveDirectorShowcase: React.FC = () => (
  <AbsoluteFill>
    {examples.map((input, index) => (
      <Sequence key={input.title} from={index * 150} durationInFrames={150}>
        <DirectorCard input={input} plan={plans[index]} index={index} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const ADAPTIVE_DIRECTOR_DURATION = examples.length * 150;
