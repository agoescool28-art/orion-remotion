import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const SRC_DIR = path.join(ROOT_DIR, "src");
const OUTPUT_JSON = path.join(SRC_DIR, "materi.json");
const FPS = 30;

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const PIXABAY_API_KEY = process.env.PIXABAY_API_KEY || "";
const REQUESTED_AUDIO = (process.env.AUDIO_FILE || process.env.CUSTOM_AUDIO || "").trim();
const IDE_KONTEN = (process.env.IDE_KONTEN || process.env.NASKAH_TEXT || "").trim();
const THEME_PRESET = (process.env.THEME || "auto").trim();

const GEMINI_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash",
];

const LAYOUT_DIRECTOR_RULES = `
ATURAN WAJIB STRUKTUR VISUAL (ANTI-MONOTON & ANTI-BUG):
1. DILARANG menggunakan layoutType yang sama pada 2 scene berturut-turut.
2. Scene 1 (Hook Pembuka) WAJIB menggunakan "editorial-typographic" dengan 3 baris headlineLines singkat (maks 3 kata per baris, 1 baris highlight: true) + "quoteBox".
3. Setiap scene WAJIB mengisi minimal 2 item di "visualData.steps" (berisi title singkat maks 5 kata + detail maks 8 kata) kecuali untuk "editorial-typographic", "relation-diagram", "big-stat", atau "bar-chart".
4. Pada "relation-diagram": "relationPositive" dan "relationNegative" WAJIB berupa teks frasa singkat (contoh: "MENGHUBUNGKAN JALUR TIMUR"), DILARANG KERAS mengisi boolean true/false.
5. Untuk "pixabayQuery": gunakan 2-3 kata kunci bahasa Inggris yang umum dan visual (contoh: "vintage railway station", "carpenter wood workshop", "old historical map", "monument independence indonesia"), hindari nama lokal yang terlalu spesifik agar hasil pencarian selalu ditemukan.
`;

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
    .replace(/\bdi perhitungkan\b/gi, "diperhitungkan")
    .replace(/\bkretaapi\b/gi, "kereta api")
    .replace(/\blas karakiat\b/gi, "laskar rakyat")
    .replace(/\bdinusan tarah\b/gi, "di Nusantara")
    .replace(/\bcentra\b/gi, "sentra")
    .replace(/\bmasakolonial\b/gi, "masa kolonial")
    .replace(/\bfaktaman\b/gi, "Fakta mana");
}

function alignWordsWithReferenceScript(whisperWords, referenceScript) {
  if (!referenceScript || !Array.isArray(whisperWords) || whisperWords.length === 0) {
    return whisperWords;
  }

  const refTokens = referenceScript
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);

  if (refTokens.length === 0) return whisperWords;

  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  let refCursor = 0;

  return whisperWords.map((wObj) => {
    const wNorm = norm(wObj.word);
    if (!wNorm) return wObj;

    const searchLimit = Math.min(refTokens.length, refCursor + 6);
    for (let r = refCursor; r < searchLimit; r++) {
      const rNorm = norm(refTokens[r]);
      if (!rNorm) continue;
      if (
        rNorm === wNorm ||
        (wNorm.length >= 4 && rNorm.startsWith(wNorm.slice(0, 4))) ||
        (rNorm.length >= 4 && wNorm.startsWith(rNorm.slice(0, 4)))
      ) {
        const cleanRefWord = refTokens[r].replace(/^["'“‘]+|["'”’.,!?;:]+$/g, "");
        refCursor = r + 1;
        return {
          ...wObj,
          word: cleanRefWord || wObj.word,
        };
      }
    }
    return wObj;
  });
}

function alignCleanNarrationTimings(narration, rawWordTimings, sceneStartSec, sceneDurationSec) {
  const cleanWords = String(narration || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (cleanWords.length === 0) return [];

  if (
    Array.isArray(rawWordTimings) &&
    rawWordTimings.length > 0 &&
    Math.abs(rawWordTimings.length - cleanWords.length) <= Math.ceil(cleanWords.length * 0.35)
  ) {
    return cleanWords.map((word, idx) => {
      const mappedIdx = Math.min(
        rawWordTimings.length - 1,
        Math.floor((idx / cleanWords.length) * rawWordTimings.length)
      );
      const nextIdx = Math.min(
        rawWordTimings.length - 1,
        Math.floor(((idx + 1) / cleanWords.length) * rawWordTimings.length)
      );
      return {
        word,
        start: rawWordTimings[mappedIdx].start,
        end: rawWordTimings[nextIdx].end,
      };
    });
  }

  const step = sceneDurationSec / cleanWords.length;
  return cleanWords.map((word, idx) => ({
    word,
    start: Number((sceneStartSec + idx * step).toFixed(2)),
    end: Number((sceneStartSec + (idx + 1) * step).toFixed(2)),
  }));
}

function toCleanStr(val, fallback = "") {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "boolean") return fallback;
  if (typeof val === "string" || typeof val === "number") {
    const str = String(val).trim();
    if (str.toLowerCase() === "true" || str.toLowerCase() === "false") return fallback;
    return str;
  }
  if (typeof val === "object") {
    return toCleanStr(
      val.title || val.headline || val.text || val.label || val.word,
      fallback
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
  let words = [];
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

  if (IDE_KONTEN && words.length > 0) {
    words = alignWordsWithReferenceScript(words, IDE_KONTEN);
  }

  const fullText = words.length > 0 ? words.map((w) => w.word).join(" ") : cleanWhisperText(IDE_KONTEN || "");
  return { fullText, words };
}

async function fetchPixabayMediaForScenes(scenes) {
  if (!PIXABAY_API_KEY) return;
  console.log("PIXABAY_API_KEY terdeteksi, mencari visual pendukung tematik...");

  const usedUrls = new Set();
  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    const query = toCleanStr(sc.visualData?.pixabayQuery, "").trim();
    if (!query || sc.mediaFile) continue;

    // Lewati diagram kompleks agar layout grafiknya tetap bersih
    if (
      [
        "network-constellation",
        "relation-diagram",
        "tree-diagram",
        "bar-chart",
        "formula-builder",
        "balance-scale",
        "split-comparison",
      ].includes(sc.layoutType)
    ) {
      continue;
    }

    try {
      const url = `https://pixabay.com/api/?key=${PIXABAY_API_KEY}&q=${encodeURIComponent(
        query
      )}&image_type=photo&orientation=horizontal&per_page=8&safesearch=true`;
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      const hits = Array.isArray(data.hits) ? data.hits : [];
      const chosen = hits.find((h) => h.webformatURL && !usedUrls.has(h.webformatURL));
      if (chosen) {
        usedUrls.add(chosen.webformatURL);
        const ext = chosen.webformatURL.toLowerCase().includes(".png") ? "png" : "jpg";
        const fileName = `pix_scene_${sc.id}.${ext}`;
        const destPath = path.join(PUBLIC_DIR, fileName);
        const imgRes = await fetch(chosen.webformatURL);
        if (imgRes.ok) {
          const buf = Buffer.from(await imgRes.arrayBuffer());
          fs.writeFileSync(destPath, buf);
          sc.mediaFile = fileName;
          console.log(`  [Scene ${sc.id}] Visual Pixabay terpasang: "${query}" -> ${fileName}`);
        }
      }
    } catch (err) {
      console.warn(`  [Scene ${sc.id}] Gagal ambil Pixabay:`, err.message);
    }
  }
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
              temperature: 0.35,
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

function sanitizeCustomSvg(rawSvg) {
  if (typeof rawSvg !== "string") return undefined;
  const trimmed = rawSvg.trim();
  if (!trimmed.startsWith("<svg") || !trimmed.endsWith("</svg>")) return undefined;
  if (/<script|onload=|onerror=|javascript:/i.test(trimmed)) return undefined;
  return trimmed;
}

function normalizeLayoutName(rawLayout) {
  const clean = toCleanStr(rawLayout, "illustrated-hero").toLowerCase();
  if (clean === "kinetic-morph") return "morph-words";
  if (clean === "stat-focus") return "big-stat";
  if (clean === "hero-hook") return "illustrated-hero";
  return clean;
}

function normalizeVisualData(vd, layoutType) {
  if (!vd || typeof vd !== "object") return {};
  const clean = { ...vd };

  if (clean.quoteBox) clean.quoteBox = toCleanStr(clean.quoteBox);
  if (clean.bottomNote) clean.bottomNote = toCleanStr(clean.bottomNote);
  if (clean.rootLabel) clean.rootLabel = toCleanStr(clean.rootLabel);
  if (clean.centerNode) clean.centerNode = toCleanStr(clean.centerNode);
  if (clean.nodeALabel) clean.nodeALabel = toCleanStr(clean.nodeALabel);
  if (clean.nodeA) clean.nodeA = toCleanStr(clean.nodeA);
  if (clean.nodeBLabel) clean.nodeBLabel = toCleanStr(clean.nodeBLabel);
  if (clean.nodeB) clean.nodeB = toCleanStr(clean.nodeB);
  if (clean.relationBadgeA) clean.relationBadgeA = toCleanStr(clean.relationBadgeA);
  if (clean.relationBadgeB) clean.relationBadgeB = toCleanStr(clean.relationBadgeB);

  // Anti-boolean "true" / "false" pada relation-diagram
  clean.relationPositive = toCleanStr(clean.relationPositive, "");
  clean.relationNegative = toCleanStr(clean.relationNegative, "");
  if (layoutType === "relation-diagram" && !clean.relationPositive) {
    clean.relationPositive = clean.quoteBox || "MENGHUBUNGKAN";
  }

  if (clean.bigStat) clean.bigStat = toCleanStr(clean.bigStat);
  if (clean.bigStatSub) clean.bigStatSub = toCleanStr(clean.bigStatSub);
  if (clean.scaleRuleText) clean.scaleRuleText = toCleanStr(clean.scaleRuleText);
  if (clean.pixabayQuery) clean.pixabayQuery = toCleanStr(clean.pixabayQuery);

  if (clean.customSvg) {
    clean.customSvg = sanitizeCustomSvg(clean.customSvg);
  }

  if (clean.leftPan && typeof clean.leftPan === "object") {
    clean.leftPan = {
      title: toCleanStr(clean.leftPan.title, "SISI PERTAMA"),
      sub: toCleanStr(clean.leftPan.sub, "Poin Pembanding 1"),
      isLower: Boolean(clean.leftPan.isLower),
    };
  }
  if (clean.rightPan && typeof clean.rightPan === "object") {
    clean.rightPan = {
      title: toCleanStr(clean.rightPan.title, "SISI KEDUA"),
      sub: toCleanStr(clean.rightPan.sub, "Poin Pembanding 2"),
      isLower: Boolean(clean.rightPan.isLower),
    };
  }

  if (clean.bottomShield && typeof clean.bottomShield === "object") {
    const bs = clean.bottomShield;
    clean.bottomShield = {
      badge: toCleanStr(bs.badge || bs.tag, "CATATAN PENTING"),
      title: toCleanStr(
        bs.title || bs.headline || bs.label || bs.text,
        "Kesimpulan Utama"
      ),
      detail: toCleanStr(
        bs.detail || bs.subtext || bs.sub || bs.description,
        ""
      ),
      triggerWord: bs.triggerWord ? toCleanStr(bs.triggerWord) : undefined,
    };
  }

  if (Array.isArray(clean.steps)) {
    clean.steps = clean.steps.map((st) => {
      if (typeof st === "string") {
        const cleanTitle = layoutType === "checklist-grid" ? st.replace(/^\d+[\.\)]\s*/, "") : st;
        return { title: cleanTitle, icon: "sparkles" };
      }
      if (!st || typeof st !== "object") return { title: "", icon: "sparkles" };
      let titleStr = toCleanStr(st.title || st.headline || st.label || st.text, "Poin Penting");
      if (layoutType === "checklist-grid") {
        titleStr = titleStr.replace(/^\d+[\.\)]\s*/, "");
      }
      return {
        title: titleStr,
        detail: toCleanStr(st.detail || st.subtext || st.sub || st.description || ""),
        icon: toCleanStr(st.icon, "sparkles"),
        strike: Boolean(st.strike),
        tag: st.tag ? toCleanStr(st.tag) : undefined,
        triggerWord: st.triggerWord ? toCleanStr(st.triggerWord) : undefined,
      };
    });
  }

  if (Array.isArray(clean.orbitNodes)) {
    clean.orbitNodes = clean.orbitNodes.map((n) => ({
      label: toCleanStr(n?.label || n?.title, "Cabang"),
      sub: n?.sub ? toCleanStr(n.sub) : undefined,
    }));
  }

  if (Array.isArray(clean.headlineLines)) {
    clean.headlineLines = clean.headlineLines.map((l) => ({
      text: toCleanStr(l?.text || l?.title, ""),
      highlight: Boolean(l?.highlight),
    }));
  }

  if (Array.isArray(clean.morphWords)) {
    clean.morphWords = clean.morphWords.map((m) => ({
      word: toCleanStr(m?.word || m?.title, ""),
      sub: m?.sub ? toCleanStr(m.sub) : undefined,
      color: m?.color ? toCleanStr(m.color) : undefined,
    }));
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

  if (Array.isArray(clean.bars)) {
    clean.bars = clean.bars.map((b) => {
      const numericVal = extractNumericValue(b?.value, b?.displayValue);
      const disp = b?.displayValue
        ? toCleanStr(b.displayValue)
        : `${numericVal}`;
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
        layoutType: "illustrated-hero",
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
    sc.layoutType = normalizeLayoutName(sc.layoutType);
    sc.visualData = normalizeVisualData(sc.visualData, sc.layoutType);

    if (sc.layoutType === "split-comparison") {
      const leftPts = sc.visualData?.leftSide?.points || [];
      const rightPts = sc.visualData?.rightSide?.points || [];
      if (leftPts.length === 0 && rightPts.length === 0) {
        sc.layoutType =
          Array.isArray(sc.visualData?.steps) && sc.visualData.steps.length > 0
            ? "checklist-grid"
            : "illustrated-hero";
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
    if (sceneWords.length > 0) {
      sc.narration = sceneWords.map((w) => w.word).join(" ");
    } else {
      sc.narration = cleanWhisperText(toCleanStr(sc.narration, ""));
    }

    sc.wordTimings = alignCleanNarrationTimings(
      sc.narration,
      sceneWords,
      startSec,
      sc.durationInSeconds
    );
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

  const systemPrompt = `Anda adalah Sutradara Motion Graphic Edukasi & Dokumenter Vertikal (9:16, 1080x1920) kelas premium.
Tugas Anda mengubah transkrip audio ber-timestamp menjadi rangkaian scene visual yang KAYA GAMBAR ILUSTRASI, VARIATIF, DAN 100% MENYESUAIKAN TOPIK CERITA.

TOTAL DURASI AUDIO: ${totalAudioSec.toFixed(2)} detik.
${referenceScriptSection}
TRANSKRIP AUDIO DENGAN TIMESTAMP:
"""
${timestampedTranscript}
"""

${LAYOUT_DIRECTOR_RULES}

ATURAN WAJIB DESAIN VISUAL & ANTI-TEMPLATE:
1. PILIH TEMA OTOMATIS ("theme"):
  - "editorial-paper": Untuk sejarah, biografi, budaya, asal-usul daerah, kisah tokoh, sastra.
  - "islamic-emerald": Untuk kajian Islam, fiqih, tauhid, sirah, pesantren, dalil.
  - "industrial-carbon": Untuk otomotif, mesin, pabrik, TPS/Lean, teknik, teknologi.
  - "claude-blueprint": Untuk sains, edukasi umum, regulasi/hukum, keuangan, berita, fakta unik.
2. GAMBAR ILUSTRASI TEMATIK KUSTOM ("customSvg") & PIXABAY ("pixabayQuery"):
  - Pada setiap scene "illustrated-hero", WAJIB buat properti "customSvg": string SVG lengkap (<svg viewBox="0 0 800 280" xmlns="http://www.w3.org/2000/svg">...</svg>) yang menggambar objek spesifik sesuai isi scene!
  - Contoh objek "customSvg": lokomotif/gerbong kereta uap tua, peta rute jalur rel, kursi/lemari mebel kayu, bambu runcing & bendera perjuangan 1945, siluet gedung stasiun klasik, roda gigi transmisi, organ jantung, dll. Gunakan warna kontras cerah (#F59E0B, #38BDF8, #10B981, #EF4444, #FFFFFF, #1E293B) dengan bentuk geometris tegas, bersih, dan artistik.
  - Isi juga "pixabayQuery" (2–3 kata bahasa Inggris umum, misal: "vintage steam train", "wooden furniture workshop", "indonesia independence monument") untuk aset foto pendukung bila tersedia.
3. VARIASI IKON ("icon" pada setiap item "steps"):
  - JANGAN selalu memakai "book"! Pilih ikon yang paling sesuai makna poin tersebut dari daftar:
     "train" | "landmark" | "woodcraft" | "compass" | "history" | "users" | "heart" | "warning" | "gear" | "globe" | "award" | "key" | "fire" | "shield" | "book" | "scale" | "bolt" | "chart" | "star" | "sparkles"
4. DILARANG MONOTON — WAJIB GANTI-GANTI "layoutType" ANTAR-SCENE (Jangan gunakan layoutType yang sama 2 kali berturut-turut!):
  - "editorial-typographic": Pembuka (Scene 1) atau penekanan fakta besar ("headlineLines": [{"text": "...", "highlight": false}, {"text": "...", "highlight": true}], "quoteBox").
  - "illustrated-hero": Scene visual utama dengan ilustrasi/foto besar. Wajib isi "customSvg", "pixabayQuery", "quoteBox", dan 1–2 kartu detail di "steps".
  - "timeline-ribbon": Urutan kronologi tahun/era sejarah ("steps" dengan "tag": "1880-an", "1945", "Era Modern", dll.).
  - "network-constellation": Hubungan 1 pusat dengan 3–4 cabang wilayah/budaya/faktor ("centerNode" + 3–4 item di "orbitNodes": [{"label": "...", "sub": "..."}]).
  - "relation-diagram": Hubungan sebab-akibat atau jalur perpindahan A ke B ("nodeALabel", "nodeA", "relationBadgeA", "nodeBLabel", "nodeB", "relationPositive" — WAJIB teks frasa, BUKAN boolean).
  - "morph-words": Sorotan 3 kata/istilah kunci bergantian di tengah layar ("morphWords": [{"word": "...", "sub": "..."}]).
  - "big-stat": Penekanan satu tahun/angka/fakta besar ("bigStat", "bigStatSub", "quoteBox").
  - "split-comparison": Perbandingan 2 era/kondisi ("leftSide": {"label": "...", "points": [...], "isPositive": false}, "rightSide": {"label": "...", "points": [...], "isPositive": true}, "bottomNote").
  - "tree-diagram": Struktur komponen utama dan cabang-cabangnya ("rootLabel" + 3 item di "steps").
  - "checklist-grid": Daftar fakta/syarat/langkah ("steps" tanpa nomor urut di awal "title").
  - "bar-chart": HANYA jika ada data angka/statistik bertingkat ("bars" dengan "value" angka murni + "displayValue").
  - "formula-builder": HANYA jika ada rumus perhitungan ("formulaRows").
  - "balance-scale": HANYA jika membandingkan 2 hak/beban yang ditimbang ("leftPan": {"title": "...", "sub": "..."}, "rightPan": {"title": "...", "sub": "..."}, "scaleRuleText", "bottomShield"). JANGAN pakai untuk tema budaya/sejarah!
5. TRIGGER FRASA KUNCI ("triggerWord"): Setiap item di "steps", "bars", "formulaRows", atau "bottomShield" WAJIB diisi frasa 2–3 kata persis dari transkrip saat poin tersebut mulai diucapkan.
6. PEMBAGIAN SCENE OPTIMAL: Pecah menjadi 12–16 scene sesuai transkrip dari 0 detik sampai ${totalAudioSec.toFixed(2)} detik.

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
      "layoutType": "editorial-typographic",
      "startTimeInSeconds": 0,
      "durationInSeconds": 10.5,
      "visualData": {}
    }
  ]
}`;

  const rawPlan = await callGeminiWithFallback(systemPrompt);
  const resolvedTheme =
    THEME_PRESET && THEME_PRESET !== "auto"
      ? THEME_PRESET
      : toCleanStr(rawPlan.theme, "auto");

  const scenes = normalizeScenes(rawPlan, totalAudioSec, words);
  await fetchPixabayMediaForScenes(scenes);

  const totalDurationInFrames = Math.ceil(totalAudioSec * FPS);

  const finalMateri = {
    title: toCleanStr(rawPlan.title, "Video Edukasi"),
    audioFile: audioFileName,
    ...(bgmFile ? { bgmFile } : {}),
    ...(sfxWhooshFile ? { sfxWhooshFile } : {}),
    theme: resolvedTheme,
    totalDurationInFrames,
    scenes,
  };

  if (!fs.existsSync(SRC_DIR)) fs.mkdirSync(SRC_DIR, { recursive: true });
  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(finalMateri, null, 2), "utf-8");
  console.log(
    `Berhasil menyimpan ${OUTPUT_JSON} (${scenes.length} scenes, tema: ${resolvedTheme}, ${totalDurationInFrames} frames / ${totalAudioSec.toFixed(2)}s).`
  );
}

main().catch((err) => {
  console.error("Fatal error di generate.mjs:", err);
  process.exit(1);
});
