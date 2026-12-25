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

function resolveCue(cue: string, labels: string[]): VisualCueType {
  const raw = (cue || "").toLowerCase().trim();
  const text = labels.join(" ").toUpperCase();
  if (raw === "mifc-map" || /MIFC|VSM|SUPP|PLANT|CUST|STAMP|WELD|ASSY|TARIK|KIRIM/.test(text)) return "mifc-map";
  if (/SEDAN|SUV|MPV|HEIJUNKA|KONVEYOR/.test(text)) return "assembly-conveyor";
  if (/KANBAN|TODO|PULL|ANTRIAN/.test(text)) return "kanban-board";
  if (/TAKT|RITME|CYCLE/.test(text)) return "takt-meter";
  if (/PLAN|DO|CHECK|PDCA|KAIZEN/.test(text)) return "cycle-loop";
  if (/ANDON|STATUS|ALARM|MESIN/.test(text)) return "andon-matrix";
  if (raw === "audit-timeline") return "audit-timeline";
  return "mifc-map";
}

export const VisualCueGraphic: React.FC<{
  cue?: string;
  accentColor: string;
  cueLabels?: string[];
}> = ({ cue = "mifc-map", accentColor, cueLabels = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const mode = resolveCue(cue, cueLabels);

  if (mode === "mifc-map") {
    const clean = cueLabels.map((s) => s.trim().toUpperCase()).filter((s) => !["SUPP", "CUST", "INFO", "PLANT"].includes(s));
    const st = clean.length >= 3 ? clean.slice(0, 3).map((s) => s.slice(0, 6)) : ["STAMP", "WELD", "ASSY"];
    const meta = ["C/T 42s", "C/T 55s", "C/T 38s"];
    const truckX = interpolate(frame % 90, [0, 90], [26, 62], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const draw = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 16, stiffness: 100 } });
    const dash = interpolate(draw, [0, 1], [260, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

    return (
      <svg width={264} height={224} viewBox="0 0 220 220">
        <rect x={6} y={8} width={208} height={204} rx={10} fill="#070D19" stroke={accentColor} strokeOpacity={0.3} strokeWidth={1} />
        <rect x={60} y={18} width={100} height={28} rx={5} fill={`${accentColor}28`} stroke={accentColor} strokeWidth={1.4} />
        <text x={110} y={31} textAnchor="middle" fill="#F8FAFC" fontSize={6.8} fontWeight={900}>KONTROL PPIC</text>
        <text x={110} y={40} textAnchor="middle" fill={accentColor} fontSize={4.8} fontWeight={800}>MRP &amp; JADWAL HARIAN</text>
        <polyline points="60,32 32,32 37,50 27,55 32,78" fill="none" stroke={accentColor} strokeWidth={1.25} strokeDasharray="4 3" strokeDashoffset={-frame * 1.2} />
        <polyline points="190,78 195,55 185,50 190,32 160,32" fill="none" stroke="#38BDF8" strokeWidth={1.25} strokeDasharray="4 3" strokeDashoffset={-frame * 1.2} />
        <polygon points="12,92 21,82 30,92 39,82 48,92 48,120 12,120" fill="#0F172A" stroke={accentColor} strokeWidth={1.25} />
        <text x={30} y={110} textAnchor="middle" fill="#F8FAFC" fontSize={5.8} fontWeight={900}>SUPP</text>
        <polygon points="172,92 181,82 190,92 199,82 208,92 208,120 172,120" fill="#0F172A" stroke="#38BDF8" strokeWidth={1.25} />
        <text x={190} y={110} textAnchor="middle" fill="#F8FAFC" fontSize={5.8} fontWeight={900}>CUST</text>
        <rect x={truckX} y={64} width={14} height={8} rx={1.5} fill={accentColor} />
        <rect x={truckX + 14} y={66.5} width={5} height={5.5} rx={1} fill="#F8FAFC" />
        {[60, 96, 132].map((x, idx) => (
          <g key={`${st[idx]}-${idx}`}>
            <rect x={x} y={88} width={28} height={34} rx={3.5} fill="#0F172A" stroke={accentColor} strokeWidth={1.3} />
            <text x={x + 14} y={97} textAnchor="middle" fill="#F8FAFC" fontSize={4.9} fontWeight={900}>{st[idx]}</text>
            <text x={x + 14} y={112} textAnchor="middle" fill="#CBD5E1" fontSize={4.6} fontWeight={700}>{meta[idx]}</text>
            {idx < 2 && <polygon points={`${x + 32},108 ${x + 38},121 ${x + 26},121`} fill="#F59E0B" />}
          </g>
        ))}
        <polyline points="14,152 60,152 60,170 88,170 88,152 96,152 96,170 124,170 124,152 132,152 132,170 160,170 160,152 206,152" fill="none" stroke={accentColor} strokeWidth={1.7} strokeDasharray={260} strokeDashoffset={dash} />
        <text x={110} y={189} textAnchor="middle" fill={accentColor} fontSize={6.2} fontWeight={900}>LEAD TIME 4,2 HARI VS VA 135 DETIK</text>
      </svg>
    );
  }

  const tags = cueLabels.length >= 3 ? cueLabels.slice(0, 3) : ["TAHAP 1", "TAHAP 2", "TAHAP 3"];
  return (
    <svg width={220} height={220} viewBox="0 0 220 220">
      {[66, 110, 154].map((y, idx) => (
        <g key={`${tags[idx]}-${idx}`}>
          <circle cx={46} cy={y} r={5.5} fill={accentColor} />
          <text x={62} y={y - 7} fill="#F8FAFC" fontSize={7.2} fontWeight={800}>{tags[idx].slice(0, 14).toUpperCase()}</text>
          <rect x={62} y={y} width={118} height={8} rx={4} fill="rgba(148,163,184,0.2)" />
          <rect x={62} y={y} width={86 + ((idx + Math.floor(t)) % 3) * 14} height={8} rx={4} fill={accentColor} />
        </g>
      ))}
    </svg>
  );
};
