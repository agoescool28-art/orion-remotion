import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { project } from "../project";
import { prabowoWords } from "../audio/prabowo.words";
import { validateOrionProject } from "./validateProduction";

const report = validateOrionProject(project.scenes, prabowoWords, project.fps);

export const PRODUCTION_QC_DURATION = 180;

export const ProductionQcShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const offset = Math.floor(frame / 45) * 7;
  const visible = report.issues.slice(offset, offset + 7);
  const bg = "#081521";
  const white = "#F6F4ED";
  const muted = "#A8B5BE";
  const gold = "#E9BD54";
  return (
    <AbsoluteFill style={{ background: bg, color: white, padding: "76px 64px", fontFamily: "Arial, sans-serif" }}>
      <div style={{ color: gold, fontSize: 20, fontWeight: 900, letterSpacing: 4 }}>ORION V9 / PRODUCTION AUDIT</div>
      <div style={{ fontSize: 54, fontWeight: 950, marginTop: 24 }}>TIMELINE DIAGNOSTIC</div>
      <div style={{ color: muted, fontSize: 24, marginTop: 14 }}>Canvas 1080×1920 · {project.fps} fps · {report.durationSeconds.toFixed(2)}s</div>
      <div style={{ display: "flex", gap: 18, marginTop: 34 }}>
        <div style={{ padding: 20, background: "#102333", flex: 1 }}>
          <div style={{ color: muted, fontSize: 17 }}>TOTAL ISSUES</div>
          <div style={{ fontSize: 46, fontWeight: 900 }}>{report.issues.length}</div>
        </div>
        <div style={{ padding: 20, background: "#102333", flex: 1 }}>
          <div style={{ color: muted, fontSize: 17 }}>VO WORD CUES</div>
          <div style={{ fontSize: 46, fontWeight: 900 }}>{prabowoWords.length}</div>
        </div>
        <div style={{ padding: 20, background: "#102333", flex: 1 }}>
          <div style={{ color: muted, fontSize: 17 }}>SCENES</div>
          <div style={{ fontSize: 46, fontWeight: 900 }}>{project.scenes.length}</div>
        </div>
      </div>
      <div style={{ marginTop: 34, fontSize: 20, fontWeight: 900, color: gold }}>TIMING WARNINGS / ERRORS</div>
      {visible.map((issue, index) => (
        <div key={issue.code + index} style={{ marginTop: 12, padding: 16, background: "#102333", borderLeft: `6px solid ${issue.severity === "error" ? "#E47765" : gold}` }}>
          <div style={{ fontSize: 16, color: issue.severity === "error" ? "#E47765" : gold, fontWeight: 900 }}>{issue.severity.toUpperCase()} · {issue.code}</div>
          <div style={{ marginTop: 6, fontSize: 19, lineHeight: 1.25 }}>{issue.message}</div>
        </div>
      ))}
      {report.issues.length === 0 ? <div style={{ marginTop: 30, fontSize: 25 }}>Tidak ditemukan masalah pada validasi dasar.</div> : null}
      <div style={{ marginTop: "auto", color: muted, fontSize: 16 }}>Laporan ini memeriksa data timing; bukan pengganti pemeriksaan audio dan hasil render.</div>
    </AbsoluteFill>
  );
};
