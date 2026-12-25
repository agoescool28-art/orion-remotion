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
  | "mifc-map";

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
}> = ({ cue = "mifc-map", accentColor, cueLabels = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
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
  const pulse = (frame % 60) / 60;
  const dotL = interpolate(pulse, [0, 1], [62, 29], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dotR = interpolate(pulse, [0, 1], [191, 158], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const draw = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 105 } });
  const dash = interpolate(draw, [0, 1], [260, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <svg width={276} height={232} viewBox="0 0 220 220">
      <rect x={6} y={8} width={208} height={204} rx={12} fill="#070D19" stroke={accentColor} strokeOpacity={0.32} strokeWidth={1} />
      <rect x={60} y={16} width={100} height={28} rx={6} fill={`${accentColor}24`} stroke={accentColor} strokeWidth={1.3} />
      <text x={110} y={29} textAnchor="middle" fill="#F8FAFC" fontSize={6.4} fontWeight={900} letterSpacing={0.6}>{isTarget ? "KANBAN TARIK" : "KONTROL PPIC"}</text>
      <text x={110} y={38.5} textAnchor="middle" fill={accentColor} fontSize={4.5} fontWeight={800}>{isTarget ? "RITME TAKT STABIL" : "MRP & JADWAL HARIAN"}</text>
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
      <text x={110} y={188} textAnchor="middle" fill={accentColor} fontSize={6} fontWeight={900} letterSpacing={0.6}>{isTarget ? "TARGET: LEAD TIME 1,1 HARI • VA 56s" : "AKTUAL: LEAD TIME 4,2 HARI • VA 135s"}</text>
      <text x={110} y={201} textAnchor="middle" fill="#94A3B8" fontSize={4.4} fontWeight={700}>ATAS: INFORMASI • TENGAH: MATERIAL • BAWAH: LEAD TIME</text>
    </svg>
  );
};
