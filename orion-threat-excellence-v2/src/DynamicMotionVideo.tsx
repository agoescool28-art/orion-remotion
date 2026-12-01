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
import {
  VisualStage,
  VisualLayoutType,
  ContentVisualData,
} from './components/VisualStage';

export interface SceneData {
  id?: string | number;
  badge?: string;
  title: string;
  secondaryTitle?: string;
  subtitle?: string;
  narration?: string;
  textAnimation?: TextAnimationType;
  layoutType?: VisualLayoutType;
  visualData?: ContentVisualData;
  audioFile?: string;
  durationInFrames?: number;
  durationInSeconds?: number;
  imageUrl?: string;
  accentColor?: string;
}

export interface DynamicMotionVideoProps {
  title?: string;
  scenes?: SceneData[];
  audioUrl?: string;
  audioFile?: string;
  bgColor?: string;
  accentColor?: string;
  totalDurationInFrames?: number;
}

const DEFAULT_SCENES: SceneData[] = [
  {
    badge: 'ORION ENGINE',
    title: 'MOTION GRAPHIC BERBASIS KONTEN',
    subtitle: 'Visual otomatis menyesuaikan alur penjelasan & sinkronisasi suara.',
    textAnimation: 'mask-reveal',
    layoutType: 'hero-hook',
    durationInSeconds: 3,
  },
];

const BlueprintGridBackground: React.FC<{ bgColor: string; accentColor: string }> = ({
  bgColor,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const offset = (frame * 0.4) % 60;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        backgroundImage: `
          linear-gradient(to right, ${accentColor}16 1px, transparent 1px),
          linear-gradient(to bottom, ${accentColor}16 1px, transparent 1px)
        `,
        backgroundSize: '60px 60px',
        backgroundPosition: `${offset}px ${offset}px`,
      }}
    />
  );
};

const SceneRenderer: React.FC<{
  scene: SceneData;
  accentColor: string;
  sceneIndex: number;
  totalScenes: number;
}> = ({ scene, accentColor, sceneIndex, totalScenes }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const activeAccent = scene.accentColor || accentColor;
  const layout: VisualLayoutType =
    scene.layoutType || (sceneIndex === 0 ? 'hero-hook' : 'bullet-cards');

  const enterSpring = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 120 },
  });

  const exitOpacity = interpolate(
    frame,
    [Math.max(0, durationInFrames - 7), durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const safeTitle = (scene.title || '').trim();
  const safeSubtitle = (scene.subtitle || '').trim();
  const animType: TextAnimationType = scene.textAnimation || 'mask-reveal';

  const sceneAudioSrc = scene.audioFile
    ? staticFile(scene.audioFile.replace(/^\/+/, ''))
    : null;

  return (
    <AbsoluteFill style={{ opacity: exitOpacity }}>
      {/* Putar Audio Khusus Scene Ini agar 100% Sinkron */}
      {sceneAudioSrc ? <Audio src={sceneAudioSrc} /> : null}

      {/* Background foto samar jika tersedia */}
      {scene.imageUrl ? (
        <AbsoluteFill style={{ overflow: 'hidden', opacity: 0.14 }}>
          <Img
            src={scene.imageUrl}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'blur(8px)',
            }}
          />
        </AbsoluteFill>
      ) : null}

      <AbsoluteFill
        style={{
          padding: '56px 52px',
          justifyContent: 'space-between',
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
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
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            {scene.badge || `BAGIAN 0${sceneIndex + 1}`}
          </div>

          <div
            style={{
              color: '#94A3B8',
              fontSize: 22,
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {String(sceneIndex + 1).padStart(2, '0')} / {String(totalScenes).padStart(2, '0')}
          </div>
        </div>

        {/* LAYOUT KHUSUS HERO-HOOK (Pembuka / Penutup Full-Screen Berdampak Kuat) */}
        {layout === 'hero-hook' ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 32,
              marginTop: 'auto',
              marginBottom: 'auto',
            }}
          >
            <div
              style={{
                width: interpolate(enterSpring, [0, 1], [0, 140]),
                height: 10,
                backgroundColor: activeAccent,
                borderRadius: 5,
              }}
            />
            <div style={{ lineHeight: 1.12 }}>
              <TextAnimator
                text={safeTitle}
                secondaryText={scene.secondaryTitle}
                animation={animType}
                delay={3}
                durationInFrames={Math.min(28, Math.floor(durationInFrames * 0.45))}
                highlightColor="#0284C7"
                style={{
                  fontSize: safeTitle.length > 26 ? 68 : 84,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  letterSpacing: '-0.02em',
                }}
              />
            </div>
            {safeSubtitle ? (
              <div
                style={{
                  padding: '26px 30px',
                  backgroundColor: 'rgba(15, 23, 42, 0.85)',
                  borderLeft: `8px solid ${activeAccent}`,
                  borderRadius: '0 20px 20px 0',
                }}
              >
                <TextAnimator
                  text={safeSubtitle}
                  animation="blur-in"
                  delay={10}
                  durationInFrames={18}
                  style={{
                    fontSize: 36,
                    fontWeight: 600,
                    color: '#E2E8F0',
                    lineHeight: 1.4,
                  }}
                />
              </div>
            ) : null}
          </div>
        ) : (
          /* LAYOUT KONTEN INTERAKTIF (Judul + Diagram/Kartu/Grafik Konten) */
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 28,
              marginTop: 'auto',
              marginBottom: 'auto',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                style={{
                  width: interpolate(enterSpring, [0, 1], [0, 100]),
                  height: 7,
                  backgroundColor: activeAccent,
                  borderRadius: 4,
                }}
              />
              <div style={{ lineHeight: 1.15 }}>
                <TextAnimator
                  text={safeTitle}
                  secondaryText={scene.secondaryTitle}
                  animation={animType}
                  delay={3}
                  durationInFrames={Math.min(24, Math.floor(durationInFrames * 0.4))}
                  highlightColor="#0284C7"
                  style={{
                    fontSize: safeTitle.length > 26 ? 50 : 62,
                    fontWeight: 900,
                    color: '#FFFFFF',
                    letterSpacing: '-0.02em',
                  }}
                />
              </div>
              {safeSubtitle ? (
                <p
                  style={{
                    margin: 0,
                    fontSize: 28,
                    fontWeight: 500,
                    color: '#94A3B8',
                    lineHeight: 1.35,
                  }}
                >
                  {safeSubtitle}
                </p>
              ) : null}
            </div>

            {/* Panggung Visual Berbasis Konten Nyata */}
            <VisualStage
              layoutType={layout}
              accentColor={activeAccent}
              visualData={scene.visualData}
            />
          </div>
        )}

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

  // Fallback jika menggunakan 1 audio global lama
  const globalAudioSrc = audioUrl
    ? audioUrl
    : audioFile
    ? staticFile(audioFile.replace(/^\/+/, ''))
    : null;

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      <BlueprintGridBackground bgColor={bgColor} accentColor={accentColor} />

      {globalAudioSrc ? <Audio src={globalAudioSrc} /> : null}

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
