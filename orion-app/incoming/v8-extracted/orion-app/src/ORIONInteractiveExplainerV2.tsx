import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  staticFile,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type ExplainerCue = {
  id: string;
  start: number; // seconds
  end: number;   // seconds
  from: { x: number; y: number };
  to: { x: number; y: number };
  action: "move" | "click" | "hover" | "select" | "sort" | "zoom";
  targetId?: string;
  label?: string;
  cameraScale?: number;
};

export type ExplainerFile = {
  id: string;
  name: string;
  size: string;
  color: string;
  rank: number;
};

export type ORIONInteractiveExplainerV2Props = {
  title?: string;
  subtitle?: string;
  durationInSeconds?: number;
  audioSrc?: string;
  sfxSrc?: string;
  clickSfxSrc?: string;
  cues?: ExplainerCue[];
  files?: ExplainerFile[];
};

const DEFAULT_FILES: ExplainerFile[] = [
  { id: "video", name: "Video_Library.mp4", size: "2.4 GB", color: "#F5B942", rank: 5 },
  { id: "backup", name: "Backup_Project.zip", size: "1.2 GB", color: "#F59E0B", rank: 4 },
  { id: "network", name: "Network_Diagram.png", size: "860 MB", color: "#3B82F6", rank: 3 },
  { id: "training", name: "Pelatihan.mp4", size: "640 MB", color: "#10B981", rank: 2 },
  { id: "manual", name: "Manual_Aplikasi.pdf", size: "120 MB", color: "#EF4444", rank: 1 },
];

const DEFAULT_CUES: ExplainerCue[] = [
  { id: "open", start: 0.8, end: 3.1, from: { x: 18, y: 72 }, to: { x: 34, y: 46 }, action: "click", label: "BUKA FILE EXPLORER", cameraScale: 1.04 },
  { id: "inspect", start: 3.2, end: 6.1, from: { x: 34, y: 46 }, to: { x: 50, y: 50 }, action: "hover", targetId: "sort", label: "PERIKSA DAFTAR FILE", cameraScale: 1.08 },
  { id: "sort", start: 6.2, end: 9.4, from: { x: 50, y: 50 }, to: { x: 77, y: 40 }, action: "sort", targetId: "sort", label: "URUTKAN BERDASARKAN UKURAN", cameraScale: 1.12 },
  { id: "select", start: 9.5, end: 13.4, from: { x: 77, y: 40 }, to: { x: 38, y: 57 }, action: "select", targetId: "video", label: "TEMUKAN FILE TERBESAR", cameraScale: 1.16 },
  { id: "explain", start: 13.5, end: 17.2, from: { x: 38, y: 57 }, to: { x: 76, y: 57 }, action: "zoom", targetId: "video", label: "FILE TERBESAR ADA DI POSISI TERATAS", cameraScale: 1.2 },
  { id: "finish", start: 17.3, end: 19.5, from: { x: 76, y: 57 }, to: { x: 76, y: 57 }, action: "move", targetId: "video", label: "SELESAI — FILE MUDAH DITEMUKAN", cameraScale: 1.08 },
];

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

const Cursor: React.FC<{ x: number; y: number; click: number }> = ({ x, y, click }) => {
  const pulse = interpolate(click, [0, 1], [0.5, 1.8], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const opacity = interpolate(click, [0, 0.15, 0.8, 1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, transform: "translate(-10%, -8%)", zIndex: 20, pointerEvents: "none" }}>
      <svg width="54" height="66" viewBox="0 0 54 66">
        <path d="M5 3 L5 48 L17 37 L26 58 L35 54 L26 33 L43 32 Z" fill="#111827" stroke="white" strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: 3, top: 3, width: 36, height: 36, border: "3px solid #FBBF24", borderRadius: 99, transform: `scale(${pulse})`, opacity, boxShadow: "0 0 24px #FBBF24" }} />
    </div>
  );
};

const FileExplorerPanel: React.FC<{
  frame: number;
  fps: number;
  files: ExplainerFile[];
  activeCue?: ExplainerCue;
}> = ({ frame, fps, files, activeCue }) => {
  const sorted = frame / fps >= 6.2 ? [...files].sort((a, b) => b.rank - a.rank) : files;
  const selectedId = frame / fps >= 9.5 ? "video" : "";
  return (
    <div style={{
      position: "absolute", left: "7%", top: "35%", width: "86%", minHeight: 520,
      borderRadius: 28, background: "#F8FAFC", color: "#172033",
      boxShadow: "0 28px 90px rgba(0,0,0,.35)", overflow: "hidden",
      border: "1px solid rgba(255,255,255,.8)",
    }}>
      <div style={{ height: 70, background: "#E8EDF5", display: "flex", alignItems: "center", padding: "0 28px", gap: 14, fontSize: 22, fontWeight: 700 }}>
        <span style={{ color: "#2563EB" }}>▣</span> File Explorer <span style={{ color: "#64748B", fontWeight: 500 }}>› This PC › Local Disk (C:)</span>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "22px 30px 14px", fontSize: 17, color: "#64748B", fontWeight: 700 }}>
        <span>NAME</span><span>SIZE</span>
      </div>
      {sorted.map((file, i) => {
        const isSelected = selectedId === file.id;
        const isTarget = activeCue?.targetId === file.id;
        return (
          <div key={file.id} style={{
            height: 72, margin: "0 18px 7px", padding: "0 22px", borderRadius: 14,
            display: "flex", alignItems: "center", justifyContent: "space-between",
            background: isSelected ? "#FEF3C7" : isTarget ? "#FFF7DB" : "#FFFFFF",
            border: isSelected || isTarget ? "2px solid #F4C64E" : "2px solid transparent",
            boxShadow: isSelected ? "0 8px 22px rgba(245,185,66,.18)" : "none",
            transform: isSelected ? "scale(1.015)" : "scale(1)",
            fontSize: 21, fontWeight: isSelected ? 800 : 600,
          }}>
            <span style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <span style={{ width: 17, height: 17, borderRadius: 5, background: file.color }} />
              {file.name}
            </span>
            <span style={{ color: "#334155", fontVariantNumeric: "tabular-nums" }}>{file.size}</span>
          </div>
        );
      })}
      <div style={{ padding: "15px 28px", color: "#94A3B8", fontSize: 14 }}>5 items · Sorted by size</div>
    </div>
  );
};

export const ORIONInteractiveExplainerV2: React.FC<ORIONInteractiveExplainerV2Props> = ({
  title = "TEMUKAN FILE TERBESAR",
  subtitle = "Gunakan pengurutan ukuran untuk menemukan file yang paling banyak memakai ruang",
  durationInSeconds = 20,
  audioSrc,
  sfxSrc,
  clickSfxSrc,
  cues = DEFAULT_CUES,
  files = DEFAULT_FILES,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seconds = frame / fps;
  const cue = cues.find((c) => seconds >= c.start && seconds <= c.end);
  const previousCue = [...cues].reverse().find((c) => seconds > c.end);
  const currentCue = cue ?? previousCue ?? cues[0];
  const cueProgress = cue ? clamp((seconds - cue.start) / Math.max(0.001, cue.end - cue.start), 0, 1) : 1;
  const eased = Easing.inOut(Easing.cubic)(cueProgress);
  const x = currentCue ? interpolate(eased, [0, 1], [currentCue.from.x, currentCue.to.x]) : 50;
  const y = currentCue ? interpolate(eased, [0, 1], [currentCue.from.y, currentCue.to.y]) : 50;
  const click = cue?.action === "click" || cue?.action === "select" || cue?.action === "sort"
    ? interpolate(cueProgress, [0.35, 0.45, 0.7, 0.85], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;
  const scale = currentCue?.cameraScale ?? 1;
  const camera = interpolate(scale, [1, 1.2], [1, 1.2]);
  const titleIn = interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" });
  const caption = cue?.label ?? (seconds > durationInSeconds - 1.5 ? "RINGKAS, JELAS, DAN MUDAH DIIKUTI" : "IKUTI LANGKAH DEMONSTRASI");
  const captionIn = interpolate(frame % (fps * 4), [0, 8, fps * 0.5], [0, 1, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "linear-gradient(155deg,#061B4D 0%,#0B3A91 52%,#061B4D 100%)", color: "white", fontFamily: "Arial, sans-serif", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: .16, backgroundImage: "radial-gradient(circle at 15% 20%, #60A5FA 0 2px, transparent 3px), radial-gradient(circle at 85% 70%, #60A5FA 0 2px, transparent 3px)", backgroundSize: "70px 70px" }} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 90, opacity: titleIn }}>
        <div style={{ color: "#FBBF24", fontSize: 18, fontWeight: 900, letterSpacing: 5 }}>ORION · INTERACTIVE EXPLAINER 2.0</div>
        <div style={{ marginTop: 22, fontSize: 58, lineHeight: 1.04, fontWeight: 900, maxWidth: 900 }}>{title}</div>
        <div style={{ marginTop: 18, color: "#C9D9F7", fontSize: 23, lineHeight: 1.35, maxWidth: 900 }}>{subtitle}</div>
      </div>
      <div style={{ position: "absolute", inset: "220px 0 160px", transform: `scale(${camera})`, transformOrigin: "50% 48%" }}>
        <FileExplorerPanel frame={frame} fps={fps} files={files} activeCue={currentCue} />
        <Cursor x={x} y={y} click={click} />
      </div>
      <div style={{ position: "absolute", left: 64, right: 64, bottom: 92, minHeight: 82, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ padding: "18px 28px", borderRadius: 18, background: "rgba(3,15,43,.82)", border: "1px solid rgba(255,255,255,.22)", boxShadow: "0 12px 36px rgba(0,0,0,.25)", fontSize: 24, fontWeight: 900, letterSpacing: 1.2, textAlign: "center", opacity: captionIn }}>
          {caption}
        </div>
      </div>
      <div style={{ position: "absolute", bottom: 38, left: 64, right: 64, height: 4, background: "rgba(255,255,255,.2)", borderRadius: 8 }}>
        <div style={{ height: "100%", width: `${clamp(seconds / durationInSeconds, 0, 1) * 100}%`, background: "#FBBF24", borderRadius: 8 }} />
      </div>
      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}
      {sfxSrc ? <Audio src={staticFile(sfxSrc)} volume={0.12} /> : null}
      {clickSfxSrc ? cues.filter((item) => ["click", "select", "sort"].includes(item.action)).map((item) => (
        <Sequence key={`sfx-${item.id}`} from={Math.round(item.start * fps)} durationInFrames={Math.max(1, Math.round(0.6 * fps))}>
          <Audio src={staticFile(clickSfxSrc)} volume={0.5} />
        </Sequence>
      )) : null}
    </AbsoluteFill>
  );
};

export const ORION_INTERACTIVE_V2_DEFAULT_CUES = DEFAULT_CUES;
export const ORION_INTERACTIVE_V2_DEFAULT_FILES = DEFAULT_FILES;
