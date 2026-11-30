import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const PIXABAY_API_KEY = process.env.PIXABAY_API_KEY || '';
const RAW_INPUT =
  process.env.IDE_KONTEN ||
  process.env.TOPIC ||
  process.argv.slice(2).join(' ') ||
  '3 Alasan Kenapa Rem Transmisi Matic Bisa Telat Masuk Gigi Mundur';

if (!GEMINI_API_KEY) {
  console.error('ERROR: GEMINI_API_KEY belum diset di environment variables.');
  process.exit(1);
}

// Helper: Ambil gambar dari Pixabay jika API key tersedia
async function fetchPixabayImage(keyword) {
  if (!PIXABAY_API_KEY || !keyword) return '';
  try {
    const query = encodeURIComponent(keyword);
    const url = `https://pixabay.com/api/?key=${PIXABAY_API_KEY}&q=${query}&image_type=photo&orientation=vertical&per_page=3`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.hits && data.hits.length > 0) {
      return data.hits[0].largeImageURL || data.hits[0].webformatURL || '';
    }
  } catch (err) {
    console.warn(`Gagal ambil gambar Pixabay untuk "${keyword}":`, err.message);
  }
  return '';
}

// Helper: Generate audio TTS gratis via Google Translate TTS endpoint (fallback aman tanpa API berbayar)
async function generateTTS(fullText, outputPath) {
  try {
    // Pecah teks per max 180 karakter agar tidak terpotong batas TTS
    const sentences = fullText
      .match(/[^.!?]+[.!?]*/g)
      ?.map((s) => s.trim())
      .filter(Boolean) || [fullText];

    const chunks = [];
    let current = '';
    for (const s of sentences) {
      if ((current + ' ' + s).trim().length <= 180) {
        current = (current + ' ' + s).trim();
      } else {
        if (current) chunks.push(current);
        current = s.slice(0, 180);
      }
    }
    if (current) chunks.push(current);

    const buffers = [];
    for (const chunk of chunks) {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(
        chunk
      )}&tl=id&client=tw-ob`;
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const arrayBuf = await res.arrayBuffer();
      buffers.push(Buffer.from(arrayBuf));
    }

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, Buffer.concat(buffers));
    console.log('Audio voiceover berhasil dibuat:', outputPath);
    return true;
  } catch (err) {
    console.warn('Gagal membuat TTS otomatis, lanjut tanpa audio baru:', err.message);
    return false;
  }
}

// Helper: Cek durasi MP3 menggunakan ffprobe jika tersedia
function getAudioDurationSeconds(filePath) {
  try {
    const out = execSync(
      `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${filePath}"`
    )
      .toString()
      .trim();
    const sec = parseFloat(out);
    return isNaN(sec) ? 0 : sec;
  } catch {
    return 0;
  }
}

async function main() {
  console.log('Memproses topik/input:', RAW_INPUT);

  const systemPrompt = `
Kamu adalah Director Motion Graphic untuk video vertikal 9:16 (1080x1920, 30fps).
Ubah topik atau naskah pengguna menjadi skenario JSON terstruktur dengan 4 sampai 6 scene yang padat, visual, dan enak dibaca.

WAJIB keluarkan HANYA valid JSON tanpa markdown fence (\`\`\`json) atau teks tambahan apa pun.
Gunakan format persis seperti ini:
{
  "title": "Judul Utama Video",
  "accentColor": "#38BDF8",
  "scenes": [
    {
      "badge": "HOOK",
      "title": "TEKS UTAMA SINGKAT (2-5 KATA)",
      "secondaryTitle": "TEKS PENGGANTI (hanya diisi jika textAnimation adalah text-morph)",
      "subtitle": "Penjelasan ringkas 1 kalimat yang tampil di kartu bawah.",
      "narration": "Kalimat voiceover bahasa Indonesia yang natural untuk scene ini.",
      "textAnimation": "mask-reveal",
      "imageKeyword": "kata kunci bahasa Inggris untuk cari foto di Pixabay"
    }
  ]
}

ATURAN WAJIB PEMILIHAN "textAnimation" (pilih salah satu untuk setiap scene agar bervariasi):
- "mask-reveal": untuk judul pembuka atau pernyataan tegas (cepat & bersih)
- "spring-pop": untuk poin penting, peringatan, atau kata kunci mengejutkan
- "highlighter-wipe": untuk menyorot kata kunci penting
- "counting": WAJIB dipakai jika "title" mengandung angka/persentase/nominal (contoh: "85% RUSAK", "3 PENYEBAB", "120 KM/JAM")
- "blur-in": untuk pertanyaan pembuka atau transisi suasana
- "tracking": untuk judul sinematik atau kalimat penutup
- "scramble": untuk topik teknis, mesin, sistem, kode, atau diagnosis
- "text-morph": jika kondisi berubah dari A ke B (wajib isi "secondaryTitle", misal title: "OLI ENCER", secondaryTitle: "GIGI TELAT")
- "letter-wave": untuk sapaan santai atau fun fact
- "typewriter": hanya untuk teks sangat pendek maksimal 3 kata
`;

  // Cek apakah input sudah berupa JSON mentah dari user
  let scenario;
  const trimmed = RAW_INPUT.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    console.log('Input terdeteksi sebagai JSON langsung, melewati pemanggilan Gemini...');
    scenario = JSON.parse(trimmed);
  } else {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\nINPUT USER:\n${RAW_INPUT}` }],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API Error (${response.status}): ${errText}`);
    }

    const result = await response.json();
    const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const cleanedJson = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    scenario = JSON.parse(cleanedJson);
  }

  const scenes = Array.isArray(scenario.scenes) ? scenario.scenes : [];
  if (scenes.length === 0) {
    throw new Error('JSON tidak memiliki array scenes yang valid.');
  }

  // Ambil gambar Pixabay untuk tiap scene
  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i];
    if (!s.imageUrl && s.imageKeyword) {
      s.imageUrl = await fetchPixabayImage(s.imageKeyword);
    }
  }

  // Gabungkan semua narasi untuk membuat 1 file voiceover utuh
  const fullNarration = scenes
    .map((s) => (s.narration || s.subtitle || s.title || '').trim())
    .filter(Boolean)
    .join('. ');

  const audioOutputPath = path.resolve('public/vo_generated.mp3');
  const hasAudio = await generateTTS(fullNarration, audioOutputPath);

  // Hitung proporsi durasi tiap scene berdasarkan jumlah kata narasi agar sinkron dengan audio
  const totalAudioDuration = hasAudio ? getAudioDurationSeconds(audioOutputPath) : 0;
  const wordCounts = scenes.map((s) => {
    const txt = (s.narration || s.subtitle || s.title || '').trim();
    return Math.max(3, txt.split(/\s+/).length);
  });
  const totalWords = wordCounts.reduce((a, b) => a + b, 0);

  const FPS = 30;
  let totalFrames = 0;

  const enrichedScenes = scenes.map((s, idx) => {
    let sec;
    if (s.durationInSeconds) {
      sec = s.durationInSeconds;
    } else if (totalAudioDuration > 0) {
      sec = Math.max(2.5, (wordCounts[idx] / totalWords) * (totalAudioDuration + 0.8));
    } else {
      sec = Math.max(3, wordCounts[idx] * 0.42);
    }

    const durationInFrames = Math.round(sec * FPS);
    totalFrames += durationInFrames;

    return {
      ...s,
      id: idx + 1,
      durationInSeconds: Number(sec.toFixed(2)),
      durationInFrames,
    };
  });

  const finalProps = {
    title: scenario.title || 'Orion Motion Video',
    accentColor: scenario.accentColor || '#38BDF8',
    bgColor: '#0A0F1C',
    audioFile: hasAudio ? 'vo_generated.mp3' : undefined,
    totalDurationInFrames: totalFrames,
    scenes: enrichedScenes,
  };

  // Simpan hasil props untuk dibaca oleh Remotion Root / CLI
  fs.mkdirSync(path.resolve('src'), { recursive: true });
  fs.writeFileSync(
    path.resolve('src/input-props.json'),
    JSON.stringify(finalProps, null, 2),
    'utf-8'
  );

  // Simpan juga salinan di root bila workflow membaca props.json
  fs.writeFileSync(
    path.resolve('props.json'),
    JSON.stringify(finalProps, null, 2),
    'utf-8'
  );

  console.log(`Selesai! ${enrichedScenes.length} scene disiapkan (${(totalFrames / FPS).toFixed(1)} detik).`);
}

main().catch((err) => {
  console.error('Fatal Error di generate.mjs:', err);
  process.exit(1);
});
