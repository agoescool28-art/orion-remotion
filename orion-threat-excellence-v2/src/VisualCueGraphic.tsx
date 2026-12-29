import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type VisualCueType =
  | "radar-pulse"
  | "node-mesh"
  | "shield-lock"
  | "audit-timeline"
  | "assembly-conveyor"
  | "kanban-board"
  | "takt-meter"
  | "growth-curve"
  | "funnel-flow"
  | "cycle-loop"
  | "andon-matrix"
  | "mifc-map"
  | "oee-diagram"
  | "process-flow"
  | "kpi-bars"
  | "donut-ring";

export type SceneLayoutType =
  | "hero-statement"
  | "diagram-focus"
  | "split-compare"
  | "metric-grid";

export interface CompareColumn {
  label: string;
  points: string[];
}

export interface SmartBeat {
  id: string;
  startFrame?: number;
  endFrame?: number;
  durationInFrames: number;
  sceneLayout?: SceneLayoutType;
  accentColor?: string;
  badge?: string;
  kicker?: string;
  status?: string;
  headline?: string;
  title?: string;
  subheadline?: string;
  subtitle?: string;
  metric?: string;
  visualCue?: VisualCueType | string;
  cueLabels?: string[];
  cueValues?: number[];
  mediaFile?: string;
  compareLeft?: CompareColumn;
  compareRight?: CompareColumn;
  highlights?: { label: string; value: string }[];
  opacityRange?: [number, number, number];
}

export const VisualCueGraphic: React.FC<{
  cue?: string;
  accentColor: string;
  cueLabels?: string[];
  cueValues?: number[];
}> = ({ cue = "none", accentColor, cueLabels = [], cueValues = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const normalizedCue = (cue || "none").trim().toLowerCase();

  const enter = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 15, stiffness: 115 },
  });
  const pulse = (frame % 60) / 60;

  // 1. OEE DIAGRAM (3 Pilar A x P x Q)
  if (normalizedCue === "oee-diagram") {
    const labels = [
      (cueLabels[0] || "AVAIL").slice(0, 6).toUpperCase(),
      (cueLabels[1] || "PERF").slice(0, 6).toUpperCase(),
      (cueLabels[2] || "QUAL").slice(0, 6).toUpperCase(),
    ];
    const vals = [
      Math.min(100, Math.max(0, cueValues[0] ?? 90)),
      Math.min(100, Math.max(0, cueValues[1] ?? 95)),
      Math.min(100, Math.max(0, cueValues[2] ?? 99)),
    ];
    const totalOee = Math.round(((vals[0] / 100) * (vals[1] / 100) * (vals[2] / 100)) * 100);

    return (
      <svg width={276} height={232} viewBox="0 0 220 220">
        <rect x={6} y={8} width={208} height={204} rx={12} fill="#070D19" stroke={accentColor} strokeOpacity={0.32} strokeWidth={1} />
        <text x={110} y={30} textAnchor="middle" fill={accentColor} fontSize={7.2} fontWeight={900} letterSpacing={0.8}>
          KOMPONEN OEE
        </text>

        {[20, 82, 144].map((x, idx) => {
          const barEnter = spring({
            frame: Math.max(0, frame - idx * 6),
            fps,
            config: { damping: 16, stiffness: 110 },
          });
          const maxH = 82;
          const barH = (vals[idx] / 100) * maxH * barEnter;
          return (
            <g key={labels[idx] + idx}>
              <rect x={x} y={48} width={54} height={106} rx={8} fill="#0F172A" stroke={accentColor} strokeOpacity={0.5} strokeWidth={1.2} />
              <rect
                x={x + 11}
                y={58 + (maxH - barH)}
                width={32}
                height={barH}
                rx={5}
                fill={accentColor}
                fillOpacity={0.85}
              />
              <text x={x + 27} y={149} textAnchor="middle" fill="#F8FAFC" fontSize={7.5} fontWeight={900}>
                {vals[idx]}%
              </text>
              <text x={x + 27} y={168} textAnchor="middle" fill={accentColor} fontSize={6.2} fontWeight={800}>
                {labels[idx]}
              </text>
              {idx < 2 && (
                <text x={x + 58} y={104} textAnchor="middle" fill="#94A3B8" fontSize={12} fontWeight={800}>
                  ×
                </text>
              )}
            </g>
          );
        })}

        <rect x={36} y={180} width={148} height={22} rx={6} fill={`${accentColor}22`} stroke={accentColor} strokeWidth={1} />
        <text x={110} y={194} textAnchor="middle" fill="#F8FAFC" fontSize={7.8} fontWeight={900} letterSpacing={0.6} opacity={enter}>
          {`SKOR OEE: ${totalOee}%`}
        </text>
      </svg>
    );
  }

  // 2. PROCESS FLOW / ASSEMBLY CONVEYOR (Alur 3 langkah generik)
  if (normalizedCue === "process-flow" || normalizedCue === "assembly-conveyor") {
    const steps = (cueLabels.length >= 3 ? cueLabels.slice(0, 3) : ["INPUT", "PROSES", "OUTPUT"]).map((s) =>
      s.trim().slice(0, 8).toUpperCase()
    );
    const flowDash = -(frame * 1.4);

    return (
      <svg width={276} height={232} viewBox="0 0 220 220">
        <rect x={6} y={8} width={208} height={204} rx={12} fill="#070D19" stroke={accentColor} strokeOpacity={0.32} strokeWidth={1} />
        <text x={110} y={32} textAnchor="middle" fill={accentColor} fontSize={7.2} fontWeight={900} letterSpacing={0.8}>
          ALUR PROSES
        </text>

        <line
          x1={42}
          y1={110}
          x2={178}
          y2={110}
          stroke={accentColor}
          strokeWidth={2}
          strokeDasharray="5 4"
          strokeDashoffset={flowDash}
        />

        {[18, 84, 150].map((x, idx) => {
          const s = spring({
            frame: Math.max(0, frame - idx * 6),
            fps,
            config: { damping: 14, stiffness: 120 },
          });
          return (
            <g key={steps[idx] + idx} opacity={s}>
              <rect x={x} y={82} width={52} height={56} rx={9} fill="#0F172A" stroke={accentColor} strokeWidth={1.3} />
              <text x={x + 26} y={102} textAnchor="middle" fill={accentColor} fontSize={6.5} fontWeight={900}>
                {`0${idx + 1}`}
              </text>
              <text x={x + 26} y={120} textAnchor="middle" fill="#F8FAFC" fontSize={6.4} fontWeight={800}>
                {steps[idx]}
              </text>
            </g>
          );
        })}

        <text x={110} y={182} textAnchor="middle" fill="#94A3B8" fontSize={5.8} fontWeight={700}>
          TERSTRUKTUR • CEPAT • KONSISTEN
        </text>
      </svg>
    );
  }

  // 3. KPI BARS / GROWTH CURVE (Grafik Batang)
  if (normalizedCue === "kpi-bars" || normalizedCue === "growth-curve") {
    const labels = (cueLabels.length ? cueLabels : ["AWAL", "PROSES", "TARGET"]).slice(0, 3).map((s) =>
      s.trim().slice(0, 7).toUpperCase()
    );
    const vals = labels.map((_, i) => cueValues[i] ?? [52, 74, 92][i]);
    const maxVal = Math.max(100, ...vals);

    return (
      <svg width={276} height={232} viewBox="0 0 220 220">
        <rect x={6} y={8} width={208} height={204} rx={12} fill="#070D19" stroke={accentColor} strokeOpacity={0.32} strokeWidth={1} />
        <text x={110} y={32} textAnchor="middle" fill={accentColor} fontSize={7.2} fontWeight={900} letterSpacing={0.8}>
          PERFORMA & TARGET
        </text>

        <line x1={26} y1={164} x2={194} y2={164} stroke="#334155" strokeWidth={1.5} />

        {[36, 91, 146].map((x, idx) => {
          const grow = spring({
            frame: Math.max(0, frame - idx * 6),
            fps,
            config: { damping: 16, stiffness: 110 },
          });
          const h = (vals[idx] / maxVal) * 102 * grow;
          return (
            <g key={labels[idx] + idx}>
              <rect
                x={x}
                y={162 - h}
                width={38}
                height={h}
                rx={6}
                fill={accentColor}
                fillOpacity={0.45 + 0.27 * idx}
              />
              <text x={x + 19} y={156 - h} textAnchor="middle" fill="#F8FAFC" fontSize={7} fontWeight={900}>
                {vals[idx]}%
              </text>
              <text x={x + 19} y={179} textAnchor="middle" fill="#CBD5E1" fontSize={5.8} fontWeight={800}>
                {labels[idx]}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  // 4. DONUT RING / TAKT METER (Cincin Persentase)
  if (normalizedCue === "donut-ring" || normalizedCue === "takt-meter") {
    const targetPct = Math.min(100, Math.max(0, cueValues[0] ?? 85));
    const currentPct = interpolate(enter, [0, 1], [0, targetPct]);
    const r = 52;
    const circ = 2 * Math.PI * r;
    const dashOffset = circ * (1 - currentPct / 100);
    const label = (cueLabels[0] || "TARGET").slice(0, 12).toUpperCase();

    return (
      <svg width={276} height={232} viewBox="0 0 220 220">
        <rect x={6} y={8} width={208} height={204} rx={12} fill="#070D19" stroke={accentColor} strokeOpacity={0.32} strokeWidth={1} />
        <circle cx={110} cy={104} r={r} fill="none" stroke="#1E293B" strokeWidth={13} />
        <circle
          cx={110}
          cy={104}
          r={r}
          fill="none"
          stroke={accentColor}
          strokeWidth={13}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 110 104)"
        />
        <text x={110} y={108} textAnchor="middle" fill="#F8FAFC" fontSize={22} fontWeight={900}>
          {`${Math.round(currentPct)}%`}
        </text>
        <text x={110} y={124} textAnchor="middle" fill={accentColor} fontSize={6.5} fontWeight={800} letterSpacing={0.6}>
          {label}
        </text>
        <text x={110} y={186} textAnchor="middle" fill="#94A3B8" fontSize={5.8} fontWeight={700}>
          INDIKATOR CAPAIAN UTAMA
        </text>
      </svg>
    );
  }

  // 5. CYCLE LOOP (Siklus 4 Titik: PDCA / Kaizen)
  if (normalizedCue === "cycle-loop") {
    const nodes = (cueLabels.length >= 4 ? cueLabels.slice(0, 4) : ["PLAN", "DO", "CHECK", "ACT"]).map((s) =>
      s.trim().slice(0, 6).toUpperCase()
    );
    const coords = [
      { x: 110, y: 48 },
      { x: 168, y: 110 },
      { x: 110, y: 172 },
      { x: 52, y: 110 },
    ];
    const rotateDeg = (frame * 0.7) % 360;

    return (
      <svg width={276} height={232} viewBox="0 0 220 220">
        <rect x={6} y={8} width={208} height={204} rx={12} fill="#070D19" stroke={accentColor} strokeOpacity={0.32} strokeWidth={1} />
        <circle
          cx={110}
          cy={110}
          r={56}
          fill="none"
          stroke={accentColor}
          strokeWidth={1.8}
          strokeDasharray="6 5"
          transform={`rotate(${rotateDeg} 110 110)`}
        />
        {coords.map((pt, idx) => (
          <g key={nodes[idx] + idx} opacity={enter}>
            <rect x={pt.x - 28} y={pt.y - 14} width={56} height={28} rx={7} fill="#0F172A" stroke={accentColor} strokeWidth={1.3} />
            <text x={pt.x} y={pt.y + 3} textAnchor="middle" fill="#F8FAFC" fontSize={6.8} fontWeight={900}>
              {nodes[idx]}
            </text>
          </g>
        ))}
        <text x={110} y={113} textAnchor="middle" fill={accentColor} fontSize={7} fontWeight={900} opacity={0.7 + 0.3 * Math.sin(frame * 0.12)}>
          KAIZEN
        </text>
      </svg>
    );
  }

  // 6. MIFC MAP (Hanya muncul jika visualCue === "mifc-map")
  if (normalizedCue === "mifc-map") {
    const text = `${cue} ${cueLabels.join(" ")}`.toUpperCase();
    const isTarget = /TARGET|DESAIN|FUTURE|TARIK|SEL|KIRIM/.test(text);
    const clean = cueLabels
      .map((s) => s.trim().toUpperCase())
      .filter((s) => !["SUPP", "CUST", "INFO", "PLANT", "PETA AKTUAL", "CARI HAMBATAN", "DESAIN TARGET"].includes(s));
    const st = isTarget
      ? ["TARIK", "SEL", "KIRIM"]
      : clean.length >= 3
        ? clean.slice(0, 3).map((s) => s.slice(0, 6))
        : ["STAMP", "WELD", "ASSY"];
    const meta = isTarget ? ["18s", "22s", "16s"] : ["42s", "55s", "38s"];
    const truckX = interpolate(frame % 90, [0, 90], [24, 54], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const dotL = interpolate(pulse, [0, 1], [62, 29], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const dotR = interpolate(pulse, [0, 1], [191, 158], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const draw = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 105 } });
    const dash = interpolate(draw, [0, 1], [260, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

    return (
      <svg width={276} height={232} viewBox="0 0 220 220">
        <rect x={6} y={8} width={208} height={204} rx={12} fill="#070D19" stroke={accentColor} strokeOpacity={0.32} strokeWidth={1} />
        <rect x={60} y={16} width={100} height={28} rx={6} fill={`${accentColor}24`} stroke={accentColor} strokeWidth={1.3} />
        <text x={110} y={29} textAnchor="middle" fill="#F8FAFC" fontSize={6.4} fontWeight={900} letterSpacing={0.6}>
          {isTarget ? "KANBAN TARIK" : "KONTROL PPIC"}
        </text>
        <text x={110} y={38.5} textAnchor="middle" fill={accentColor} fontSize={4.5} fontWeight={800}>
          {isTarget ? "RITME TAKT STABIL" : "MRP & JADWAL HARIAN"}
        </text>
        <polyline points="60,30 29,30 34,49 24,55 29,78" fill="none" stroke={accentColor} strokeWidth={1.2} strokeDasharray="4 3" strokeDashoffset={-frame * 1.2} />
        <polyline points="191,78 196,55 186,49 191,30 160,30" fill="none" stroke="#38BDF8" strokeWidth={1.2} strokeDasharray="4 3" strokeDashoffset={-frame * 1.2} />
        <circle cx={dotL} cy={30} r={2.3} fill="#F8FAFC" />
        <circle cx={dotR} cy={30} r={2.3} fill="#38BDF8" />
        <polygon points="12,92 20,82 29,92 38,82 46,92 46,122 12,122" fill="#0F172A" stroke={accentColor} strokeWidth={1.2} />
        <text x={29} y={110} textAnchor="middle" fill="#F8FAFC" fontSize={5.5} fontWeight={900}>SUPP</text>
        <polygon points="174,92 182,82 191,92 200,82 208,92 208,122 174,122" fill="#0F172A" stroke="#38BDF8" strokeWidth={1.2} />
        <text x={191} y={110} textAnchor="middle" fill="#F8FAFC" fontSize={5.5} fontWeight={900}>CUST</text>
        <rect x={truckX} y={64} width={14} height={7.5} rx={1.5} fill={accentColor} />
        <rect x={truckX + 14} y={66} width={5} height={5.5} rx={1} fill="#F8FAFC" />
        {[55, 95, 135].map((x, idx) => (
          <g key={`${st[idx]}-${idx}`}>
            <rect x={x} y={88} width={30} height={34} rx={4} fill="#0F172A" stroke={accentColor} strokeWidth={1.25} />
            <rect x={x} y={88} width={30} height={11} rx={3} fill={`${accentColor}30`} />
            <text x={x + 15} y={96} textAnchor="middle" fill="#F8FAFC" fontSize={4.8} fontWeight={900}>{st[idx]}</text>
            <text x={x + 15} y={113} textAnchor="middle" fill="#CBD5E1" fontSize={4.8} fontWeight={800}>{`CT ${meta[idx]}`}</text>
            {idx < 2 && <polygon points={`${x + 35},109 ${x + 39.5},121 ${x + 30.5},121`} fill={isTarget ? "#34D399" : "#F59E0B"} opacity={0.78 + 0.22 * Math.sin(frame * 0.16 + idx * 2)} />}
          </g>
        ))}
        <polyline points="14,152 55,152 55,170 85,170 85,152 95,152 95,170 125,170 125,152 135,152 135,170 165,170 165,152 206,152" fill="none" stroke={accentColor} strokeWidth={1.65} strokeDasharray={260} strokeDashoffset={dash} />
        <text x={110} y={188} textAnchor="middle" fill={accentColor} fontSize={6} fontWeight={900} letterSpacing={0.6}>
          {isTarget ? "TARGET: LEAD TIME 1,1 HARI • VA 56s" : "AKTUAL: LEAD TIME 4,2 HARI • VA 135s"}
        </text>
        <text x={110} y={201} textAnchor="middle" fill="#94A3B8" fontSize={4.4} fontWeight={700}>
          ATAS: INFORMASI • TENGAH: MATERIAL • BAWAH: LEAD TIME
        </text>
      </svg>
    );
  }

  // Fallback netral (TIDAK PERNAH menampilkan MIFC tanpa diminta)
  return (
    <svg width={276} height={232} viewBox="0 0 220 220">
      <rect x={6} y={8} width={208} height={204} rx={12} fill="#070D19" stroke={accentColor} strokeOpacity={0.32} strokeWidth={1} />
      <circle cx={110} cy={104} r={34} fill="none" stroke={accentColor} strokeOpacity={0.35} strokeWidth={1.5} strokeDasharray="6 4" transform={`rotate(${frame * 0.6} 110 104)`} />
      <circle cx={110} cy={104} r={16} fill={`${accentColor}22`} stroke={accentColor} strokeWidth={1.4} opacity={enter} />
      <text x={110} y={162} textAnchor="middle" fill={accentColor} fontSize={7.5} fontWeight={900} letterSpacing={0.8}>
        {(cueLabels[0] || "ORION VISUAL").slice(0, 16).toUpperCase()}
      </text>
    </svg>
  );
};
