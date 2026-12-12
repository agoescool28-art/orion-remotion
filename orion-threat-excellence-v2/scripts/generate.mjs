import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const SRC_DIR = path.join(ROOT_DIR, "src");
const OUTPUT_JSON = path.join(SRC_DIR, "materi.json");
const FPS = 30;

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const REQUESTED_AUDIO = (process.env.AUDIO_FILE || process.env.CUSTOM_AUDIO || "").trim();
const IDE_KONTEN = (process.env.IDE_KONTEN || process.env.NASKAH_TEXT || "").trim();
const THEME_PRESET = (process.env.THEME || "auto").trim();

const GEMINI_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
];

function cleanWhisperText(text) {
  return String(text || "")
    .replace(/\bpenciun\b/gi, "pensiun")
    .replace(/\btauka\b/gi, "tahukah")
    .replace(/\bhuag\b/gi, "uang")
    .replace(/\bupa\b/gi, "upah")
    .replace(/\bdaasar\b/gi, "dasar")
    .replace(/\bslp\b/gi, "slip")
    .replace(/\bgoogur\b/gi, "gugur")
    .replace(/\bpanglos\b/gi, "ongkos")
    .replace(/\btotol\b/gi, "atau")
    .replace(/\bhari 2\b/gi, "Hari Tua")
    .replace(/\bjhati\b/gi, "JHT")
    .replace(/\brinsian\b/gi, "rincian")
    .replace(/\bke luarganya\b/gi, "keluarganya")
    .replace(/\bdiabai kan\b/gi, "diabaikan")
    .replace(/\bdipertanggan jawabkan\b/gi, "dipertanggungjawabkan")
    .replace(/\bpuhuhan\b/gi, "Puluhan")
    .replace(/\bdi perhitungkan\b/gi, "diperhitungkan");
}

function toCleanStr(val, fallback = "") {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") {
    return String(val);
  }
  if (typeof val === "object") {
    return String(
      val.title || val.headline || val.text || val.label || val.word || fallback
    );
  }
  return fallback;
}

function extractNumericValue(rawVal, rawDisplay) {
  if (typeof rawVal === "number" && Number.isFinite(rawVal) && rawVal > 0) {
    return rawVal;
  }
  const fromVal = parseFloat(String(rawVal ?? "").replace(/[^0-9.]/g, ""));
  if (Number.isFinite(fromVal) && fromVal > 0) return fromVal;

  const fromDisp = parseFloat(String(rawDisplay ?? "").replace(/[^0-9.]/g, ""));
  if (Number.isFinite(fromDisp) && fromDisp > 0) return fromDisp;

  return 1;
}

function getAudioDuration(filePath) {
  try {
    const out = execSync(
      `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${filePath}"`,
      { encoding: "utf-8" }
    ).trim();
    const sec = parseFloat(out);
    return Number.isFinite(sec) && sec > 0 ? sec : 0;
  } catch {
    return 0;
  }
}

function ensureAudioAssets() {
  if (!fs.existsSync(PUBLIC_DIR)) fs.mkdirSync(PUBLIC_DIR, { recursive: true });

  if (REQUESTED_AUDIO) {
    const cleanName = path.basename(REQUESTED_AUDIO);
    const fullPath = path.join(PUBLIC_DIR, cleanName);
    if (fs.existsSync(fullPath)) {
      console.log(`Menggunakan file audio yang diminta: ${cleanName}`);
      return cleanName;
    }
  }

  if (!REQUESTED_AUDIO && IDE_KONTEN) {
    const generatedAudio = "narasi_auto.mp3";
    const outPath = path.join(PUBLIC_DIR, generatedAudio);
    const txtPath = path.join(ROOT_DIR, ".tmp_tts.txt");
    fs.writeFileSync(txtPath, IDE_KONTEN, "utf-8");

    try {
      execSync(
        `edge-tts --voice id-ID-ArdiNeural --file "${txtPath}" --write-media "${outPath}"`,
        { stdio: "inherit" }
      );
      if (fs.existsSync(outPath)) return generatedAudio;
    } catch {
      try {
        execSync(
          `python3 -c "from gtts import gTTS; text=open('${txtPath}').read(); gTTS(text=text, lang='id').save('${outPath}')"`,
          { stdio: "inherit" }
        );
        if (fs.existsSync(outPath)) return generatedAudio;
      } catch (err) {
        console.warn("Gagal membuat TTS otomatis:", err.message);
      }
    }
  }

  const files = fs.readdirSync(PUBLIC_DIR);
  const candidates = files.filter((f) => {
    const lower = f.toLowerCase();
    return (
      /\.(wav|mp3|m4a|ogg|aac)$/i.test(lower) &&
      !lower.startsWith("bgm") &&
      !lower.startsWith("sfx") &&
      !lower.includes("whoosh") &&
      !lower.includes("pop")
    );
  });

  if (candidates.length > 0) return candidates[0];
  throw new Error("Tidak ditemukan file audio di folder public/ dan gagal membuat TTS otomatis.");
}

function ensureSfxAssets() {
  const files = fs.readdirSync(PUBLIC_DIR);
  const bgm = files.find((f) => /^bgm.*\.(mp3|wav|m4a)$/i.test(f));
  let whoosh = files.find((f) => /whoosh.*\.(mp3|wav)$/i.test(f));

  if (!whoosh) {
    whoosh = "sfx_whoosh.wav";
    const whooshPath = path.join(PUBLIC_DIR, whoosh);
    try {
      execSync(
        `ffmpeg -y -f lavfi -i "anoisesrc=d=0.28:c=pink:r=44100:a=0.35" -af "afade=t=in:st=0:d=0.06,afade=t=out:st=0.14:d=0.14,lowpass=f=1400" "${whooshPath}"`,
        { stdio: "ignore" }
      );
    } catch {
      whoosh = undefined;
    }
  }

  return { bgmFile: bgm, sfxWhooshFile: whoosh };
}

function runWhisperTranscription(audioFileName) {
  const audioPath = path.join(PUBLIC_DIR, audioFileName);
  const outDir = path.join(ROOT_DIR, ".whisper_out");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const baseName = path.parse(audioFileName).name;
  const jsonOut = path.join(outDir, `${baseName}.json`);
  const pyScript = path.join(outDir, "transcribe_fw.py");

  const pythonCode = `
import json, sys
from faster_whisper import WhisperModel

audio_path = sys.argv[1]
out_path = sys.argv[2]

model = WhisperModel("base", device="cpu", compute_type="int8")
segments, _ = model.transcribe(audio_path, language="id", word_timestamps=True)

out_segments = []
for seg in segments:
    words_list = []
    if seg.words:
        for w in seg.words:
            words_list.append({
                "word": w.word,
                "start": round(w.start, 3),
                "end": round(w.end, 3)
            })
    out_segments.append({
        "start": round(seg.start, 3),
        "end": round(seg.end, 3),
        "text": seg.text,
        "words": words_list
    })

with open(out_path, "w", encoding="utf-8") as f:
    json.dump({"segments": out_segments}, f, ensure_ascii=False, indent=2)
`;

  fs.writeFileSync(pyScript, pythonCode, "utf-8");
  console.log(`Menjalankan Faster-Whisper word-level transcription untuk ${audioFileName}...`);

  try {
    execSync(`python3 "${pyScript}" "${audioPath}" "${jsonOut}"`, { stdio: "inherit" });
  } catch (err) {
    console.warn("Faster-Whisper gagal:", err.message);
    return { fullText: IDE_KONTEN || "", words: [] };
  }

  if (!fs.existsSync(jsonOut)) return { fullText: IDE_KONTEN || "", words: [] };

  const raw = JSON.parse(fs.readFileSync(jsonOut, "utf-8"));
  const words = [];
  if (Array.isArray(raw.segments)) {
    for (const seg of raw.segments) {
      if (Array.isArray(seg.words)) {
        for (const w of seg.words) {
          const cleaned = cleanWhisperText((w.word || "").trim());
          if (cleaned) {
            words.push({
              word: cleaned,
              start: Number(w.start) || 0,
              end: Number(w.end) || Number(w.start) || 0,
            });
          }
        }
      }
    }
  }

  const fullText = words.length > 0 ? words.map((w) => w.word).join(" ") : cleanWhisperText(IDE_KONTEN || "");
  return { fullText, words };
}

async function callGeminiWithFallback(prompt) {
  if (!GEMINI_API_KEY) throw new Error("GEMINI_API_KEY belum diset.");

  let lastErr = null;
  for (const model of GEMINI_MODELS) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(`Menghubungi model Gemini: ${model} (percobaan ${attempt})...`);
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.2,
              responseMimeType: "application/json",
            },
          }),
        });

        if (!res.ok) {
          const errText = await res.text();
          if ((res.status === 503 || res.status === 429) && attempt < 3) {
            await new Promise((r) => setTimeout(r, attempt * 5000));
            continue;
          }
          throw new Error(`HTTP ${res.status}: ${errText}`);
        }

        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        if (!text) throw new Error("Respons Gemini kosong.");
        return JSON.parse(text);
      } catch (err) {
        lastErr = err;
        if (attempt === 3 || !err.message.includes("503")) break;
      }
    }
  }
  throw lastErr || new Error("Semua model Gemini gagal merespons.");
}

function normalizeVisualData(vd, layoutType) {
  if (!vd || typeof vd !== "object") return {};
  const clean = { ...vd };

  if (clean.quoteBox) clean.quoteBox = toCleanStr(clean.quoteBox);
  if (clean.bottomNote) clean.bottomNote = toCleanStr(clean.bottomNote);
  if (clean.rootLabel) clean.rootLabel = toCleanStr(clean.rootLabel);
  if (clean.bigStat) clean.bigStat = toCleanStr(clean.bigStat);
  if (clean.bigStatSub) clean.bigStatSub = toCleanStr(clean.bigStatSub);
  if (clean.scaleRuleText) clean.scaleRuleText = toCleanStr(clean.scaleRuleText);

  // Normalisasi bottomShield pada balance-scale agar tidak pernah kosong
  if (clean.bottomShield && typeof clean.bottomShield === "object") {
    const bs = clean.bottomShield;
    clean.bottomShield = {
      badge: toCleanStr(bs.badge || bs.tag, "PERLINDUNGAN WAJIB"),
      title: toCleanStr(
        bs.title || bs.headline || bs.label || bs.text,
        "Hak JHT Tetap Terpisah & Wajib"
      ),
      detail: toCleanStr(
        bs.detail || bs.subtext || bs.sub || bs.description,
        "Program pensiun tidak menghapus hak pekerja atas Jaminan Hari Tua."
      ),
      triggerWord: bs.triggerWord ? toCleanStr(bs.triggerWord) : undefined,
    };
  }

  if (Array.isArray(clean.steps)) {
    clean.steps = clean.steps.map((st) => {
      if (typeof st === "string") {
        const cleanTitle = layoutType === "checklist-grid" ? st.replace(/^\d+[\.\)]\s*/, "") : st;
        return { title: cleanTitle };
      }
      if (!st || typeof st !== "object") return { title: "" };
      let titleStr = toCleanStr(st.title || st.headline || st.label || st.text, "Poin Penting");
      if (layoutType === "checklist-grid") {
        titleStr = titleStr.replace(/^\d+[\.\)]\s*/, "");
      }
      return {
        title: titleStr,
        detail: toCleanStr(st.detail || st.subtext || st.sub || st.description || ""),
        icon: toCleanStr(st.icon, "check"),
        strike: Boolean(st.strike),
        tag: st.tag ? toCleanStr(st.tag) : undefined,
        triggerWord: st.triggerWord ? toCleanStr(st.triggerWord) : undefined,
      };
    });
  }

  if (clean.leftSide && Array.isArray(clean.leftSide.points)) {
    clean.leftSide.points = clean.leftSide.points
      .map((p) => toCleanStr(typeof p === "object" ? p.title || p.headline || p.text : p))
      .filter(Boolean);
  }
  if (clean.rightSide && Array.isArray(clean.rightSide.points)) {
    clean.rightSide.points = clean.rightSide.points
      .map((p) => toCleanStr(typeof p === "object" ? p.title || p.headline || p.text : p))
      .filter(Boolean);
  }

  // Ekstraksi angka murni untuk batang grafik agar tinggi & labelnya bertingkat akurat
  if (Array.isArray(clean.bars)) {
    clean.bars = clean.bars.map((b) => {
      const numericVal = extractNumericValue(b?.value, b?.displayValue);
      const disp = b?.displayValue
        ? toCleanStr(b.displayValue)
        : `${numericVal} Bln`;
      return {
        label: toCleanStr(b?.label, "-"),
        value: numericVal,
        displayValue: disp,
        highlight: Boolean(b?.highlight),
        triggerWord: b?.triggerWord ? toCleanStr(b.triggerWord) : undefined,
      };
    });
  }

  if (Array.isArray(clean.formulaRows)) {
    clean.formulaRows = clean.formulaRows.map((r, idx, arr) => {
      const isLast = idx === arr.length - 1;
      const rawLabel = toCleanStr(r?.label || r?.title || r?.headline || r?.name, "");
      const fallbackLabel = isLast ? "TOTAL HASIL" : `KOMPONEN ${idx + 1}`;
      return {
        label: rawLabel && rawLabel.toLowerCase() !== "komponen" ? rawLabel : fallbackLabel,
        expression: r?.expression ? toCleanStr(r.expression) : undefined,
        value: toCleanStr(r?.value, "-"),
        operator: r?.operator ? toCleanStr(r.operator) : idx > 0 ? (isLast ? "=" : "+") : undefined,
        isTotal: Boolean(r?.isTotal) || (isLast && arr.length >= 2),
        triggerWord: r?.triggerWord ? toCleanStr(r.triggerWord) : undefined,
      };
    });
  }

  return clean;
}

function normalizeScenes(rawPlan, totalAudioSec, words) {
  let scenes = Array.isArray(rawPlan?.scenes) ? rawPlan.scenes : [];
  if (scenes.length === 0) {
    scenes = [
      {
        id: 1,
        badge: "INFO UTAMA",
        title: toCleanStr(rawPlan?.title, "Ringkasan Materi"),
        narration: words.map((w) => w.word).join(" ") || IDE_KONTEN || "Materi video",
        layoutType: "hero-hook",
        startTimeInSeconds: 0,
        durationInSeconds: totalAudioSec,
        visualData: { quoteBox: IDE_KONTEN || "Simak penjelasan lengkap berikut ini." },
      },
    ];
  }

  scenes.sort((a, b) => (Number(a.startTimeInSeconds) || 0) - (Number(b.startTimeInSeconds) || 0));

  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    sc.id = i + 1;
    sc.badge = toCleanStr(sc.badge, `POIN ${i + 1}`).toUpperCase();
    sc.title = toCleanStr(sc.title, `Bagian ${i + 1}`);
    sc.layoutType = toCleanStr(sc.layoutType, "checklist-grid");
    sc.visualData = normalizeVisualData(sc.visualData, sc.layoutType);

    if (sc.layoutType === "split-comparison") {
      const leftPts = sc.visualData?.leftSide?.points || [];
      const rightPts = sc.visualData?.rightSide?.points || [];
      if (leftPts.length === 0 && rightPts.length === 0) {
        sc.layoutType =
          Array.isArray(sc.visualData?.steps) && sc.visualData.steps.length > 0
            ? "checklist-grid"
            : "hero-hook";
        if (!sc.visualData.quoteBox) {
          sc.visualData.quoteBox = cleanWhisperText(toCleanStr(sc.narration, sc.title));
        }
      }
    }

    if (i === 0) {
      sc.startTimeInSeconds = 0;
    } else {
      const prev = scenes[i - 1];
      const expectedStart = prev.startTimeInSeconds + prev.durationInSeconds;
      const declaredStart = Number(sc.startTimeInSeconds);
      sc.startTimeInSeconds =
        Number.isFinite(declaredStart) && declaredStart > prev.startTimeInSeconds + 1.5
          ? declaredStart
          : expectedStart;
      prev.durationInSeconds = Math.max(2, sc.startTimeInSeconds - prev.startTimeInSeconds);
    }

    if (i === scenes.length - 1) {
      sc.durationInSeconds = Math.max(2.5, totalAudioSec - sc.startTimeInSeconds);
    } else if (!Number.isFinite(Number(sc.durationInSeconds)) || Number(sc.durationInSeconds) < 2) {
      sc.durationInSeconds = 5;
    }
  }

  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    const startSec = sc.startTimeInSeconds;
    const endSec = i === scenes.length - 1 ? totalAudioSec + 0.5 : startSec + sc.durationInSeconds;

    const sceneWords = words.filter((w) => w.start >= startSec - 0.08 && w.start < endSec - 0.05);
    sc.wordTimings = sceneWords;
    if (sceneWords.length > 0) {
      sc.narration = sceneWords.map((w) => w.word).join(" ");
    } else {
      sc.narration = cleanWhisperText(toCleanStr(sc.narration, ""));
    }
  }

  return scenes;
}

async function main() {
  const audioFileName = ensureAudioAssets();
  const audioPath = path.join(PUBLIC_DIR, audioFileName);
  const totalAudioSec = getAudioDuration(audioPath) || 30;
  const { bgmFile, sfxWhooshFile } = ensureSfxAssets();

  const { fullText, words } = runWhisperTranscription(audioFileName);

  const timestampedTranscript =
    words.length > 0
      ? words.map((w) => `[${w.start.toFixed(2)}s] ${w.word}`).join(" ")
      : fullText;

  const referenceScriptSection = IDE_KONTEN
    ? `\nNASKAH ASLI REFERENSI (Gunakan ejaan istilah resmi dari naskah ini):\n"""\n${IDE_KONTEN}\n"""\n`
    : "";

  const systemPrompt = `Anda adalah Sutradara Motion Graphic Edukasi Vertikal (9:16, 1080x1920) kelas premium.
Tugas Anda mengubah transkrip audio ber-timestamp menjadi rangkaian scene visual yang PADAT INFORMASI, INTERAKTIF, DAN DINAMIS tanpa ruang kosong statis.

TOTAL DURASI AUDIO: ${totalAudioSec.toFixed(2)} detik.
${referenceScriptSection}
TRANSKRIP AUDIO DENGAN TIMESTAMP:
"""
${timestampedTranscript}
"""

ATURAN WAJIB STRUKTUR & KEPADATAN VISUAL:
1. NAMA PROPERTI WAJIB PERSIS:
   - Untuk setiap item di array "steps": HANYA gunakan {"title": "...", "detail": "...", "icon": "book", "triggerWord": "..."}.
   - Untuk setiap item di array "bars": WAJIB isi "value" dengan ANGKA MURNI (contoh: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10) dan "displayValue" dengan teks singkat (contoh: "1 Bln", "2 Bln", "10 Bln")! DILARANG mengisi "value" dengan teks!
   - Untuk "bottomShield" di layout "balance-scale": WAJIB isi {"badge": "...", "title": "...", "detail": "...", "triggerWord": "..."}.
2. DILARANG ADA LAYAR KOSONG: Setiap scene berdurasi > 6 detik WAJIB langsung menampilkan kartu/batang pertama di awal scene, lalu memunculkan poin berikutnya secara bertahap mengikuti ucapan narator.
3. PEMBAGIAN SCENE OPTIMAL: Pecah menjadi 14–18 scene (rata-rata 10–22 detik per scene) sesuai transkrip dari 0 detik sampai ${totalAudioSec.toFixed(2)} detik.
4. VARIASI LAYOUT ("layoutType"):
  - "hero-hook": Pembuka (Scene 1) & penutup (Scene terakhir). Wajib isi "quoteBox" dan 2 kartu sorotan di "steps".
  - "illustrated-hero": Penjelasan konsep/regulasi. Wajib isi "illustration" ("open-kitab" | "map-journey" | "spiritual-lantern" | "sanad-chain" | "industrial-gears"), "quoteBox", dan 2–3 kartu turunan di "steps".
  - "bar-chart": Data bertingkat masa kerja vs bulan upah ("bars" dengan "value" angka murni + "displayValue").
  - "formula-builder": Rincian rumus penjumlahan atau simulasi perhitungan ("formulaRows" dengan "label", "expression", "value", dan baris terakhir "isTotal": true).
  - "balance-scale": Perbandingan dua nilai/hak dengan selisih + perisai jaminan ("leftPan", "rightPan", "scaleRuleText", "bottomShield").
  - "checklist-grid": Daftar langkah persiapan atau syarat (jika ada 5 poin, wajib 5 item terpisah di "steps" TANPA menulis nomor urut "1.", "2." di awal "title").
  - "split-comparison": Perbandingan dua kondisi berbeda ("leftSide", "rightSide", "bottomNote").
  - "tree-diagram": Struktur komponen utama dan cabang-cabangnya ("rootLabel" + 3 item di "steps").
  - "stat-focus": Penekanan satu angka/istilah besar ("bigStat", "bigStatSub") + 2–3 poin kartu penjelasan di "steps".
5. TRIGGER FRASA KUNCI ("triggerWord"): Setiap item di "bars", "formulaRows", "steps", atau "multiplierBadge" WAJIB diisi frasa 2–3 kata persis dari transkrip saat poin tersebut mulai diucapkan.

Kembalikan HANYA JSON valid dengan struktur:
{
  "title": "Judul Video Singkat & Jelas",
  "theme": "${THEME_PRESET}",
  "scenes": [
    {
      "id": 1,
      "badge": "HOOK",
      "title": "Judul Scene",
      "narration": "Teks narasi scene ini",
      "layoutType": "hero-hook",
      "startTimeInSeconds": 0,
      "durationInSeconds": 12.5,
      "visualData": {}
    }
  ]
}`;

  const rawPlan = await callGeminiWithFallback(systemPrompt);
  const scenes = normalizeScenes(rawPlan, totalAudioSec, words);
  const totalDurationInFrames = Math.ceil(totalAudioSec * FPS);

  const finalMateri = {
    title: toCleanStr(rawPlan.title, "Video Edukasi"),
    audioFile: audioFileName,
    ...(bgmFile ? { bgmFile } : {}),
    ...(sfxWhooshFile ? { sfxWhooshFile } : {}),
    theme: THEME_PRESET || toCleanStr(rawPlan.theme, "auto"),
    totalDurationInFrames,
    scenes,
  };

  if (!fs.existsSync(SRC_DIR)) fs.mkdirSync(SRC_DIR, { recursive: true });
  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(finalMateri, null, 2), "utf-8");
  console.log(
    `Berhasil menyimpan ${OUTPUT_JSON} (${scenes.length} scenes, ${totalDurationInFrames} frames / ${totalAudioSec.toFixed(2)}s).`
  );
}

main().catch((err) => {
  console.error("Fatal error di generate.mjs:", err);
  process.exit(1);
});
