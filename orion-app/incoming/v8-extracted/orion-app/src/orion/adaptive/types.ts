
/**
 * ORION ADAPTIVE STYLE ENGINE
 * Core type definitions
 * Version: 1.0.0
 *
 * Supports 10 adaptive visual styles.
 */

export type VisualStyleId =
  | "kinetic-typography"
  | "infographic"
  | "flat-2d"
  | "isometric"
  | "whiteboard"
  | "stick-figure"
  | "paper-cutout"
  | "3d-motion"
  | "mixed-media"
  | "abstract-glitch";

export type ContentCategory =
  | "education"
  | "technology"
  | "manufacturing"
  | "automotive"
  | "business"
  | "islamic"
  | "biography"
  | "documentary"
  | "music"
  | "news"
  | "entertainment"
  | "general";

export type VisualPriority =
  | "typography"
  | "data"
  | "illustration"
  | "process"
  | "character"
  | "cinematic"
  | "atmosphere";

export type AudioMood =
  | "calm"
  | "energetic"
  | "dramatic"
  | "inspirational"
  | "serious"
  | "neutral";

export interface VisualStyleProfile {
  id: VisualStyleId;
  name: string;
  description: string;
  suitableFor: ContentCategory[];
  strengths: VisualPriority[];
  motionIntensity: number;
  visualComplexity: number;
}

export interface AudioProfile {
  duration: number;
  mood: AudioMood;
  bpm?: number;
  voiceover: boolean;
  music: boolean;
  soundEffects: boolean;
}

export interface ContentAnalysis {
  title: string;
  category: ContentCategory;
  topic: string;
  keywords: string[];
  priorities: VisualPriority[];
  hasStatistics: boolean;
  hasNarrative: boolean;
  hasCharacters: boolean;
  hasProcess: boolean;
  hasHistoricalElements: boolean;
}

export interface AdaptiveStyleRequest {
  content: ContentAnalysis;
  audio: AudioProfile;
  preferredStyle?: VisualStyleId;
  allowedStyles?: VisualStyleId[];
  adaptive: boolean;
  mixedStyle: boolean;
  priority: "all" | VisualPriority[];
}

export interface StyleScore {
  styleId: VisualStyleId;
  score: number;
  reasons: string[];
}

export interface AdaptiveStyleResult {
  primaryStyle: VisualStyleId;
  secondaryStyles: VisualStyleId[];
  scores: StyleScore[];
  confidence: number;
  explanation: string;
}

export interface MotionSettings {
  intensity: number;
  transitionDuration: number;
  cameraMovement: boolean;
  kineticTypography: boolean;
  audioSynchronization: boolean;
  dynamicComposition: boolean;
}

export interface SceneVisualConfig {
  sceneId: string;
  style: VisualStyleId;
  secondaryStyle?: VisualStyleId;
  motion: MotionSettings;
  visualPriority: VisualPriority[];
  startFrame: number;
  endFrame: number;
}

export const VISUAL_STYLE_IDS: VisualStyleId[] = [
  "kinetic-typography",
  "infographic",
  "flat-2d",
  "isometric",
  "whiteboard",
  "stick-figure",
  "paper-cutout",
  "3d-motion",
  "mixed-media",
  "abstract-glitch",
];

export const DEFAULT_MOTION_SETTINGS: MotionSettings = {
  intensity: 7,
  transitionDuration: 18,
  cameraMovement: true,
  kineticTypography: true,
  audioSynchronization: true,
  dynamicComposition: true,
};
