import asyncio
import json
import math
import os
import re
import shutil
import subprocess
import urllib.parse
import urllib.request
from playwright.async_api import async_playwright

AUDIO_FILE = os.environ.get("AUDIO_FILE", "public/sirah_bab1.mp3")
SCRIPT_FILE = os.environ.get("SCRIPT_FILE", "public/Sirah_bab1.md")
BGM_FILE = os.environ.get("BGM_FILE", "public/bgm.mp3")
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
PIXABAY_API_KEY = os.environ.get("PIXABAY_API_KEY", "")
OUTPUT_MP4 = "output/reels_immanuel_pro.mp4"
FRAME_DIR = "/tmp/frames_svg_reels"
ASSET_DIR = "/tmp/bg_assets"
FPS = 30

def get_audio_duration(path):
    cmd = [
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ]
    return float(subprocess.check_output(cmd).decode("utf-8").strip())

def fetch_pixabay_image(query, idx):
    """Mengunduh foto ilustrasi relevan dari Pixabay jika API Key tersedia."""
    if not PIXABAY_API_KEY or not query:
        return ""
    try:
        q = urllib.parse.quote(query)
        url = f"https://pixabay.com/api/?key={PIXABAY_API_KEY}&q={q}&image_type=photo&orientation=vertical&per_page=3&safesearch=true"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            hits = data.get("hits", [])
            if hits:
                img_url = hits[0].get("largeImageURL") or hits[0].get("webformatURL")
                local_path = os.path.join(ASSET_DIR, f"bg_{idx:02d}.jpg")
                urllib.request.urlretrieve(img_url, local_path)
                return f"file://{local_path}"
    except Exception as e:
        print(f"Lewati foto latar adegan {idx}: {e}")
    return ""

def clean_markdown_script(raw_text):
    """Membuang bagian produksi/dokumen (A. Arah Kreatif, C. Naskah Utuh, D, E, F, QC)."""
    text = raw_text
    # Jika ada bagian B. STORYBOARD, mulai ambil dari situ saja
    m_start = re.search(r"(?m)^##\s*B\.\s*STORYBOARD.*$", text)
    if m_start:
        text = text[m_start.end():]
    # Potong semua bagian setelah storyboard (C. NASKAH, D. DAFTAR ASET, E. PANDUAN, F. RUJUKAN)
    m_end = re.search(r"(?m)^##\s*[C-Z]\.\s+.*$", text)
    if m_end:
        text = text[:m_end.start()]
    return text.strip()

def pick_smart_layout(title_and_vo, idx):
    """Memilih diorama SVG yang paling sesuai dengan isi adegan."""
    txt = title_and_vo.lower()
    if any(k in txt for k in ("lima wilayah", "hijaz", "tihamah", "geografi", "peta")):
        return "arabia_map", "arabian desert map sand"
    if any(k in txt for k in ("tiga kelompok", "ba'idah", "aribah", "musta'ribah", "silsilah", "keturunan")):
        return "genealogy_tree", "ancient desert caravan"
    if any(k in txt for k in ("zamzam", "lembah", "hajar", "isma'il", "tandus", "air")):
        return "desert_diorama", "desert oasis water spring"
    if any(k in txt for k in ("ka'bah", "ka’bah", "haji", "baitul", "quraisy", "qushay")):
        return "kaaba_build", "mecca kaaba architecture"
    if any(k in txt for k in ("mengapa islam", "kunci", "risalah", "tujuan", "diutus")):
        return "lock_key", "islamic geometric architecture"
    if any(k in txt for k in ("kitab", "dalil", "definisi", "hukum")):
        return "kitab", "old arabic manuscript book"
    if any(k in txt for k in ("politik", "sosial", "keagamaan", "penyimpangan", "timpang", "perbandingan")):
        return "split_cards", "ancient stone ruins desert"
    return ("hero_pills" if idx == 0 else "split_cards"), "arabian desert dunes sunset"

def fallback_parse_script(script_text, duration):
    """Parser bersih: hanya mengambil Judul Adegan, Kinetic Typography, dan Teks Voice-Over."""
    lower_txt = script_text.lower()
    palette = "sirah_desert" if any(k in lower_txt for k in ("arab", "makkah", "sirah", "quraisy", "gurun")) else (
        "industrial_tech" if any(k in lower_txt for k in ("mesin", "otomotif", "tps", "produksi", "listrik")) else "islamic_emerald"
    )

    body_only = clean_markdown_script(script_text)
    scene_blocks = re.split(r"(?m)^###?\s+(?:ADEGAN|SCENE)\s*\d+\s*[-—:]+\s*", body_only, flags=re.IGNORECASE)

    parsed = []
    for blk in scene_blocks[1:]:
        lines = [ln.strip() for ln in blk.splitlines() if ln.strip() and not ln.strip().startswith("---")]
        if not lines:
            continue

        # 1. Judul adegan bersih
        raw_title = re.sub(r"\*+", "", lines[0]).strip()
        raw_title = re.sub(r"^(PEMBUKA|PENUTUP)\s*:\s*", "", raw_title, flags=re.IGNORECASE).strip()

        # 2. Ekstrak bagian Voice-over & Kinetic typography saja (abaikan Visual/aksi & Audio/transisi)
        vo_lines = []
        kt_items = []
        mode = None
        for ln in lines[1:]:
            low = ln.lower()
            if low.startswith("**voice-over") or low.startswith("voice-over") or low.startswith("**narasi"):
                mode = "vo"
                inline = re.sub(r"^\*+[^*]+\*+:?\s*>?\s*", "", ln).strip()
                if inline:
                    vo_lines.append(inline)
                continue
            elif low.startswith("**kinetic typography") or low.startswith("kinetic typography") or low.startswith("**teks layar"):
                mode = "kt"
                continue
            elif low.startswith(("**visual", "**audio", "**durasi", "**catatan", "visual", "audio", "durasi")):
                mode = None
                continue

            clean_ln = re.sub(r"^[>\-*•\d.\s]+", "", ln)
            clean_ln = re.sub(r"\*+", "", clean_ln).replace("`", "").strip()
            if not clean_ln:
                continue

            if mode == "vo":
                vo_lines.append(clean_ln)
            elif mode == "kt":
                # Ambil istilah sebelum keterangan tanda pisah (--- atau —)
                term = re.split(r"\s+(?:---|—)\s+", clean_ln)[0].strip()
                if term and len(term) <= 48:
                    kt_items.append(term)

        vo_text = " ".join(vo_lines).strip()
        if not vo_text:
            continue

        words = raw_title.upper().split()
        t1 = " ".join(words[:3])[:22]
        t2 = " ".join(words[3:6])[:24]
        parsed.append((t1, t2, kt_items, vo_text))

    if not parsed:
        parsed = [("RINGKASAN MATERI", "POIN UTAMA", ["POIN PENTING"], "Simak penjelasan lengkap dalam video ini.")]

    # Hitung waktu tiap adegan proporsional dengan jumlah kata Voice-Over
    total_words = sum(max(1, len(p[3].split())) for p in parsed)
    cur_t = 0.0
    scenes = []

    for i, (t1, t2, kts, vo_text) in enumerate(parsed):
        w_count = max(1, len(vo_text.split()))
        sc_dur = (w_count / total_words) * duration
        layout, img_q = pick_smart_layout(f"{t1} {t2} {vo_text}", i)

        # Susun items dari Kinetic Typography bersih (bukan instruksi kamera)
        clean_kts = kts[:4] if kts else [t1, t2 or "INTI PEMBAHASAN"]
        items = [
            {
                "tag": f"0{j+1}",
                "title": kt.upper()[:34],
                "body": kt if len(kt) > 18 else vo_text[:72],
                "color": ["primary", "accent", "gold"][j % 3]
            }
            for j, kt in enumerate(clean_kts)
        ]

        # Pecah kalimat Voice-Over menjadi takarir pendek per 10-12 kata
        vo_words = vo_text.split()
        chunk_size = 11
        chunks = [" ".join(vo_words[k:k+chunk_size]) for k in range(0, len(vo_words), chunk_size)]
        cap_step = sc_dur / max(1, len(chunks))
        captions = []
        for c_idx, ch in enumerate(chunks):
            hl_word = clean_kts[c_idx % len(clean_kts)] if clean_kts else ""
            captions.append({
                "at": round(cur_t + c_idx * cap_step, 2),
                "text": ch,
                "highlight": hl_word
            })

        scenes.append({
            "start": round(cur_t, 2),
            "badge": f"{i+1:02d} • BAGIAN {i+1}",
            "bg_mode": "dark" if i % 2 == 1 else "light",
            "layout": layout,
            "image_query": img_q,
            "title_1": t1,
            "title_2": t2,
            "items": items,
            "captions": captions
        })
        cur_t += sc_dur

    return {"palette": palette, "scenes": scenes}

def generate_config_with_gemini(script_text, duration):
    clean_script = clean_markdown_script(script_text)
    if not GEMINI_API_KEY:
        return fallback_parse_script(script_text, duration)

    prompt = f"""Anda adalah Sutradara Motion Graphic Generatif. Ubah naskah berikut (durasi {duration:.2f} detik) menjadi JSON visual yang bersih.
ATURAN KETAT:
1. HANYA gunakan isi narasi Voice-Over dan istilah Kinetic Typography. DILARANG KERAS memasukkan catatan produksi, arahan kamera, daftar aset, atau rujukan ke dalam teks layar maupun captions!
2. Keluarkan HANYA objek JSON valid tanpa markdown.
3. "palette": pilih "sirah_desert", "islamic_emerald", "industrial_tech", atau "modern_editorial".
4. "layout": pilih "hero_pills", "arabia_map", "genealogy_tree", "desert_diorama", "kaaba_build", "accordion", "split_cards", "node_diagram", "lock_key", atau "kitab".
5. "captions": pecah kalimat Voice-Over menjadi frasa pendek setiap 3-4 detik.

Format JSON:
{{
  "palette": "sirah_desert",
  "scenes": [
    {{
      "start": 0.0,
      "badge": "01 • PEMBUKA",
      "bg_mode": "light",
      "layout": "hero_pills",
      "image_query": "arabian desert dunes sunset",
      "title_1": "JUDUL SINGKAT",
      "title_2": "SUBJUDUL",
      "items": [{{"tag": "01", "title": "ISTILAH UTAMA", "body": "Penjelasan ringkas", "color": "primary"}}],
      "captions": [{{"at": 0.0, "text": "Potongan kalimat voice over", "highlight": "kata kunci"}}]
    }}
  ]
}}

NASKAH:
{clean_script}
"""
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={GEMINI_API_KEY}"
    payload = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.3}
    }).encode("utf-8")
    try:
        req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=45) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            cfg = json.loads(data["candidates"][0]["content"]["parts"][0]["text"])
            if "scenes" in cfg and len(cfg["scenes"]) >= 2:
                print(f"Gemini menyusun {len(cfg['scenes'])} adegan bersih (tema: {cfg.get('palette')}).")
                return cfg
    except Exception as e:
        print(f"Fallback parser aktif ({e})")
    return fallback_parse_script(script_text, duration)

def build_html(cfg):
    cfg_json = json.dumps(cfg, ensure_ascii=False)
    html_lines = [
        '<!DOCTYPE html><html><head><meta charset="utf-8"><style>',
        '*{box-sizing:border-box;margin:0;padding:0;font-family:"DejaVu Sans",Arial,sans-serif}',
        'body{width:1080px;height:1920px;overflow:hidden;position:relative;background:var(--bg);color:var(--fg)}',
        '.bg-photo{position:absolute;inset:-40px;background-size:cover;background-position:center;opacity:.22;filter:sepia(.25) contrast(1.08);transition:opacity .3s}',
        '.pattern{position:absolute;inset:0;pointer-events:none;opacity:.18}',
        '.stage{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:84px 56px 330px;z-index:5}',
        '.top-pill{padding:14px 38px;border-radius:999px;font-size:28px;font-weight:900;letter-spacing:1.5px;margin-bottom:26px;background:var(--primary);color:#FFF;border:3px solid var(--gold);box-shadow:0 10px 24px rgba(0,0,0,.18)}',
        '.t1{font-size:76px;font-weight:900;text-align:center;line-height:1.06;letter-spacing:-1px}',
        '.t2{font-size:44px;font-weight:900;text-align:center;line-height:1.15;color:var(--accent);margin-top:8px;margin-bottom:26px}',
        '.canvas{width:100%;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;position:relative}',
        '.k-pill{width:780px;padding:24px 34px;border-radius:26px;font-size:38px;font-weight:900;text-align:center;box-shadow:0 14px 30px rgba(0,0,0,.20);letter-spacing:.8px}',
        '.c-primary{background:var(--primary);color:#FFF;border:4px solid var(--gold)}',
        '.c-accent{background:var(--accent);color:#FFF;border:4px solid #FDE68A}',
        '.c-gold{background:var(--gold);color:#1E1B18;border:4px solid var(--primary)}',
        '.c-red{background:#B91C1C;color:#FFF;border:4px solid #FCA5A5}',
        '.card-box{width:100%;border-radius:30px;padding:30px 34px;box-shadow:0 18px 40px rgba(0,0,0,.22)}',
        '.acc-header{width:100%;padding:20px 28px;border-radius:22px;font-size:32px;font-weight:900;display:flex;align-items:center;gap:18px;box-shadow:0 8px 20px rgba(0,0,0,.15)}',
        '.acc-icon{width:46px;height:46px;border-radius:12px;background:rgba(255,255,255,.22);display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:900;flex-shrink:0}',
        '.acc-body{width:100%;flex:1;border-radius:28px;padding:30px 34px;display:flex;flex-direction:column;justify-content:flex-start;gap:18px;box-shadow:0 18px 38px rgba(0,0,0,.22);position:relative}',
        '.tag-chip{display:inline-block;background:var(--gold);color:#1E1B18;font-size:23px;font-weight:900;padding:6px 18px;border-radius:10px;letter-spacing:1px;margin-bottom:6px}',
        '.item-text{font-size:33px;font-weight:700;line-height:1.35}',
        '.caption-dock{position:absolute;left:52px;right:52px;bottom:68px;background:var(--dock);border:4px solid var(--gold);border-radius:28px;padding:24px 32px;box-shadow:0 20px 45px rgba(0,0,0,.38);min-height:158px;display:flex;align-items:center;justify-content:center;text-align:center;z-index:10}',
        '.cap-text{font-size:38px;font-weight:800;line-height:1.34;color:#FAF6EC}',
        '.hl-gold{color:#FACC15}',
        '.hl-coral{color:#FB923C}',
        '.pbar{position:absolute;left:0;bottom:0;height:14px;background:linear-gradient(90deg,var(--gold),#FACC15);z-index:30}',
        '</style></head><body>',
        '<div id="bgphoto" class="bg-photo"></div>',
        '<svg id="pat" class="pattern" width="1080" height="1920"><defs>',
        '<pattern id="geo" width="120" height="120" patternUnits="userSpaceOnUse">',
        '<g fill="none" stroke="#D4A437" stroke-width="2">',
        '<rect x="18" y="18" width="84" height="84"/><rect x="18" y="18" width="84" height="84" transform="rotate(45 60 60)"/>',
        '</g></pattern></defs><rect width="1080" height="1920" fill="url(#geo)"/></svg>',
        '<div class="stage">',
        '<div id="badge" class="top-pill"></div>',
        '<div id="t1" class="t1"></div>',
        '<div id="t2" class="t2"></div>',
        '<div id="canvas" class="canvas"></div>',
        '</div>',
        '<div class="caption-dock"><div id="cap" class="cap-text"></div></div>',
        '<div id="pbar" class="pbar" style="width:0%"></div>',
        '<script>',
        f'const CFG = {cfg_json};',
        'const PALETTES = {',
        '  sirah_desert:    { lightBg:"#FBF5E8", lightFg:"#3B2314", darkBg:"#2C1810", darkFg:"#FDF6E9", primary:"#7C3A1D", accent:"#D97706", gold:"#EAB308", dock:"#2C1810" },',
        '  islamic_emerald: { lightBg:"#FAF6EC", lightFg:"#0E4D3E", darkBg:"#0E4D3E", darkFg:"#FAF6EC", primary:"#0E4D3E", accent:"#D95338", gold:"#D4A437", dock:"#0E4D3E" },',
        '  industrial_tech: { lightBg:"#F1F5F9", lightFg:"#0F172A", darkBg:"#0F172A", darkFg:"#F8FAFC", primary:"#1E3A8A", accent:"#EA580C", gold:"#F59E0B", dock:"#0F172A" },',
        '  modern_editorial:{ lightBg:"#FAF8F5", lightFg:"#1E293B", darkBg:"#1E293B", darkFg:"#F8FAFC", primary:"#0F766E", accent:"#E11D48", gold:"#F59E0B", dock:"#1E293B" }',
        '};',
        'function spring(x) { if (x<=0) return 0; if (x>=1) return 1; const c1=1.70158, c3=c1+1; return 1 + c3*Math.pow(x-1,3) + c1*Math.pow(x-1,2); }',
        'function formatCaption(text, hl) {',
        '  if (!text) return ""; if (!hl) return text;',
        '  let out = text;',
        '  hl.split("|").map(s=>s.trim()).filter(Boolean).forEach((p, idx) => {',
        '    const cls = idx % 2 === 0 ? "hl-gold" : "hl-coral";',
        '    const esc = p.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&");',
        '    out = out.replace(new RegExp("(" + esc + ")", "gi"), \'<span class="\' + cls + \'">$1</span>\');',
        '  });',
        '  return out;',
        '}',
        'function setFrame(t, duration) {',
        '  document.getElementById("pbar").style.width = Math.min(100, (t / duration) * 100) + "%";',
        '  const scenes = CFG.scenes || [];',
        '  let sIdx = 0;',
        '  for (let i = 0; i < scenes.length; i++) { if (t >= scenes[i].start) sIdx = i; }',
        '  const sc = scenes[sIdx] || {};',
        '  const nextStart = (sIdx + 1 < scenes.length) ? scenes[sIdx + 1].start : duration;',
        '  const sceneDur = Math.max(1, nextStart - sc.start);',
        '  const st = Math.max(0, t - sc.start);',
        '  const pal = PALETTES[CFG.palette] || PALETTES.sirah_desert;',
        '  const isDark = sc.bg_mode === "dark" || sc.bg_mode === "emerald";',
        '  const r = document.documentElement.style;',
        '  r.setProperty("--bg", isDark ? pal.darkBg : pal.lightBg);',
        '  r.setProperty("--fg", isDark ? pal.darkFg : pal.lightFg);',
        '  r.setProperty("--primary", pal.primary);',
        '  r.setProperty("--accent", pal.accent);',
        '  r.setProperty("--gold", pal.gold);',
        '  r.setProperty("--dock", pal.dock);',
        '  const bgEl = document.getElementById("bgphoto");',
        '  if (sc.bg_image) {',
        '    bgEl.style.backgroundImage = "url(\'" + sc.bg_image + "\')";',
        '    const zoom = 1 + Math.min(0.14, (st / sceneDur) * 0.14);',
        '    bgEl.style.transform = "scale(" + zoom + ")";',
        '    bgEl.style.opacity = isDark ? "0.26" : "0.18";',
        '  } else { bgEl.style.backgroundImage = "none"; }',
        '  const shift = (t * 14) % 120;',
        '  document.getElementById("pat").style.transform = "translate(" + (-shift*0.4) + "px," + (-shift*0.4) + "px)";',
        '  const bPop = spring(st / 0.28);',
        '  const badge = document.getElementById("badge");',
        '  badge.style.transform = "scale(" + (0.65 + 0.35 * bPop) + ")";',
        '  badge.textContent = sc.badge || "";',
        '  const tPop = spring((st - 0.06) / 0.30);',
        '  const t1 = document.getElementById("t1"), t2 = document.getElementById("t2");',
        '  t1.style.transform = "translateY(" + ((1 - tPop) * 30) + "px)";',
        '  t1.textContent = sc.title_1 || "";',
        '  t2.textContent = sc.title_2 || "";',
        '  const items = sc.items || [];',
        '  const layout = sc.layout || "hero_pills";',
        '  let html = "";',
        '  if (layout === "hero_pills") {',
        '    items.forEach((it, i) => {',
        '      const delay = 0.25 + i * 0.38;',
        '      const p = spring((st - delay) / 0.34);',
        '      const op = st >= delay ? 1 : 0;',
        '      const col = (it.color === "accent" || it.color === "coral") ? "c-accent" : (it.color === "gold" ? "c-gold" : "c-primary");',
        '      const dir = i % 2 === 0 ? -95 : 95;',
        '      html += \'<div class="k-pill \' + col + \'" style="opacity:\' + op + \';transform:translateX(\' + ((1 - p) * dir) + \'px) scale(\' + (0.78 + 0.22 * p) + \')">\' + (it.title || "") + \'</div>\';',
        '    });',
        '  } else if (layout === "arabia_map") {',
        '    const regions = [',
        '      {name:"HIJAZ", x:185, y:215, r:46, col:"#D97706"},',
        '      {name:"TIHAMAH", x:155, y:325, r:38, col:"#0284C7"},',
        '      {name:"YAMAN (SUBUR)", x:265, y:415, r:56, col:"#10B981"},',
        '      {name:"NEJED", x:325, y:210, r:52, col:"#B45309"},',
        '      {name:"\'ARUDH", x:445, y:265, r:44, col:"#7C3A1D"}',
        '    ];',
        '    html += \'<svg width="680" height="520" viewBox="0 0 640 500"><path d="M120 75 L255 65 L390 125 L545 215 L525 320 L375 455 L215 460 L135 315 L95 165 Z" fill="rgba(217,119,6,0.22)" stroke="#D4A437" stroke-width="8" stroke-linejoin="round"/>\';',
        '    regions.forEach((rg, idx) => {',
        '      const rp = spring((st - idx * 0.45) / 0.35);',
        '      if (st >= idx * 0.45) {',
        '        html += \'<g transform="translate(\' + rg.x + \',\' + rg.y + \') scale(\' + rp + \')"><circle r="\' + rg.r + \'" fill="\' + rg.col + \'" opacity="0.9"/><text y="8" text-anchor="middle" font-size="20" font-weight="900" fill="#FFF">\' + rg.name + \'</text></g>\';',
        '      }',
        '    });',
        '    html += \'</svg><div style="font-size:33px;font-weight:800;text-align:center">\' + (items[0] ? items[0].body : "") + \'</div>\';',
        '  } else if (layout === "genealogy_tree") {',
        '    const branches = items.length ? items : [{title:"ARAB BA\'IDAH",body:"Terdahulu"},{title:"ARAB \'ARIBAH",body:"Qahthaniyah"},{title:"ARAB MUSTA\'RIBAH",body:"Nasab Nabi ﷺ"}];',
        '    html += \'<svg width="760" height="210" viewBox="0 0 760 210"><circle cx="380" cy="36" r="24" fill="#D4A437"/><path d="M380 60 L140 175 M380 60 L380 175 M380 60 L620 175" stroke="#D4A437" stroke-width="8" stroke-linecap="round"/></svg>\';',
        '    branches.slice(0,3).forEach((br, idx) => {',
        '      const bp = spring((st - idx * 0.55) / 0.35);',
        '      if (st >= idx * 0.55) {',
        '        const cls = idx === 2 ? "c-gold" : (idx === 1 ? "c-primary" : "c-accent");',
        '        html += \'<div class="card-box \' + cls + \'" style="padding:22px 28px;transform:scale(\' + (0.8 + 0.2 * bp) + \')"><div style="font-size:34px;font-weight:900">\' + br.title + \'</div><div style="font-size:28px;font-weight:700;margin-top:6px">\' + (br.body || "") + \'</div></div>\';',
        '      }',
        '    });',
        '  } else if (layout === "desert_diorama") {',
        '    const waterH = Math.min(135, Math.max(0, (st - 0.8) * 95));',
        '    const wave = Math.sin(t * 8) * 8;',
        '    const lbl = items[0] ? items[0].title : "LEMBAH MAKKAH & ZAMZAM";',
        '    const sub = items[0] ? items[0].body : "";',
        '    html += \'<svg width="680" height="430" viewBox="0 0 680 430"><polygon points="40,340 190,140 340,340" fill="#92400E"/><polygon points="310,340 480,120 640,340" fill="#78350F"/><path d="M20 340 Q220 300 420 340 T660 335 L660 400 L20 400 Z" fill="#D97706"/><path d="M340 335 Q\' + (310+wave) + \' \' + (335-waterH) + \' 275 \' + (345-waterH*0.7) + \' M340 335 Q\' + (370-wave) + \' \' + (335-waterH) + \' 405 \' + (345-waterH*0.7) + \'" stroke="#38BDF8" stroke-width="14" fill="none" stroke-linecap="round"/><ellipse cx="340" cy="345" rx="\' + (40 + waterH*0.7) + \'" ry="22" fill="#0EA5E9" opacity="0.85"/><text x="340" y="65" text-anchor="middle" font-size="32" font-weight="900" fill="#D4A437">\' + lbl + \'</text></svg><div style="font-size:34px;font-weight:800;text-align:center;line-height:1.35">\' + sub + \'</div>\';',
        '  } else if (layout === "kaaba_build") {',
        '    const rise = spring(st / 0.45);',
        '    const lbl = items[0] ? items[0].title : "AL-BAIT AL-HARAM";',
        '    const sub = items[0] ? items[0].body : "";',
        '    html += \'<div style="transform:scale(\' + (0.75 + 0.25 * rise) + \');text-align:center"><svg width="620" height="420" viewBox="0 0 620 420"><rect x="175" y="75" width="270" height="270" rx="12" fill="#18181B" stroke="#D4A437" stroke-width="8"/><rect x="175" y="135" width="270" height="34" fill="#EAB308"/><rect x="330" y="210" width="54" height="95" rx="4" fill="#D97706" stroke="#FDE047" stroke-width="4"/><text x="310" y="395" text-anchor="middle" font-size="32" font-weight="900" fill="#D4A437">\' + lbl + \'</text></svg><div style="font-size:34px;font-weight:800;margin-top:12px;line-height:1.35">\' + sub + \'</div></div>\';',
        '  } else if (layout === "kitab") {',
        '    const p = spring(st / 0.4);',
        '    const ar = items[0] ? items[0].title : "KITAB RUJUKAN";',
        '    const sub = items[0] ? items[0].body : "";',
        '    html += \'<div style="transform:scale(\' + (0.75 + 0.25 * p) + \');text-align:center"><svg width="640" height="350" viewBox="0 0 640 350"><rect x="40" y="25" width="275" height="295" rx="18" fill="#FAF6EC" stroke="#D4A437" stroke-width="10"/><rect x="325" y="25" width="275" height="295" rx="18" fill="#FFFDF7" stroke="#D4A437" stroke-width="10"/><line x1="320" y1="20" x2="320" y2="330" stroke="#3B2314" stroke-width="8"/><text x="462" y="130" text-anchor="middle" font-size="34" font-weight="900" fill="#3B2314">\' + ar + \'</text><line x1="85" y1="110" x2="265" y2="110" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round"/><line x1="85" y1="160" x2="265" y2="160" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round"/><line x1="370" y1="190" x2="555" y2="190" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round"/></svg><div style="font-size:34px;font-weight:800;margin-top:18px;line-height:1.35">\' + sub + \'</div></div>\';',
        '  } else if (layout === "lock_key") {',
        '    const p = spring(st / 0.38);',
        '    const unlock = Math.min(1, Math.max(0, (st - 0.7) / 0.6));',
        '    const lbl = items[0] ? items[0].title : "INTI RISALAH";',
        '    const sub = items[0] ? items[0].body : "";',
        '    html += \'<div style="transform:scale(\' + (0.75 + 0.25 * p) + \');text-align:center"><svg width="660" height="420" viewBox="0 0 680 440"><path d="M265 185 V125 C265 75,415 75,415 125 V185" fill="none" stroke="#D4A437" stroke-width="24" stroke-linecap="round" transform="translate(0,\' + (-36*unlock) + \')"/><rect x="220" y="180" width="240" height="200" rx="34" fill="#7C3A1D" stroke="#D4A437" stroke-width="12"/><circle cx="340" cy="260" r="24" fill="#D4A437"/><polygon points="328,272 352,272 360,325 320,325" fill="#D4A437"/><text x="340" y="360" text-anchor="middle" font-size="25" font-weight="900" fill="#FAF6EC">\' + lbl + \'</text></svg><div style="font-size:34px;font-weight:800;margin-top:14px;line-height:1.35">\' + sub + \'</div></div>\';',
        '  } else if (layout === "node_diagram") {',
        '    const lineW = Math.min(220, Math.max(0, (st - 0.35) * 280));',
        '    const sub = items[0] ? items[0].body : "";',
        '    html += \'<div style="text-align:center"><svg width="600" height="460" viewBox="0 0 600 460"><circle cx="300" cy="230" r="205" fill="#FFFDF5" stroke="#D4A437" stroke-width="10"/><text x="300" y="115" text-anchor="middle" font-size="31" font-weight="800" fill="#D97706">\' + (items[0] ? items[0].title : "JALUR UTAMA") + \'</text><line x1="190" y1="245" x2="\' + (190+lineW) + \'" y2="245" stroke="#D95338" stroke-width="14" stroke-linecap="round"/><circle cx="190" cy="245" r="52" fill="#7C3A1D"/><text x="190" y="263" text-anchor="middle" font-size="46" font-weight="900" fill="#FFF">A</text><circle cx="410" cy="245" r="52" fill="#D4A437"/><text x="410" y="263" text-anchor="middle" font-size="46" font-weight="900" fill="#1E1B18">B</text></svg><div style="font-size:34px;font-weight:800;margin-top:12px">\' + sub + \'</div></div>\';',
        '  } else if (layout === "split_cards") {',
        '    items.forEach((it, i) => {',
        '      const delay = i * 1.1;',
        '      if (st < delay) return;',
        '      const p = spring((st - delay) / 0.35);',
        '      const bg = (it.color === "accent" || it.color === "coral") ? "c-accent" : (it.color === "gold" ? "c-gold" : (it.color === "red" ? "c-red" : "c-primary"));',
        '      html += \'<div class="card-box \' + bg + \'" style="transform:translateX(\' + ((1 - p) * (i % 2 === 0 ? -110 : 110)) + \'px) scale(\' + (0.85 + 0.15 * p) + \')"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><span style="font-size:38px;font-weight:900">\' + (it.title || "") + \'</span><span style="font-size:44px;font-weight:900">\' + (it.tag || "") + \'</span></div><div class="item-text">\' + (it.body || "") + \'</div></div>\';',
        '    });',
        '  } else if (layout === "accordion") {',
        '    const count = Math.max(1, items.length);',
        '    const perCard = sceneDur / count;',
        '    const activeIdx = Math.min(count - 1, Math.floor(st / perCard));',
        '    const localT = st - activeIdx * perCard;',
        '    items.forEach((it, i) => {',
        '      const bg = (it.color === "accent" || it.color === "coral") ? "c-accent" : (it.color === "gold" ? "c-gold" : "c-primary");',
        '      const badgeSym = it.symbol || it.tag || ("0" + (i + 1));',
        '      if (i < activeIdx) {',
        '        html += \'<div class="acc-header \' + bg + \'"><div class="acc-icon">\' + badgeSym + \'</div><span>\' + (it.title || "") + \'</span></div>\';',
        '      } else if (i === activeIdx) {',
        '        const p = spring(localT / 0.35);',
        '        const rows = it.rows || [{k: "KETERANGAN", v: it.body || ""}];',
        '        html += \'<div class="acc-body \' + bg + \'" style="transform:translateY(\' + ((1 - p) * 50) + \'px)"><div style="display:flex;align-items:center;gap:16px;font-size:36px;font-weight:900;border-bottom:2px solid rgba(255,255,255,.28);padding-bottom:14px"><div class="acc-icon">\' + badgeSym + \'</div><span>\' + (it.title || "") + \'</span></div>\';',
        '        rows.forEach((r, rIdx) => {',
        '          const rDelay = rIdx * (perCard * 0.24);',
        '          if (localT >= rDelay) {',
        '            const rp = spring((localT - rDelay) / 0.3);',
        '            html += \'<div style="transform:translateX(\' + ((1 - rp) * 36) + \'px);opacity:\' + Math.min(1, rp) + \'"><div class="tag-chip">\' + r.k + \'</div><div class="item-text">\' + r.v + \'</div></div>\';',
        '          }',
        '        });',
        '        html += \'</div>\';',
        '      }',
        '    });',
        '  }',
        '  document.getElementById("canvas").innerHTML = html;',
        '  const caps = sc.captions || [];',
        '  let activeCap = caps[0] || {text: sc.title_1 || "", highlight: ""};',
        '  for (let c = 0; c < caps.length; c++) { if (t >= caps[c].at) activeCap = caps[c]; }',
        '  document.getElementById("cap").innerHTML = formatCaption(activeCap.text, activeCap.highlight);',
        '}',
        '</script></body></html>'
    ]
    return "\n".join(html_lines)

async def main():
    if not os.path.exists(AUDIO_FILE):
        raise FileNotFoundError(f"Audio tidak ditemukan: {AUDIO_FILE}")
    if not os.path.exists(SCRIPT_FILE):
        raise FileNotFoundError(f"File naskah/config tidak ditemukan: {SCRIPT_FILE}")

    duration = get_audio_duration(AUDIO_FILE)
    total_frames = int(math.ceil(duration * FPS))

    with open(SCRIPT_FILE, "r", encoding="utf-8") as f:
        raw_content = f.read()

    if SCRIPT_FILE.lower().endswith(".json"):
        cfg = json.loads(raw_content)
    else:
        cfg = generate_config_with_gemini(raw_content, duration)

    os.makedirs("output", exist_ok=True)
    for d in (FRAME_DIR, ASSET_DIR):
        if os.path.exists(d):
            shutil.rmtree(d)
        os.makedirs(d, exist_ok=True)

    for idx, sc in enumerate(cfg.get("scenes", [])):
        if sc.get("image_query") and not sc.get("bg_image"):
            sc["bg_image"] = fetch_pixabay_image(sc["image_query"], idx)

    html_path = "/tmp/scene.html"
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(build_html(cfg))

    print(f"Merender {total_frames} frame ({duration:.2f}s @ {FPS}fps)...")
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        await page.goto(f"file://{html_path}")
        for idx in range(total_frames):
            await page.evaluate(f"setFrame({idx / FPS:.4f}, {duration:.4f})")
            await page.screenshot(path=os.path.join(FRAME_DIR, f"frame_{idx:05d}.png"))
            if idx % 300 == 0:
                print(f"Progress frame: {idx}/{total_frames}")
        await browser.close()

    if os.path.exists(BGM_FILE):
        fade_start = max(0.0, duration - 1.5)
        cmd = [
            "ffmpeg", "-y", "-loglevel", "error",
            "-framerate", str(FPS),
            "-i", os.path.join(FRAME_DIR, "frame_%05d.png"),
            "-i", AUDIO_FILE,
            "-stream_loop", "-1", "-i", BGM_FILE,
            "-filter_complex",
            f"[2:a]volume=0.15,afade=t=out:st={fade_start:.2f}:d=1.5[bgm];[1:a][bgm]amix=inputs=2:duration=first:dropout_transition=2[aout]",
            "-map", "0:v", "-map", "[aout]",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", str(FPS),
            "-c:a", "aac", "-b:a", "192k", "-shortest", OUTPUT_MP4
        ]
    else:
        cmd = [
            "ffmpeg", "-y", "-loglevel", "error",
            "-framerate", str(FPS),
            "-i", os.path.join(FRAME_DIR, "frame_%05d.png"),
            "-i", AUDIO_FILE,
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", str(FPS),
            "-c:a", "aac", "-b:a", "192k", "-shortest", OUTPUT_MP4
        ]

    subprocess.run(cmd, check=True)
    shutil.rmtree(FRAME_DIR)
    print(f"Render selesai: {OUTPUT_MP4}")

if __name__ == "__main__":
    asyncio.run(main())
