import asyncio
import json
import math
import os
import re
import shutil
import subprocess
import urllib.request
from playwright.async_api import async_playwright

AUDIO_FILE = os.environ.get("AUDIO_FILE", "public/hukum_aqli.mp3")
SCRIPT_FILE = os.environ.get("SCRIPT_FILE", "public/dars2.json")
BGM_FILE = os.environ.get("BGM_FILE", "public/bgm.mp3")
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
OUTPUT_MP4 = "output/reels_immanuel_pro.mp4"
FRAME_DIR = "/tmp/frames_svg_reels"
FPS = 30

def get_audio_duration(path):
    cmd = [
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ]
    return float(subprocess.check_output(cmd).decode("utf-8").strip())

def fallback_parse_script(script_text, duration):
    """Parser cerdas untuk file naskah .md/.txt jika tanpa JSON."""
    clean_text = re.sub(r"\*+", "", script_text)
    scene_blocks = re.split(r"(?m)^##\s+", clean_text)
    parsed = []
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
        words = header.upper().split()
        t1 = " ".join(words[:3])[:22] or "POIN MATERI"
        t2 = " ".join(words[3:6])[:24] or "KAJIAN UTAMA"
        parsed.append((t1, t2, bullets[:4] or [header]))

    if not parsed:
        parsed = [("KAJIAN UTAMA", "RINGKASAN MATERI", ["Simak penjelasan lengkap berikut ini."])]

    step = duration / len(parsed)
    scenes = []
    for i, (t1, t2, items) in enumerate(parsed):
        scenes.append({
            "start": round(i * step, 2),
            "badge": f"{i+1} • BAGIAN {i+1}",
            "bg_mode": "emerald" if i % 3 == 1 else "cream",
            "layout": "hero_pills" if i == 0 else ("accordion" if len(items) >= 3 else "split_cards"),
            "title_1": t1,
            "title_2": t2,
            "items": [
                {"tag": f"POIN {j+1}", "title": it[:36], "body": it, "color": ["emerald", "coral", "gold"][j % 3]}
                for j, it in enumerate(items)
            ],
            "captions": [{"at": round(i * step, 2), "text": items[0], "highlight": t1.split()[0]}]
        })
    return {"scenes": scenes}

def generate_config_with_gemini(script_text, duration):
    if not GEMINI_API_KEY:
        return fallback_parse_script(script_text, duration)

    prompt = f"""Ubah naskah video edukasi vertikal (durasi {duration:.2f} detik) berikut menjadi JSON motion graphic agresif bergaya kinetic typography & accordion cards.
Keluarkan HANYA JSON valid tanpa markdown.
Gunakan variasi "layout": "hero_pills", "kitab", "lock_key", "arabic_card", "node_diagram", "split_cards", "accordion", "nested_circle", "vessels", "ibrahim_fire".
Gunakan "bg_mode": "cream" atau "emerald". Pecah "captions" menjadi frasa pendek setiap 2.5 - 3.5 detik.
Struktur JSON:
{{
  "scenes": [
    {{
      "start": 0.0,
      "badge": "1 • PEMBUKA",
      "bg_mode": "cream",
      "layout": "hero_pills",
      "title_1": "JUDUL UTAMA",
      "title_2": "SUBJUDUL EMAS",
      "items": [
        {{"tag": "POIN 1", "title": "WAJIB", "body": "Penjelasan singkat", "color": "emerald"}}
      ],
      "captions": [
        {{"at": 0.0, "text": "Kalimat narasi singkat di layar bawah", "highlight": "kata penting"}}
      ]
    }}
  ]
}}
NASKAH:
{script_text}
"""
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={GEMINI_API_KEY}"
    payload = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.3}
    }).encode("utf-8")
    try:
        req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            cfg = json.loads(data["candidates"][0]["content"]["parts"][0]["text"])
            if "scenes" in cfg and len(cfg["scenes"]) >= 2:
                return cfg
    except Exception as e:
        print(f"Fallback parser aktif ({e})")
    return fallback_parse_script(script_text, duration)

def build_html(cfg):
    cfg_json = json.dumps(cfg, ensure_ascii=False)
    html_lines = [
        '<!DOCTYPE html><html><head><meta charset="utf-8"><style>',
        '*{box-sizing:border-box;margin:0;padding:0;font-family:"DejaVu Sans",Arial,sans-serif}',
        'body{width:1080px;height:1920px;overflow:hidden;position:relative}',
        'body.cream{background:#FAF6EC;color:#0E4D3E}',
        'body.emerald{background:#0E4D3E;color:#FAF6EC}',
        '.pattern{position:absolute;inset:0;pointer-events:none;opacity:.24}',
        '.stage{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:86px 56px 330px}',
        '.top-pill{padding:14px 38px;border-radius:999px;font-size:29px;font-weight:900;letter-spacing:1.5px;margin-bottom:28px;box-shadow:0 10px 24px rgba(0,0,0,.15)}',
        'body.cream .top-pill{background:#0E4D3E;color:#FAF6EC;border:3px solid #D4A437}',
        'body.emerald .top-pill{background:#D4A437;color:#0E4D3E;border:3px solid #FAF6EC}',
        '.t1{font-size:80px;font-weight:900;text-align:center;line-height:1.05;letter-spacing:-1px}',
        '.t2{font-size:50px;font-weight:900;text-align:center;line-height:1.15;color:#D4A437;margin-top:8px;margin-bottom:28px}',
        '.canvas{width:100%;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;position:relative}',
        '.k-pill{width:760px;padding:24px 34px;border-radius:26px;font-size:42px;font-weight:900;text-align:center;box-shadow:0 14px 30px rgba(0,0,0,.18);letter-spacing:1px}',
        '.bg-emerald{background:#0E4D3E;color:#FAF6EC;border:4px solid #D4A437}',
        '.bg-coral{background:#D95338;color:#FFFFFF;border:4px solid #FDE68A}',
        '.bg-gold{background:#D4A437;color:#0E4D3E;border:4px solid #0E4D3E}',
        '.bg-red{background:#B91C1C;color:#FFFFFF;border:4px solid #FCA5A5}',
        '.bg-cream-card{background:#FAF6EC;color:#0E4D3E;border:4px solid #D4A437}',
        '.card-box{width:100%;border-radius:30px;padding:30px 34px;box-shadow:0 18px 40px rgba(0,0,0,.20)}',
        '.mini-grid{display:flex;flex-direction:column;gap:14px;margin-top:18px}',
        '.mini-chip{background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.32);border-radius:18px;padding:14px 20px;display:flex;align-items:center;gap:16px;font-size:31px;font-weight:800}',
        '.acc-header{width:100%;padding:20px 28px;border-radius:22px;font-size:33px;font-weight:900;display:flex;align-items:center;gap:18px;box-shadow:0 8px 20px rgba(0,0,0,.14)}',
        '.acc-icon{width:46px;height:46px;border-radius:12px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:900;flex-shrink:0}',
        '.acc-body{width:100%;flex:1;border-radius:28px;padding:30px 34px;display:flex;flex-direction:column;justify-content:flex-start;gap:18px;box-shadow:0 18px 38px rgba(0,0,0,.20);position:relative}',
        '.tag-chip{display:inline-block;background:#D4A437;color:#0E4D3E;font-size:24px;font-weight:900;padding:7px 20px;border-radius:10px;letter-spacing:1px;margin-bottom:6px}',
        '.bg-gold .tag-chip{background:#0E4D3E;color:#FAF6EC}',
        '.item-text{font-size:34px;font-weight:700;line-height:1.35}',
        '.stamp{position:absolute;right:34px;bottom:28px;border:6px solid #EF4444;color:#EF4444;background:rgba(255,255,255,.92);padding:10px 26px;border-radius:16px;font-size:40px;font-weight:900;letter-spacing:3px;box-shadow:0 10px 25px rgba(0,0,0,.28)}',
        '.caption-dock{position:absolute;left:52px;right:52px;bottom:70px;background:#0E4D3E;border:4px solid #D4A437;border-radius:28px;padding:24px 32px;box-shadow:0 20px 45px rgba(0,0,0,.35);min-height:158px;display:flex;align-items:center;justify-content:center;text-align:center}',
        '.cap-text{font-size:39px;font-weight:800;line-height:1.34;color:#FAF6EC}',
        '.hl-gold{color:#FACC15}',
        '.hl-coral{color:#FB7185}',
        '.shutter{position:absolute;inset:0;background:#D4A437;pointer-events:none;z-index:20;transform:translateY(-100%)}',
        '.pbar{position:absolute;left:0;bottom:0;height:14px;background:linear-gradient(90deg,#D4A437,#FACC15);z-index:30}',
        '</style></head><body class="cream">',
        '<svg id="pat" class="pattern" width="1080" height="1920"><defs>',
        '<pattern id="islamic" width="120" height="120" patternUnits="userSpaceOnUse">',
        '<g fill="none" stroke="#D4A437" stroke-width="2">',
        '<rect x="18" y="18" width="84" height="84"/>',
        '<rect x="18" y="18" width="84" height="84" transform="rotate(45 60 60)"/>',
        '<circle cx="60" cy="60" r="18"/>',
        '</g></pattern></defs><rect width="1080" height="1920" fill="url(#islamic)"/></svg>',
        '<div id="shutter" class="shutter"></div>',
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
        'function spring(x) {',
        '  if (x <= 0) return 0; if (x >= 1) return 1;',
        '  const c1 = 1.70158, c3 = c1 + 1;',
        '  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);',
        '}',
        'function formatCaption(text, hl) {',
        '  if (!text) return "";',
        '  if (!hl) return text;',
        '  const parts = hl.split("|").map(s => s.trim()).filter(Boolean);',
        '  let out = text;',
        '  parts.forEach((p, idx) => {',
        '    const cls = idx % 2 === 0 ? "hl-gold" : "hl-coral";',
        '    const esc = p.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&");',
        '    out = out.replace(new RegExp("(" + esc + ")", "gi"), \'<span class="\' + cls + \'">$1</span>\');',
        '  });',
        '  return out;',
        '}',
        'function miniSvg(icon) {',
        '  if (icon === "fire") return \'<svg width="42" height="42" viewBox="0 0 40 40"><path d="M20 4 C26 13,32 18,30 27 C28 34,12 34,10 27 C8 20,14 15,16 12 C16 17,20 18,20 4 Z" fill="#FACC15"/></svg>\';',
        '  if (icon === "mosque") return \'<svg width="42" height="42" viewBox="0 0 40 40"><path d="M10 22 C10 13,30 13,30 22 Z" fill="#FDE68A"/><rect x="8" y="22" width="24" height="12" rx="2" fill="#FAF6EC"/></svg>\';',
        '  if (icon === "ban") return \'<svg width="42" height="42" viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="none" stroke="#FDE68A" stroke-width="4"/><line x1="10" y1="10" x2="30" y2="30" stroke="#FDE68A" stroke-width="4"/></svg>\';',
        '  return \'<svg width="42" height="42" viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#FACC15"/></svg>\';',
        '}',
        'function setFrame(t, duration) {',
        '  document.getElementById("pbar").style.width = Math.min(100, (t / duration) * 100) + "%";',
        '  const scenes = CFG.scenes || [];',
        '  let sIdx = 0;',
        '  for (let i = 0; i < scenes.length; i++) { if (t >= scenes[i].start) sIdx = i; }',
        '  const sc = scenes[sIdx] || {};',
        '  const prevSc = sIdx > 0 ? scenes[sIdx - 1] : null;',
        '  const nextStart = (sIdx + 1 < scenes.length) ? scenes[sIdx + 1].start : duration;',
        '  const sceneDur = Math.max(1, nextStart - sc.start);',
        '  const st = Math.max(0, t - sc.start);',
        '  const shutterEl = document.getElementById("shutter");',
        '  if (prevSc && prevSc.bg_mode !== sc.bg_mode && st < 0.36) {',
        '    const prog = st / 0.36;',
        '    const yPct = prog < 0.5 ? (-100 + prog * 200) : ((prog - 0.5) * 200);',
        '    shutterEl.style.transform = "translateY(" + yPct + "%)";',
        '  } else {',
        '    shutterEl.style.transform = "translateY(-100%)";',
        '  }',
        '  document.body.className = sc.bg_mode || "cream";',
        '  const shift = (t * 14) % 120;',
        '  document.getElementById("pat").style.transform = "translate(" + (-shift * 0.4) + "px," + (-shift * 0.4) + "px)";',
        '  const badge = document.getElementById("badge");',
        '  const t1 = document.getElementById("t1");',
        '  const t2 = document.getElementById("t2");',
        '  const canvas = document.getElementById("canvas");',
        '  const bPop = spring(st / 0.28);',
        '  badge.style.transform = "scale(" + (0.6 + 0.4 * bPop) + ")";',
        '  badge.textContent = sc.badge || "";',
        '  const tPop = spring((st - 0.06) / 0.30);',
        '  t1.style.transform = "translateY(" + ((1 - tPop) * 32) + "px) scale(" + (0.88 + 0.12 * tPop) + ")";',
        '  t1.style.opacity = Math.min(1, st / 0.18);',
        '  t1.textContent = sc.title_1 || "";',
        '  t2.textContent = sc.title_2 || "";',
        '  t2.style.display = sc.title_2 ? "block" : "none";',
        '  const items = sc.items || [];',
        '  const layout = sc.layout || "hero_pills";',
        '  let html = "";',
        '  if (layout === "hero_pills") {',
        '    items.forEach((it, i) => {',
        '      const delay = 0.25 + i * 0.40;',
        '      const p = spring((st - delay) / 0.34);',
        '      const op = st >= delay ? 1 : 0;',
        '      const col = it.color === "coral" ? "bg-coral" : (it.color === "gold" ? "bg-gold" : "bg-emerald");',
        '      const dir = i % 2 === 0 ? -95 : 95;',
        '      html += \'<div class="k-pill \' + col + \'" style="opacity:\' + op + \';transform:translateX(\' + ((1 - p) * dir) + \'px) scale(\' + (0.75 + 0.25 * p) + \')">\' + (it.title || "") + \'</div>\';',
        '    });',
        '  } else if (layout === "kitab") {',
        '    const p = spring(st / 0.4);',
        '    const ar = items[0] ? items[0].title : "تَعْرِيفُ الحُكْمِ";',
        '    const sub = items[0] ? items[0].body : "";',
        '    html += \'<div style="transform:scale(\' + (0.7 + 0.3 * p) + \');text-align:center"><svg width="640" height="360" viewBox="0 0 640 360"><rect x="40" y="25" width="275" height="300" rx="18" fill="#FAF6EC" stroke="#D4A437" stroke-width="10"/><rect x="325" y="25" width="275" height="300" rx="18" fill="#FFFDF7" stroke="#D4A437" stroke-width="10"/><line x1="320" y1="20" x2="320" y2="335" stroke="#0E4D3E" stroke-width="8"/><text x="462" y="130" text-anchor="middle" font-size="38" font-weight="900" fill="#0E4D3E">\' + ar + \'</text><line x1="85" y1="105" x2="265" y2="105" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round"/><line x1="85" y1="155" x2="265" y2="155" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round"/><line x1="85" y1="205" x2="220" y2="205" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round"/><line x1="370" y1="190" x2="555" y2="190" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round"/><line x1="370" y1="240" x2="510" y2="240" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round"/></svg><div style="font-size:35px;font-weight:800;margin-top:20px;line-height:1.35">\' + sub + \'</div></div>\';',
        '  } else if (layout === "lock_key") {',
        '    const p = spring(st / 0.38);',
        '    const unlock = Math.min(1, Math.max(0, (st - 0.8) / 0.6));',
        '    const shackleY = -36 * unlock;',
        '    const keyX = -150 + 135 * unlock;',
        '    const lbl = items[0] ? items[0].title : "ILMU TAUHID";',
        '    const sub = items[0] ? items[0].body : "";',
        '    html += \'<div style="transform:scale(\' + (0.72 + 0.28 * p) + \');text-align:center"><svg width="680" height="440" viewBox="0 0 680 440"><path d="M265 185 V125 C265 75,415 75,415 125 V185" fill="none" stroke="#D4A437" stroke-width="24" stroke-linecap="round" transform="translate(0,\' + shackleY + \')"/><rect x="220" y="180" width="240" height="200" rx="34" fill="#0E4D3E" stroke="#D4A437" stroke-width="12"/><circle cx="340" cy="260" r="24" fill="#D4A437"/><polygon points="328,272 352,272 360,325 320,325" fill="#D4A437"/><text x="340" y="360" text-anchor="middle" font-size="26" font-weight="900" fill="#FAF6EC">\' + lbl + \'</text><g transform="translate(\' + keyX + \',260)"><circle cx="95" cy="0" r="34" fill="none" stroke="#FACC15" stroke-width="14"/><rect x="128" y="-8" width="95" height="16" rx="6" fill="#FACC15"/><rect x="185" y="8" width="14" height="22" fill="#FACC15"/><rect x="208" y="8" width="14" height="28" fill="#FACC15"/></g></svg><div style="font-size:35px;font-weight:800;margin-top:14px;line-height:1.35">\' + sub + \'</div></div>\';',
        '  } else if (layout === "arabic_card") {',
        '    const ar = items[0] ? items[0].title : "";',
        '    const tr = items[0] ? items[0].body : "";',
        '    const p1 = spring((st - 0.2) / 0.35);',
        '    const p2 = spring((st - 1.2) / 0.38);',
        '    html += \'<div style="font-size:54px;font-weight:900;color:#FDE68A;text-align:center;line-height:1.5;margin-bottom:24px;transform:scale(\' + (0.8 + 0.2 * p1) + \')">\' + ar + \'</div>\';',
        '    if (st >= 1.2) {',
        '      html += \'<div class="card-box bg-cream-card" style="transform:translateY(\' + ((1 - p2) * 60) + \'px)"><div class="tag-chip">TERJEMAH</div><div class="item-text">\' + tr + \'</div></div>\';',
        '    }',
        '  } else if (layout === "node_diagram") {',
        '    const lineW = Math.min(220, Math.max(0, (st - 0.35) * 280));',
        '    const p = spring(st / 0.35);',
        '    const sub = items[0] ? items[0].body : "";',
        '    html += \'<div style="transform:scale(\' + (0.75 + 0.25 * p) + \');text-align:center"><svg width="600" height="490" viewBox="0 0 600 490"><circle cx="300" cy="245" r="220" fill="#FFFDF5" stroke="#D4A437" stroke-width="10"/><text x="300" y="125" text-anchor="middle" font-size="33" font-weight="800" fill="#D4A437">\' + (items[0] ? items[0].title : "PIKIRAN KITA") + \'</text><line x1="190" y1="260" x2="\' + (190 + lineW) + \'" y2="260" stroke="#D95338" stroke-width="14" stroke-linecap="round"/><circle cx="190" cy="260" r="54" fill="#0E4D3E"/><text x="190" y="278" text-anchor="middle" font-size="50" font-weight="900" fill="#FFF">A</text><circle cx="410" cy="260" r="54" fill="#D4A437"/><text x="410" y="278" text-anchor="middle" font-size="50" font-weight="900" fill="#0E4D3E">B</text></svg><div style="font-size:35px;font-weight:800;margin-top:14px">\' + sub + \'</div></div>\';',
        '  } else if (layout === "nested_circle") {',
        '    const p1 = spring(st / 0.35);',
        '    const p2 = spring((st - 1.1) / 0.38);',
        '    const outerT = items[0] ? items[0].title : "HUKUM";',
        '    const outerB = items[0] ? items[0].body : "";',
        '    const innerT = items[1] ? items[1].title : "Hukum Fikih";',
        '    html += \'<div style="width:650px;height:650px;border-radius:50%;background:radial-gradient(circle,#FFFDF7 55%,#F3E6C0 100%);border:10px solid #D4A437;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:90px;text-align:center;box-shadow:0 20px 45px rgba(0,0,0,.15);transform:scale(\' + (0.7 + 0.3 * p1) + \')"><div style="font-size:54px;font-weight:900;color:#0E4D3E">\' + outerT + \'</div><div style="font-size:33px;font-weight:700;color:#0E4D3E;max-width:470px;margin:16px 0 26px">\' + outerB + \'</div>\';',
        '    if (st >= 1.1) {',
        '      html += \'<div style="width:245px;height:245px;border-radius:50%;background:#D95338;color:#FFF;display:flex;align-items:center;justify-content:center;padding:24px;font-size:31px;font-weight:900;line-height:1.25;box-shadow:0 12px 26px rgba(217,83,56,.4);transform:scale(\' + p2 + \')">\' + innerT + \'</div>\';',
        '    }',
        '    html += \'</div>\';',
        '  } else if (layout === "vessels") {',
        '    const shake = Math.sin(t * 22) * 5;',
        '    const warnP = spring((st - 1.4) / 0.35);',
        '    const warnMsg = items[0] ? items[0].body : "Jangan mencampuradukkan ketiga hukum!";',
        '    html += \'<svg width="780" height="390" viewBox="0 0 780 390">\';',
        '    const vData = [{x:70,lbl:"SYAR\'I",col:"#10B981"},{x:310,lbl:"\'ADI",col:"#F59E0B"},{x:550,lbl:"\'AQLI",col:"#38BDF8"}];',
        '    vData.forEach((v, idx) => {',
        '      const vp = spring((st - idx * 0.25) / 0.35);',
        '      html += \'<g transform="translate(0,\' + ((1 - vp) * 40) + \')"><rect x="\' + v.x + \'" y="45" width="160" height="255" rx="22" fill="rgba(255,255,255,0.12)" stroke="#D4A437" stroke-width="6"/><rect x="\' + (v.x+10) + \'" y="135" width="140" height="155" rx="14" fill="\' + v.col + \'" opacity="0.88"/><text x="\' + (v.x+80) + \'" y="348" text-anchor="middle" font-size="30" font-weight="900" fill="#FAF6EC">\' + v.lbl + \'</text></g>\';',
        '    });',
        '    html += \'<line x1="270" y1="35" x2="270" y2="315" stroke="#EF4444" stroke-width="6" stroke-dasharray="12 10"/><line x1="510" y1="35" x2="510" y2="315" stroke="#EF4444" stroke-width="6" stroke-dasharray="12 10"/></svg>\';',
        '    if (st >= 1.4) {',
        '      html += \'<div class="card-box bg-red" style="transform:translateX(\' + shake + \'px) scale(\' + warnP + \')"><div style="font-size:36px;font-weight:900;margin-bottom:8px">⚠️ DILARANG SALAH KAMAR!</div><div class="item-text">\' + warnMsg + \'</div></div>\';',
        '    }',
        '  } else if (layout === "ibrahim_fire") {',
        '    const cool = Math.min(1, Math.max(0, (st - 2.2) / 1.4));',
        '    const outerCol = cool > 0.5 ? "#0EA5E9" : "#F97316";',
        '    const innerCol = cool > 0.5 ? "#6EE7B7" : "#FACC15";',
        '    const statusTxt = cool > 0.5 ? "BARDAN WA SALĀMAN (DINGIN & SELAMAT)" : "KOBARAN API RAJA NAMRUD";',
        '    const flicker = 1 + 0.05 * Math.sin(t * 14);',
        '    const sub = items[0] ? items[0].body : "";',
        '    html += \'<div style="text-align:center"><svg width="640" height="430" viewBox="0 0 640 430"><circle cx="320" cy="210" r="185" fill="rgba(255,255,255,0.08)" stroke="#D4A437" stroke-width="6"/><g transform="translate(320,235) scale(\' + flicker + \') translate(-320,-235)"><path d="M320 65 C395 155,445 205,425 290 C405 355,235 355,215 290 C195 215,255 165,275 135 C275 180,310 190,320 65 Z" fill="\' + outerCol + \'"/><path d="M320 145 C365 205,390 235,378 288 C366 330,274 330,262 288 C250 240,285 210,320 145 Z" fill="\' + innerCol + \'"/></g><text x="320" y="395" text-anchor="middle" font-size="27" font-weight="900" fill="#FDE68A">\' + statusTxt + \'</text></svg><div style="font-size:34px;font-weight:800;margin-top:14px;line-height:1.35">\' + sub + \'</div></div>\';',
        '  } else if (layout === "split_cards") {',
        '    items.forEach((it, i) => {',
        '      const delay = i * 1.2;',
        '      if (st < delay) return;',
        '      const localT = st - delay;',
        '      const p = spring(localT / 0.35);',
        '      const bg = it.color === "coral" ? "bg-coral" : (it.color === "gold" ? "bg-gold" : (it.color === "red" ? "bg-red" : "bg-emerald"));',
        '      html += \'<div class="card-box \' + bg + \'" style="transform:translateX(\' + ((1 - p) * (i % 2 === 0 ? -120 : 120)) + \'px) scale(\' + (0.85 + 0.15 * p) + \')"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><span style="font-size:42px;font-weight:900">\' + (it.title || "") + \'</span><span style="font-size:50px;font-weight:900;color:#FACC15">\' + (it.tag || "") + \'</span></div><div class="item-text">\' + (it.body || "") + \'</div>\';',
        '      if (it.sub_cards && it.sub_cards.length) {',
        '        html += \'<div class="mini-grid">\';',
        '        it.sub_cards.forEach((scItem, mIdx) => {',
        '          const mDelay = 0.45 + mIdx * 0.7;',
        '          if (localT >= mDelay) {',
        '            const mp = spring((localT - mDelay) / 0.3);',
        '            html += \'<div class="mini-chip" style="transform:scale(\' + (0.8 + 0.2 * mp) + \')">\' + miniSvg(scItem.icon) + \'<span>\' + scItem.text + \'</span></div>\';',
        '          }',
        '        });',
        '        html += \'</div>\';',
        '      }',
        '      html += \'</div>\';',
        '    });',
        '  } else if (layout === "accordion") {',
        '    const count = Math.max(1, items.length);',
        '    const perCard = sceneDur / count;',
        '    const activeIdx = Math.min(count - 1, Math.floor(st / perCard));',
        '    const localT = st - activeIdx * perCard;',
        '    items.forEach((it, i) => {',
        '      const bg = it.color === "coral" ? "bg-coral" : (it.color === "gold" ? "bg-gold" : "bg-emerald");',
        '      const badgeSym = it.symbol || it.tag || ("0" + (i + 1));',
        '      if (i < activeIdx) {',
        '        html += \'<div class="acc-header \' + bg + \'"><div class="acc-icon">\' + badgeSym + \'</div><span>\' + (it.title || "") + \'</span></div>\';',
        '      } else if (i === activeIdx) {',
        '        const p = spring(localT / 0.35);',
        '        const rows = it.rows || [{k: "KETERANGAN", v: it.body || ""}];',
        '        html += \'<div class="acc-body \' + bg + \'" style="transform:translateY(\' + ((1 - p) * 55) + \'px)"><div style="display:flex;align-items:center;gap:16px;font-size:38px;font-weight:900;border-bottom:2px solid rgba(255,255,255,.28);padding-bottom:14px"><div class="acc-icon">\' + badgeSym + \'</div><span>\' + (it.title || "") + \'</span></div>\';',
        '        rows.forEach((r, rIdx) => {',
        '          const rDelay = rIdx * (perCard * 0.24);',
        '          if (localT >= rDelay) {',
        '            const rp = spring((localT - rDelay) / 0.3);',
        '            html += \'<div style="transform:translateX(\' + ((1 - rp) * 40) + \'px);opacity:\' + Math.min(1, rp) + \'"><div class="tag-chip">\' + r.k + \'</div><div class="item-text">\' + r.v + \'</div></div>\';',
        '          }',
        '        });',
        '        if (it.stamp && localT >= perCard * 0.68) {',
        '          const sp = spring((localT - perCard * 0.68) / 0.25);',
        '          html += \'<div class="stamp" style="transform:rotate(-11deg) scale(\' + (1.5 - 0.5 * sp) + \')">\' + it.stamp + \'</div>\';',
        '        }',
        '        html += \'</div>\';',
        '      }',
        '    });',
        '  }',
        '  canvas.innerHTML = html;',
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
    if os.path.exists(FRAME_DIR):
        shutil.rmtree(FRAME_DIR)
    os.makedirs(FRAME_DIR, exist_ok=True)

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
