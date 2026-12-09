import asyncio
import math
import os
import shutil
import subprocess
from playwright.async_api import async_playwright

AUDIO_FILE = os.environ.get("AUDIO_FILE", "public/tagihan_listrik.wav")
BGM_FILE = os.environ.get("BGM_FILE", "public/bgm.mp3")
OUTPUT_MP4 = "output/reels_hemat_energi_pro.mp4"
FRAME_DIR = "/tmp/frames_svg_reels"
FPS = 30

def get_audio_duration(path):
    cmd = [
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ]
    return float(subprocess.check_output(cmd).decode("utf-8").strip())

html_lines = [
    '<!DOCTYPE html><html><head><meta charset="utf-8"><style>',
    '*{box-sizing:border-box;margin:0;padding:0;font-family:"DejaVu Sans",Arial,sans-serif}',
    'body{width:1080px;height:1920px;overflow:hidden;background:radial-gradient(circle at 50% 28%,#162B45 0%,#0B1524 65%,#070E18 100%);color:#FFF;position:relative}',
    '.circuit{position:absolute;inset:0;opacity:.22;pointer-events:none}',
    '.stage{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:95px 65px 80px}',
    '.badge{background:linear-gradient(135deg,#EF4444,#DC2626);border:3px solid rgba(255,255,255,.45);box-shadow:0 0 35px rgba(239,68,68,.55);padding:16px 46px;border-radius:999px;font-size:36px;font-weight:800;letter-spacing:2px;margin-bottom:40px}',
    '.hero{width:820px;height:540px;display:flex;align-items:center;justify-content:center;margin-bottom:32px;will-change:transform,opacity}',
    '.t1{font-size:80px;font-weight:900;text-align:center;line-height:1.08;text-shadow:0 8px 24px rgba(0,0,0,.6)}',
    '.t2{font-size:84px;font-weight:900;text-align:center;line-height:1.08;color:#F87171;background:linear-gradient(180deg,#FCA5A5 0%,#EF4444 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin-bottom:32px}',
    '.pill{background:linear-gradient(180deg,#FDE047 0%,#F59E0B 100%);color:#0F172A;font-size:34px;font-weight:900;padding:18px 46px;border-radius:999px;box-shadow:0 10px 30px rgba(245,158,11,.35);margin-bottom:22px}',
    '.sub{font-size:38px;color:#CBD5E1;font-weight:500;text-align:center;margin-bottom:46px;min-height:52px}',
    '.row{display:flex;gap:26px;width:100%;justify-content:space-between;margin-bottom:46px}',
    '.card{flex:1;height:295px;background:linear-gradient(180deg,rgba(51,75,105,.45) 0%,rgba(20,35,56,.75) 100%);border:2.5px solid rgba(148,163,184,.35);border-radius:28px;padding:26px 16px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;box-shadow:0 15px 35px rgba(0,0,0,.4)}',
    '.card.active{border-color:#38BDF8;background:linear-gradient(180deg,rgba(14,165,233,.34) 0%,rgba(15,35,60,.90) 100%);box-shadow:0 0 42px rgba(56,189,248,.48)}',
    '.clabel{font-size:26px;font-weight:700;text-align:center;line-height:1.25;color:#F8FAFC}',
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
    '<div id="badge" class="badge">01 • PERHATIAN!</div>',
    '<div id="hero" class="hero"></div>',
    '<div id="t1" class="t1">TAGIHAN LISTRIK</div>',
    '<div id="t2" class="t2">MEMBENGKAK?</div>',
    '<div class="pill">3 KEBIASAAN KECIL DI RUMAH</div>',
    '<div id="sub" class="sub">Coba cek 3 kebiasaan kecil ini!</div>',
    '<div class="row">',
    '<div id="c1" class="card"><svg width="120" height="120" viewBox="0 0 100 100"><rect x="34" y="34" width="32" height="34" rx="8" fill="#94A3B8" stroke="#E2E8F0" stroke-width="3"/><rect x="40" y="18" width="6" height="16" rx="2" fill="#CBD5E1"/><rect x="54" y="18" width="6" height="16" rx="2" fill="#CBD5E1"/><path d="M50 68 C50 85,25 82,25 94" stroke="#64748B" stroke-width="6" fill="none" stroke-linecap="round"/></svg><div class="clabel">1. Cabut Colokan<br>Standby</div></div>',
    '<div id="c2" class="card"><svg width="120" height="120" viewBox="0 0 100 100"><rect x="12" y="24" width="76" height="40" rx="10" fill="#E2E8F0" stroke="#38BDF8" stroke-width="3"/><rect x="20" y="52" width="60" height="6" rx="3" fill="#0284C7"/><text x="64" y="42" font-size="14" font-weight="bold" fill="#0F172A">24°C</text><path d="M32 72 Q28 80 32 88 M50 72 Q46 80 50 88 M68 72 Q64 80 68 88" stroke="#38BDF8" stroke-width="4" fill="none" stroke-linecap="round"/></svg><div class="clabel">2. Atur Suhu<br>AC 24°C</div></div>',
    '<div id="c3" class="card"><svg width="120" height="120" viewBox="0 0 100 100"><circle cx="50" cy="42" r="24" fill="#FDE047" stroke="#FEF08A" stroke-width="3"/><rect x="40" y="64" width="20" height="14" rx="4" fill="#94A3B8"/><path d="M50 8 V14 M18 42 H24 M76 42 H82 M27 19 L32 24 M73 19 L68 24" stroke="#FACC15" stroke-width="4" stroke-linecap="round"/></svg><div class="clabel">3. Pakai<br>Lampu LED</div></div>',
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
    '  [c1, c2, c3].forEach(c => { c.classList.remove("active"); c.style.transform = "scale(1)"; });',
    '  let sceneStart = 0;',
    '  if (t >= 23.5) sceneStart = 23.5; else if (t >= 18.5) sceneStart = 18.5; else if (t >= 13.3) sceneStart = 13.3; else if (t >= 7.8) sceneStart = 7.8; else if (t >= 4.4) sceneStart = 4.4;',
    '  const st = t - sceneStart;',
    '  const pop = easeOutBack(Math.min(1, st / 0.35));',
    '  hero.style.transform = "scale(" + (0.82 + 0.18 * pop) + ")";',
    '  hero.style.opacity = Math.min(1, st / 0.22);',
    '  if (t < 7.8) {',
    '    const bounce = Math.sin(t * 4.5) * 7, bs = Math.min(1, t / 1.1);',
    '    badge.textContent = t < 4.4 ? "01 • PERHATIAN!" : "02 • CEK RUMAH";',
    '    badge.style.background = t < 4.4 ? "linear-gradient(135deg,#EF4444,#DC2626)" : "linear-gradient(135deg,#F59E0B,#D97706)";',
    '    t1.textContent = "TAGIHAN LISTRIK"; t2.textContent = "MEMBENGKAK?";',
    '    sub.textContent = t < 4.4 ? "Padahal pemakaian terasa biasa saja?" : "Coba cek 3 kebiasaan kecil ini!";',
    '    hero.innerHTML = \'<svg width="700" height="510" viewBox="0 0 680 500" style="transform:translateY(\' + bounce + \'px)"><rect x="210" y="35" width="260" height="410" rx="28" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="6"/><path d="M255 205 L320 150 L370 180 L435 105" stroke="#EF4444" stroke-width="14" fill="none" stroke-linecap="round"/><polygon points="445,95 415,102 438,125" fill="#EF4444"/><rect x="255" y="\' + (305-65*bs) + \'" width="32" height="\' + (65*bs) + \'" rx="6" fill="#F59E0B"/><rect x="305" y="\' + (305-110*bs) + \'" width="32" height="\' + (110*bs) + \'" rx="6" fill="#F97316"/><rect x="355" y="\' + (305-90*bs) + \'" width="32" height="\' + (90*bs) + \'" rx="6" fill="#F97316"/><rect x="405" y="\' + (305-175*bs) + \'" width="32" height="\' + (175*bs) + \'" rx="6" fill="#EF4444"/><text x="340" y="385" text-anchor="middle" font-size="34" font-weight="900" fill="#EF4444">Rp +45%</text><polygon points="140,170 112,240 144,240 128,305 178,225 144,225" fill="#FACC15"/><polygon points="545,65 518,125 546,125 532,175 576,110 546,110" fill="#F97316"/></svg>\';',
    '  } else if (t < 13.3) {',
    '    const lt = t - 7.8, pull = Math.min(105, Math.max(0, (lt - 0.8) * 95));',
    '    const col = pull > 55 ? "#10B981" : "#EF4444";',
    '    badge.textContent = "03 • KEBIASAAN #1"; badge.style.background = "linear-gradient(135deg,#F59E0B,#D97706)";',
    '    t1.textContent = "CABUT COLOKAN"; t2.textContent = "CHARGER & TV"; sub.textContent = "Perangkat standby tetap menyedot daya!";',
    '    c1.classList.add("active"); c1.style.transform = "scale(1.06)";',
    '    hero.innerHTML = \'<svg width="700" height="510" viewBox="0 0 680 500"><rect x="130" y="120" width="210" height="240" rx="34" fill="#F8FAFC" stroke="#38BDF8" stroke-width="6"/><circle cx="205" cy="240" r="18" fill="#0F172A"/><circle cx="265" cy="240" r="18" fill="#0F172A"/><g transform="translate(\' + pull + \',0)"><rect x="310" y="218" width="55" height="14" rx="4" fill="#CBD5E1"/><rect x="310" y="248" width="55" height="14" rx="4" fill="#CBD5E1"/><rect x="360" y="185" width="110" height="110" rx="22" fill="\' + col + \'"/><path d="M470 240 H590" stroke="\' + col + \'" stroke-width="18" stroke-linecap="round"/></g><text x="340" y="430" text-anchor="middle" font-size="30" font-weight="800" fill="\' + col + \'">\' + (pull > 55 ? "DAYA STANDBY TERPUTUS" : "MASIH MENYEDOT DAYA...") + \'</text></svg>\';',
    '  } else if (t < 18.5) {',
    '    const lt = t - 13.3, temp = Math.round(30 - Math.min(1, lt / 1.3) * 6);',
    '    const wave = Math.sin(t * 6) * 8;',
    '    badge.textContent = "04 • KEBIASAAN #2"; badge.style.background = "linear-gradient(135deg,#0284C7,#0369A1)";',
    '    t1.textContent = "ATUR SUHU AC"; t2.textContent = "DI 24 DERAJAT"; sub.textContent = "Tetap sejuk nyaman tapi jauh lebih irit!";',
    '    c2.classList.add("active"); c2.style.transform = "scale(1.06)";',
    '    hero.innerHTML = \'<svg width="700" height="510" viewBox="0 0 680 500"><circle cx="340" cy="245" r="195" fill="#0F172A" stroke="#38BDF8" stroke-width="16"/><text x="340" y="270" text-anchor="middle" font-size="118" font-weight="900" fill="#FFFFFF">\' + temp + \'°C</text><text x="340" y="335" text-anchor="middle" font-size="28" font-weight="800" fill="#38BDF8">MODE HEMAT SEJUK</text><path d="M110 \' + (210+wave) + \' Q130 \' + (190+wave) + \' 150 \' + (210+wave) + \' M530 \' + (260-wave) + \' Q550 \' + (240-wave) + \' 570 \' + (260-wave) + \'" stroke="#38BDF8" stroke-width="8" fill="none" stroke-linecap="round"/></svg>\';',
    '  } else if (t < 23.5) {',
    '    const lt = t - 18.5, glow = Math.min(1, lt / 0.7), fillC = glow > 0.35 ? "#FEF08A" : "#F59E0B";',
    '    badge.textContent = "05 • KEBIASAAN #3"; badge.style.background = "linear-gradient(135deg,#10B981,#059669)";',
    '    t1.textContent = "GANTI LAMPU LAMA"; t2.textContent = "KE LAMPU LED"; sub.textContent = "Cahaya lebih terang & hemat listrik!";',
    '    c3.classList.add("active"); c3.style.transform = "scale(1.06)";',
    '    hero.innerHTML = \'<svg width="700" height="510" viewBox="0 0 680 500"><circle cx="340" cy="215" r="\' + (195*glow) + \'" fill="rgba(250,204,21,0.24)"/><circle cx="340" cy="215" r="118" fill="\' + fillC + \'" stroke="#FACC15" stroke-width="8"/><rect x="285" y="318" width="110" height="65" rx="14" fill="#94A3B8"/><text x="340" y="228" text-anchor="middle" font-size="44" font-weight="900" fill="#0F172A">LED</text><g stroke="#FACC15" stroke-width="8" stroke-linecap="round" opacity="\' + glow + \'"><line x1="340" y1="45" x2="340" y2="75"/><line x1="185" y1="115" x2="210" y2="135"/><line x1="495" y1="115" x2="470" y2="135"/><line x1="150" y1="215" x2="185" y2="215"/><line x1="530" y1="215" x2="495" y2="215"/></g></svg>\';',
    '  } else {',
    '    const pulse = 1 + 0.05 * Math.sin(t * 7);',
    '    badge.textContent = "06 • MULAI HARI INI"; badge.style.background = "linear-gradient(135deg,#10B981,#059669)";',
    '    t1.textContent = "RASAKAN BEDANYA"; t2.textContent = "BULAN DEPAN!"; sub.textContent = "Simpan video ini supaya tidak lupa ya!";',
    '    [c1, c2, c3].forEach(c => c.classList.add("active")); cta.style.transform = "scale(" + pulse + ")";',
    '    hero.innerHTML = \'<svg width="700" height="510" viewBox="0 0 680 500"><circle cx="340" cy="250" r="185" fill="rgba(16,185,129,0.18)" stroke="#10B981" stroke-width="14"/><path d="M260 255 L315 310 L425 190" stroke="#34D399" stroke-width="24" fill="none" stroke-linecap="round"/></svg>\';',
    '  }',
    '}',
    '</script></body></html>'
]

async def main():
    if not os.path.exists(AUDIO_FILE):
        raise FileNotFoundError(f"Audio tidak ditemukan: {AUDIO_FILE}")

    duration = get_audio_duration(AUDIO_FILE)
    total_frames = int(math.ceil(duration * FPS))

    os.makedirs("output", exist_ok=True)
    if os.path.exists(FRAME_DIR):
        shutil.rmtree(FRAME_DIR)
    os.makedirs(FRAME_DIR, exist_ok=True)

    html_path = "/tmp/scene.html"
    with open(html_path, "w", encoding="utf-8") as f:
        f.write("\n".join(html_lines))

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
