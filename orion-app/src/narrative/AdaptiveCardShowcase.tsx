import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import { AdaptiveCardStack, type AdaptiveCardItem } from "./AdaptiveCardMotion";

type ShowcaseScene = {
  title: string;
  subtitle: string;
  intent: "process_or_progression" | "cause_and_effect" | "data_or_numbers";
  cards: AdaptiveCardItem[];
  layout: "vertical" | "grid";
};

const scenes: ShowcaseScene[] = [
  {
    title: "PROSES YANG BERGERAK",
    subtitle: "Kartu masuk bertahap, tersusun, lalu membangun satu alur.",
    intent: "process_or_progression",
    layout: "vertical",
    cards: [
      { id: "material", eyebrow: "TAHAP 01", title: "Bahan diperiksa", detail: "Kualitas awal diverifikasi sebelum proses dimulai.", entrance: "slide-pop" },
      { id: "assembly", eyebrow: "TAHAP 02", title: "Perakitan", detail: "Komponen bergerak menuju satu kesatuan.", entrance: "stack-build" },
      { id: "inspection", eyebrow: "TAHAP 03", title: "Inspeksi akhir", detail: "Hasil diperiksa sebelum diteruskan.", entrance: "flip-reveal" },
    ],
  },
  {
    title: "SEBAB MENJADI DAMPAK",
    subtitle: "Garis penghubung dan kartu memperlihatkan hubungan antargagasan.",
    intent: "cause_and_effect",
    layout: "grid",
    cards: [
      { id: "cause", eyebrow: "PENYEBAB", title: "Waktu tunggu", detail: "Antrean memperlambat aliran kerja.", entrance: "orbit-in", accent: "#F0A078" },
      { id: "action", eyebrow: "TINDAKAN", title: "Perbaikan alur", detail: "Urutan kerja disederhanakan.", entrance: "slide-pop", accent: "#8CC8FF" },
      { id: "impact", eyebrow: "DAMPAK", title: "Aliran lebih lancar", detail: "Proses bergerak dengan hambatan lebih sedikit.", entrance: "stack-build", accent: "#9CD7A6" },
      { id: "result", eyebrow: "HASIL", title: "Kinerja membaik", detail: "Hasil dinilai menggunakan data aktual.", entrance: "flip-reveal", accent: "#E8C66A" },
    ],
  },
  {
    title: "INFORMASI MENJADI VISUAL",
    subtitle: "Kartu metrik muncul satu per satu dengan hierarki yang jelas.",
    intent: "data_or_numbers",
    layout: "grid",
    cards: [
      { id: "metric1", eyebrow: "INDIKATOR", value: "01", title: "Kualitas", detail: "Fokus pada ketepatan hasil.", entrance: "float-in" },
      { id: "metric2", eyebrow: "INDIKATOR", value: "02", title: "Kecepatan", detail: "Fokus pada waktu proses.", entrance: "orbit-in" },
      { id: "metric3", eyebrow: "INDIKATOR", value: "03", title: "Keselamatan", detail: "Fokus pada risiko kerja.", entrance: "slide-pop" },
      { id: "metric4", eyebrow: "INDIKATOR", value: "04", title: "Efisiensi", detail: "Fokus pada penggunaan sumber daya.", entrance: "stack-build" },
    ],
  },
];

const ShowcaseFrame: React.FC<{ scene: ShowcaseScene; index: number }> = ({ scene, index }) => {
  const frame = useCurrentFrame();
  const titleIn = interpolate(frame, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const accent = index === 1 ? "#8CC8FF" : index === 2 ? "#9CD7A6" : "#D8B56C";

  return (
    <AbsoluteFill style={{
      background: "radial-gradient(ellipse at 50% 25%, #25384A 0%, #101A25 52%, #09111A 100%)",
      color: "#F6F4ED",
      padding: "94px 68px 90px",
      fontFamily: "Arial, Helvetica, sans-serif",
      overflow: "hidden",
    }}>
      <AbsoluteFill style={{
        opacity: 0.13,
        backgroundImage: "linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.12) 1px, transparent 1px)",
        backgroundSize: "54px 54px",
      }} />
      <div style={{ position: "relative", zIndex: 1 }}>
        <div style={{ display: "flex", justifyContent: "space-between", color: accent, fontSize: 18, fontWeight: 900, letterSpacing: 4 }}>
          <span>ORION V3 / ADAPTIVE CARD MOTION</span>
          <span>{String(index + 1).padStart(2, "0")} / 03</span>
        </div>
        <div style={{ marginTop: 56, opacity: titleIn, transform: `translateY(${(1-titleIn)*26}px)` }}>
          <div style={{ fontSize: 57, lineHeight: 1, fontWeight: 950, letterSpacing: -2 }}>{scene.title}</div>
          <div style={{ marginTop: 18, color: "#A8B5BE", fontSize: 25, lineHeight: 1.3 }}>{scene.subtitle}</div>
        </div>
        <div style={{ marginTop: 70 }}>
          <AdaptiveCardStack
            items={scene.cards}
            intent={scene.intent}
            layout={scene.layout}
            columns={2}
            startFrame={24}
            staggerFrames={8}
            showConnectors
          />
        </div>
      </div>
      <div style={{ position: "absolute", left: 68, right: 68, bottom: 66, display: "flex", justifyContent: "space-between", color: "#71818D", fontSize: 15, fontWeight: 800, letterSpacing: 3 }}>
        <span>ADAPTIVE VISUAL SYSTEM</span>
        <span>DYNAMIC ENTRANCE / STAGGERED REVEAL</span>
      </div>
    </AbsoluteFill>
  );
};

export const AdaptiveCardShowcase: React.FC = () => (
  <AbsoluteFill>
    {scenes.map((scene, index) => (
      <Sequence key={scene.title} from={index * 180} durationInFrames={180}>
        <ShowcaseFrame scene={scene} index={index} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const ADAPTIVE_CARD_SHOWCASE_DURATION = scenes.length * 180;
