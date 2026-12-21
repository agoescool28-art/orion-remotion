# ORION V3.10 — Action-Based Storytelling Demo

## Tujuan
Menguji alur visual berbasis aksi dan sebab-akibat dalam komposisi vertikal 1080×1920, 24 fps, 288 frame (12 detik). V3.10 adalah demo terisolasi; komposisi episode Bab 07 dan demo V3.9 tetap dipertahankan sebagai pembanding.

## Urutan koreografi
| Frame | Aksi |
|---:|---|
| 0–52 | Karakter masuk dan menyelesaikan langkah pendek. |
| 76–112 | Tubuh condong ke arah buku; kamera mulai mendekat. |
| 88–126 | Lengan bergerak menuju titik kontak buku. |
| 122–132 | Penanda kontak muncul pada momen tangan mencapai buku. |
| 126–158 | Sampul/halaman buku mulai terbuka. |
| 168–204 | Halaman bergerak membalik. |
| 202–242 | Diagram pengetahuan muncul dari area halaman. |
| 214–246 | Karakter memberi reaksi setelah diagram terbentuk. |

## Kontrak teknis
- Seluruh gerak deterministik dan berbasis frame Remotion; tidak memakai timer, random, atau simulasi fisika eksternal.
- Gerak karakter, buku, penanda kontak, diagram, dan kamera memakai fase waktu yang saling terkoordinasi.
- Demo memakai aset VO `audio/teman_baik.mp3` dari baseline yang sama. Tidak mengubah audio atau cue teks sumber.
- Kinetic typography memakai copy `opening-question` dan `opening-label` dengan start frame V3.9 yang dipertahankan.
- V3.8 episode baseline tetap menjadi keluaran pembanding; tidak ditimpa oleh demo.

## QC yang harus diperiksa setelah render
1. Tangan benar-benar mencapai area tepi/sampul buku pada frame kontak.
2. Gerak buka buku mengikuti kontak, bukan mendahuluinya.
3. Diagram terbaca sebagai keluaran dari halaman, bukan objek terpisah.
4. Kamera mendukung aksi tanpa memotong karakter atau buku.
5. VO tetap utuh dan teks tidak bergeser dari cue sumber.

## Batasan
Ini adalah koreografi grafis frame-driven, bukan simulasi anatomi atau fisika realistis. Kelulusan lint/TypeScript dan render CI belum menggantikan inspeksi visual hasil MP4.
