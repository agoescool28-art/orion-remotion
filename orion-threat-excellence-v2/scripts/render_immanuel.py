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
Gunakan variasi "layout": "hero_pills", "kitab", "arabic_card", "node_diagram", "split_cards", "accordion", "nested_circle".
Gunakan "bg_mode": "cream" atau "emerald".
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
        'body{width:1080px;height:1920px;overflow:hidden;position:relative;transition:background .25s}',
        'body.cream{background:#FAF6EC;color:#0E4D3E}',
        'body.emerald{background:#0E4D3E;color:#FAF6EC}',
        '.pattern{position:absolute;inset:0;pointer-events:none;opacity:.26}',
        '.stage{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:88px 58px 340px}',
        '.top-pill{padding:14px 38px;border-radius:999px;font-size:30px;font-weight:900;letter-spacing:1.5px;margin-bottom:34px;box-shadow:0 10px 24px rgba(0,0,0,.14)}',
        'body.cream .top-pill{background:#0E4D3E;color:#FAF6EC;border:3px solid #D4A437}',
        'body.emerald .top-pill{background:#D4A437;color:#0E4D3E;border:3px solid #FAF6EC}',
        '.t1{font-size:84px;font-weight:900;text-align:center;line-height:1.05;letter-spacing:-1px}',
        '.t2{font-size:54px;font-weight:900;text-align:center;line-height:1.15;color:#D4A437;margin-top:8px;margin-bottom:36px}',
        '.canvas{width:100%;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;position:relative}',
        '.k-pill{width:760px;padding:26px 36px;border-radius:26px;font-size:44px;font-weight:900;text-align:center;color:#FFF;box-shadow:0 14px 30px rgba(0,0,0,.18);letter-spacing:1px}',
        '.bg-emerald{background:#0E4D3E;border:3px solid #D4A437}',
        '.bg-coral{background:#D95338;border:3px solid #FDE68A}',
        '.bg-gold{background:#D4A437;color:#0E4D3E;border:3px solid #0E4D3E}',
        '.bg-red{background:#B91C1C;border:3px solid #FCA5A5}',
        '.card-box{width:100%;border-radius:30px;padding:34px 38px;box-shadow:0 18px 40px rgba(0,0,0,.18);border:4px solid #D4A437}',
        '.acc-header{width:100%;padding:22px 32px;border-radius:22px;font-size:34px;font-weight:900;display:flex;align-items:center;gap:18px;border:3px solid #D4A437;box-shadow:0 8px 20px rgba(0,0,0,.12)}',
        '.acc-body{width:100%;flex:1;border-radius:28px;padding:34px 38px;border:4px solid #D4A437;display:flex;flex-direction:column;justify-content:flex-start;gap:20px;box-shadow:0 18px 38px rgba(0,0,0,.18)}',
        '.tag-chip{display:inline-block;background:#D4A437;color:#0E4D3E;font-size:25px;font-weight:900;padding:8px 22px;border-radius:12px;letter-spacing:1px;margin-bottom:8px}',
        '.item-text{font-size:36px;font-weight:700;line-height:1.35}',
        '.caption-dock{position:absolute;left:54px;right:54px;bottom:76px;background:#0E4D3E;border:4px solid #D4A437;border-radius:30px;padding:28px 34px;box-shadow:0 20px 45px rgba(0,0,0,.35);min-height:165px;display:flex;align-items:center;justify-content:center;text-align:center}',
        '.cap-text{font-size:40px;font-weight:800;line-height:1.35;color:#FAF6EC}',
        '.hl-gold{color:#FACC15}',
        '.hl-coral{color:#FB7185}',
        '.pbar{position:absolute;left:0;bottom:0;height:14px;background:linear-gradient(90deg,#D4A437,#FACC15)}',
        '</style></head><body class="cream">',
        '<svg id="pat" class="pattern" width="1080" height="1920"><defs>',
        '<pattern id="islamic" width="120" height="120" patternUnits="userSpaceOnUse">',
        '<g fill="none" stroke="#D4A437" stroke-width="2">',
        '<rect x="18" y="18" width="84" height="84"/>',
        '<rect x="18" y="18" width="84" height="84" transform="rotate(45 60 60)"/>',
        '<circle cx="60" cy="60" r="18"/>',
        '</g></pattern></defs><rect width="1080" height="1920" fill="url(#islamic)"/></svg>',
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
        'function setFrame(t, duration) {',
        '  document.getElementById("pbar").style.width = Math.min(100, (t / duration) * 100) + "%";',
        '  const scenes = CFG.scenes || [];',
        '  let sIdx = 0;',
        '  for (let i = 0; i < scenes.length; i++) { if (t >= scenes[i].start) sIdx = i; }',
        '  const sc = scenes[sIdx] || {};',
        '  const nextStart = (sIdx + 1 < scenes.length) ? scenes[sIdx + 1].start : duration;',
        '  const sceneDur = Math.max(1, nextStart - sc.start);',
        '  const st = Math.max(0, t - sc.start);',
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
        '  const tPop = spring((st - 0.08) / 0.32);',
        '  t1.style.transform = "translateY(" + ((1 - tPop) * 35) + "px) scale(" + (0.88 + 0.12 * tPop) + ")";',
        '  t1.style.opacity = Math.min(1, st / 0.2);',
        '  t1.textContent = sc.title_1 || "";',
        '  t2.textContent = sc.title_2 || "";',
        '  t2.style.display = sc.title_2 ? "block" : "none";',
        '  const items = sc.items || [];',
        '  const layout = sc.layout || "hero_pills";',
        '  let html = "";',
        '  if (layout === "hero_pills") {',
        '    items.forEach((it, i) => {',
        '      const p = spring((st - (0.35 + i * 0.45)) / 0.35);',
        '      const op = st >= (0.35 + i * 0.45) ? 1 : 0;',
        '      const col = it.color === "coral" ? "bg-coral" : (it.color === "gold" ? "bg-gold" : "bg-emerald");',
        '      const dir = i % 2 === 0 ? -90 : 90;',
        '      html += \'<div class="k-pill \' + col + \'" style="opacity:\' + op + \';transform:translateX(\' + ((1 - p) * dir) + \'px) scale(\' + (0.75 + 0.25 * p) + \')">\' + (it.title || "") + \'</div>\';',
        '    });',
        '  } else if (layout === "kitab") {',
        '    const p = spring(st / 0.4);',
        '    const ar = items[0] ? items[0].title : "تَعْرِيفُ الحُكْمِ";',
        '    const sub = items[0] ? items[0].body : "";',
        '    html += \'<div style="transform:scale(\' + (0.7 + 0.3 * p) + \');text-align:center"><svg width="640" height="380" viewBox="0 0 640 380"><rect x="40" y="30" width="275" height="310" rx="18" fill="#FAF6EC" stroke="#D4A437" stroke-width="10"/><rect x="325" y="30" width="275" height="310" rx="18" fill="#FFFDF7" stroke="#D4A437" stroke-width="10"/><line x1="320" y1="25" x2="320" y2="345" stroke="#0E4D3E" stroke-width="8"/><text x="462" y="135" text-anchor="middle" font-size="38" font-weight="900" fill="#0E4D3E">\' + ar + \'</text><line x1="85" y1="110" x2="265" y2="110" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round"/><line x1="85" y1="160" x2="265" y2="160" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round"/><line x1="85" y1="210" x2="220" y2="210" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round"/><line x1="370" y1="195" x2="555" y2="195" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round"/><line x1="370" y1="245" x2="510" y2="245" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round"/></svg><div style="font-size:36px;font-weight:800;margin-top:24px;line-height:1.35">\' + sub + \'</div></div>\';',
        '  } else if (layout === "arabic_card") {',
        '    const ar = items[0] ? items[0].title : "";',
        '    const tr = items[0] ? items[0].body : "";',
        '    const p1 = spring((st - 0.3) / 0.35);',
        '    const p2 = spring((st - 1.4) / 0.38);',
        '    html += \'<div style="font-size:56px;font-weight:900;color:#FDE68A;text-align:center;line-height:1.5;margin-bottom:24px;transform:scale(\' + (0.8 + 0.2 * p1) + \')">\' + ar + \'</div>\';',
        '    if (st >= 1.4) {',
        '      html += \'<div class="card-box" style="background:#FAF6EC;color:#0E4D3E;transform:translateY(\' + ((1 - p2) * 60) + \'px)"><div class="tag-chip">TERJEMAH</div><div class="item-text">\' + tr + \'</div></div>\';',
        '    }',
        '  } else if (layout === "node_diagram") {',
        '    const lineW = Math.min(220, Math.max(0, (st - 0.4) * 280));',
        '    const p = spring(st / 0.35);',
        '    const sub = items[0] ? items[0].body : "";',
        '    html += \'<div style="transform:scale(\' + (0.75 + 0.25 * p) + \');text-align:center"><svg width="620" height="520" viewBox="0 0 620 520"><circle cx="310" cy="260" r="230" fill="#FFFDF5" stroke="#D4A437" stroke-width="10"/><text x="310" y="135" text-anchor="middle" font-size="34" font-weight="800" fill="#D4A437">\' + (items[0] ? items[0].title : "PIKIRAN KITA") + \'</text><line x1="200" y1="275" x2="\' + (200 + lineW) + \'" y2="275" stroke="#D95338" stroke-width="14" stroke-linecap="round"/><circle cx="200" cy="275" r="56" fill="#0E4D3E"/><text x="200" y="293" text-anchor="middle" font-size="52" font-weight="900" fill="#FFF">A</text><circle cx="420" cy="275" r="56" fill="#D4A437"/><text x="420" y="293" text-anchor="middle" font-size="52" font-weight="900" fill="#0E4D3E">B</text></svg><div style="font-size:36px;font-weight:800;margin-top:16px">\' + sub + \'</div></div>\';',
        '  } else if (layout === "nested_circle") {',
        '    const p1 = spring(st / 0.35);',
        '    const p2 = spring((st - 1.2) / 0.38);',
        '    const outerT = items[0] ? items[0].title : "HUKUM";',
        '    const outerB = items[0] ? items[0].body : "";',
        '    const innerT = items[1] ? items[1].title : "Hukum Fikih";',
        '    html += \'<div style="width:660px;height:660px;border-radius:50%;background:radial-gradient(circle,#FFFDF7 55%,#F3E6C0 100%);border:10px solid #D4A437;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:95px;text-align:center;box-shadow:0 20px 45px rgba(0,0,0,.15);transform:scale(\' + (0.7 + 0.3 * p1) + \')"><div style="font-size:56px;font-weight:900;color:#0E4D3E">\' + outerT + \'</div><div style="font-size:34px;font-weight:700;color:#0E4D3E;max-width:480px;margin:18px 0 28px">\' + outerB + \'</div>\';',
        '    if (st >= 1.2) {',
        '      html += \'<div style="width:250px;height:250px;border-radius:50%;background:#D95338;color:#FFF;display:flex;align-items:center;justify-content:center;padding:24px;font-size:32px;font-weight:900;line-height:1.25;box-shadow:0 12px 26px rgba(217,83,56,.4);transform:scale(\' + p2 + \')">\' + innerT + \'</div>\';',
        '    }',
        '    html += \'</div>\';',
        '  } else if (layout === "split_cards") {',
        '    items.forEach((it, i) => {',
        '      const delay = i * 1.4;',
        '      if (st < delay) return;',
        '      const p = spring((st - delay) / 0.35);',
        '      const bg = it.color === "coral" ? "bg-coral" : (it.color === "gold" ? "bg-gold" : "bg-emerald");',
        '      html += \'<div class="card-box \' + bg + \'" style="transform:translateX(\' + ((1 - p) * (i % 2 === 0 ? -120 : 120)) + \'px) scale(\' + (0.85 + 0.15 * p) + \')"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px"><span style="font-size:46px;font-weight:900">\' + (it.title || "") + \'</span><span style="font-size:54px;font-weight:900;color:#FACC15">\' + (it.tag || "") + \'</span></div><div class="item-text">\' + (it.body || "") + \'</div></div>\';',
        '    });',
        '  } else if (layout === "accordion") {',
        '    const count = Math.max(1, items.length);',
        '    const perCard = sceneDur / count;',
        '    const activeIdx = Math.min(count - 1, Math.floor(st / perCard));',
        '    const localT = st - activeIdx * perCard;',
        '    items.forEach((it, i) => {',
        '      const bg = it.color === "coral" ? "bg-coral" : (it.color === "gold" ? "bg-gold" : "bg-emerald");',
        '      if (i < activeIdx) {',
        '        html += \'<div class="acc-header \' + bg + \'"><span>\' + (it.tag || ("0" + (i + 1))) + \'</span><span>\' + (it.title || "") + \'</span></div>\';',
        '      } else if (i === activeIdx) {',
        '        const p = spring(localT / 0.35);',
        '        const rows = it.rows || [{k: "KETERANGAN", v: it.body || ""}];',
        '        html += \'<div class="acc-body \' + bg + \'" style="transform:translateY(\' + ((1 - p) * 55) + \'px)"><div style="font-size:40px;font-weight:900;border-bottom:2px solid rgba(255,255,255,.25);padding-bottom:16px">\' + (it.title || "") + \'</div>\';',
        '        rows.forEach((r, rIdx) => {',
        '          const rDelay = rIdx * (perCard * 0.28);',
        '          if (localT >= rDelay) {',
        '            const rp = spring((localT - rDelay) / 0.3);',
        '            html += \'<div style="transform:translateX(\' + ((1 - rp) * 40) + \'px);opacity:\' + Math.min(1, rp) + \'"><div class="tag-chip">\' + r.k + \'</div><div class="item-text">\' + r.v + \'</div></div>\';',
        '          }',
        '        });',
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
