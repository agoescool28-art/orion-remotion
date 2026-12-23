# Aturan Motion Graphics Orion Remotion

- Gunakan `useCurrentFrame()`, `spring()`, dan `interpolate()` dengan `{ extrapolateLeft: "clamp", extrapolateRight: "clamp" }` untuk semua animasi.
- Dilarang memakai CSS `transition`, CSS `@keyframes`, atau emoji mentah di dalam komponen (gunakan SVG vektor atau indeks `01`, `02`, `03` agar konsisten di Linux runner GitHub Actions).
- Pertahankan tema `claude-blueprint` dengan grid latar tipis, garis SVG tajam (`strokeWidth` 1.5–4 setelah skala), dan tanpa teks/metrik duplikat antara header atas dan kartu bawah.
- Tambahkan data beat baru di `orion-threat-excellence-v2/custom-smart-beats.json` dan pastikan `durationInFrames` total sama dengan jumlah durasi seluruh beat.
- Uji perubahan lewat workflow `.github/workflows/render-orion.yml` dengan merender still frame di titik tengah tiap beat sebelum mengaktifkan `render_mp4: true`.
