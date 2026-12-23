import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const beatsPath = path.join(root, "custom-smart-beats.json");
const sfxDir = path.join(root, "public", "sfx");
const audioDir = path.join(root, "public", "audio");

fs.mkdirSync(sfxDir, { recursive: true });
fs.mkdirSync(audioDir, { recursive: true });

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

// 1. Efek transisi whoosh halus (0.28 detik)
const whooshLen = Math.round(sr * 0.28);
const whoosh = new Float32Array(whooshLen);
for (let i = 0; i < whooshLen; i++) {
  const p = i / whooshLen;
  const env = Math.sin(Math.PI * p) ** 1.6;
  const freq = 180 + 520 * p;
  whoosh[i] = Math.sin((2 * Math.PI * freq * i) / sr) * env * 0.35;
}
writeMonoWav(path.join(sfxDir, "beat_whoosh.wav"), sr, whoosh);

// 2. Ambient blueprint bed pelan (12 detik)
const bedLen = sr * 12;
const bed = new Float32Array(bedLen);
for (let i = 0; i < bedLen; i++) {
  const t = i / sr;
  const fade = Math.min(1, t / 0.5, (12 - t) / 0.5);
  const pad =
    0.45 * Math.sin(2 * Math.PI * 110 * t) +
    0.3 * Math.sin(2 * Math.PI * 165 * t) +
    0.25 * Math.sin(2 * Math.PI * 220 * t);
  bed[i] = pad * fade * 0.22;
}
writeMonoWav(path.join(sfxDir, "blueprint_bed.wav"), sr, bed);

// 3. Narasi TTS per beat (Bahasa Indonesia)
const raw = JSON.parse(fs.readFileSync(beatsPath, "utf8"));
const beats = Array.isArray(raw.smartBeats) ? raw.smartBeats : [];

for (let i = 0; i < beats.length; i++) {
  const b = beats[i];
  const text = `${b.headline || b.title || ""}. ${b.subheadline || b.subtitle || ""}`.trim();
  const outMp3 = path.join(audioDir, `beat-${i + 1}.mp3`);
  if (!text) continue;
  try {
    execFileSync(
      "edge-tts",
      ["--voice", "id-ID-ArdiNeural", "--rate=+12%", "--text", text, "--write-media", outMp3],
      { stdio: "inherit" }
    );
  } catch {
    console.warn(`Lewati TTS untuk beat-${i + 1} (edge-tts tidak tersedia).`);
  }
}
