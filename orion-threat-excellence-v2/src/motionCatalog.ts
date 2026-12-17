export type MotionCategory =
  | "angka_uang"
  | "produk_aplikasi"
  | "stickman_split"
  | "stickman"
  | "konsep_cerita";

export interface MotionSkill {
  id: string;
  label: string;
  category: MotionCategory;
  bestFor: string;
}

export const MOTION_SKILLS: MotionSkill[] = [
  // 1. ANGKA & UANG
  { id: "pembagian_uang", label: "Pembagian uang", category: "angka_uang", bestFor: "Donut chart alokasi budget/persentase rupiah" },
  { id: "struk_modal", label: "Struk modal", category: "angka_uang", bestFor: "Rincian biaya/modal bergaya struk belanja + total" },
  { id: "tumpukan_uang", label: "Tumpukan uang", category: "angka_uang", bestFor: "Visualisasi nominal besar dengan tumpukan uang 3D" },
  { id: "perayaan_angka", label: "Perayaan angka", category: "angka_uang", bestFor: "Milestone/plakat angka besar (pengikut, target, rekor)" },
  { id: "grafik_pertumbuhan", label: "Grafik pertumbuhan", category: "angka_uang", bestFor: "Kurva naik eksponensial + counter angka besar" },
  { id: "lini_masa", label: "Lini masa", category: "angka_uang", bestFor: "Timeline perjalanan vertikal dari tahun ke tahun" },

  // 2. PRODUK & APLIKASI
  { id: "kartu_harga", label: "Kartu harga", category: "produk_aplikasi", bestFor: "Perbandingan paket/harga dengan checklist fitur" },
  { id: "produk_3d", label: "Produk 3D", category: "produk_aplikasi", bestFor: "Showcase produk gelap + callout spesifikasi" },
  { id: "tampilan_aplikasi", label: "Tampilan aplikasi", category: "produk_aplikasi", bestFor: "Mockup HP dengan grafik & notifikasi melayang" },
  { id: "demo_layar", label: "Demo layar", category: "produk_aplikasi", bestFor: "Simulasi UI/dialog ekspor/pengaturan di layar" },
  { id: "produk_terurai", label: "Produk terurai", category: "produk_aplikasi", bestFor: "Exploded view komponen lapisan demi lapisan" },
  { id: "bedah_lapisan", label: "Bedah lapisan", category: "produk_aplikasi", bestFor: "Ilustrasi susunan elemen + garis penunjuk label" },

  // 3. 6 GAYA STICKMAN SPLIT (Atas-Bawah)
  { id: "kamar_jam_merah", label: "Kamar dan jam merah", category: "stickman_split", bestFor: "Perbandingan 2 kebiasaan/pola asuh atas-bawah + jam" },
  { id: "simulasi_bulan", label: "Simulasi bulan ke bulan", category: "stickman_split", bestFor: "Simulasi efek jangka panjang (banting harga vs kualitas)" },
  { id: "dua_kamar_bertumpuk", label: "Dua kamar bertumpuk", category: "stickman_split", bestFor: "Kontras gagal berkali-kali vs konsisten di 2 ruangan" },
  { id: "lembur_vs_pulang", label: "Lembur vs pulang", category: "stickman_split", bestFor: "Perbandingan gaya kerja & dampak ke energi/hasil" },
  { id: "timelapse_rumah", label: "Timelapse rumah", category: "stickman_split", bestFor: "Perbandingan biaya hidup/keputusan seiring bulan" },
  { id: "dua_ruangan_timer", label: "Dua ruangan + timer", category: "stickman_split", bestFor: "Kontras sempat vs terlambat dengan timer" },

  // 4. 6 GAYA STICKMAN
  { id: "sinematik_malam", label: "Sinematik malam", category: "stickman", bestFor: "Adegan drama ruang gelap dengan sorotan papan/objek" },
  { id: "perumpamaan_gelap", label: "Perumpamaan gelap", category: "stickman", bestFor: "Metafora kerumunan/ikut-ikutan menuju jurang/arah" },
  { id: "satir_pipa_koin", label: "Satir pipa koin", category: "stickman", bestFor: "Metafora aliran uang/laba/gaji antar pihak" },
  { id: "dua_panel_hitung_hari", label: "Dua panel hitung hari", category: "stickman", bestFor: "Komparasi progres harian (penggerak vs perencana)" },
  { id: "sorot_lampu", label: "Sorot lampu", category: "stickman", bestFor: "Fokus spotlight pada 1 pesan emosional/beban" },
  { id: "progres_vs_menunda", label: "Progres vs menunda", category: "stickman", bestFor: "Batu bata harian vs menumpuk sekaligus di akhir" },

  // 5. KONSEP & CERITA
  { id: "gunung_es", label: "Gunung es", category: "konsep_cerita", bestFor: "Hasil tampak di permukaan vs usaha/sistem di bawah" },
  { id: "berita_utama", label: "Berita utama", category: "konsep_cerita", bestFor: "Gaya koran/headline berita dengan highlight kalimat" },
  { id: "obrolan_teks", label: "Obrolan teks", category: "konsep_cerita", bestFor: "Balon chat percakapan cepat antar 2 orang" },
  { id: "lukisan_tinta", label: "Lukisan tinta", category: "konsep_cerita", bestFor: "Visual puitis/filosofis minimalis ala tinta kaligrafi" },
  { id: "catatan_riset", label: "Catatan riset", category: "konsep_cerita", bestFor: "Papan hijau/grid + tempelan kartu riset & grafik" },
  { id: "rute_peta", label: "Rute peta", category: "konsep_cerita", bestFor: "Animasi jalur perjalanan dari titik A ke titik B di peta" },
];
