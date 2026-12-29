import {
  CalculateMetadataFunction,
  Easing,
  interpolate,
  spring,
  SpringConfig,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

/**
 * Standardized spring physics presets for 1080x1920 (30 fps) Remotion scenes.
 * Adapted from ECC `remotion-video-creation` (`rules/timing.md`).
 */
export const SPRING_PRESETS = {
  /** Subtle reveals with no bounce (backgrounds, cards, captions). */
  smooth: { damping: 200 },
  /** Crisp UI movement with minimal overshoot (badges, buttons, pills). */
  snappy: { damping: 20, stiffness: 200 },
  /** Playful entrance (callouts, highlight icons). */
  bouncy: { damping: 8 },
  /** Slow, grounded weight (large diagrams, Yamazumi bar containers). */
  heavy: { damping: 15, stiffness: 80, mass: 2 },
} as const satisfies Record<string, Partial<SpringConfig>>;

export type SpringPresetName = keyof typeof SPRING_PRESETS;

/**
 * Clamped linear/eased interpolation.
 * Always locks both sides to prevent opacity, scale, or rotation overshoot.
 */
export const clampedInterpolate = (
  frame: number,
  inputRange: readonly [number, number],
  outputRange: readonly [number, number],
  easing: (t: number) => number = Easing.inOut(Easing.quad)
): number => {
  return interpolate(frame, inputRange, outputRange, {
    easing,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

/**
 * Normalized 0 -> 1 eased progress between two frame indices.
 */
export const clampedProgress = (
  frame: number,
  startFrame: number,
  endFrame: number,
  easing: (t: number) => number = Easing.inOut(Easing.quad)
): number => {
  return clampedInterpolate(frame, [startFrame, endFrame], [0, 1], easing);
};

/**
 * Maps a spring progress value (typically 0 -> 1) onto a custom output range.
 */
export const mapSpringRange = (
  springProgress: number,
  outputRange: readonly [number, number]
): number => {
  return interpolate(springProgress, [0, 1], outputRange, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
};

export interface EnterExitSpringOptions {
  /** Preset name from SPRING_PRESETS. Defaults to 'smooth'. */
  preset?: SpringPresetName;
  /** Delay before the entrance animation starts (in frames). */
  enterDelay?: number;
  /** Duration of the exit animation at the end of the scene (in frames). */
  exitDurationInFrames?: number;
  /** Optional override for total scene duration (defaults to composition durationInFrames). */
  sceneDurationInFrames?: number;
}

/**
 * Computes a combined entrance-minus-exit spring scale/opacity value (0 -> 1 -> 0).
 */
export const useEnterExitSpring = ({
  preset = 'smooth',
  enterDelay = 0,
  exitDurationInFrames = 12,
  sceneDurationInFrames,
}: EnterExitSpringOptions = {}): number => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const totalFrames = sceneDurationInFrames ?? durationInFrames;
  const config = SPRING_PRESETS[preset];

  const inAnimation = spring({
    frame,
    fps,
    delay: enterDelay,
    config,
  });

  const safeExitStart = Math.max(0, totalFrames - exitDurationInFrames);
  const outAnimation = spring({
    frame,
    fps,
    durationInFrames: exitDurationInFrames,
    delay: safeExitStart,
    config,
  });

  return Math.max(0, Math.min(1, inAnimation - outAnimation));
};

/**
 * Safe wrapper around `staticFile()` for assets inside `public/`.
 * Trims leading slashes and warns in dev if spaces are present.
 */
export const resolvePublicAsset = (filename: string): string => {
  const cleaned = filename.trim().replace(/^\/+/, '');
  if (!cleaned) {
    throw new Error('[resolvePublicAsset] Asset filename cannot be empty.');
  }
  if (cleaned.includes(' ')) {
    console.warn(
      `[resolvePublicAsset] Filename "${cleaned}" contains spaces. Replace spaces with underscores (_) for reliable GitHub Actions renders.`
    );
  }
  return staticFile(cleaned);
};

export interface BeatTiming {
  id: string | number;
  durationInSeconds: number;
}

export interface DynamicVideoProps {
  title: string;
  audioFile?: string;
  beats: BeatTiming[];
  fps?: number;
  width?: number;
  height?: number;
  /** Optional remote JSON URL to hydrate props dynamically in Studio/CI. */
  dataUrl?: string;
  [key: string]: unknown;
}

/**
 * Sanitizes a title string into a safe MP4 output filename.
 */
const toSafeSlug = (raw: string): string =>
  raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'orion-video';

/**
 * `calculateMetadata` helper for `<Composition>` to lock durationInFrames
 * to actual beat/audio lengths and prevent frame drift.
 * Adapted from ECC `remotion-video-creation` (`rules/calculate-metadata.md`).
 */
export const calculateBeatMetadata: CalculateMetadataFunction<DynamicVideoProps> = async ({
  props,
  abortSignal,
}) => {
  const fps = props.fps ?? 30;
  let activeProps = props;

  if (props.dataUrl) {
    const response = await fetch(props.dataUrl, { signal: abortSignal });
    if (!response.ok) {
      throw new Error(
        `[calculateBeatMetadata] Failed to fetch props from ${props.dataUrl}: ${response.status}`
      );
    }
    const fetched = (await response.json()) as Partial<DynamicVideoProps>;
    activeProps = {
      ...props,
      ...fetched,
    };
  }

  const totalSeconds = activeProps.beats.reduce(
    (sum, beat) => sum + Math.max(0, Number(beat.durationInSeconds) || 0),
    0
  );

  // Fallback to at least 1 frame so Remotion never throws on empty drafts.
  const durationInFrames = Math.max(1, Math.ceil(totalSeconds * fps));

  return {
    durationInFrames,
    fps,
    width: activeProps.width ?? 1080,
    height: activeProps.height ?? 1920,
    props: activeProps,
    defaultOutName: `${toSafeSlug(activeProps.title)}.mp4`,
  };
};
