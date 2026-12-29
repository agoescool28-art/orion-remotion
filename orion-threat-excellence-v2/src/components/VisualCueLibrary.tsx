import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type VisualCueType =
  | "oee-diagram"
  | "process-flow"
  | "kpi-bars"
  | "donut-ring"
  | "cycle-loop"
  | "none";

export interface VisualCueProps {
  cue?: string;
  labels?: string[];
  values?: number[];
  metric?: string;
  accentColor?: string;
  subLabel?: string;
}

const DEFAULT_ACCENT = "#38BDF8";

export const VisualCueLibrary: React.FC<VisualCueProps> = ({
  cue = "none",
  labels = [],
  values = [],
  metric,
  accentColor = DEFAULT_ACCENT,
  subLabel,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120, mass: 0.8 },
  });

  const pulse = 0.65 + 0.35 * Math.sin(frame / 10);

  // 1. OEE DIAGRAM (3 Pilar A x P x Q)
  if (cue === "oee-diagram") {
    const items = [
      { label: labels[0] || "AVAIL", val: values[0] ?? 90 },
      { label: labels[1] || "PERF", val: values[1] ?? 95 },
      { label: labels[2] || "QUAL", val: values[2] ?? 99 },
    ];
    const totalOee = Math.round(
      (items[0].val / 100) * (items[1].val / 100) * (items[2].val / 100) * 100
    );

    return (
      <svg viewBox="0 0 600 320" style={{ width: "100%", height: "auto" }}>
        {items.map((item, idx) => {
          const x = 60 + idx * 175;
          const barEnter = spring({
            frame: Math.max(0, frame - idx * 6),
            fps,
            config: { damping: 16, stiffness: 110 },
          });
          const maxBarH = 140;
          const barH = (Math.min(100, Math.max(0, item.val)) / 100) * maxBarH * barEnter;

          return (
            <g key={item.label} transform={`translate(${x}, 0)`}>
              <rect
                x={0}
                y={40}
                width={130}
                height={180}
                rx={16}
                fill="#0F172A"
                stroke={accentColor}
                strokeWidth={2}
                strokeOpacity={0.55}
              />
              <rect
                x={28}
                y={60 + (maxBarH - barH)}
                width={74}
                height={barH}
                rx={10}
                fill={accentColor}
                fillOpacity={0.85}
              />
              <text
                x={65}
                y={202}
                textAnchor="middle"
                fill="#E2E8F0"
                fontSize={22}
                fontWeight={700}
                fontFamily="monospace"
              >
                {item.val}%
              </text>
              <text
                x={65}
                y={252}
                textAnchor="middle"
                fill={accentColor}
                fontSize={20}
                fontWeight={700}
                fontFamily="sans-serif"
              >
                {item.label}
              </text>
              {idx < 2 && (
                <text
                  x={152}
                  y={138}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize={30}
                  fontWeight={700}
                >
                  ×
                </text>
              )}
            </g>
          );
        })}
        <text
          x={300}
          y={298}
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize={24}
          fontWeight={800}
          fontFamily="monospace"
          opacity={enter}
        >
          {metric || `OEE = ${totalOee}%`}
        </text>
      </svg>
    );
  }

  // 2. PROCESS FLOW (3–4 Langkah Generik)
  if (cue === "process-flow") {
    const steps = labels.length >= 2 ? labels.slice(0, 4) : ["INPUT", "PROSES", "CEK", "OUTPUT"];
    const boxW = steps.length === 4 ? 116 : 150;
    const gap = steps.length === 4 ? 26 : 38;
    const totalW = steps.length * boxW + (steps.length - 1) * gap;
    const startX = (600 - totalW) / 2;
    const flowOffset = (frame * 2.5) % 18;

    return (
      <svg viewBox="0 0 600 260" style={{ width: "100%", height: "auto" }}>
        {steps.map((label, idx) => {
          const x = startX + idx * (boxW + gap);
          const s = spring({
            frame: Math.max(0, frame - idx * 5),
            fps,
            config: { damping: 14, stiffness: 120 },
          });
          return (
            <g key={label + idx} opacity={s} transform={`translate(0, ${(1 - s) * 18})`}>
              <rect
                x={x}
                y={78}
                width={boxW}
                height={96}
                rx={16}
                fill="#0F172A"
                stroke={accentColor}
                strokeWidth={2.5}
              />
              <text
                x={x + boxW / 2}
                y={108}
                textAnchor="middle"
                fill={accentColor}
                fontSize={16}
                fontWeight={700}
                fontFamily="monospace"
              >
                0{idx + 1}
              </text>
              <text
                x={x + boxW / 2}
                y={142}
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize={steps.length === 4 ? 16 : 18}
                fontWeight={700}
                fontFamily="sans-serif"
              >
                {label}
              </text>
              {idx < steps.length - 1 && (
                <line
                  x1={x + boxW + 4}
                  y1={126}
                  x2={x + boxW + gap - 4}
                  y2={126}
                  stroke={accentColor}
                  strokeWidth={3}
                  strokeDasharray="6 6"
                  strokeDashoffset={-flowOffset}
                />
              )}
            </g>
          );
        })}
        {(metric || subLabel) && (
          <text
            x={300}
            y={224}
            textAnchor="middle"
            fill="#94A3B8"
            fontSize={20}
            fontWeight={600}
            fontFamily="monospace"
          >
            {metric || subLabel}
          </text>
        )}
      </svg>
    );
  }

  // 3. KPI BARS (Grafik Batang Perbandingan)
  if (cue === "kpi-bars") {
    const bars = (labels.length ? labels : ["AWAL", "TARGET", "AKTUAL"]).slice(0, 4).map((l, i) => ({
      label: l,
      val: values[i] ?? [55, 85, 78, 92][i],
    }));
    const barW = 78;
    const gap = 46;
    const totalW = bars.length * barW + (bars.length - 1) * gap;
    const startX = (600 - totalW) / 2;
    const maxVal = Math.max(100, ...bars.map((b) => b.val));

    return (
      <svg viewBox="0 0 600 300" style={{ width: "100%", height: "auto" }}>
        <line x1={60} y1={226} x2={540} y2={226} stroke="#334155" strokeWidth={2} />
        {bars.map((bar, idx) => {
          const x = startX + idx * (barW + gap);
          const grow = spring({
            frame: Math.max(0, frame - idx * 6),
            fps,
            config: { damping: 16, stiffness: 110 },
          });
          const h = (bar.val / maxVal) * 155 * grow;
          return (
            <g key={bar.label + idx}>
              <rect
                x={x}
                y={224 - h}
                width={barW}
                height={h}
                rx={10}
                fill={accentColor}
                fillOpacity={0.45 + 0.55 * (idx / Math.max(1, bars.length - 1))}
              />
              <text
                x={x + barW / 2}
                y={214 - h}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={20}
                fontWeight={700}
                fontFamily="monospace"
              >
                {bar.val}%
              </text>
              <text
                x={x + barW / 2}
                y={258}
                textAnchor="middle"
                fill="#CBD5E1"
                fontSize={18}
                fontWeight={700}
                fontFamily="sans-serif"
              >
                {bar.label}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  // 4. DONUT RING (Cincin Persentase)
  if (cue === "donut-ring") {
    const targetPct = Math.min(100, Math.max(0, values[0] ?? 85));
    const currentPct = interpolate(enter, [0, 1], [0, targetPct]);
    const r = 92;
    const circ = 2 * Math.PI * r;
    const dashOffset = circ * (1 - currentPct / 100);

    return (
      <svg viewBox="0 0 600 300" style={{ width: "100%", height: "auto" }}>
        <circle cx={300} cy={145} r={r} fill="none" stroke="#1E293B" strokeWidth={22} />
        <circle
          cx={300}
          cy={145}
          r={r}
          fill="none"
          stroke={accentColor}
          strokeWidth={22}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 300 145)"
        />
        <text
          x={300}
          y={152}
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize={44}
          fontWeight={800}
          fontFamily="monospace"
        >
          {Math.round(currentPct)}%
        </text>
        <text
          x={300}
          y={182}
          textAnchor="middle"
          fill={accentColor}
          fontSize={18}
          fontWeight={700}
          fontFamily="sans-serif"
        >
          {labels[0] || metric || "TARGET"}
        </text>
        {subLabel && (
          <text
            x={300}
            y={276}
            textAnchor="middle"
            fill="#94A3B8"
            fontSize={19}
            fontFamily="sans-serif"
          >
            {subLabel}
          </text>
        )}
      </svg>
    );
  }

  // 5. CYCLE LOOP (Siklus 4 Titik: PDCA / Kaizen)
  if (cue === "cycle-loop") {
    const nodes = labels.length >= 4 ? labels.slice(0, 4) : ["PLAN", "DO", "CHECK", "ACT"];
    const coords = [
      { x: 300, y: 66 },
      { x: 430, y: 150 },
      { x: 300, y: 234 },
      { x: 170, y: 150 },
    ];
    const rotateDeg = (frame * 0.6) % 360;

    return (
      <svg viewBox="0 0 600 300" style={{ width: "100%", height: "auto" }}>
        <circle
          cx={300}
          cy={150}
          r={96}
          fill="none"
          stroke={accentColor}
          strokeWidth={3}
          strokeDasharray="10 8"
          strokeOpacity={0.7}
          transform={`rotate(${rotateDeg} 300 150)`}
        />
        {coords.map((pt, idx) => (
          <g key={nodes[idx] + idx} opacity={enter}>
            <rect
              x={pt.x - 58}
              y={pt.y - 26}
              width={116}
              height={52}
              rx={14}
              fill="#0F172A"
              stroke={accentColor}
              strokeWidth={2.5}
            />
            <text
              x={pt.x}
              y={pt.y + 7}
              textAnchor="middle"
              fill="#F8FAFC"
              fontSize={20}
              fontWeight={700}
              fontFamily="sans-serif"
            >
              {nodes[idx]}
            </text>
          </g>
        ))}
        <text
          x={300}
          y={157}
          textAnchor="middle"
          fill={accentColor}
          fontSize={18}
          fontWeight={800}
          fontFamily="monospace"
          opacity={pulse}
        >
          {metric || "KAIZEN"}
        </text>
      </svg>
    );
  }

  // Fallback netral (TIDAK PERNAH menampilkan MIFC tanpa diminta)
  return (
    <svg viewBox="0 0 600 220" style={{ width: "100%", height: "auto" }}>
      <rect
        x={40}
        y={24}
        width={520}
        height={172}
        rx={20}
        fill="#0F172A"
        stroke={accentColor}
        strokeWidth={2}
        strokeOpacity={0.5}
      />
      <text
        x={300}
        y={118}
        textAnchor="middle"
        fill={accentColor}
        fontSize={38}
        fontWeight={800}
        fontFamily="monospace"
        opacity={enter}
      >
        {metric || "ORION"}
      </text>
    </svg>
  );
};
