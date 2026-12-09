import asyncio
import base64
from collections import deque
import glob
import math
import os
import shutil
import subprocess
from PIL import Image, ImageFilter
from playwright.async_api import async_playwright

AUDIO_FILE = os.environ.get("AUDIO_FILE", "public/tagihan_listrik.wav")
BGM_FILE = os.environ.get("BGM_FILE", "public/bgm.mp3")
CHAR_FILE = os.environ.get("CHAR_FILE", "")
OUTPUT_MP4 = "output/reels_hemat_energi_pro.mp4"
FRAME_DIR = "/tmp/frames_svg_reels"
FPS = 30

def find_character_file():
    if CHAR_FILE and os.path.exists(CHAR_FILE):
        return CHAR_FILE
    candidates = []
    for folder in ("public/assets", "public"):
        if os.path.isdir(folder):
            for ext in ("*.jpg", "*.jpeg", "*.png", "*.webp", "*.JPG", "*.JPEG", "*.PNG"):
                candidates.extend(glob.glob(os.path.join(folder, ext)))
    for c in candidates:
        low = os.path.basename(c).lower()
        if "aruna" in low or "1000802584" in low:
            return c
    return candidates[0] if candidates else ""

def get_audio_duration(path):
    cmd = [
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ]
    return float(subprocess.check_output(cmd).decode("utf-8").strip())

def prepare_transparent_character(src_path, out_png):
    """Menghapus latar hitam dari sudut luar memakai flood-fill agar celana & rambut tetap utuh."""
    img = Image.open(src_path).convert("RGBA")
    w, h = img.size
    px = img.load()

    visited = [[False] * h for _ in range(w)]
    q = deque()

    def is_bg(r, g, b):
        return r < 24 and g < 24 and b < 24

    for x in range(w):
        for y in (0, h - 1):
            if is_bg(*px[x, y][:3]) and not visited[x][y]:
                visited[x][y] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if is_bg(*px[x, y][:3]) and not visited[x][y]:
                visited[x][y] = True
                q.append((x, y))

    while q:
        cx, cy = q.popleft()
        px[cx, cy] = (0, 0, 0, 0)
        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[nx][ny]:
                if is_bg(*px[nx, ny][:3]):
                    visited[nx][ny] = True
                    q.append((nx, ny))

    alpha = img.split()[3].filter(ImageFilter.GaussianBlur(radius=0.8))
    img.putalpha(alpha)

    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)
    img.save(out_png, "PNG")

    with open(out_png, "rb") as f:
        return "data:image/png;base64," + base64.b64encode(f.read()).decode("utf-8")

def build_html(char_data_uri):
    char_img_tag = (
        f'<img id="aruna" class="aruna" src="{char_data_uri}" alt="Presenter" />'
        if char_data_uri else ""
    )
    html_lines = [
        '<!DOCTYPE html><html><head><meta charset="utf-8"><style>',
        '*{box-sizing:border-box;margin:0;padding:0;font-family:"DejaVu Sans",Arial,sans-serif}',
        'body{width:1080px;height:1920px;overflow:hidden;background:radial-gradient(circle at 50% 28%,#162B45 0%,#0B1524 65%,#070E18 100%);color:#FFF;position:relative}',
        '.circuit{position:absolute;inset:0;opacity:.22;pointer-events:none}',
        '.stage{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:85px 60px 75px}',
        '.badge{background:linear-gradient(135deg,#EF4444,#DC2626);border:3px solid rgba(255,255,255,.45);box-shadow:0 0 35px rgba(239,68,68,.55);padding:16px 46px;border-radius:999px;font-size:36px;font-weight:800;letter-spacing:2px;margin-bottom:28px}',
        '.hero-zone{width:960px;height:560px;display:flex;align-items:center;justify-content:space-between;position:relative;margin-bottom:24px}',
        '.aruna-wrap{width:340px;height:560px;display:flex;align-items:flex-end;justify-content:center;position:relative}',
        '.aruna{height:540px;width:auto;object-fit:contain;filter:drop-shadow(0 18px 28px rgba(0,0,0,.65));transform-origin:bottom center}',
        '.hero{width:600px;height:520px;display:flex;align-items:center;justify-content:center}',
        '.t1{font-size:78px;font-weight:900;text-align:center;line-height:1.08;text-shadow:0 8px 24px rgba(0,0,0,.6)}',
        '.t2{font-size:82px;font-weight:900;text-align:center;line-height:1.08;color:#F87171;background:linear-gradient(180deg,#FCA5A5 0%,#EF4444 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:28px}',
        '.pill{background:linear-gradient(180deg,#FDE047 0%,#F59E0B 100%);color:#0F172A;font-size:34px;font-weight:900;padding:16px 46px;border-radius:999px;box-shadow:0 10px 30px rgba(245,158,11,.35);margin-bottom:20px}',
        '.sub{font-size:37px;color:#CBD5E1;font-weight:500;text-align:center;margin-bottom:38px;min-height:48px}',
        '.row{display:flex;gap:24px;width:100%;justify-content:space-between;margin-bottom:40px}',
        '.card{flex:1;height:285px;background:linear-gradient(180deg,rgba(51,75,105,.45) 0%,rgba(20,35,56,.75) 100%);border:2.5px solid rgba(148,163,184,.35);border-radius:28px;padding:24px 14px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;box-shadow:0 15px 35px rgba(0,0,0,.4)}',
        '.card.active{border-color:#38BDF8;background:linear-gradient(180deg,rgba(14,165,233,.32) 0%,rgba(15,35,60,.88) 100%);box-shadow:0 0 40px rgba(56,189,248,.45)}',
        '.clabel{font-size:26px;font-weight:700;text-align:center;line-height:1.25;color:#F8FAFC}',
        '.pwrap{width:92%;height:24px;border-radius:999px;background:rgba(15,23,42,.85);border:2px solid rgba(148,163,184,.4);padding:4px;margin-bottom:32px}',
        '.pfill{height:100%;border-radius:999px;background:linear-gradient(90deg,#10B981,#34D399);box-shadow:0 0 20px rgba(16,185,129,.7)}',
        '.cta{background:linear-gradient(180deg,#FBBF24 0%,#D97706 100%);color:#0F172A;font-size:34px;font-weight:900;padding:18px 54px;border-radius:999px;display:flex;align-items:center;gap:16px;box-shadow:0 12px 30px rgba(245,158,11,.4)}',
        '</style></head><body>',
        '<svg class="circuit" viewBox="0 0 1080 1920"><g stroke="#38BDF8" stroke-width="3" fill="none">',
        '<path d="M0 320 H220 L280 380 H420"/><circle cx="425" cy="380" r="7"/>',
        '<path d="M1080 280 H850 L790 340 H660"/><circle cx="655" cy="340" r="7"/>',
        '<path d="M0 640 H180 L230 590 H350"/><circle cx="355" cy="590" r="7"/>',
        '<path d="M1080 680 H880 L820 620 H710"/><circle cx="705" cy="620" r="7"/>',
        '</g></svg>',
        '<div class="stage">',
        '<div id="badge" class="badge">01 • PERHATIAN!</div>',
        '<div class="hero-zone">',
        f'<div class="aruna-wrap">{char_img_tag}</div>',
        '<div id="hero" class="hero"></div>',
        '</div>',
        '<div id="t1" class="t1">TAGIHAN LISTRIK</div>',
        '<div id="t2" class="t2">MEMBENGKAK?</div>',
        '<div class="pill">3 KEBIASAAN KECIL DI RUMAH</div>',
        '<div id="sub" class="sub">Coba cek 3 kebiasaan kecil ini!</div>',
        '<div class="row">',
        '<div id="c1" class="card"><svg width="115" height="115" viewBox="0 0 100 100"><rect x="34" y="34" width="32" height="34" rx="8" fill="#94A3B8" stroke="#E2E8F0" stroke-width="3"/><rect x="40" y="18" width="6" height="16" rx="2" fill="#CBD5E1"/><rect x="54" y="18" width="6" height="16" rx="2" fill="#CBD5E1"/><path d="M50 68 C50 85,25 82,25 94" stroke="#64748B" stroke-width="6" fill="none" stroke-linecap="round"/></svg><div class="clabel">1. Cabut Colokan<br>Standby</div></div>',
        '<div id="c2" class="card"><svg width="115" height="115" viewBox="0 0 100 100"><rect x="12" y="24" width="76" height="40" rx="10" fill="#E2E8F0" stroke="#38BDF8" stroke-width="3"/><rect x="20" y="52" width="60" height="6" rx="3" fill="#0284C7"/><text x="64" y="42" font-size="14" font-weight="bold" fill="#0F172A">24°C</text><path d="M32 72 Q28 80 32 88 M50 72 Q46 80 50 88 M68 72 Q64 80 68 88" stroke="#38BDF8" stroke-width="4" fill="none" stroke-linecap="round"/></svg><div class="clabel">2. Atur Suhu<br>AC 24°C</div></div>',
        '<div id="c3" class="card"><svg width="115" height="115" viewBox="0 0 100 100"><circle cx="50" cy="42" r="24" fill="#FDE047" stroke="#FEF08A" stroke-width="3"/><rect x="40" y="64" width="20" height="14" rx="4" fill="#94A3B8"/><path d="M50 8 V14 M18 42 H24 M76 42 H82 M27 19 L32 24 M73 19 L68 24" stroke="#FACC15" stroke-width="4" stroke-linecap="round"/></svg><div class="clabel">3. Pakai<br>Lampu LED</div></div>',
        '</div>',
        '<div class="pwrap"><div id="prog" class="pfill" style="width:10%"></div></div>',
        '<div id="cta" class="cta"><span>🔖</span><span>SIMPAN VIDEO INI</span></div>',
        '</div><script>',
        'function easeOutBack(x) { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }',
        'function setFrame(t, duration) {',
        '  const prog = Math.min(100, Math.max(2, (t / duration) * 100));',
        '  document.getElementById("prog").style.width = prog + "%";',
        '  const badge = document.getElementById("badge"), hero = document.getElementById("hero");',
        '  const t1 = document.getElementById("t1"), t2 = document.getElementById("t2"), sub = document.getElementById("sub");',
        '  const c1 = document.getElementById("c1"), c2 = document.getElementById("c2"), c3 = document.getElementById("c3"), cta = document.getElementById("cta");',
        '  const aruna = document.getElementById("aruna");',
        '  [c1, c2, c3].forEach(c => { c.classList.remove("active"); c.style.transform = "scale(1)"; });',
        '  let sceneStart = 0;',
        '  if (t >= 23.5) sceneStart = 23.5; else if (t >= 18.5) sceneStart = 18.5; else if (t >= 13.3) sceneStart = 13.3; else if (t >= 7.8) sceneStart = 7.8; else if (t >= 4.4) sceneStart = 4.4;',
        '  const st = t - sceneStart;',
        '  const pop = easeOutBack(Math.min(1, st / 0.35));',
        '  hero.style.transform = "scale(" + (0.85 + 0.15 * pop) + ")";',
        '  if (aruna) {',
        '    const enterX = (1 - Math.min(1, t / 0.45)) * -120;',
        '    const breathY = Math.sin(t * 3.2) * 5;',
        '    const tilt = Math.sin(t * 2.1) * 1.4;',
        '    aruna.style.transform = "translate(" + enterX + "px, " + breathY + "px) rotate(" + tilt + "deg)";',
        '  }',
        '  if (t < 7.8) {',
        '    const bounce = Math.sin(t * 5) * 8, bs = Math.min(1, t / 1.2);',
        '    badge.textContent = t < 4.4 ? "01 • PERHATIAN!" : "02 • CEK RUMAH";',
        '    badge.style.background = t < 4.4 ? "linear-gradient(135deg,#EF4444,#DC2626)" : "linear-gradient(135deg,#F59E0B,#D97706)";',
        '    t1.textContent = "TAGIHAN LISTRIK"; t2.textContent = "MEMBENGKAK?";',
        '    sub.textContent = t < 4.4 ? "Padahal pemakaian terasa biasa saja?" : "Coba cek 3 kebiasaan kecil ini!";',
        '    hero.innerHTML = \'<svg width="560" height="480" viewBox="0 0 600 500" style="transform:translateY(\' + bounce + \'px)"><rect x="150" y="40" width="260" height="390" rx="26" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="6"/><path d="M195 200 L260 145 L310 175 L375 105" stroke="#EF4444" stroke-width="14" fill="none" stroke-linecap="round"/><polygon points="385,95 355,102 378,125" fill="#EF4444"/><rect x="195" y="\' + (290-60*bs) + \'" width="32" height="\' + (60*bs) + \'" rx="6" fill="#F59E0B"/><rect x="245" y="\' + (290-105*bs) + \'" width="32" height="\' + (105*bs) + \'" rx="6" fill="#F97316"/><rect x="295" y="\' + (290-85*bs) + \'" width="32" height="\' + (85*bs) + \'" rx="6" fill="#F97316"/><rect x="345" y="\' + (290-165*bs) + \'" width="32" height="\' + (165*bs) + \'" rx="6" fill="#EF4444"/><polygon points="90,180 65,245 95,245 80,305 125,230 95,230" fill="#FACC15"/><polygon points="480,55 455,115 482,115 468,165 510,100 482,100" fill="#F97316"/></svg>\';',
        '  } else if (t < 13.3) {',
        '    const lt = t - 7.8, pull = Math.min(95, Math.max(0, (lt - 1.0) * 90));',
        '    const col = pull > 50 ? "#10B981" : "#EF4444";',
        '    badge.textContent = "03 • KEBIASAAN #1"; badge.style.background = "linear-gradient(135deg,#F59E0B,#D97706)";',
        '    t1.textContent = "CABUT COLOKAN"; t2.textContent = "CHARGER & TV"; sub.textContent = "Perangkat standby tetap menyedot daya!";',
        '    c1.classList.add("active"); c1.style.transform = "scale(1.06)";',
        '    hero.innerHTML = \'<svg width="560" height="480" viewBox="0 0 600 500"><rect x="70" y="120" width="200" height="240" rx="34" fill="#F8FAFC" stroke="#38BDF8" stroke-width="6"/><circle cx="145" cy="240" r="18" fill="#0F172A"/><circle cx="205" cy="240" r="18" fill="#0F172A"/><g transform="translate(\' + pull + \',0)"><rect x="250" y="218" width="55" height="14" rx="4" fill="#CBD5E1"/><rect x="250" y="248" width="55" height="14" rx="4" fill="#CBD5E1"/><rect x="300" y="185" width="110" height="110" rx="22" fill="\' + col + \'"/><path d="M410 240 H520" stroke="\' + col + \'" stroke-width="18" stroke-linecap="round"/></g></svg>\';',
        '  } else if (t < 18.5) {',
        '    const lt = t - 13.3, temp = Math.round(30 - Math.min(1, lt / 1.4) * 6);',
        '    badge.textContent = "04 • KEBIASAAN #2"; badge.style.background = "linear-gradient(135deg,#0284C7,#0369A1)";',
        '    t1.textContent = "ATUR SUHU AC"; t2.textContent = "DI 24 DERAJAT"; sub.textContent = "Tetap sejuk nyaman tapi jauh lebih irit!";',
        '    c2.classList.add("active"); c2.style.transform = "scale(1.06)";',
        '    hero.innerHTML = \'<svg width="560" height="480" viewBox="0 0 600 500"><circle cx="300" cy="250" r="195" fill="#0F172A" stroke="#38BDF8" stroke-width="16"/><text x="300" y="275" text-anchor="middle" font-size="115" font-weight="900" fill="#FFFFFF">\' + temp + \'°C</text><text x="300" y="340" text-anchor="middle" font-size="28" font-weight="800" fill="#38BDF8">MODE HEMAT SEJUK</text></svg>\';',
        '  } else if (t < 23.5) {',
        '    const lt = t - 18.5, glow = Math.min(1, lt / 0.8), fillC = glow > 0.4 ? "#FEF08A" : "#F59E0B";',
        '    badge.textContent = "05 • KEBIASAAN #3"; badge.style.background = "linear-gradient(135deg,#10B981,#059669)";',
        '    t1.textContent = "GANTI LAMPU LAMA"; t2.textContent = "KE LAMPU LED"; sub.textContent = "Cahaya lebih terang & hemat listrik!";',
        '    c3.classList.add("active"); c3.style.transform = "scale(1.06)";',
        '    hero.innerHTML = \'<svg width="560" height="480" viewBox="0 0 600 500"><circle cx="300" cy="215" r="\' + (180*glow) + \'" fill="rgba(250,204,21,0.22)"/><circle cx="300" cy="215" r="115" fill="\' + fillC + \'" stroke="#FACC15" stroke-width="8"/><rect x="245" y="315" width="110" height="65" rx="14" fill="#94A3B8"/><text x="300" y="228" text-anchor="middle" font-size="44" font-weight="900" fill="#0F172A">LED</text></svg>\';',
        '  } else {',
        '    const pulse = 1 + 0.05 * Math.sin(t * 7);',
        '    badge.textContent = "06 • MULAI HARI INI"; badge.style.background = "linear-gradient(135deg,#10B981,#059669)";',
        '    t1.textContent = "RASAKAN BEDANYA"; t2.textContent = "BULAN DEPAN!"; sub.textContent = "Simpan video ini supaya tidak lupa ya!";',
        '    [c1, c2, c3].forEach(c => c.classList.add("active")); cta.style.transform = "scale(" + pulse + ")";',
        '    hero.innerHTML = \'<svg width="560" height="480" viewBox="0 0 600 500"><circle cx="300" cy="250" r="185" fill="rgba(16,185,129,0.18)" stroke="#10B981" stroke-width="14"/><path d="M220 255 L275 310 L385 190" stroke="#34D399" stroke-width="24" fill="none" stroke-linecap="round"/></svg>\';',
        '  }',
        '}',
        '</script></body></html>'
    ]
    return "\n".join(html_lines)

async def main():
    if not os.path.exists(AUDIO_FILE):
        raise FileNotFoundError(f"Audio tidak ditemukan: {AUDIO_FILE}")

    duration = get_audio_duration(AUDIO_FILE)
    total_frames = int(math.ceil(duration * FPS))

    os.makedirs("output", exist_ok=True)
    if os.path.exists(FRAME_DIR):
        shutil.rmtree(FRAME_DIR)
    os.makedirs(FRAME_DIR, exist_ok=True)

    char_data_uri = ""
    detected_char = find_character_file()
    if detected_char:
        print(f"Karakter ditemukan: {detected_char} -> memproses transparansi...")
        char_data_uri = prepare_transparent_character(detected_char, "/tmp/aruna_clean.png")
    else:
        print("Folder public/assets:", os.listdir("public/assets") if os.path.isdir("public/assets") else "tidak ada")
        print("Folder public:", os.listdir("public") if os.path.isdir("public") else "tidak ada")
        raise FileNotFoundError("File foto karakter tidak ditemukan di public/assets/ maupun public/.")

    html_path = "/tmp/scene.html"
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(build_html(char_data_uri))

    print(f"Merender {total_frames} frame ({duration:.2f}s @ {FPS}fps)...")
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
