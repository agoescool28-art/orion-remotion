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
  | "andon-matrix";
  | "mifc-map"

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
}> = ({ cue = "radar-pulse", accentColor, cueLabels }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(1, fps);
  const sweepDeg = (frame * 4.5) % 360;
  const ringScale = interpolate(frame % 45, [0, 45], [0.35, 1.15], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ringOpacity = interpolate(frame % 45, [0, 45], [0.75, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (cue === "node-mesh") {
    const labels =
      Array.isArray(cueLabels) && cueLabels.length >= 4
        ? cueLabels
        : ["INPUT", "DATA", "OUT", "CORE"];
    const nodes = [
      { cx: 52, cy: 56, label: labels[0].slice(0, 6) },
      { cx: 168, cy: 48, label: labels[1].slice(0, 6) },
      { cx: 110, cy: 158, label: labels[2].slice(0, 6) },
      { cx: 110, cy: 96, label: labels[3].slice(0, 6) },
    ];
    return (
      <svg width={220} height={220} viewBox="0 0 220 220">
        {nodes.slice(0, 3).map((n, i) => (
          <line
            key={i}
            x1={n.cx}
            y1={n.cy}
            x2={110}
            y2={96}
            stroke={accentColor}
            strokeWidth={1.1}
            strokeDasharray="5 5"
            strokeDashoffset={-frame * 1.4}
            opacity={0.78}
          />
        ))}
        {nodes.map((n, i) => {
          const pop = spring({
            frame: Math.max(0, frame - i * 5),
            fps,
            config: { damping: 14, stiffness: 130 },
          });
          return (
            <g key={`${n.label}-${i}`} transform={`translate(${n.cx}, ${n.cy}) scale(${pop})`}>
              <circle
                r={i === 3 ? 23 : 17}
                fill="#0B1220"
                stroke={accentColor}
                strokeWidth={1.3}
              />
              <text
                textAnchor="middle"
                dy="3.5"
                fill="#F8FAFC"
                fontSize={i === 3 ? 8.5 : 7.5}
                fontWeight={800}
              >
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  if (cue === "shield-lock") {
    const lockPop = spring({
      frame: Math.max(0, frame - 8),
      fps,
      config: { damping: 13, stiffness: 150 },
    });
    return (
      <svg width={220} height={220} viewBox="0 0 220 220">
        <circle
          cx={110}
          cy={110}
          r={82}
          fill="none"
          stroke={accentColor}
          strokeWidth={0.9}
          strokeDasharray="6 6"
          transform={`rotate(${t * 24} 110 110)`}
          opacity={0.55}
        />
        <g transform={`translate(110 110) scale(${0.86 + 0.14 * lockPop}) translate(-110 -110)`}>
          <path
            d="M110 40 L166 63 V112 C166 149 141 173 110 184 C79 173 54 149 54 112 V63 Z"
            fill="rgba(56,189,248,0.11)"
            stroke={accentColor}
            strokeWidth={1.5}
          />
          <path
            d="M87 112 L103 128 L136 94"
            fill="none"
            stroke="#F8FAFC"
            strokeWidth={3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={80}
            strokeDashoffset={interpolate(lockPop, [0, 1], [80, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
          />
        </g>
      </svg>
    );
  }

  if (cue === "audit-timeline") {
    const labels =
      Array.isArray(cueLabels) && cueLabels.length >= 3
        ? cueLabels
        : ["TAHAP 1", "TAHAP 2", "TAHAP 3"];
    const rows = [
      { y: 66, w: 96, tag: labels[0].slice(0, 14).toUpperCase() },
      { y: 110, w: 114, tag: labels[1].slice(0, 14).toUpperCase() },
      { y: 154, w: 84, tag: labels[2].slice(0, 14).toUpperCase() },
    ];
    return (
      <svg width={220} height={220} viewBox="0 0 220 220">
        <line
          x1={46}
          y1={48}
          x2={46}
          y2={172}
          stroke={accentColor}
          strokeOpacity={0.35}
          strokeWidth={1}
        />
        {rows.map((row, idx) => {
          const p = spring({
            frame: Math.max(0, frame - idx * 7),
            fps,
            config: { damping: 14, stiffness: 135 },
          });
          const barWidth = interpolate(p, [0, 1], [0, row.w], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <g key={`${row.tag}-${idx}`} opacity={p}>
              <circle cx={46} cy={row.y} r={5.5} fill={accentColor} />
              <text
                x={62}
                y={row.y - 7}
                fill="#CBD5E1"
                fontSize={7.2}
                fontWeight={800}
                letterSpacing={0.7}
              >
                {row.tag}
              </text>
              <rect
                x={62}
                y={row.y}
                width={118}
                height={8}
                rx={4}
                fill="rgba(148,163,184,0.18)"
              />
              <rect
                x={62}
                y={row.y}
                width={barWidth}
                height={8}
                rx={4}
                fill={accentColor}
              />
            </g>
          );
        })}
      </svg>
    );
  }

  if (cue === "assembly-conveyor") {
    const labels =
      Array.isArray(cueLabels) && cueLabels.length >= 3
        ? cueLabels
        : ["SEDAN", "SUV", "MPV"];
    const trackShift = (frame * 2.2) % 24;

    return (
      <svg width={220} height={220} viewBox="0 0 220 220">
        <defs>
          <clipPath id="conveyor-clip">
            <rect x={2} y={70} width={216} height={96} />
          </clipPath>
        </defs>
        <line
          x1={10}
          y1={142}
          x2={210}
          y2={142}
          stroke={accentColor}
          strokeWidth={1.6}
        />
        <line
          x1={10}
          y1={149}
          x2={210}
          y2={149}
          stroke={accentColor}
          strokeOpacity={0.45}
          strokeWidth={1}
          strokeDasharray="8 16"
          strokeDashoffset={-trackShift}
        />
        <g clipPath="url(#conveyor-clip)">
          {[0, 1, 2].map((idx) => {
            const cycle = ((frame * 1.15 + idx * 72) % 216) - 28;
            const isSuv = idx === 1;
            const bodyTop = isSuv ? 104 : 111;
            const roofLeft = isSuv ? 11 : 14;
            const roofRight = isSuv ? 41 : 36;
            return (
              <g key={`${labels[idx]}-${idx}`} transform={`translate(${cycle}, 0)`}>
                <path
                  d={`M4 130 V120 L${roofLeft} ${bodyTop} H${roofRight} L47 120 H54 V130 Z`}
                  fill={`${accentColor}29`}
                  stroke={accentColor}
                  strokeWidth={1.3}
                  strokeLinejoin="round"
                />
                <circle
                  cx={15}
                  cy={132}
                  r={5}
                  fill="#0B0F17"
                  stroke="#F8FAFC"
                  strokeWidth={1.2}
                />
                <circle
                  cx={42}
                  cy={132}
                  r={5}
                  fill="#0B0F17"
                  stroke="#F8FAFC"
                  strokeWidth={1.2}
                />
                <text
                  x={29}
                  y={95}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize={7}
                  fontWeight={800}
                  letterSpacing={0.6}
                >
                  {labels[idx].slice(0, 7).toUpperCase()}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    );
  }

    if (cue === "kanban-board") {
    const cols =
      Array.isArray(cueLabels) && cueLabels.length >= 3
        ? cueLabels
        : ["TODO", "PROSES", "SELESAI"];
    const moveP = spring({
      frame: Math.max(0, frame - 18),
      fps,
      config: { damping: 15, stiffness: 120 },
    });
    const activeCardX = interpolate(moveP, [0, 1], [86, 144], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <svg width={220} height={220} viewBox="0 0 220 220">
        {[22, 80, 138].map((x, idx) => (
          <g key={`${cols[idx]}-${idx}`}>
            <rect
              x={x}
              y={54}
              width={52}
              height={114}
              rx={7}
              fill="rgba(148,163,184,0.08)"
              stroke={accentColor}
              strokeOpacity={0.38}
              strokeWidth={0.9}
            />
            <text
              x={x + 26}
              y={68}
              textAnchor="middle"
              fill={accentColor}
              fontSize={6.2}
              fontWeight={800}
              letterSpacing={0.5}
            >
              {cols[idx].slice(0, 8).toUpperCase()}
            </text>
          </g>
        ))}
        <rect
          x={28}
          y={78}
          width={40}
          height={18}
          rx={4}
          fill={`${accentColor}26`}
          stroke={accentColor}
          strokeWidth={0.9}
        />
        <rect
          x={28}
          y={104}
          width={40}
          height={18}
          rx={4}
          fill={`${accentColor}18`}
          stroke={accentColor}
          strokeOpacity={0.6}
          strokeWidth={0.9}
        />
        <rect
          x={144}
          y={104}
          width={40}
          height={18}
          rx={4}
          fill={`${accentColor}30`}
          stroke={accentColor}
          strokeWidth={0.9}
        />
        <rect
          x={activeCardX}
          y={78}
          width={40}
          height={18}
          rx={4}
          fill={accentColor}
        />
      </svg>
    );
  }

  if (cue === "takt-meter") {
    const labels =
      Array.isArray(cueLabels) && cueLabels.length >= 3
        ? cueLabels
        : ["LAMBAT", "TARGET", "MAKS"];
    const p = spring({
      frame: Math.max(0, frame - 6),
      fps,
      config: { damping: 13, stiffness: 110 },
    });
    const angle =
      interpolate(p, [0, 1], [-72, 12], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }) +
      Math.sin(t * 3.2) * 2.5;

    return (
      <svg width={220} height={220} viewBox="0 0 220 220">
        <path
          d="M42 142 A68 68 0 0 1 178 142"
          fill="none"
          stroke="rgba(148,163,184,0.24)"
          strokeWidth={6}
          strokeLinecap="round"
        />
        <path
          d="M84 79 A68 68 0 0 1 142 82"
          fill="none"
          stroke={accentColor}
          strokeWidth={6}
          strokeLinecap="round"
        />
        <g transform={`rotate(${angle} 110 142)`}>
          <line
            x1={110}
            y1={142}
            x2={110}
            y2={84}
            stroke="#F8FAFC"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </g>
        <circle cx={110} cy={142} r={5.5} fill={accentColor} />
        <text x={42} y={160} textAnchor="middle" fill="#CBD5E1" fontSize={6.2} fontWeight={800}>
          {labels[0].slice(0, 7).toUpperCase()}
        </text>
        <text x={110} y={62} textAnchor="middle" fill={accentColor} fontSize={6.8} fontWeight={800}>
          {labels[1].slice(0, 8).toUpperCase()}
        </text>
        <text x={178} y={160} textAnchor="middle" fill="#CBD5E1" fontSize={6.2} fontWeight={800}>
          {labels[2].slice(0, 7).toUpperCase()}
        </text>
      </svg>
    );
  }

  if (cue === "growth-curve") {
    const labels =
      Array.isArray(cueLabels) && cueLabels.length >= 3
        ? cueLabels
        : ["Q1", "Q2", "Q3"];
    const drawP = spring({
      frame: Math.max(0, frame - 4),
      fps,
      config: { damping: 16, stiffness: 105 },
    });
    const dashOffset = interpolate(drawP, [0, 1], [190, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const pts = [
      { x: 52, y: 138, tag: labels[0] },
      { x: 112, y: 108, tag: labels[1] },
      { x: 172, y: 68, tag: labels[2] },
    ];

    return (
      <svg width={220} height={220} viewBox="0 0 220 220">
        <line x1={34} y1={154} x2={188} y2={154} stroke="rgba(148,163,184,0.35)" strokeWidth={1} />
        <line x1={34} y1={54} x2={34} y2={154} stroke="rgba(148,163,184,0.35)" strokeWidth={1} />
        <path
          d="M36 146 Q92 128 112 108 T176 64"
          fill="none"
          stroke={accentColor}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeDasharray={190}
          strokeDashoffset={dashOffset}
        />
        {pts.map((pt, idx) => (
          <g key={`${pt.tag}-${idx}`} opacity={drawP}>
            <circle cx={pt.x} cy={pt.y} r={4} fill="#0B0F17" stroke={accentColor} strokeWidth={1.4} />
            <text x={pt.x} y={168} textAnchor="middle" fill="#CBD5E1" fontSize={6.5} fontWeight={800}>
              {pt.tag.slice(0, 7).toUpperCase()}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  if (cue === "funnel-flow") {
    const labels =
      Array.isArray(cueLabels) && cueLabels.length >= 3
        ? cueLabels
        : ["PROSPEK", "EVALUASI", "DEAL"];
    const tiers = [
      { y: 58, w: 144, fill: `${accentColor}20`, tag: labels[0] },
      { y: 98, w: 104, fill: `${accentColor}35`, tag: labels[1] },
      { y: 138, w: 66, fill: `${accentColor}55`, tag: labels[2] },
    ];

    return (
      <svg width={220} height={220} viewBox="0 0 220 220">
        {tiers.map((tier, idx) => {
          const p = spring({
            frame: Math.max(0, frame - idx * 6),
            fps,
            config: { damping: 14, stiffness: 130 },
          });
          const x = 110 - tier.w / 2;
          return (
            <g key={`${tier.tag}-${idx}`} opacity={p}>
              <rect
                x={x}
                y={tier.y}
                width={tier.w}
                height={26}
                rx={6}
                fill={tier.fill}
                stroke={accentColor}
                strokeWidth={1.1}
              />
              <text
                x={110}
                y={tier.y + 15.5}
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize={6.8}
                fontWeight={800}
                letterSpacing={0.6}
              >
                {tier.tag.slice(0, 10).toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  if (cue === "cycle-loop") {
    const labels =
      Array.isArray(cueLabels) && cueLabels.length >= 3
        ? cueLabels
        : ["PLAN", "DO", "CHECK"];
    const nodes = [
      { cx: 110, cy: 56, tag: labels[0] },
      { cx: 160, cy: 140, tag: labels[1] },
      { cx: 60, cy: 140, tag: labels[2] },
    ];

    return (
      <svg width={220} height={220} viewBox="0 0 220 220">
        <circle
          cx={110}
          cy={112}
          r={56}
          fill="none"
          stroke={accentColor}
          strokeWidth={1.1}
          strokeDasharray="7 6"
          transform={`rotate(${t * 28} 110 112)`}
          opacity={0.75}
        />
        {nodes.map((n, idx) => {
          const p = spring({
            frame: Math.max(0, frame - idx * 6),
            fps,
            config: { damping: 14, stiffness: 135 },
          });
          return (
            <g key={`${n.tag}-${idx}`} transform={`translate(${n.cx}, ${n.cy}) scale(${p})`}>
              <circle r={20} fill="#0B0F17" stroke={accentColor} strokeWidth={1.3} />
              <text textAnchor="middle" dy="3" fill="#F8FAFC" fontSize={6.6} fontWeight={800}>
                {n.tag.slice(0, 6).toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  if (cue === "andon-matrix") {
    const labels =
      Array.isArray(cueLabels) && cueLabels.length >= 6
        ? cueLabels
        : ["S1", "S2", "S3", "S4", "S5", "S6"];
    const activeIdx = Math.floor(frame / 22) % 6;

    return (
      <svg width={220} height={220} viewBox="0 0 220 220">
        {labels.slice(0, 6).map((tag, idx) => {
          const col = idx % 3;
          const row = Math.floor(idx / 3);
          const x = 32 + col * 54;
          const y = 70 + row * 48;
          const isCurrent = idx === activeIdx;
          return (
            <g key={`${tag}-${idx}`}>
              <rect
                x={x}
                y={y}
                width={46}
                height={36}
                rx={7}
                fill={isCurrent ? accentColor : `${accentColor}1E`}
                stroke={accentColor}
                strokeWidth={1.1}
              />
              <text
                x={x + 23}
                y={y + 21}
                textAnchor="middle"
                fill={isCurrent ? "#0B0F17" : "#F8FAFC"}
                fontSize={7.2}
                fontWeight={900}
              >
                {tag.slice(0, 5).toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }
  if (cue === "mifc-map") {
    const labels =
      Array.isArray(cueLabels) && cueLabels.length >= 3
        ? cueLabels
        : ["STAMP", "WELD", "ASSY"];
    const truckX = interpolate(frame % 90, [0, 90], [28, 74], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const leadDraw = spring({
      frame: Math.max(0, frame - 10),
      fps,
      config: { damping: 16, stiffness: 100 },
    });
    const ladderOffset = interpolate(leadDraw, [0, 1], [220, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <svg width={220} height={220} viewBox="0 0 220 220">
        {/* Kotak Kontrol Informasi (atas tengah) */}
        <rect
          x={64}
          y={20}
          width={92}
          height={26}
          rx={4}
          fill={`${accentColor}22`}
          stroke={accentColor}
          strokeWidth={1.3}
        />
        <text
          x={110}
          y={36}
          textAnchor="middle"
          fill="currentColor"
          fontSize={6.8}
          fontWeight={900}
          letterSpacing={0.6}
        >
          KONTROL PPIC
        </text>

        {/* Garis sinyal informasi patah-patah (petir MIFC) */}
        <polyline
          points="64,33 34,33 38,54 30,58 34,82"
          fill="none"
          stroke={accentColor}
          strokeWidth={1.1}
          strokeDasharray="4 3"
          strokeDashoffset={-frame * 1.1}
        />
        <polyline
          points="156,33 186,33 182,54 190,58 186,82"
          fill="none"
          stroke={accentColor}
          strokeWidth={1.1}
          strokeDasharray="4 3"
          strokeDashoffset={-frame * 1.1}
        />

        {/* Pemasok (kiri) & Pelanggan (kanan) */}
        <polygon
          points="12,92 22,82 32,92 42,82 52,92 52,118 12,118"
          fill={`${accentColor}1A`}
          stroke={accentColor}
          strokeWidth={1.1}
        />
        <text x={32} y={109} textAnchor="middle" fill="currentColor" fontSize={5.5} fontWeight={800}>
          SUPP
        </text>

        <polygon
          points="168,92 178,82 188,92 198,82 208,92 208,118 168,118"
          fill={`${accentColor}1A`}
          stroke={accentColor}
          strokeWidth={1.1}
        />
        <text x={188} y={109} textAnchor="middle" fill="currentColor" fontSize={5.5} fontWeight={800}>
          CUST
        </text>

        {/* Truk pengiriman bergerak dari pemasok ke stasiun pertama */}
        <g transform={`translate(${truckX}, 68)`}>
          <rect x={0} y={0} width={14} height={8} rx={1.5} fill={accentColor} />
          <rect x={14} y={2.5} width={5} height={5.5} rx={1} fill="currentColor" />
          <circle cx={4} cy={9.5} r={2} fill="currentColor" />
          <circle cx={15} cy={9.5} r={2} fill="currentColor" />
        </g>

        {/* 3 Stasiun Proses + Segitiga Stok WIP */}
        {[64, 102, 140].map((x, idx) => (
          <g key={`${labels[idx]}-${idx}`}>
            <rect
              x={x}
              y={94}
              width={26}
              height={32}
              rx={3}
              fill={`${accentColor}26`}
              stroke={accentColor}
              strokeWidth={1.2}
            />
            <text
              x={x + 13}
              y={113}
              textAnchor="middle"
              fill="currentColor"
              fontSize={5.2}
              fontWeight={900}
            >
              {labels[idx].slice(0, 5).toUpperCase()}
            </text>
            {idx < 2 && (
              <g transform={`translate(${x + 32}, 116)`}>
                <polygon
                  points="0,-11 6,2 -6,2"
                  fill="#F59E0B"
                  opacity={0.7 + 0.3 * Math.sin(frame * 0.16 + idx * 2)}
                />
                <text y={0.5} textAnchor="middle" fill="#0B0F17" fontSize={4.8} fontWeight={900}>
                  I
                </text>
              </g>
            )}
          </g>
        ))}

        {/* Garis tangga Lead Time di bagian bawah */}
        <polyline
          points="14,158 64,158 64,174 90,174 90,158 102,158 102,174 128,174 128,158 140,158 140,174 166,174 166,158 206,158"
          fill="none"
          stroke={accentColor}
          strokeWidth={1.6}
          strokeDasharray={220}
          strokeDashoffset={ladderOffset}
        />
        <text x={110} y={194} textAnchor="middle" fill={accentColor} fontSize={6.2} fontWeight={900} letterSpacing={0.8}>
          LEAD TIME VS WAKTU PROSES
        </text>
      </svg>
    );
  }

    return (
    <svg width={220} height={220} viewBox="0 0 220 220">
      {[34, 62, 90].map((r) => (
        <circle
          key={r}
          cx={110}
          cy={110}
          r={r}
          fill="none"
          stroke={accentColor}
          strokeOpacity={0.3}
          strokeWidth={0.9}
        />
      ))}
      <circle
        cx={110}
        cy={110}
        r={84 * ringScale}
        fill="none"
        stroke={accentColor}
        strokeWidth={1.3}
        opacity={ringOpacity}
      />
      <line
        x1={110}
        y1={110}
        x2={110}
        y2={20}
        stroke={accentColor}
        strokeWidth={1.6}
        strokeLinecap="round"
        transform={`rotate(${sweepDeg} 110 110)`}
      />
      <circle cx={110} cy={110} r={4.2} fill={accentColor} />
    </svg>
  );
};
