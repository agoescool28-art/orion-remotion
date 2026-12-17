---
name: orion-remotion-motion-graphics
description: Aturan desain gerak, tipografi, efek visual, dan sinkronisasi alur produksi motion graphic untuk repositori Remotion (termasuk DynamicMotionVideo.tsx dan pipeline GitHub Actions).
---

# Panduan Motion Graphics — Orion Remotion

## Konteks Proyek
- Gunakan skill ini saat mengedit atau menambah komponen animasi video berbasis **Remotion** (React/TypeScript), termasuk `DynamicMotionVideo.tsx` pada folder proyek seperti `orion-threat-excellence-v2` dan `orion-app`.
- Pertahankan kompatibilitas dengan alur kerja repositori dan *workflow* render yang ada di `.github/workflows` agar perubahan tetap bisa di-*build* dan di-*render* tanpa merusak *pipeline*.
- Utamakan perubahan yang deterministik berbasis *frame* (`useCurrentFrame`, `useVideoConfig`, `spring`, `interpolate`) dan jangan mengganti *pipeline* utama Remotion dengan skrip bahasa lain kecuali diminta secara eksplisit.

## Prinsip Gerak & Anti-Monoton
- Hindari gerakan linear kaku atau muncul-hilang instan tanpa transisi.
- Gunakan `spring` (atur *damping*, *mass*, dan *stiffness* sesuai karakter objek: tegas tanpa memantul berlebih untuk judul/UI, lebih elastis untuk elemen aksen) atau `interpolate` dengan *easing* yang jelas.
- Terapkan *stagger* (jeda waktu bertahap antar elemen dalam satu adegan, misalnya judul, subjudul, lalu elemen pendukung) agar mata penonton punya arah baca yang jelas.
- Tambahkan *secondary motion* / *follow-through* secukupnya (misalnya pergeseran ringan lapisan latar, *scale* halus, atau rotasi mikro) agar adegan terasa hidup tanpa mengaburkan fokus utama.

## Tipografi, Komposisi & Efek Visual
- Buat hierarki tipografi yang tegas: bedakan ukuran, ketebalan (*weight*), *letter-spacing*, dan *line-height* antara *headline*, *subheadline*, dan *caption*.
- Jaga *safe zone* agar teks dan elemen penting tidak terpotong tepi layar maupun tertutup elemen antarmuka platform tujuan.
- Variasikan latar belakang dan kedalaman visual (gradasi terarah, *vignette* lembut, tekstur/grain halus, atau *layer parallax* tipis) dan batasi palet warna agar tetap konsisten dengan identitas visual proyek.
- Gunakan efek *blur*, *glow*, atau transisi adegan secara terukur—prioritaskan keterbacaan teks dan kejelasan informasi.

## Sinkronisasi & Keamanan Render
- Selaraskan *timing* masuk/keluar teks, transisi, dan penekanan visual dengan durasi adegan, *beat*, atau narasi/audio yang dipakai proyek.
- Pastikan seluruh *asset*, *font*, dan *import* relatif valid di lingkungan *build* serta *workflow* GitHub Actions (hindari jalur absolut lokal mesin pengembang atau ketergantungan yang belum terpasang).
- Hindari animasi acak tanpa *seed* atau pemanggilan API/jaringan yang tidak deterministik saat *render* *frame*.

## Checklist Sebelum Commit / Render
- [ ] Semua animasi bergantung pada `frame` / waktu Remotion dan dapat dirender secara konsisten.
- [ ] Teks utama terbaca jelas, tidak bertabrakan, dan berada di dalam *safe zone*.
- [ ] Transisi, *stagger*, dan efek visual menambah dinamika tanpa membuat adegan ramai atau membingungkan.
- [ ] Perubahan tetap selaras dengan struktur komponen (`DynamicMotionVideo.tsx`) dan *workflow* di `.github/workflows`.
