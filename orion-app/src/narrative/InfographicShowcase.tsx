import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { InfographicScene, type InfographicSceneData } from "./InfographicScene";

const scenes: InfographicSceneData[] = [
  {
    kind: "number",
    eyebrow: "DEMO / DATA UTAMA",
    title: "SATU ANGKA, SATU PESAN",
    value: 78,
    suffix: "%",
    metricLabel: "CONTOH CAPAIAN",
    takeaway: "Angka utama diperkenalkan bertahap, bukan langsung ditampilkan penuh.",
  },
  {
    kind: "list",
    eyebrow: "DEMO / URUTAN PROSES",
    title: "INFORMASI MUNCUL BERTAHAP",
    items: [
      { id: "a", title: "Amati kondisi", detail: "Kenali fakta dan situasi awal.", startFrame: 8 },
      { id: "b", title: "Temukan penyebab", detail: "Hubungkan gejala dengan akar masalah.", startFrame: 38 },
      { id: "c", title: "Tentukan tindakan", detail: "Tampilkan langkah yang bisa dilakukan.", startFrame: 70 },
    ],
    takeaway: "Setiap poin masuk mengikuti urutan waktu sehingga penonton fokus pada satu ide.",
  },
  {
    kind: "comparison",
    eyebrow: "DEMO / PERBANDINGAN",
    title: "SEBELUM DAN SESUDAH",
    before: 32,
    after: 76,
    beforeLabel: "KONDISI AWAL",
    afterLabel: "KONDISI AKHIR",
    takeaway: "Perubahan diterjemahkan menjadi dua pola visual yang mudah dibandingkan.",
  },
  {
    kind: "metrics",
    eyebrow: "DEMO / RINGKASAN",
    title: "BEBERAPA INDIKATOR",
    columns: 2,
    metrics: [
      { id: "m1", value: "78%", label: "Capaian", detail: "Contoh metrik" },
      { id: "m2", value: "3 tahap", label: "Proses", detail: "Contoh alur" },
      { id: "m3", value: "−24%", label: "Waktu", detail: "Contoh perubahan" },
      { id: "m4", value: "4 area", label: "Fokus", detail: "Contoh cakupan" },
    ],
    takeaway: "Kartu metrik masuk satu per satu, bukan muncul serentak.",
  },
  {
    kind: "bars",
    eyebrow: "DEMO / GRAFIK",
    title: "PERBANDINGAN NILAI",
    maxValue: 100,
    rows: [
      { label: "Waktu proses", before: 82, after: 58, unit: " mnt" },
      { label: "Cacat produk", before: 36, after: 12, unit: " kasus" },
      { label: "Output", before: 48, after: 86, unit: " unit" },
    ],
    takeaway: "Grafik batang memberi konteks perbandingan; data asli harus berasal dari naskah atau sumber.",
  },
];

const FRAMES_PER_SCENE = 150;

export const InfographicShowcase: React.FC = () => (
  <AbsoluteFill>
    {scenes.map((scene, index) => (
      <Sequence
        key={scene.kind}
        from={index * FRAMES_PER_SCENE}
        durationInFrames={FRAMES_PER_SCENE}
      >
        <InfographicScene scene={scene} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const INFOGRAPHIC_SHOWCASE_DURATION = scenes.length * FRAMES_PER_SCENE;
