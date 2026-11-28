export type V7SceneKind =
  | "neighborhood" | "definition" | "scripture" | "speech" | "help"
  | "privacy" | "safety" | "kindness" | "respect" | "closing";

export type V7Scene = {
  id: string;
  kind: V7SceneKind;
  chapter: string;
  title: string;
  subtitle: string;
  start: number;
  duration: number;
  accent: string;
  emphasis: string[];
  imageSrc: string;
};

const env = "v7/environment/";

export const v7Project = {
  title: "ADAB & HAK BERTETANGGA",
  fps: 30,
  width: 1080,
  height: 1920,
  // Measured source VO: 144.58775 seconds. 144.6s gives 4338 frames at 30fps.
  durationSeconds: 144.6,
  voiceoverSrc: "v7/audio/adab-bertetangga-vo.mp3",
  musicSrc: "",
  scenes: [
    { id: "opening", kind: "neighborhood", chapter: "PEMBUKA", title: "KITA TIDAK HIDUP SENDIRI", subtitle: "Setiap hari, orang-orang di sekitar kita ikut merasakan bagaimana kita hidup.", start: 0, duration: 14, accent: "#E8B96B", emphasis: ["TIDAK", "SENDIRI"], imageSrc: env + "E01-jalan-lingkungan.png" },
    { id: "definition", kind: "definition", chapter: "DEFINISI", title: "APA ITU BERTETANGGA?", subtitle: "Hubungan orang-orang yang tinggal berdekatan, saling berinteraksi, dan memiliki hak serta tanggung jawab.", start: 14, duration: 12, accent: "#8CC8B0", emphasis: ["HAK", "TANGGUNG JAWAB"], imageSrc: env + "E01-jalan-lingkungan.png" },
    { id: "islam", kind: "scripture", chapter: "LANDASAN ISLAM", title: "BERBUAT BAIK KEPADA TETANGGA", subtitle: "QS. An-Nisa: 36 mengingatkan kita untuk berbuat baik kepada tetangga dekat maupun jauh.", start: 26, duration: 16, accent: "#D9C28C", emphasis: ["BERBUAT BAIK", "TETANGGA"], imageSrc: env + "E02-ruang-keluarga.png" },
    { id: "speech", kind: "speech", chapter: "ADAB 01", title: "JAGA LISAN & PERILAKU", subtitle: "Jangan mencela, menyebarkan aib, membuat gaduh, atau mengganggu ketenangan.", start: 42, duration: 13, accent: "#E58D7D", emphasis: ["JAGA LISAN", "JANGAN MENGGANGGU"], imageSrc: env + "E01-jalan-lingkungan.png" },
    { id: "help", kind: "help", chapter: "ADAB 02", title: "PEDULI & SALING MENOLONG", subtitle: "Ketika tetangga kesulitan atau sakit, hadirkan perhatian sesuai kemampuan.", start: 55, duration: 9, accent: "#E8B96B", emphasis: ["PEDULI", "MENOLONG"], imageSrc: env + "E03-teras-dan-pagar.png" },
    { id: "privacy", kind: "privacy", chapter: "ADAB 03", title: "HORMATI PRIVASI", subtitle: "Jangan mengintip, mencampuri urusan pribadi, atau menyebarkan cerita yang dipercayakan.", start: 64, duration: 12, accent: "#9DB9E8", emphasis: ["HORMATI PRIVASI"], imageSrc: env + "E03-teras-dan-pagar.png" },
    { id: "safety", kind: "safety", chapter: "HAK TETANGGA", title: "BERHAK MERASA AMAN", subtitle: "Tetangga berhak bebas dari kebisingan, gangguan, dan tindakan yang merugikan.", start: 76, duration: 17, accent: "#8CC8B0", emphasis: ["MERASA AMAN"], imageSrc: env + "E01-jalan-lingkungan.png" },
    { id: "kindness", kind: "kindness", chapter: "HAK TETANGGA", title: "KEBAIKAN KECIL, DAMPAK BESAR", subtitle: "Menyapa, tersenyum, berbagi makanan, dan saling membantu menguatkan hubungan.", start: 93, duration: 13, accent: "#E8B96B", emphasis: ["KEBAIKAN KECIL", "DAMPAK BESAR"], imageSrc: env + "E04-jalan-saat-hujan.png" },
    { id: "respect", kind: "respect", chapter: "HAK TETANGGA", title: "HORMATI SETIAP TETANGGA", subtitle: "Perbedaan latar belakang bukan alasan untuk merendahkan atau berlaku tidak adil.", start: 106, duration: 14, accent: "#B9A3E8", emphasis: ["HORMATI", "SETIAP TETANGGA"], imageSrc: env + "E01-jalan-lingkungan.png" },
    { id: "closing", kind: "closing", chapter: "PENUTUP", title: "JAGA HAK TETANGGA, RAWAT KERUKUNAN", subtitle: "Jangan mengganggu. Ringankan kesulitan. Hadirkan kebaikan.", start: 120, duration: 24.6, accent: "#E8B96B", emphasis: ["JAGA HAK", "RAWAT KERUKUNAN"], imageSrc: env + "E01-jalan-lingkungan.png" },
  ] satisfies V7Scene[],
} as const;
