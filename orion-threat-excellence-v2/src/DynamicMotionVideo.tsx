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
  bgmFile?: string;
  sfxWhooshFile?: string;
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

// Komponen Karaoke Highlight Caption (Kata menyala satu per satu mengikuti narasi)
const KaraokeCaption: React.FC<{
  text: string;
  accentColor: string;
  durationInFrames: number;
}> = ({ text, accentColor, durationInFrames }) => {
  const frame = useCurrentFrame();
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  const activeWordIndex = Math.min(
    words.length - 1,
    Math.floor((frame / Math.max(1, durationInFrames - 10)) * words.length)
  );

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px 10px',
        padding: '20px 26px',
        backgroundColor: 'rgba(15, 23, 42, 0.88)',
        borderLeft: `6px solid ${accentColor}`,
        borderRadius: '0 18px 18px 0',
        boxShadow: '0 10px 28px rgba(0, 0, 0, 0.35)',
      }}
    >
      {words.map((word, idx) => {
        const isCurrent = idx === activeWordIndex;
        const isSpoken = idx <= activeWordIndex;
        return (
          <span
            key={idx}
            style={{
              fontSize: 30,
              fontWeight: isCurrent ? 900 : 600,
              color: isCurrent ? accentColor : isSpoken ? '#F8FAFC' : '#64748B',
              backgroundColor: isCurrent ? `${accentColor}22` : 'transparent',
              padding: isCurrent ? '0 6px' : '0',
              borderRadius: 6,
              transition: 'all 0.1s ease',
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

const BlueprintGridBackground: React.FC<{ bgColor: string; accentColor: string }> = ({
  bgColor,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const offset = (frame * 0.45) % 60;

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

const SceneRenderer: React.FC<{
  scene: SceneData;
  accentColor: string;
  sceneIndex: number;
  totalScenes: number;
  sfxWhooshFile?: string;
}> = ({ scene, accentColor, sceneIndex, totalScenes, sfxWhooshFile }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const activeAccent = scene.accentColor || accentColor;
  const layout: VisualLayoutType =
    scene.layoutType || (sceneIndex === 0 ? 'hero-hook' : 'bullet-cards');

  const enterSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 130 },
  });

  // Dynamic Camera Motion (Zoom-in halus + transisi masuk geser)
  const cameraScale = interpolate(frame, [0, durationInFrames], [1.0, 1.035], {
    extrapolateRight: 'clamp',
  });
  const slideInY = interpolate(enterSpring, [0, 1], [36, 0]);

  const exitOpacity = interpolate(
    frame,
    [Math.max(0, durationInFrames - 7), durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const safeTitle = (scene.title || '').trim();
  const captionText = (scene.narration || scene.subtitle || '').trim();
  const animType: TextAnimationType = scene.textAnimation || 'mask-reveal';

  const sceneAudioSrc = scene.audioFile
    ? staticFile(scene.audioFile.replace(/^\/+/, ''))
    : null;
  const whooshSrc = sfxWhooshFile
    ? staticFile(sfxWhooshFile.replace(/^\/+/, ''))
    : null;

  return (
    <AbsoluteFill
      style={{
        opacity: exitOpacity,
        transform: `scale(${cameraScale}) translateY(${slideInY}px)`,
      }}
    >
      {/* Audio Voiceover Khusus Scene */}
      {sceneAudioSrc ? <Audio src={sceneAudioSrc} volume={1.0} /> : null}

      {/* SFX Whoosh saat pergantian scene */}
      {whooshSrc ? <Audio src={whooshSrc} volume={0.35} /> : null}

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

        {/* LAYOUT HERO-HOOK */}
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
            {captionText ? (
              <KaraokeCaption
                text={captionText}
                accentColor={activeAccent}
                durationInFrames={durationInFrames}
              />
            ) : null}
          </div>
        ) : (
          /* LAYOUT KONTEN INTERAKTIF */
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 26,
              marginTop: 'auto',
              marginBottom: 'auto',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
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
            </div>

            <VisualStage
              layoutType={layout}
              accentColor={activeAccent}
              visualData={scene.visualData}
            />

            {captionText ? (
              <KaraokeCaption
                text={captionText}
                accentColor={activeAccent}
                durationInFrames={durationInFrames}
              />
            ) : null}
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
  bgmFile,
  sfxWhooshFile,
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

  const globalAudioSrc = audioUrl
    ? audioUrl
    : audioFile
    ? staticFile(audioFile.replace(/^\/+/, ''))
    : null;

  const bgmSrc = bgmFile ? staticFile(bgmFile.replace(/^\/+/, '')) : null;

  return (
    <AbsoluteFill style={{ backgroundColor: bgColor }}>
      <BlueprintGridBackground bgColor={bgColor} accentColor={accentColor} />

      {/* BGM Ambient halus di latar belakang */}
      {bgmSrc ? <Audio src={bgmSrc} volume={0.14} loop /> : null}

      {globalAudioSrc ? <Audio src={globalAudioSrc} volume={1.0} /> : null}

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
            sfxWhooshFile={sfxWhooshFile}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export default DynamicMotionVideo;
