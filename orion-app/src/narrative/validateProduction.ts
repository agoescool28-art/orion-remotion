import type { SceneData } from "../project";
import { ORION_PRODUCTION_STANDARD } from "./productionStandard";
import { buildUnifiedTimeline } from "./unifiedTimeline";
import type { AudioWordCue } from "../audio/types";

export type ProductionIssue = { severity: "error" | "warning"; code: string; message: string };

export const validateOrionProject = (
  scenes: SceneData[],
  words: AudioWordCue[],
  fps: number,
) => {
  const issues: ProductionIssue[] = [];
  if (![24, 30, 60].includes(fps)) {
    issues.push({ severity: "error", code: "UNSUPPORTED_FPS", message: "FPS harus 24, 30, atau 60." });
  }
  const timeline = buildUnifiedTimeline(scenes, words, fps);
  timeline.issues.forEach((issue) => issues.push({
    severity: issue.code === "BEAT_OUTSIDE_SCENE" ? "warning" : "error",
    code: issue.code,
    message: issue.message,
  }));
  if (ORION_PRODUCTION_STANDARD.width !== 1080 || ORION_PRODUCTION_STANDARD.height !== 1920) {
    issues.push({ severity: "error", code: "INVALID_CANVAS", message: "Canvas short-form harus 1080×1920." });
  }
  const inputWords = [...words];
  inputWords.forEach((word, index) => {
    if (!Number.isFinite(word.start) || !Number.isFinite(word.end) || word.start < 0 || word.end <= word.start) {
      issues.push({ severity: "error", code: "INVALID_VO_CUE", message: `Cue VO ke-${index + 1} memiliki waktu tidak valid.` });
    }
    if (index > 0 && word.start < inputWords[index - 1].start) {
      issues.push({ severity: "warning", code: "UNSORTED_VO_CUES", message: "Cue VO tidak tersusun kronologis." });
    }
  });
  const sortedWords = [...words].sort((a, b) => a.start - b.start);
  const wordEnd = sortedWords.reduce((max, word) => Math.max(max, word.end), 0);
  const sceneDuration = timeline.durationFrames / fps;
  if (wordEnd > sceneDuration + 0.5) {
    issues.push({ severity: "warning", code: "VO_EXCEEDS_VISUAL_DURATION", message: `VO berakhir pada ${wordEnd.toFixed(2)}s, sedangkan scene berakhir pada ${sceneDuration.toFixed(2)}s.` });
  }
  return { valid: issues.every((issue) => issue.severity !== "error"), durationFrames: timeline.durationFrames, durationSeconds: sceneDuration, timeline, issues };
};
