import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  InteractionCue,
  InteractiveExplainerStage,
} from "./InteractiveExplainer";

const cues: InteractionCue[] = [
  {
    id: "open-settings",
    startFrame: 12,
    endFrame: 65,
    from: { x: 170, y: 1370 },
    to: { x: 410, y: 850 },
    label: "Pilih Settings",
    clickFrame: 54,
    highlight: "ring",
    cameraScale: 1.08,
  },
  {
    id: "open-storage",
    startFrame: 82,
    endFrame: 138,
    from: { x: 410, y: 650 },
    to: { x: 540, y: 790 },
    label: "Buka Storage",
    clickFrame: 128,
    highlight: "box",
    cameraScale: 1.12,
  },
  {
    id: "open-file-explorer",
    startFrame: 158,
    endFrame: 220,
    from: { x: 760, y: 1180 },
    to: { x: 670, y: 1110 },
    label: "Buka File Explorer",
    clickFrame: 208,
    highlight: "box",
    cameraScale: 1.1,
  },
  {
    id: "sort-by-size",
    startFrame: 236,
    endFrame: 295,
    from: { x: 670, y: 1110 },
    to: { x: 830, y: 820 },
    label: "Urutkan berdasarkan Size",
    clickFrame: 280,
    highlight: "ring",
    cameraScale: 1.14,
  },
  {
    id: "inspect-largest",
    startFrame: 330,
    endFrame: 385,
    from: { x: 820, y: 820 },
    to: { x: 430, y: 800 },
    label: "File terbesar berada di atas",
    clickFrame: 370,
    highlight: "box",
    cameraScale: 1.12,
  },
  {
    id: "select-large-video",
    startFrame: 410,
    endFrame: 465,
    from: { x: 430, y: 1010 },
    to: { x: 500, y: 1010 },
    label: "Pilih file yang besar",
    clickFrame: 450,
    highlight: "ring",
    cameraScale: 1.1,
  },
  {
    id: "review-file-size",
    startFrame: 485,
    endFrame: 535,
    from: { x: 500, y: 1010 },
    to: { x: 890, y: 1010 },
    label: "Periksa ukuran file",
    clickFrame: 520,
    highlight: "box",
    cameraScale: 1.12,
  },
  {
    id: "lesson-summary",
    startFrame: 550,
    endFrame: 598,
    from: { x: 890, y: 1010 },
    to: { x: 430, y: 800 },
    label: "Temukan dan evaluasi file",
    clickFrame: 582,
    highlight: "ring",
    cameraScale: 1.06,
  },
];

const files = [
  ["Video Liburan.mp4", "2.4 GB", "#8B5CF6"],
  ["Backup Foto.zip", "1.2 GB", "#F59E0B"],
  ["Rekaman Layar.mp4", "880 MB", "#3B82F6"],
  ["Foto Keluarga.png", "640 MB", "#10B981"],
  ["Presentasi.pptx", "120 MB", "#EF4444"],
];

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const WindowChrome: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <div
    style={{
      width: 900,
      borderRadius: 24,
      overflow: "hidden",
      background: "#F8FAFC",
      color: "#172033",
      boxShadow: "0 30px 90px #02061788",
      border: "2px solid #CBD5E1",
    }}
  >
    <div
      style={{
        height: 72,
        background: "#E8EDF4",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 26px",
        fontSize: 24,
        fontWeight: 800,
      }}
    >
      <span>{title}</span>
      <span style={{ color: "#64748B" }}>— □ ×</span>
    </div>
    {children}
  </div>
);

const StorageSettings: React.FC<{ frame: number }> = ({ frame }) => {
  const fill = interpolate(frame, [0, 90], [0, 91], clamp);
  const pulse = 1 + Math.sin(frame / 13) * 0.012;

  return (
    <WindowChrome title="Settings  ›  System  ›  Storage">
      <div style={{ padding: 34 }}>
        <div style={{ fontSize: 30, fontWeight: 900, marginBottom: 22 }}>
          Windows (C:)
        </div>
        <div style={{ height: 26, borderRadius: 20, background: "#E2E8F0", overflow: "hidden" }}>
          <div
            style={{
              width: `${fill}%`,
              height: "100%",
              background: "#EF4444",
              transform: `scaleY(${pulse})`,
              transformOrigin: "left center",
            }}
          />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, fontSize: 20 }}>
          <b>218 GB used</b>
          <span>240 GB total</span>
        </div>
        {[
          ["Installed apps", "96 GB", "#3B82F6"],
          ["Temporary files", "27 GB", "#F59E0B"],
          ["Other", "58 GB", "#8B5CF6"],
          ["Documents", "38 GB", "#10B981"],
        ].map(([name, size, color], index) => {
          const enter = spring({
            frame: Math.max(0, frame - 18 - index * 8),
            fps: 30,
            config: { damping: 18, stiffness: 100 },
          });
          return (
            <div
              key={name}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "22px 16px",
                marginTop: 12,
                background: "#FFFFFF",
                border: "1px solid #CBD5E1",
                borderRadius: 12,
                fontSize: 22,
                opacity: enter,
                transform: `translateY(${interpolate(enter, [0, 1], [26, 0])}px)`,
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <i style={{ width: 20, height: 20, borderRadius: 5, background: color }} />
                {name}
              </span>
              <b>{size}</b>
            </div>
          );
        })}
      </div>
    </WindowChrome>
  );
};

const FileExplorer: React.FC<{ frame: number }> = ({ frame }) => {
  const sortProgress = interpolate(frame, [215, 270], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const selectedPulse = 1 + Math.sin(frame / 8) * 0.018;
  const rowHeight = 82;

  return (
    <WindowChrome title="File Explorer  ›  This PC  ›  Local Disk (C:)">
      <div style={{ padding: 30 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 150px", padding: "12px 16px", color: "#64748B", fontSize: 18, borderBottom: "2px solid #CBD5E1" }}>
          <span>Name</span>
          <span style={{ textAlign: "right" }}>Size ↓</span>
        </div>
        <div style={{ position: "relative", height: rowHeight * files.length, marginTop: 8 }}>
          {files.map(([name, size, color], index) => {
            const initialIndex = files.length - 1 - index;
            const rowIndex = interpolate(
              frame,
              [215, 270],
              [initialIndex, index],
              { ...clamp, easing: Easing.inOut(Easing.cubic) }
            );
            const highlighted = index === 0 && sortProgress > 0.72;
            const enter = spring({
              frame: Math.max(0, frame - 150 - initialIndex * 5),
              fps: 30,
              config: { damping: 20, stiffness: 90 },
            });
            return (
              <div
                key={name}
                style={{
                  position: "absolute",
                  top: rowIndex * rowHeight,
                  left: 0,
                  right: 0,
                  height: 72,
                  boxSizing: "border-box",
                  display: "grid",
                  gridTemplateColumns: "1fr 150px",
                  alignItems: "center",
                  padding: "0 16px",
                  background: highlighted ? "#FEF3C7" : "#FFFFFF",
                  border: highlighted ? "2px solid #F59E0B" : "1px solid #E2E8F0",
                  borderRadius: 12,
                  fontSize: 21,
                  fontWeight: highlighted ? 900 : 600,
                  opacity: enter,
                  transform: `scale(${highlighted ? selectedPulse : 1})`,
                  boxShadow: highlighted ? "0 10px 28px rgba(245,158,11,0.18)" : "none",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <i style={{ width: 24, height: 28, borderRadius: 5, background: color }} />
                  {name}
                </span>
                <b style={{ textAlign: "right" }}>{size}</b>
              </div>
            );
          })}
        </div>
        <div
          style={{
            marginTop: 8,
            textAlign: "right",
            color: "#64748B",
            fontSize: 16,
            fontWeight: 700,
            opacity: sortProgress,
          }}
        >
          DIURUTKAN: TERBESAR → TERKECIL
        </div>
      </div>
    </WindowChrome>
  );
};

export const WindowsStorageDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const transition = interpolate(frame, [138, 170], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  const showExplorer = frame >= 154;
  const titleEnter = spring({ frame, fps, config: { damping: 18, stiffness: 80 } });
  const floatY = Math.sin(frame / 24) * 8;
  const backgroundPosition = `${50 + Math.sin(frame / 100) * 5}% ${50 + Math.cos(frame / 120) * 4}%`;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(145deg,#071B55 0%,#123B91 52%,#2563EB 100%)",
        backgroundSize: "140% 140%",
        backgroundPosition,
        justifyContent: "center",
        alignItems: "center",
        color: "#FFFFFF",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 150,
          left: 70,
          right: 70,
          opacity: titleEnter,
          transform: `translateY(${interpolate(titleEnter, [0, 1], [24, 0])}px)`,
        }}
      >
        <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 4, color: "#FCD34D" }}>
          ORION • INTERACTIVE EXPLAINER
        </div>
        <div style={{ fontSize: 48, fontWeight: 900, marginTop: 16, lineHeight: 1.05 }}>
          {showExplorer ? "TEMUKAN FILE TERBESAR" : "PERIKSA PENYIMPANAN DRIVE C"}
        </div>
        <div style={{ fontSize: 22, marginTop: 14, color: "#BFDBFE" }}>
          {showExplorer
            ? "Ubah tampilan menjadi Details, lalu urutkan berdasarkan Size."
            : "Buka Settings → System → Storage."}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          top: 610,
          transform: `translateY(${floatY + (1 - transition) * 150}px) scale(${0.96 + transition * 0.04})`,
          opacity: 1 - transition,
          filter: `blur(${transition * 3}px)`,
        }}
      >
        <StorageSettings frame={frame} />
      </div>

      <div
        style={{
          position: "absolute",
          top: 610,
          transform: `translateY(${floatY + (1 - transition) * 150}px) scale(${0.96 + transition * 0.04})`,
          opacity: transition,
          filter: `blur(${(1 - transition) * 3}px)`,
        }}
      >
        <FileExplorer frame={frame} />
      </div>

      <div style={{ position: "absolute", bottom: 115, left: 70, right: 70, display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 800, letterSpacing: 2 }}>
        <span>DEMO UI • SIMULASI</span>
        <span>{showExplorer ? "LANGKAH 02 / 02" : "LANGKAH 01 / 02"}</span>
      </div>
    </AbsoluteFill>
  );
};

export const InteractiveExplainerDemo: React.FC = () => (
  <InteractiveExplainerStage cues={cues} ambientMotion>
    <WindowsStorageDemo />
  </InteractiveExplainerStage>
);
