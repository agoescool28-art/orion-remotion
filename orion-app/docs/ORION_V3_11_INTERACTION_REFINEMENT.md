# ORION V3.11 — Interaction Refinement Demo

## Tujuan
Menguji interaksi visual yang lebih terbaca antara karakter dan buku. Demo berdurasi 12 detik, 1080×1920, 24 fps. V3.10 tetap dipertahankan sebagai pembanding; V3.8 tetap menjadi baseline episode.

## Perubahan dari V3.10
- Titik akhir tangan dipindahkan ke area halaman buku (sekitar koordinat komposisi x=690, y=1224).
- Buku dirender sebelum karakter agar tangan berada di lapisan depan dan kontak lebih terbaca.
- Penanda kontak dipusatkan pada titik sentuh yang sama dengan tangan.
- Urutan kontak, pembukaan buku, pembalikan halaman, dan kemunculan diagram tetap deterministik berbasis frame.
- Audio asli dan copy kanonis tidak diubah.

## Batasan
Ini masih ilustrasi 2D berbasis SVG, bukan rig anatomi atau simulasi fisika. QC visual wajib memastikan tangan tidak tampak menembus halaman, posisi tangan konsisten dengan penanda kontak, dan pembukaan buku terjadi setelah sentuhan.

## Pemeriksaan CI
Lint, TypeScript, daftar komposisi, render demo V3.11, render episode baseline V3.8, dan tujuh frame QC dijalankan melalui GitHub Actions.
