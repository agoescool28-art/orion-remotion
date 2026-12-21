import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const SRC_MANIFEST = path.join(ROOT, "src", "materi.json");
const RELEASE_DIR = path.join(ROOT, "release");
const LOCK_PATH = path.join(RELEASE_DIR, "materi.lock.json");

function sha256(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function main() {
  if (!fs.existsSync(SRC_MANIFEST)) {
    console.error("[LOCK FAIL] src/materi.json tidak ditemukan.");
    process.exit(1);
  }

  const raw = fs.readFileSync(SRC_MANIFEST, "utf8");
  const manifest = JSON.parse(raw);
  const scenes = Array.isArray(manifest.scenes) ? manifest.scenes : [];

  if (scenes.length === 0) {
    console.error("[LOCK FAIL] scenes kosong di src/materi.json.");
    process.exit(1);
  }

  fs.mkdirSync(RELEASE_DIR, { recursive: true });

  const lockPayload = {
    lockedAt: new Date().toISOString(),
    sourceChecksumSha256: sha256(Buffer.from(raw, "utf8")),
    releaseMode: "FROZEN_MASTER",
    fps: manifest.fps || 30,
    width: manifest.width || 1080,
    height: manifest.height || 1920,
    audioFile: manifest.audioFile || "kalender_aii27.mp3",
    manifest,
  };

  fs.writeFileSync(LOCK_PATH, JSON.stringify(lockPayload, null, 2), "utf8");
  console.log(`[LOCK OK] ${scenes.length} scenes dibekukan -> ${LOCK_PATH}`);
}

main();
