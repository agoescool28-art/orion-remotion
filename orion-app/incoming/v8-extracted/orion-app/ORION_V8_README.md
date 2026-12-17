# ORION V8 — Editorial Story Engine

## Apa yang berubah
V8 adalah composition baru yang dibangun terpisah dari V7. V7 dan komposisi lama tetap tersedia sebagai pembanding/rollback, sedangkan hasil baru dapat dilihat pada composition **ORION-V8-EDITORIAL-STORY**.

### Arah visual
- Editorial motion graphic dengan kertas krem, tinta gelap, aksen mustard, dan ilustrasi cutout.
- Bukan satu poster statis per scene: setiap scene mempunyai tiga fase aksi yang berubah mengikuti waktu lokal scene.
- Tiap topik mempunyai visual khusus: lingkungan/rumah, definisi hubungan, kartu ayat, percakapan, aksi menolong, privasi, perlindungan, kebaikan, kesetaraan, dan penutup.
- Ada progress, label, callout, pan/slide, pop, gerak karakter, serta perubahan fase.

### Yang dipertahankan
- Voice-over `v7/audio/adab-bertetangga-vo.mp3`
- Data naskah, urutan scene, start, duration, judul, subtitle, dan accent dari `v7Project.ts`
- Format 1080×1920, 30 FPS, durasi proyek 144,6 detik

## Cara memasang di GitHub Codespaces
1. Unduh ZIP ini lalu unggah ke Codespaces atau ekstrak ke folder sementara.
2. Salin empat file baru dari `orion-app/src/` ke `src/` proyek Codespaces:
   - `v8Project.ts`
   - `V8Composition.tsx`
   - `V8StoryScene.tsx`
   - `V8VisualStage.tsx`
3. Ganti `src/Root.tsx` dengan versi dari ZIP ini (atau tambahkan import dan Composition V8 sesuai isi file).
4. Di terminal Codespaces jalankan:
   ```bash
   cd /workspaces/orion-remotion/orion-app
   npm run lint
   npm run dev
   ```
5. Pilih composition **ORION-V8-EDITORIAL-STORY** pada Remotion Studio.

Jika lint/build gagal, kirim teks error dari terminal. Jangan hapus V7 dulu; V7 disimpan sebagai pembanding sampai V8 lolos pemeriksaan dan render.
