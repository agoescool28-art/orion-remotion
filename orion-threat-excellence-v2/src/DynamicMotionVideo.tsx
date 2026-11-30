import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  staticFile,
} from 'remotion';
import { TextAnimator, TextAnimationType } from './components/TextAnimator';

export interface SceneData {
  id?: string | number;
  title: string;
  secondaryTitle?: string;
  subtitle?: string;
  narration?: string;
  textAnimation?: TextAnimationType;
  durationInFrames?: number;
  durationInSeconds?: number;
  imageUrl?: string;
  highlightWord?: string;
  accentColor?: string;
  badge?: string;
}

export interface DynamicMotionVideoProps {
  title?: string;
  scenes?: SceneData[];
  audioUrl?: string;
  audioFile?: string;
  bgColor?: string;
  accentColor?: string;
}

const DEFAULT_SCENES: SceneData[] = [
  {
    badge: 'SYSTEM READY',
    title: 'ORION MOTION ENGINE',
    subtitle: 'Automated Text & Visual Pipeline',
    textAnimation: 'mask-reveal',
    durationInSeconds: 3,
  },
  {
    badge: 'PERFORMANCE',
    title: '100% FRAME ACCURATE',
    subtitle: 'Sinkronisasi presisi dengan voiceover',
    textAnimation: 'counting',
    durationInSeconds: 3,
  },
];

// Komponen Latar Grid CAD Blueprint Halus
const BlueprintGridBackground: React.FC<{ bgColor: string; accentColor: string }> = ({
  bgColor,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const offset = (frame * 0.5) % 60;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        backgroundImage: `
          linear-gradient(to right, ${accentColor}18 1px, transparent 1px),
          linear-gradient(to bottom, ${accentColor}18 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px',
        backgroundPosition: `${offset}px ${offset}px`,
      }}
    />
  );
};

// Komponen Render Per Scene
const SceneRenderer: React.FC<{
  scene: SceneData;
  accentColor: string;
  sceneIndex: number;
  totalScenes: number;
}> = ({ scene, accentColor, sceneIndex, totalScenes }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const activeAccent = scene.accentColor || accentColor;

  // Animasi masuk & keluar container scene
  const enterSpring = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 120 },
  });

  const exitOpacity = interpolate(
    frame,
    [Math.max(0, durationInFrames - 8), durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Zoom perlahan untuk gambar latar (Ken Burns effect)
  const imgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.12], {
    extrapolateRight: 'clamp',
  });

  const safeTitle = (scene.title || '').trim();
  const safeSubtitle = (scene.subtitle || scene.narration || '').trim();
  const animType: TextAnimationType = scene.textAnimation || 'mask-reveal';

  return (
    <AbsoluteFill style={{ opacity: exitOpacity }}>
      {/* Layer 1: Gambar Pixabay / Visual jika tersedia */}
      {scene.imageUrl ? (
        <AbsoluteFill style={{ overflow: 'hidden' }}>
          <Img
            src={scene.imageUrl}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${imgScale})`,
              filter: 'brightness(0.42) contrast(1.1)',
            }}
          />
          <AbsoluteFill
            style={{
              background:
                'linear-gradient(180deg, rgba(10,15,28,0.65) 0%, rgba(10,15,28,0.85) 60%, rgba(10,15,28,0.96) 100%)',
            }}
          />
        </AbsoluteFill>
      ) : null}

      {/* Layer 2: Frame Teknis Sudut (Technical HUD) */}
      <AbsoluteFill
        style={{
          padding: '64px 56px',
          justifyContent: 'space-between',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        }}
      >
        {/* Header Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            opacity: enterSpring,
          }}
        >
          <div
            style={{
              padding: '10px 22px',
              borderRadius: '999px',
              backgroundColor: `${activeAccent}22`,
              border: `2px solid ${activeAccent}`,
              color: activeAccent,
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            {scene.badge || `SCENE 0${sceneIndex + 1}`}
          </div>

          <div
            style={{
              color: '#94A3B8',
              fontSize: 24,
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {String(sceneIndex + 1).padStart(2, '0')} / {String(totalScenes).padStart(2, '0')}
          </div>
        </div>

        {/* Center Content: Judul Utama dengan TextAnimator */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 28,
            my: 'auto',
          }}
        >
          {/* Garis Aksen Atas */}
          <div
            style={{
              width: interpolate(enterSpring, [0, 1], [0, 120]),
              height: 8,
              backgroundColor: activeAccent,
              borderRadius: 4,
            }}
          />

          {/* Teks Utama */}
          <div style={{ lineHeight: 1.15 }}>
            <TextAnimator
              text={safeTitle}
              secondaryText={scene.secondaryTitle}
              animation={animType}
              delay={4}
              durationInFrames={Math.min(28, Math.floor(durationInFrames * 0.45))}
              highlightColor={activeAccent}
              style={{
                fontSize: safeTitle.length > 28 ? 58 : 74,
                fontWeight: 900,
                color: animType === 'highlighter-wipe' ? '#0F172A' : '#FFFFFF',
                letterSpacing: '-0.02em',
              }}
            />
          </div>

          {/* Teks Subjudul / Penjelasan */}
          {safeSubtitle ? (
            <div
              style={{
                marginTop: 8,
                padding: '24px 28px',
                backgroundColor: 'rgba(15, 23, 42, 0.78)',
                borderLeft: `6px solid ${activeAccent}`,
                borderRadius: '0 16px 16px 0',
                backdropFilter: 'blur(8px)',
              }}
            >
              <TextAnimator
                text={safeSubtitle}
                animation="blur-in"
                delay={10}
                durationInFrames={18}
                style={{
                  fontSize: 34,
                  fontWeight: 500,
                  color: '#E2E8F0',
                  lineHeight: 1.45,
                }}
              />
            </div>
          ) : null}
        </div>

        {/* Footer Progress Bar */}
        <div style={{ width: '100%' }}>
          <div
            style={{
              width: '100%',
              height: 6,
              backgroundColor: 'rgba(255,255,255,0.15)',
              borderRadius: 3,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${interpolate(frame, [0, durationInFrames], [0, 100], {
                  extrapolateRight: 'clamp',
                })}%`,
                height: '100%',
                backgroundColor: activeAccent,
              }}
            />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const DynamicMotionVideo: React.FC<DynamicMotionVideoProps> = ({
  scenes = DEFAULT_SCENES,
  audioUrl,
  audioFile,
  bgColor = '#0A0F1C',
  accentColor = '#38BDF8',
}) => {
  const { fps } = useVideoConfig();
  const validScenes = Array.isArray(scenes) && scenes.length > 0 ? scenes : DEFAULT_SCENES;

  // Hitung timeline masing-masing scene secara berurutan
  let currentStartFrame = 0;
  const timeline = validScenes.map((scene) => {
    const duration =
      scene.durationInFrames ||
      Math.round((scene.durationInSeconds || 4) * fps);
    const item = {
      scene,
      startFrame: currentStartFrame,
      durationInFrames: Math.max(15, duration),
    };
    currentStartFrame += item.durationInFrames;
    return item;
  });

  // Resolve sumber audio (URL eksternal atau file di folder public/)
  const resolvedAudio = audioUrl
    ? audioUrl
    : audioFile
    ? staticFile(audioFile.replace(/^\/+/, ''))
    : null;

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      <BlueprintGridBackground bgColor={bgColor} accentColor={accentColor} />

      {resolvedAudio ? <Audio src={resolvedAudio} /> : null}

      {timeline.map((item, index) => (
        <Sequence
          key={item.scene.id || index}
          from={item.startFrame}
          durationInFrames={item.durationInFrames}
        >
          <SceneRenderer
            scene={item.scene}
            accentColor={accentColor}
            sceneIndex={index}
            totalScenes={timeline.length}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export default DynamicMotionVideo;
