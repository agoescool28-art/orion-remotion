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

// Bersihkan MP3 lama agar file rusak dari run sebelumnya tidak terbawa
for (const file of fs.readdirSync(audioDir)) {
  if (/^beat-\d+\.mp3$/.test(file)) {
    fs.unlinkSync(path.join(audioDir, file));
  }
}

const PRONUNCIATION_MAP = [
  [/\bMIFC\b/g, "M I F C"],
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

function resolveEdgeTtsBin() {
  const venvBin = "/tmp/tts-venv/bin/edge-tts";
  if (fs.existsSync(venvBin)) {
    return venvBin;
  }
  return "edge-tts";
}

function formatTimecode(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const mm = String(Math.floor(sec / 60)).padStart(2, "0");
  const ss = String(sec % 60).padStart(2, "0");
  return `${mm}:${ss}`;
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

function probeAudioDuration(filePath) {
  if (!fs.existsSync(filePath)) return 0;
  const size = fs.statSync(filePath).size;
  if (size < 1024) return 0;

  try {
    const secOut = execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        filePath,
      ],
      { encoding: "utf8" }
    ).trim();
    const sec = parseFloat(secOut);
    if (Number.isFinite(sec) && sec > 0) return sec;
  } catch (err) {
    console.warn(`ffprobe tidak tersedia/gagal (${err.message}), memakai estimasi durasi.`);
  }

  // Fallback estimasi untuk MP3 edge-tts (~48 kbps = ~6000 bytes/detik)
  return Math.max(1.5, size / 6000);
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

const edgeTtsBin = resolveEdgeTtsBin();
const raw = JSON.parse(fs.readFileSync(beatsPath, "utf8"));
const fps = Number(raw.fps) || 30;
const beats = Array.isArray(raw.smartBeats) ? raw.smartBeats : [];
let cursor = 0;

for (let i = 0; i < beats.length; i++) {
  const b = beats[i];
  const displayText = (b.narration || `${b.headline || b.title || ""}. ${b.subheadline || b.subtitle || ""}`).trim();
  const spokenText = normalizeForTts(displayText);
  const outMp3 = path.join(audioDir, `beat-${i + 1}.mp3`);
  let fittedFrames = Math.max(90, Number(b.durationInFrames) || 150);

  if (spokenText) {
    let audioSec = 0;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        if (fs.existsSync(outMp3)) fs.unlinkSync(outMp3);
        execFileSync(
          edgeTtsBin,
          [
            "--voice",
            "id-ID-ArdiNeural",
            "--voice",
            "id-ID-ArdiNeural",
            "--rate=+8%",
            "--pitch=+1Hz",
            text",
            "--text",
            spokenText,
            "--write-media",
            outMp3,
          ],
          { stdio: "inherit" }
        );
        audioSec = probeAudioDuration(outMp3);
        if (audioSec > 0) {
          console.log(`OK TTS beat-${i + 1}: ${audioSec.toFixed(2)}s (${outMp3})`);
          break;
        }
      } catch (err) {
        console.warn(`Percobaan ${attempt} TTS beat-${i + 1} gagal: ${err.message}`);
      }
    }

    if (audioSec > 0) {
      fittedFrames = Math.max(90, Math.ceil((audioSec + 0.55) * fps));
    } else if (fs.existsSync(outMp3) && fs.statSync(outMp3).size < 1024) {
      fs.unlinkSync(outMp3);
    }
  }

  b.startFrame = cursor;
  b.endFrame = cursor + fittedFrames;
  b.durationInFrames = fittedFrames;

  const formattedTime = formatTimecode(cursor / fps);
  if (typeof b.badge === "string") {
    b.badge = b.badge.replace(/^\d{2}:\d{2}\s*•/, `${formattedTime} •`);
  }
  if (typeof b.kicker === "string") {
    b.kicker = b.kicker.replace(/^\d{2}:\d{2}\s*•/, `${formattedTime} •`);
  }
  if ("timecode" in b) b.timecode = formattedTime;
  if ("timestamp" in b) b.timestamp = formattedTime;

  cursor = b.endFrame;
}

raw.durationInFrames = cursor;
raw.smartBeats = beats;
fs.writeFileSync(beatsPath, JSON.stringify(raw, null, 2) + "\n", "utf8");
console.log(`Active beats file: ${requestedFile} (${cursor} frames)`);
