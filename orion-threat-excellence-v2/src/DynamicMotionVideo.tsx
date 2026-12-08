import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { VisualStage, VisualData } from "./VisualStage";

export interface SceneItem {
  id: number;
  badge: string;
  title: string;
  highlightWord?: string;
  narration: string;
  textAnimation?: string;
  layoutType: string;
  imageKeyword?: string;
  imageUrl?: string;
  videoUrl?: string;
  mediaFile?: string;
  durationInSeconds: number;
  accentColor?: string;
  bgOverride?: string;
  visualData?: VisualData;
}

export interface VideoProps {
  title: string;
  audioFile?: string;
  theme?: "editorial-paper" | "dark-glass";
  bgColor?: string;
  accentColor?: string;
  scenes: SceneItem[];
}

const EDITORIAL_PALETTES = ["#F3EFE2", "#DCE5D8", "#EFE2B8", "#E6EEF8"];
const DARK_PALETTES = ["#090D16", "#0F172A", "#131126", "#0A192F"];

const SceneView: React.FC<{
  scene: SceneItem;
  index: number;
  totalScenes: number;
  theme: "editorial-paper" | "dark-glass";
  defaultAccent: string;
}> = ({ scene, index, totalScenes, theme, defaultAccent }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const isPaper = theme === "editorial-paper";
  const paletteList = isPaper ? EDITORIAL_PALETTES : DARK_PALETTES;
  const bgColor = scene.bgOverride || paletteList[index % paletteList.length];
  const accent = scene.accentColor || defaultAccent;
  const primaryText = isPaper ? "#18181B" : "#F8FAFC";

  // Transisi masuk & keluar halus (Slide + Fade)
  const enter = spring({ frame, fps, config: { damping: 15 } });
  const exitOpacity = interpolate(
    frame,
    [durationInFrames - 10, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Sapuan highlighter kuning di judul
  const highlightSweep = interpolate(frame, [10, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Memecah narasi menjadi potongan pendek (chunked subtitle) tiap ~2.5 detik
  const words = (scene.narration || "").split(" ").filter(Boolean);
  const chunkSize = 6;
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize).join(" "));
  }
  const activeChunkIndex = Math.min(
    chunks.length - 1,
    Math.floor((frame / Math.max(durationInFrames, 1)) * chunks.length)
  );
  const activeSubtitle = chunks[activeChunkIndex] || "";

  // Progress bar atas
  const sceneProgress = interpolate(
    frame,
    [0, durationInFrames],
    [0, 100],
    { extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        opacity: exitOpacity,
        padding: "64px 56px 140px 56px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Top Progress Bar */}
      <div
        style={{
          position: "absolute",
          top: 28,
          left: 56,
          right: 56,
          height: 8,
          borderRadius: 99,
          background: isPaper ? "rgba(24,24,27,0.12)" : "rgba(255,255,255,0.12)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${sceneProgress}%`,
            height: "100%",
            background: accent,
            borderRadius: 99,
          }}
        />
      </div>

      {/* Giant Watermark Number ala video_2.mp4 */}
      <div
        style={{
          position: "absolute",
          right: 20,
          bottom: 120,
          fontSize: 440,
          fontWeight: 900,
          lineHeight: 0.85,
          color: isPaper ? "rgba(24,24,27,0.05)" : "rgba(255,255,255,0.04)",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        {String(index + 1).padStart(2, "0")}
      </div>

      {/* Glowing Ambient Orbs untuk Dark Glass Mode */}
      {!isPaper && (
        <div
          style={{
            position: "absolute",
            width: 520,
            height: 520,
            borderRadius: "50%",
            background: accent,
            filter: "blur(160px)",
            opacity: 0.22,
            top: -100,
            right: -120,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Header: Badge + Judul Utama */}
      <div
        style={{
          transform: `translateY(${interpolate(enter, [0, 1], [-30, 0])}px)`,
          opacity: enter,
          zIndex: 2,
        }}
      >
        <div
          style={{
            display: "inline-block",
            background: isPaper ? "#18181B" : accent,
            color: isPaper ? "#FACC15" : "#090D16",
            fontWeight: 800,
            fontSize: 24,
            letterSpacing: 1.5,
            padding: "8px 18px",
            borderRadius: 999,
            marginBottom: 18,
          }}
        >
          {scene.badge} • {index + 1}/{totalScenes}
        </div>

        <div
          style={{
            fontSize: 54,
            fontWeight: 900,
            lineHeight: 1.15,
            color: primaryText,
            position: "relative",
          }}
        >
          <span>{scene.title}</span>
          {/* Highlighter bar di bawah kata kunci judul */}
          <div
            style={{
              height: 12,
              width: "45%",
              background: "#FACC15",
              borderRadius: 4,
              marginTop: 8,
              transform: `scaleX(${highlightSweep})`,
              transformOrigin: "left center",
            }}
          />
        </div>
      </div>

      {/* Visual Stage Tengah */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 2,
          marginTop: 20,
          marginBottom: 20,
        }}
      >
        <VisualStage
          layoutType={scene.layoutType}
          theme={theme}
          accentColor={accent}
          imageUrl={scene.imageUrl}
          videoUrl={scene.videoUrl}
          mediaFile={scene.mediaFile}
          visualData={scene.visualData}
          sceneDurationInFrames={durationInFrames}
        />
      </div>

      {/* Chunked Subtitle Dinamis di Bawah ala video_1.mp4 */}
      {activeSubtitle && (
        <div
          style={{
            position: "absolute",
            bottom: 52,
            left: 48,
            right: 48,
            textAlign: "center",
            zIndex: 5,
          }}
        >
          <span
            style={{
              display: "inline-block",
              background: isPaper ? "#18181B" : "rgba(9, 13, 22, 0.85)",
              color: "#FFFFFF",
              fontSize: 30,
              fontWeight: 700,
              padding: "12px 26px",
              borderRadius: 14,
              border: isPaper ? "none" : "1px solid rgba(255,255,255,0.2)",
              boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
            }}
          >
            {activeSubtitle}
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const DynamicMotionVideo: React.FC<VideoProps> = ({
  audioFile,
  theme = "editorial-paper",
  accentColor = "#FACC15",
  scenes = [],
}) => {
  const { fps } = useVideoConfig();
  let currentStartFrame = 0;

  return (
    <AbsoluteFill>
      {audioFile && <Audio src={staticFile(audioFile)} />}

      {scenes.map((scene, idx) => {
        const durationInFrames = Math.max(
          fps * 2,
          Math.round((scene.durationInSeconds || 5) * fps)
        );
        const from = currentStartFrame;
        currentStartFrame += durationInFrames;

        return (
          <Sequence
            key={scene.id || idx}
            from={from}
            durationInFrames={durationInFrames}
          >
            <SceneView
              scene={scene}
              index={idx}
              totalScenes={scenes.length}
              theme={theme}
              defaultAccent={accentColor}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
