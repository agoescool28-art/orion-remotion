import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const requestedFile = (process.env.BEATS_FILE || "custom-smart-beats.json").trim();
const beatsPath = path.resolve(root, requestedFile);

if (!fs.existsSync(beatsPath)) {
  throw new Error(`File JSON beat tidak ditemukan: ${requestedFile}`);
}

const sfxDir = path.join(root, "public", "sfx");
const audioDir = path.join(root, "public", "audio");

fs.mkdirSync(sfxDir, { recursive: true });
fs.mkdirSync(audioDir, { recursive: true });

const PRONUNCIATION_MAP = [
  [/\bPPIC\b/g, "P P I C"],
  [/\bSOP\b/g, "S O P"],
  [/\bKPI\b/g, "K P I"],
  [/\bWIP\b/g, "W I P"],
  [/\bOEE\b/g, "O E E"],
  [/\bMTTR\b/g, "M T T R"],
  [/\bSLA\b/g, "S L A"],
];

function normalizeForTts(input) {
  let result = input;
  for (const [pattern, spoken] of PRONUNCIATION_MAP) {
    result = result.replace(pattern, spoken);
  }
  return result;
}

function writeMonoWav(filePath, sampleRate, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(numSamples * 2, 40);
  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buffer);
}

const sr = 24000;
const whooshLen = Math.round(sr * 0.28);
const whoosh = new Float32Array(whooshLen);
for (let i = 0; i < whooshLen; i++) {
  const p = i / whooshLen;
  whoosh[i] =
    Math.sin((2 * Math.PI * (180 + 520 * p) * i) / sr) *
    Math.sin(Math.PI * p) ** 1.6 *
    0.35;
}
writeMonoWav(path.join(sfxDir, "beat_whoosh.wav"), sr, whoosh);

const bedLen = sr * 12;
const bed = new Float32Array(bedLen);
for (let i = 0; i < bedLen; i++) {
  const t = i / sr;
  const fade = Math.min(1, t / 0.5, (12 - t) / 0.5);
  bed[i] =
    (0.45 * Math.sin(2 * Math.PI * 110 * t) +
      0.3 * Math.sin(2 * Math.PI * 165 * t) +
      0.25 * Math.sin(2 * Math.PI * 220 * t)) *
    fade *
    0.22;
}
writeMonoWav(path.join(sfxDir, "blueprint_bed.wav"), sr, bed);

const raw = JSON.parse(fs.readFileSync(beatsPath, "utf8"));
const fps = Number(raw.fps) || 30;
const beats = Array.isArray(raw.smartBeats) ? raw.smartBeats : [];
let cursor = 0;

for (let i = 0; i < beats.length; i++) {
  const b = beats[i];
  const displayText = `${b.headline || b.title || ""}. ${b.subheadline || b.subtitle || ""}`.trim();
  const spokenText = normalizeForTts(displayText);
  const outMp3 = path.join(audioDir, `beat-${i + 1}.mp3`);
  let fittedFrames = Math.max(90, Number(b.durationInFrames) || 150);

  if (spokenText) {
    try {
      execFileSync(
        "edge-tts",
        [
          "--voice",
          "id-ID-ArdiNeural",
          "--rate=+14%",
          "--text",
          spokenText,
          "--write-media",
          outMp3,
        ],
        { stdio: "inherit" }
      );
      const secOut = execFileSync(
        "ffprobe",
        [
          "-v",
          "error",
          "-show_entries",
          "format=duration",
          "-of",
          "default=noprint_wrappers=1:nokey=1",
          outMp3,
        ],
        { encoding: "utf8" }
      ).trim();
      const audioSec = parseFloat(secOut);
      if (Number.isFinite(audioSec) && audioSec > 0) {
        fittedFrames = Math.max(90, Math.ceil((audioSec + 0.55) * fps));
      }
    } catch {
      console.warn(`Pakai durasi bawaan untuk beat-${i + 1}.`);
    }
  }

  b.startFrame = cursor;
  b.endFrame = cursor + fittedFrames;
  b.durationInFrames = fittedFrames;
  cursor = b.endFrame;
}

raw.durationInFrames = cursor;
raw.smartBeats = beats;
fs.writeFileSync(beatsPath, JSON.stringify(raw, null, 2) + "\n", "utf8");
console.log(`Active beats file: ${requestedFile} (${cursor} frames)`);
