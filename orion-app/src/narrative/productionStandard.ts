/** ORION V9 vertical short-form production contract. */
export const ORION_PRODUCTION_STANDARD = {
  width: 1080,
  height: 1920,
  aspectRatio: "9:16",
  defaultFps: 30,
  supportedFps: [24, 30, 60] as const,
  videoCodec: "h264",
  container: "mp4",
  audioCodec: "aac",
  audioSampleRate: 48_000,
  targetBitrateMbps: { min: 8, max: 12 },
  safeArea: { topPx: 250, bottomPx: 420, sidePx: 60 },
  typography: { minFontSizePx: 48, maxWordsPerScreen: 7, maxLines: 2, maxFontFamilies: 2 },
  palette: { minColors: 3, maxColors: 5 },
  pacing: { hookSeconds: { min: 1, max: 3 }, visualChangeSeconds: { min: 2, max: 4 } },
  audio: { targetIntegratedLufs: -14, musicBelowVoiceDb: { min: 18, max: 25 } },
} as const;

export type OrionFps = (typeof ORION_PRODUCTION_STANDARD.supportedFps)[number];

export const getSafeArea = (width = 1080, height = 1920) => ({
  left: ORION_PRODUCTION_STANDARD.safeArea.sidePx,
  right: width - ORION_PRODUCTION_STANDARD.safeArea.sidePx,
  top: ORION_PRODUCTION_STANDARD.safeArea.topPx,
  bottom: height - ORION_PRODUCTION_STANDARD.safeArea.bottomPx,
});
