import asyncio
import json
import math
import os
import re
import shutil
import subprocess
import urllib.request
from playwright.async_api import async_playwright

AUDIO_FILE = os.environ.get("AUDIO_FILE", "public/tagihan_listrik.wav")
SCRIPT_FILE = os.environ.get("SCRIPT_FILE", "public/motion_config.json")
BGM_FILE = os.environ.get("BGM_FILE", "public/bgm.mp3")
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
OUTPUT_MP4 = "output/reels_immanuel_pro.mp4"
FRAME_DIR = "/tmp/frames_svg_reels"
FPS = 30

VALID_HERO_ICONS = [
    "bill_spike", "unplug", "ac_temp", "led_bulb",
    "checkmark", "warning", "chart_down", "shield", "gear", "book"
]
VALID_CARD_ICONS = ["plug", "ac", "bulb", "check", "shield", "gear", "book"]

def get_audio_duration(path):
    cmd = [
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ]
    return float(subprocess.check_output(cmd).decode("utf-8").strip())

def fallback_parse_script(script_text, duration):
    """Parser cerdas untuk file naskah .md/.txt: mengabaikan metadata & membaca blok SCENE."""
    clean_text = re.sub(r"\*+", "", script_text)
    scene_blocks = re.split(r"(?m)^##\s+", clean_text)

    parsed_scenes = []
    for blk in scene_blocks[1:]:
        lines = [ln.strip() for ln in blk.splitlines() if ln.strip()]
        if not lines:
            continue
        header = re.sub(r"\(.*?\)", "", lines[0]).strip()
        header = re.sub(r"^SCENE\s*\d+\s*:\s*", "", header, flags=re.IGNORECASE).strip()

        bullets = []
        for ln in lines[1:]:
            if any(k in ln.lower() for k in ("visual:", "teks layar", "narasi (voice")):
                continue
            item = re.sub(r"^[#*\->\d.\s]+", "", ln).strip()
            if len(item) > 4:
                bullets.append(item)

        sub = bullets[0] if bullets else header
        words = header.upper().split()
        t1 = " ".join(words[:3]) if words else "POIN MATERI"
        t2 = " ".join(words[3:6]) if len(words) > 3 else "KAJIAN UTAMA"
        parsed_scenes.append((t1[:20], t2[:20], sub[:56]))

    if not parsed_scenes:
        skip_prefixes = ("naskah video", "judul:", "sumber:", "estimasi durasi:", "gaya visual:", "audio:")
        lines = [
            re.sub(r"^[#*\->\d.\s]+", "", ln).strip()
            for ln in clean_text.splitlines()
            if ln.strip() and not ln.strip().lower().startswith(skip_prefixes)
        ]
        for ln in lines[:6]:
            w = ln.upper().split()
            parsed_scenes.append((" ".join(w[:3])[:20], " ".join(w[3:6])[:20] or "POIN PENTING", ln[:56]))

    chunk_count = max(1, len(parsed_scenes))
    step = duration / chunk_count
    themes = ["amber", "blue", "green", "red", "blue", "green"]
    icons = ["book", "gear", "shield", "warning", "chart_down", "checkmark"]

    scenes = []
    for i, (t1, t2, sub) in enumerate(parsed_scenes):
        scenes.append({
            "start": round(i * step, 2),
            "badge": f"0{i+1} • {'PEMBUKA' if i == 0 else ('PENUTUP' if i == chunk_count - 1 else f'BAGIAN #{i}')}",
            "theme": themes[i % len(themes)],
            "title_1": t1,
            "title_2": t2,
            "subtitle": sub,
            "hero_icon": icons[i % len(icons)],
            "hero_label": t1,
            "active_cards": [0, 1, 2] if i == chunk_count - 1 else [i % 3]
        })

    cards = [
        {"icon": "book", "label": f"1. {parsed_scenes[0][0].title()}"},
        {"icon": "gear", "label": f"2. {parsed_scenes[min(1, chunk_count-1)][0].title()}"},
        {"icon": "check", "label": f"3. {parsed_scenes[min(2, chunk_count-1)][0].title()}"}
    ]
    return {
        "pill_text": "RINGKASAN MATERI UTAMA",
        "cta_text": "SIMPAN VIDEO INI",
        "cards": cards,
        "scenes": scenes
    }

def generate_config_with_gemini(script_text, duration):
    """Mengubah naskah bebas (.md/.txt) menjadi JSON adegan terstruktur via Gemini API."""
    if not GEMINI_API_KEY:
        print("GEMINI_API_KEY tidak tersedia, memakai parser otomatis bawaan.")
        return fallback_parse_script(script_text, duration)

    prompt = f"""Ubah naskah video edukasi vertikal (durasi total {duration:.2f} detik) berikut menjadi JSON motion graphic.
Aturan ketat:
1. Keluarkan HANYA objek JSON valid tanpa markdown ```json.
2. Buat 5 sampai 6 adegan berurutan dengan "start" dimulai dari 0.0 hingga sebelum {duration - 2:.1f} detik, proporsional dengan panjang kalimat naskah.
3. "theme" hanya boleh: "red", "amber", "blue", "green".
4. "hero_icon" hanya boleh salah satu dari: {VALID_HERO_ICONS}.
5. "cards" wajib berisi 3 objek ringkasan poin utama dengan "icon" dari: {VALID_CARD_ICONS} dan "label" singkat maks 2 baris (pakai \\n).
6. "title_1" dan "title_2" huruf KAPITAL singkat (maks 18 karakter per baris). "subtitle" kalimat pendek maks 52 karakter.

Format JSON:
{{
  "pill_text": "JUDUL KATEGORI SINGKAT",
  "cta_text": "SIMPAN VIDEO INI",
  "cards": [{{"icon": "book", "label": "1. Poin\\nPertama"}}, {{"icon": "gear", "label": "2. Poin\\nKedua"}}, {{"icon": "check", "label": "3. Poin\\nKetiga"}}],
  "scenes": [
    {{
      "start": 0.0,
      "badge": "01 • PERHATIAN!",
      "theme": "red",
      "title_1": "BARIS ATAS",
      "title_2": "BARIS BAWAH",
      "subtitle": "Penjelasan singkat satu kalimat",
      "hero_icon": "warning",
      "hero_label": "LABEL IKON",
      "active_cards": []
    }}
  ]
}}

NASKAH:
{script_text}
"""
    url = f"[https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=](https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=){GEMINI_API_KEY}"
    payload = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.3}
    }).encode("utf-8")

    try:
        req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
            cfg = json.loads(raw_text)
            if "scenes" in cfg and len(cfg["scenes"]) >= 2:
                print(f"Berhasil menyusun {len(cfg['scenes'])} adegan dari naskah via Gemini.")
                return cfg
    except Exception as e:
        print(f"Gagal memanggil Gemini API ({e}), beralih ke parser otomatis bawaan.")

    return fallback_parse_script(script_text, duration)

def build_html(cfg):
    cfg_json = json.dumps(cfg, ensure_ascii=False)
    html_lines = [
        '<!DOCTYPE html><html><head><meta charset="utf-8"><style>',
        '*{box-sizing:border-box;margin:0;padding:0;font-family:"DejaVu Sans",Arial,sans-serif}',
        'body{width:1080px;height:1920px;overflow:hidden;background:radial-gradient(circle at 50% 28%,#162B45 0%,#0B1524 65%,#070E18 100%);color:#FFF;position:relative}',
        '.circuit{position:absolute;inset:0;opacity:.22;pointer-events:none}',
        '.stage{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:95px 65px 80px}',
        '.badge{background:linear-gradient(135deg,#EF4444,#DC2626);border:3px solid rgba(255,255,255,.45);box-shadow:0 0 35px rgba(239,68,68,.55);padding:16px 46px;border-radius:999px;font-size:36px;font-weight:800;letter-spacing:2px;margin-bottom:40px}',
        '.hero{width:820px;height:540px;display:flex;align-items:center;justify-content:center;margin-bottom:32px;will-change:transform,opacity}',
        '.t1{font-size:80px;font-weight:900;text-align:center;line-height:1.08;text-shadow:0 8px 24px rgba(0,0,0,.6)}',
        '.t2{font-size:84px;font-weight:900;text-align:center;line-height:1.08;background:linear-gradient(180deg,#FCA5A5 0%,#EF4444 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:32px}',
        '.pill{background:linear-gradient(180deg,#FDE047 0%,#F59E0B 100%);color:#0F172A;font-size:34px;font-weight:900;padding:18px 46px;border-radius:999px;box-shadow:0 10px 30px rgba(245,158,11,.35);margin-bottom:22px}',
        '.sub{font-size:38px;color:#CBD5E1;font-weight:500;text-align:center;margin-bottom:46px;min-height:52px}',
        '.row{display:flex;gap:24px;width:100%;justify-content:space-between;margin-bottom:46px}',
        '.card{flex:1;height:295px;background:linear-gradient(180deg,rgba(51,75,105,.45) 0%,rgba(20,35,56,.75) 100%);border:2.5px solid rgba(148,163,184,.35);border-radius:28px;padding:24px 14px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;box-shadow:0 15px 35px rgba(0,0,0,.4)}',
        '.card.active{border-color:#38BDF8;background:linear-gradient(180deg,rgba(14,165,233,.34) 0%,rgba(15,35,60,.90) 100%);box-shadow:0 0 42px rgba(56,189,248,.48)}',
        '.clabel{font-size:25px;font-weight:700;text-align:center;line-height:1.25;color:#F8FAFC;white-space:pre-line}',
        '.pwrap{width:92%;height:26px;border-radius:999px;background:rgba(15,23,42,.85);border:2px solid rgba(148,163,184,.4);padding:4px;margin-bottom:36px}',
        '.pfill{height:100%;border-radius:999px;background:linear-gradient(90deg,#10B981,#34D399);box-shadow:0 0 20px rgba(16,185,129,.7)}',
        '.cta{background:linear-gradient(180deg,#FBBF24 0%,#D97706 100%);color:#0F172A;font-size:34px;font-weight:900;padding:20px 56px;border-radius:999px;display:flex;align-items:center;gap:16px;box-shadow:0 12px 30px rgba(245,158,11,.4)}',
        '</style></head><body>',
        '<svg class="circuit" viewBox="0 0 1080 1920"><g stroke="#38BDF8" stroke-width="3" fill="none">',
        '<path d="M0 320 H220 L280 380 H420"/><circle cx="425" cy="380" r="7"/>',
        '<path d="M1080 280 H850 L790 340 H660"/><circle cx="655" cy="340" r="7"/>',
        '<path d="M0 640 H180 L230 590 H350"/><circle cx="355" cy="590" r="7"/>',
        '<path d="M1080 680 H880 L820 620 H710"/><circle cx="705" cy="620" r="7"/>',
        '</g></svg>',
        '<div class="stage">',
        '<div id="badge" class="badge"></div>',
        '<div id="hero" class="hero"></div>',
        '<div id="t1" class="t1"></div>',
        '<div id="t2" class="t2"></div>',
        '<div id="pill" class="pill"></div>',
        '<div id="sub" class="sub"></div>',
        '<div id="row" class="row"></div>',
        '<div class="pwrap"><div id="prog" class="pfill" style="width:10%"></div></div>',
        '<div id="cta" class="cta"><span>🔖</span><span id="ctatext"></span></div>',
        '</div><script>',
        f'const CFG = {cfg_json};',
        'const THEMES = {',
        '  red:   { badge: "linear-gradient(135deg,#EF4444,#DC2626)", text: "linear-gradient(180deg,#FCA5A5 0%,#EF4444 100%)" },',
        '  amber: { badge: "linear-gradient(135deg,#F59E0B,#D97706)", text: "linear-gradient(180deg,#FDE68A 0%,#F59E0B 100%)" },',
        '  blue:  { badge: "linear-gradient(135deg,#0284C7,#0369A1)", text: "linear-gradient(180deg,#7DD3FC 0%,#0EA5E9 100%)" },',
        '  green: { badge: "linear-gradient(135deg,#10B981,#059669)", text: "linear-gradient(180deg,#6EE7B7 0%,#10B981 100%)" }',
        '};',
        'const CARD_ICONS = {',
        '  plug: \'<svg width="110" height="110" viewBox="0 0 100 100"><rect x="34" y="34" width="32" height="34" rx="8" fill="#94A3B8" stroke="#E2E8F0" stroke-width="3"/><rect x="40" y="18" width="6" height="16" rx="2" fill="#CBD5E1"/><rect x="54" y="18" width="6" height="16" rx="2" fill="#CBD5E1"/><path d="M50 68 C50 85,25 82,25 94" stroke="#64748B" stroke-width="6" fill="none" stroke-linecap="round"/></svg>\',',
        '  ac: \'<svg width="110" height="110" viewBox="0 0 100 100"><rect x="12" y="24" width="76" height="40" rx="10" fill="#E2E8F0" stroke="#38BDF8" stroke-width="3"/><rect x="20" y="52" width="60" height="6" rx="3" fill="#0284C7"/><text x="64" y="42" font-size="14" font-weight="bold" fill="#0F172A">24°C</text><path d="M32 72 Q28 80 32 88 M50 72 Q46 80 50 88 M68 72 Q64 80 68 88" stroke="#38BDF8" stroke-width="4" fill="none" stroke-linecap="round"/></svg>\',',
        '  bulb: \'<svg width="110" height="110" viewBox="0 0 100 100"><circle cx="50" cy="42" r="24" fill="#FDE047" stroke="#FEF08A" stroke-width="3"/><rect x="40" y="64" width="20" height="14" rx="4" fill="#94A3B8"/><path d="M50 8 V14 M18 42 H24 M76 42 H82 M27 19 L32 24 M73 19 L68 24" stroke="#FACC15" stroke-width="4" stroke-linecap="round"/></svg>\',',
        '  check: \'<svg width="110" height="110" viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="rgba(16,185,129,0.22)" stroke="#10B981" stroke-width="5"/><path d="M33 51 L45 63 L68 38" stroke="#34D399" stroke-width="8" fill="none" stroke-linecap="round"/></svg>\',',
        '  shield: \'<svg width="110" height="110" viewBox="0 0 100 100"><path d="M50 14 L80 26 V50 C80 70 66 82 50 88 C34 82 20 70 20 50 V26 Z" fill="#0284C7" stroke="#7DD3FC" stroke-width="4"/><path d="M37 50 L46 59 L64 40" stroke="#FFF" stroke-width="7" fill="none" stroke-linecap="round"/></svg>\',',
        '  gear: \'<svg width="110" height="110" viewBox="0 0 100 100"><circle cx="50" cy="50" r="22" fill="none" stroke="#FBBF24" stroke-width="12" stroke-dasharray="10 7"/><circle cx="50" cy="50" r="10" fill="#0F172A"/></svg>\',',
        '  book: \'<svg width="110" height="110" viewBox="0 0 100 100"><rect x="20" y="20" width="60" height="62" rx="8" fill="#38BDF8" stroke="#E0F2FE" stroke-width="3"/><line x1="34" y1="38" x2="66" y2="38" stroke="#0F172A" stroke-width="5" stroke-linecap="round"/><line x1="34" y1="52" x2="66" y2="52" stroke="#0F172A" stroke-width="5" stroke-linecap="round"/><line x1="34" y1="66" x2="54" y2="66" stroke="#0F172A" stroke-width="5" stroke-linecap="round"/></svg>\'',
        '};',
        'document.getElementById("pill").textContent = CFG.pill_text || "";',
        'document.getElementById("ctatext").textContent = CFG.cta_text || "SIMPAN VIDEO INI";',
        'const rowEl = document.getElementById("row");',
        '(CFG.cards || []).forEach((c, i) => {',
        '  const d = document.createElement("div"); d.id = "card_" + i; d.className = "card";',
        '  d.innerHTML = (CARD_ICONS[c.icon] || CARD_ICONS.check) + \'<div class="clabel">\' + c.label + \'</div>\';',
        '  rowEl.appendChild(d);',
        '});',
        'function easeOutBack(x) { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }',
        'function renderHero(type, label, t, st) {',
        '  const lbl = label || "";',
        '  if (type === "bill_spike") {',
        '    const bounce = Math.sin(t * 4.5) * 7, bs = Math.min(1, st / 0.9);',
        '    return \'<svg width="700" height="510" viewBox="0 0 680 500" style="transform:translateY(\' + bounce + \'px)"><rect x="210" y="35" width="260" height="410" rx="28" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="6"/><path d="M255 205 L320 150 L370 180 L435 105" stroke="#EF4444" stroke-width="14" fill="none" stroke-linecap="round"/><polygon points="445,95 415,102 438,125" fill="#EF4444"/><rect x="255" y="\' + (305-65*bs) + \'" width="32" height="\' + (65*bs) + \'" rx="6" fill="#F59E0B"/><rect x="305" y="\' + (305-110*bs) + \'" width="32" height="\' + (110*bs) + \'" rx="6" fill="#F97316"/><rect x="355" y="\' + (305-90*bs) + \'" width="32" height="\' + (90*bs) + \'" rx="6" fill="#F97316"/><rect x="405" y="\' + (305-175*bs) + \'" width="32" height="\' + (175*bs) + \'" rx="6" fill="#EF4444"/><text x="340" y="385" text-anchor="middle" font-size="34" font-weight="900" fill="#EF4444">\' + lbl + \'</text></svg>\';',
        '  }',
        '  if (type === "unplug") {',
        '    const pull = Math.min(105, Math.max(0, (st - 0.6) * 95)), col = pull > 55 ? "#10B981" : "#EF4444";',
        '    return \'<svg width="700" height="510" viewBox="0 0 680 500"><rect x="130" y="120" width="210" height="240" rx="34" fill="#F8FAFC" stroke="#38BDF8" stroke-width="6"/><circle cx="205" cy="240" r="18" fill="#0F172A"/><circle cx="265" cy="240" r="18" fill="#0F172A"/><g transform="translate(\' + pull + \',0)"><rect x="310" y="218" width="55" height="14" rx="4" fill="#CBD5E1"/><rect x="310" y="248" width="55" height="14" rx="4" fill="#CBD5E1"/><rect x="360" y="185" width="110" height="110" rx="22" fill="\' + col + \'"/><path d="M470 240 H590" stroke="\' + col + \'" stroke-width="18" stroke-linecap="round"/></g><text x="340" y="430" text-anchor="middle" font-size="30" font-weight="800" fill="\' + col + \'">\' + lbl + \'</text></svg>\';',
        '  }',
        '  if (type === "ac_temp") {',
        '    const temp = Math.round(30 - Math.min(1, st / 1.2) * 6), wave = Math.sin(t * 6) * 8;',
        '    return \'<svg width="700" height="510" viewBox="0 0 680 500"><circle cx="340" cy="245" r="195" fill="#0F172A" stroke="#38BDF8" stroke-width="16"/><text x="340" y="270" text-anchor="middle" font-size="118" font-weight="900" fill="#FFFFFF">\' + temp + \'°C</text><text x="340" y="335" text-anchor="middle" font-size="28" font-weight="800" fill="#38BDF8">\' + lbl + \'</text><path d="M110 \' + (210+wave) + \' Q130 \' + (190+wave) + \' 150 \' + (210+wave) + \' M530 \' + (260-wave) + \' Q550 \' + (240-wave) + \' 570 \' + (260-wave) + \'" stroke="#38BDF8" stroke-width="8" fill="none" stroke-linecap="round"/></svg>\';',
        '  }',
        '  if (type === "led_bulb") {',
        '    const glow = Math.min(1, st / 0.7), fillC = glow > 0.35 ? "#FEF08A" : "#F59E0B";',
        '    return \'<svg width="700" height="510" viewBox="0 0 680 500"><circle cx="340" cy="215" r="\' + (195*glow) + \'" fill="rgba(250,204,21,0.24)"/><circle cx="340" cy="215" r="118" fill="\' + fillC + \'" stroke="#FACC15" stroke-width="8"/><rect x="285" y="318" width="110" height="65" rx="14" fill="#94A3B8"/><text x="340" y="228" text-anchor="middle" font-size="44" font-weight="900" fill="#0F172A">\' + lbl + \'</text></svg>\';',
        '  }',
        '  if (type === "warning") {',
        '    const pulse = 1 + 0.04 * Math.sin(t * 6);',
        '    return \'<svg width="700" height="510" viewBox="0 0 680 500" style="transform:scale(\' + pulse + \')"><polygon points="340,65 535,400 145,400" fill="rgba(239,68,68,0.2)" stroke="#EF4444" stroke-width="16" stroke-linejoin="round"/><text x="340" y="335" text-anchor="middle" font-size="170" font-weight="900" fill="#FACC15">!</text><text x="340" y="465" text-anchor="middle" font-size="32" font-weight="800" fill="#FCA5A5">\' + lbl + \'</text></svg>\';',
        '  }',
        '  if (type === "chart_down") {',
        '    return \'<svg width="700" height="510" viewBox="0 0 680 500"><rect x="150" y="70" width="380" height="320" rx="28" fill="#0F172A" stroke="#10B981" stroke-width="10"/><path d="M210 150 L290 210 L350 185 L465 305" stroke="#34D399" stroke-width="16" fill="none" stroke-linecap="round"/><polygon points="480,320 440,315 470,280" fill="#34D399"/><text x="340" y="455" text-anchor="middle" font-size="32" font-weight="900" fill="#6EE7B7">\' + lbl + \'</text></svg>\';',
        '  }',
        '  if (type === "shield") {',
        '    return \'<svg width="700" height="510" viewBox="0 0 680 500"><path d="M340 55 L500 120 V245 C500 345 430 410 340 445 C250 410 180 345 180 245 V120 Z" fill="rgba(14,165,233,0.22)" stroke="#38BDF8" stroke-width="14"/><path d="M270 250 L318 298 L415 195" stroke="#7DD3FC" stroke-width="22" fill="none" stroke-linecap="round"/><text x="340" y="485" text-anchor="middle" font-size="30" font-weight="800" fill="#BAE6FD">\' + lbl + \'</text></svg>\';',
        '  }',
        '  if (type === "gear") {',
        '    const rot = (t * 45) % 360;',
        '    return \'<svg width="700" height="510" viewBox="0 0 680 500"><g transform="rotate(\' + rot + \' 340 235)"><circle cx="340" cy="235" r="115" fill="none" stroke="#FBBF24" stroke-width="58" stroke-dasharray="48 32"/><circle cx="340" cy="235" r="55" fill="#0F172A" stroke="#FDE047" stroke-width="12"/></g><text x="340" y="455" text-anchor="middle" font-size="32" font-weight="900" fill="#FDE047">\' + lbl + \'</text></svg>\';',
        '  }',
        '  if (type === "book") {',
        '    return \'<svg width="700" height="510" viewBox="0 0 680 500"><rect x="190" y="65" width="300" height="340" rx="26" fill="#0284C7" stroke="#7DD3FC" stroke-width="12"/><line x1="255" y1="150" x2="425" y2="150" stroke="#FFF" stroke-width="18" stroke-linecap="round"/><line x1="255" y1="215" x2="425" y2="215" stroke="#BAE6FD" stroke-width="16" stroke-linecap="round"/><line x1="255" y1="280" x2="365" y2="280" stroke="#BAE6FD" stroke-width="16" stroke-linecap="round"/><text x="340" y="470" text-anchor="middle" font-size="32" font-weight="900" fill="#7DD3FC">\' + lbl + \'</text></svg>\';',
        '  }',
        '  return \'<svg width="700" height="510" viewBox="0 0 680 500"><circle cx="340" cy="240" r="180" fill="rgba(16,185,129,0.18)" stroke="#10B981" stroke-width="14"/><path d="M260 245 L315 300 L425 180" stroke="#34D399" stroke-width="24" fill="none" stroke-linecap="round"/><text x="340" y="470" text-anchor="middle" font-size="32" font-weight="900" fill="#6EE7B7">\' + lbl + \'</text></svg>\';',
        '}',
        'function setFrame(t, duration) {',
        '  document.getElementById("prog").style.width = Math.min(100, Math.max(2, (t / duration) * 100)) + "%";',
        '  const scenes = CFG.scenes || [];',
        '  let idx = 0;',
        '  for (let i = 0; i < scenes.length; i++) { if (t >= scenes[i].start) idx = i; }',
        '  const sc = scenes[idx] || {};',
        '  const st = Math.max(0, t - (sc.start || 0));',
        '  const th = THEMES[sc.theme] || THEMES.blue;',
        '  const badge = document.getElementById("badge"), hero = document.getElementById("hero");',
        '  const t1 = document.getElementById("t1"), t2 = document.getElementById("t2"), sub = document.getElementById("sub");',
        '  badge.textContent = sc.badge || "";',
        '  badge.style.background = th.badge;',
        '  t1.textContent = sc.title_1 || "";',
        '  t2.textContent = sc.title_2 || "";',
        '  t2.style.background = th.text;',
        '  t2.style.webkitBackgroundClip = "text";',
        '  t2.style.webkitTextFillColor = "transparent";',
        '  sub.textContent = sc.subtitle || "";',
        '  const pop = easeOutBack(Math.min(1, st / 0.35));',
        '  hero.style.transform = "scale(" + (0.82 + 0.18 * pop) + ")";',
        '  hero.style.opacity = Math.min(1, st / 0.22);',
        '  hero.innerHTML = renderHero(sc.hero_icon, sc.hero_label, t, st);',
        '  const activeSet = new Set(sc.active_cards || []);',
        '  (CFG.cards || []).forEach((_, i) => {',
        '    const el = document.getElementById("card_" + i);',
        '    if (activeSet.has(i)) { el.classList.add("active"); el.style.transform = "scale(1.06)"; }',
        '    else { el.classList.remove("active"); el.style.transform = "scale(1)"; }',
        '  });',
        '  if (idx === scenes.length - 1) {',
        '    document.getElementById("cta").style.transform = "scale(" + (1 + 0.05 * Math.sin(t * 7)) + ")";',
        '  }',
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
    if os.path.exists(FRAME_DIR):
        shutil.rmtree(FRAME_DIR)
    os.makedirs(FRAME_DIR, exist_ok=True)

    html_path = "/tmp/scene.html"
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(build_html(cfg))

    print(f"Merender {total_frames} frame ({duration:.2f}s @ {FPS}fps) dari {SCRIPT_FILE}...")
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        await page.goto(f"file://{html_path}")
        for idx in range(total_frames):
            await page.evaluate(f"setFrame({idx / FPS:.4f}, {duration:.4f})")
            await page.screenshot(path=os.path.join(FRAME_DIR, f"frame_{idx:05d}.png"))
            if idx % 150 == 0:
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
