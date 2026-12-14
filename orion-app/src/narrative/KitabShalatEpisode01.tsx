import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  Easing,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type Chapter = {
  id: string;
  title: string;
  eyebrow: string;
  start: number;
  duration: number;
  accent: string;
  line: string;
  visual: "foundation" | "definition" | "journey" | "clock" | "pillar" | "hadith" | "fiqh" | "closing";
  beats: { text: string; at: number; length: number }[];
};

const TOTAL_FRAMES = 6299;
const PALETTE = {
  emerald: "#062C27",
  deep: "#041B19",
  gold: "#D8B66A",
  ivory: "#F4EEDF",
  muted: "#B9C4B8",
  charcoal: "#101A17",
  coral: "#C77C68",
  sage: "#8DAF91",
};

const chapters: Chapter[] = [
  {
    id: "01",
    title: "SATU IBADAH, LIMA WAKTU",
    eyebrow: "RUBU' IBADAT / PEMBUKA",
    start: 0,
    duration: 500,
    accent: PALETTE.gold,
    line: "Salat bukan sekadar rutinitas. Ia adalah kewajiban yang harus dijaga.",
    visual: "foundation",
    beats: [
      { text: "SATU IBADAH", at: 32, length: 74 },
      { text: "LIMA WAKTU", at: 188, length: 72 },
      { text: "JANGAN PERNAH DITINGGALKAN", at: 340, length: 112 },
    ],
  },
  {
    id: "02",
    title: "APA ITU SALAT?",
    eyebrow: "FONDASI / DEFINISI",
    start: 500,
    duration: 703,
    accent: PALETTE.gold,
    line: "Rangkaian ucapan dan perbuatan tertentu, diawali takbiratul ihram dan diakhiri salam.",
    visual: "definition",
    beats: [
      { text: "الصَّلَاةُ", at: 24, length: 90 },
      { text: "DOA", at: 170, length: 70 },
      { text: "UCAPAN + PERBUATAN", at: 340, length: 100 },
      { text: "TAKBIR  →  SALAM", at: 535, length: 110 },
    ],
  },
  {
    id: "03",
    title: "PERINTAH DARI LANGIT",
    eyebrow: "SEJARAH / ISRA' MI'RAJ",
    start: 1203,
    duration: 703,
    accent: PALETTE.gold,
    line: "Kewajiban salat lima waktu ditetapkan pada malam Isra' Mi'raj.",
    visual: "journey",
    beats: [
      { text: "ISRA' MI'RAJ", at: 70, length: 100 },
      { text: "PERINTAH LANGSUNG", at: 280, length: 110 },
      { text: "LIMA WAKTU", at: 500, length: 100 },
    ],
  },
  {
    id: "04",
    title: "SALAT DAN WAKTU",
    eyebrow: "AL-QUR'AN / AN-NISA' 103",
    start: 1906,
    duration: 563,
    accent: PALETTE.sage,
    line: "Salat merupakan kewajiban yang telah ditentukan waktunya bagi orang-orang beriman.",
    visual: "clock",
    beats: [
      { text: "SALAT MEMILIKI WAKTU", at: 60, length: 100 },
      { text: "مَوْقُوتًا", at: 260, length: 100 },
      { text: "BUKAN SESUKA HATI", at: 420, length: 95 },
    ],
  },
  {
    id: "05",
    title: "TIANG AGAMA",
    eyebrow: "KEDUDUKAN / RUKUN ISLAM",
    start: 2469,
    duration: 719,
    accent: PALETTE.gold,
    line: "Salat adalah rukun Islam kedua dan tetap wajib sesuai kemampuan.",
    visual: "pillar",
    beats: [
      { text: "RUKUN ISLAM KE-2", at: 65, length: 100 },
      { text: "AMALAN PERTAMA DIHISAB", at: 275, length: 115 },
      { text: "SESUAI KEMAMPUAN", at: 510, length: 110 },
    ],
  },
  {
    id: "06",
    title: "PERINGATAN KERAS",
    eyebrow: "HADIS / RIWAYAT MUSLIM",
    start: 3188,
    duration: 781,
    accent: PALETTE.coral,
    line: "Meninggalkan salat bukan perkara ringan.",
    visual: "hadith",
    beats: [
      { text: "تَرْكُ الصَّلَاةِ", at: 80, length: 110 },
      { text: "MENINGGALKAN SALAT", at: 290, length: 100 },
      { text: "BUKAN PERKARA RINGAN", at: 550, length: 125 },
    ],
  },
  {
    id: "07",
    title: "DUA KEADAAN",
    eyebrow: "FIKIH / MAZHAB SYAFI'I",
    start: 3969,
    duration: 1250,
    accent: PALETTE.gold,
    line: "Mengingkari kewajiban berbeda hukumnya dengan meninggalkan karena malas.",
    visual: "fiqh",
    beats: [
      { text: "MENGINGKARI KEWAJIBAN", at: 120, length: 135 },
      { text: "MENINGGALKAN KARENA MALAS", at: 560, length: 150 },
      { text: "DUA KEADAAN, DUA KONSEKUENSI", at: 1000, length: 155 },
    ],
  },
  {
    id: "08",
    title: "JAGALAH SALAT",
    eyebrow: "PENUTUP / RUBU' IBADAT",
    start: 5219,
    duration: 1080,
    accent: PALETTE.gold,
    line: "Jaga salat lima waktu. Jangan tunggu sampai kehilangan kesempatan.",
    visual: "closing",
    beats: [
      { text: "JAGALAH SALAT", at: 120, length: 140 },
      { text: "LIMA WAKTU", at: 480, length: 110 },
      { text: "JANGAN TINGGALKAN", at: 760, length: 130 },
    ],
  },
];

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

/** Staggered entrance with eased travel, overshoot, and a soft settle. */
const KineticReveal: React.FC<{ children: React.ReactNode; delay?: number; distance?: number; scaleFrom?: number; style?: React.CSSProperties }> = ({ children, delay = 0, distance = 34, scaleFrom = 0.94, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - delay;
  const progress = spring({ frame: Math.max(0, local), fps, config: { damping: 14, stiffness: 145, mass: 0.62 } });
  const opacity = interpolate(local, [0, 9], [0, 1], clamp);
  const eased = interpolate(local, [0, 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const settle = Math.min(1, progress);
  return <div style={{ opacity, transform: `translate3d(0,${(1 - eased) * distance}px,0) scale(${scaleFrom + settle * (1 - scaleFrom)})`, transformOrigin: "50% 60%", willChange: "transform, opacity", ...style }}>{children}</div>;
};

const FadeText: React.FC<{ children: React.ReactNode; delay?: number; size?: number; color?: string; align?: "left" | "center" | "right" }> = ({
  children, delay = 0, size = 54, color = PALETTE.ivory, align = "left",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 18, stiffness: 115 } });
  return (
    <div style={{
      color, fontSize: size, fontWeight: 900, lineHeight: 0.98, textAlign: align,
      opacity: p, translate: `0 ${(1 - p) * 38}px`, letterSpacing: -1.5,
    }}>{children}</div>
  );
};

const Glow: React.FC<{ x: number; y: number; size: number; delay?: number; color?: string }> = ({ x, y, size, delay = 0, color = PALETTE.gold }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + 28], [0, 1], clamp);
  const pulse = 0.9 + Math.sin((frame - delay) / 17) * 0.08;
  return <div style={{
    position: "absolute", left: `${x}%`, top: `${y}%`, width: size, height: size,
    borderRadius: "50%", background: color, opacity: p * 0.72, scale: pulse,
    boxShadow: `0 0 28px ${color}, 0 0 90px ${color}`,
  }} />;
};

const MosqueSilhouette: React.FC<{ opacity?: number }> = ({ opacity = 0.7 }) => (
  <svg viewBox="0 0 900 420" style={{ width: "100%", height: "auto", opacity }} aria-hidden>
    <g fill="#0B4238" stroke={PALETTE.gold} strokeOpacity=".28" strokeWidth="3">
      <path d="M40 380V230H180V380M150 380V180Q220 70 290 180V380M270 380V220H390V380M390 380V170Q490 45 590 170V380M590 380V220H710V380M700 380V180Q770 70 840 180V380Z"/>
      <path d="M455 170Q490 35 525 170Z" fill={PALETTE.gold} fillOpacity=".18"/>
      <path d="M205 180Q220 100 235 180M755 180Q770 100 785 180" fill="none"/>
      <path d="M490 38V0M220 75V40M770 75V40" stroke={PALETTE.gold} strokeWidth="5"/>
      <path d="M0 380H900" strokeWidth="7"/>
    </g>
  </svg>
);

const PrayerMat: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [10, 55], [0, 1], clamp);
  return (
    <div style={{
      width: 430, height: 690, borderRadius: 28, border: `5px solid ${PALETTE.gold}`,
      background: "linear-gradient(145deg,#0B5145,#06352E 60%,#092A26)",
      opacity: p, scale: interpolate(frame, [0, 65], [0.72, 1], clamp),
      boxShadow: "0 30px 100px rgba(0,0,0,.5)", position: "relative",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <div style={{ position: "absolute", inset: 24, border: "2px solid rgba(216,182,106,.48)", borderRadius: 18 }} />
      <div style={{ width: 250, height: 420, border: "3px solid rgba(216,182,106,.7)", borderRadius: "50% 50% 16px 16px", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 170, height: 300, border: "2px solid rgba(216,182,106,.5)", borderRadius: "50% 50% 12px 12px" }} />
      </div>
    </div>
  );
};

const FiveOrbits: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "relative", width: 520, height: 520 }}>
      <div style={{ position: "absolute", inset: 55, border: `2px solid ${PALETTE.gold}`, borderRadius: "50%", opacity: 0.55 }} />
      {Array.from({ length: 5 }, (_, i) => {
        const angle = (i / 5) * Math.PI * 2 - Math.PI / 2 + frame * 0.006;
        return <Glow key={i} x={50 + Math.cos(angle) * 43} y={50 + Math.sin(angle) * 43} size={28} delay={i * 12} />;
      })}
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: PALETTE.gold, fontSize: 28, fontWeight: 900, letterSpacing: 4, transform: `rotate(${Math.sin(frame / 36) * 2}deg) scale(${1 + Math.sin(frame / 24) * 0.035})` }}>الصَّلَاةُ</div>
    </div>
  );
};

const DefinitionFlow: React.FC = () => {
  const frame = useCurrentFrame();
  const items = ["TAKBIRATUL IHRAM", "UCAPAN & PERBUATAN", "SALAM"];
  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 28 }}>
      {items.map((item, i) => {
        const p = spring({ frame: Math.max(0, frame - (35 + i * 42)), fps: 30, config: { damping: 15, stiffness: 130 } });
        return <div key={item} style={{ display: "flex", alignItems: "center", gap: 20, opacity: p, translate: `${(1 - p) * 65}px 0` }}>
          <div style={{ width: 58, height: 58, borderRadius: "50%", background: PALETTE.gold, color: PALETTE.deep, display: "grid", placeItems: "center", fontSize: 26, fontWeight: 950 }}>{i + 1}</div>
          <div style={{ flex: 1, padding: "22px 24px", border: "1px solid rgba(216,182,106,.5)", background: "rgba(255,255,255,.05)", color: PALETTE.ivory, fontSize: 25, fontWeight: 900 }}>{item}</div>
        </div>;
      })}
    </div>
  );
};

const NightJourney: React.FC = () => {
  const frame = useCurrentFrame();
  const path = interpolate(frame, [0, 160], [0, 100], clamp);
  return (
    <div style={{ position: "relative", width: "100%", height: 650, overflow: "hidden" }}>
      {Array.from({ length: 34 }, (_, i) => <Glow key={i} x={(i * 37) % 96 + 2} y={(i * 23) % 70 + 3} size={i % 5 === 0 ? 7 : 4} delay={i * 2} color="#F7E8BD" />)}
      <svg viewBox="0 0 900 620" style={{ width: "100%", height: "100%", position: "absolute", inset: 0 }}>
        <defs><linearGradient id="nightPath" x1="0" x2="1"><stop offset="0%" stopColor="#D8B66A" stopOpacity="0"/><stop offset="100%" stopColor="#F7E8BD"/></linearGradient></defs>
        <path d="M80 480 C230 360 320 500 450 330 S680 250 820 80" fill="none" stroke="url(#nightPath)" strokeWidth="7" strokeDasharray="1200" strokeDashoffset={1200 - path * 12}/>
        <circle cx="820" cy="80" r="30" fill={PALETTE.gold} opacity=".7"/>
      </svg>
      <div style={{ position: "absolute", bottom: 12, width: "100%" }}><MosqueSilhouette /></div>
      <div style={{ position: "absolute", top: 55, left: 30, right: 30, textAlign: "center", color: PALETTE.gold, fontSize: 24, fontWeight: 900, letterSpacing: 4 }}>ISRA' MI'RAJ</div>
      <div style={{ position: "absolute", top: 105, left: 30, right: 30, textAlign: "center", color: PALETTE.ivory, fontSize: 17, fontWeight: 800, letterSpacing: 2 }}>± 1 TAHUN SEBELUM HIJRAH</div>
    </div>
  );
};

const PrayerClock: React.FC = () => {
  const frame = useCurrentFrame();
  const rotation = frame * 1.5;
  return (
    <div style={{ position: "relative", width: 520, height: 520, border: `8px solid ${PALETTE.gold}`, borderRadius: "50%", boxShadow: "0 0 70px rgba(216,182,106,.22)" }}>
      <div style={{ position: "absolute", inset: 28, border: "2px solid rgba(216,182,106,.35)", borderRadius: "50%" }} />
      {Array.from({ length: 5 }, (_, i) => {
        const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
        return <div key={i} style={{ position: "absolute", width: 24, height: 24, borderRadius: "50%", background: PALETTE.sage, left: `calc(50% + ${Math.cos(angle) * 215}px - 12px)`, top: `calc(50% + ${Math.sin(angle) * 215}px - 12px)`, boxShadow: "0 0 24px rgba(141,175,145,.8)" }} />;
      })}
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 12, height: 180, background: PALETTE.ivory, transformOrigin: "50% 0%", rotate: `${rotation}deg`, borderRadius: 8 }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 13, height: 135, background: PALETTE.gold, transformOrigin: "50% 0%", rotate: `${-rotation * 1.8}deg`, borderRadius: 8 }} />
      <div style={{ position: "absolute", left: "50%", top: "50%", width: 28, height: 28, background: PALETTE.gold, borderRadius: "50%", translate: "-50% -50%" }} />
    </div>
  );
};

const QuranVerseCard: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [45, 95], [0, 1], clamp);
  return (
    <div style={{ width: "100%", padding: "24px 26px", background: "rgba(4,27,25,.82)", border: "1px solid rgba(216,182,106,.55)", boxShadow: "0 18px 55px rgba(0,0,0,.22)" }}>
      <KineticReveal delay={5} distance={24}><div dir="rtl" style={{ fontFamily: "'Noto Naskh Arabic',serif", color: PALETTE.ivory, fontSize: 31, lineHeight: 1.85, textAlign: "center" }}>
        فَإِذَا قَضَيْتُمُ الصَّلَاةَ فَاذْكُرُوا اللَّهَ قِيَامًا وَقُعُودًا وَعَلَىٰ جُنُوبِكُمْ ۚ فَإِذَا اطْمَأْنَنْتُمْ فَأَقِيمُوا الصَّلَاةَ ۚ إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَوْقُوتًا
      </div></KineticReveal>
      <KineticReveal delay={24} distance={18}><div style={{ marginTop: 18, color: PALETTE.ivory, fontSize: 21, lineHeight: 1.3, textAlign: "center" }}>“Sungguh, salat itu adalah kewajiban yang ditentukan waktunya bagi orang-orang yang beriman.”</div></KineticReveal>
      <KineticReveal delay={40} distance={14}><div style={{ marginTop: 14, textAlign: "center", color: PALETTE.gold, fontSize: 18, fontWeight: 900 }}>QS. AN-NISA' : 103</div></KineticReveal>
    </div>
  );
};

const AbilityPoses: React.FC = () => {
  const frame = useCurrentFrame();
  const poses = [
    { label: "BERDIRI", delay: 0, kind: "standing" },
    { label: "DUDUK", delay: 22, kind: "sitting" },
    { label: "BERBARING", delay: 44, kind: "lying" },
  ];
  return (
    <div style={{ position: "absolute", left: 10, right: 10, bottom: 0, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
      {poses.map((pose) => (
          <KineticReveal key={pose.kind} delay={pose.delay} distance={30} scaleFrom={0.88}>
          <div style={{ padding: "12px 8px", textAlign: "center", background: "rgba(4,27,25,.9)", border: "1px solid rgba(216,182,106,.45)" }}>
            <svg viewBox="0 0 140 100" width="100%" height="86">
              <g fill="none" stroke={PALETTE.gold} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
                <circle cx={pose.kind === "lying" ? 28 : 70} cy={pose.kind === "lying" ? 49 : 15} r="10" fill={PALETTE.gold} stroke="none"/>
                {pose.kind === "standing" ? <><path d="M70 28V64M70 39L43 55M70 39L97 55M70 64L48 91M70 64L92 91"/></> : null}
                {pose.kind === "sitting" ? <><path d="M70 28L70 57L43 70L92 70M70 57L98 88M43 70L30 88"/></> : null}
                {pose.kind === "lying" ? <><path d="M43 49L83 49L112 49M62 49L50 76M84 49L106 76M62 49L45 35"/></> : null}
              </g>
            </svg>
            <div style={{ color: PALETTE.ivory, fontSize: 16, fontWeight: 900, letterSpacing: 1 }}>{pose.label}</div>
          </div>
          </KineticReveal>
      ))}
    </div>
  );
};

const PillarScene: React.FC = () => {
  const frame = useCurrentFrame();
  const lift = interpolate(frame, [20, 100], [120, 0], clamp);
  return (
    <div style={{ position: "relative", width: 620, height: 700 }}>
      <KineticReveal delay={5} distance={55} scaleFrom={0.92}><div style={{ position: "absolute", left: 110, right: 110, bottom: 205, height: 72, background: "#0B4B40", border: `3px solid ${PALETTE.gold}`, transform: "skewY(-8deg)", boxShadow: "0 30px 60px rgba(0,0,0,.4)" }} /></KineticReveal>
      <KineticReveal delay={22} distance={80} scaleFrom={0.86}><div style={{ position: "absolute", left: 240, bottom: 270, width: 140, height: 340, background: "linear-gradient(90deg,#947B48,#E3C77D,#9E854E)", border: "4px solid #E9D59E", translate: `0 ${lift}px`, boxShadow: "0 0 55px rgba(216,182,106,.2)" }} /></KineticReveal>
      <KineticReveal delay={42} distance={38} scaleFrom={0.9}><div style={{ position: "absolute", left: 185, bottom: 595, width: 250, height: 42, background: PALETTE.gold, transform: "skewY(-8deg)", boxShadow: "0 15px 40px rgba(0,0,0,.4)" }} /></KineticReveal>
      <div style={{ position: "absolute", top: 0, width: "100%", textAlign: "center", color: PALETTE.gold, fontSize: 22, fontWeight: 900, letterSpacing: 3 }}>FONDASI YANG MENOPANG</div>
      <AbilityPoses />
    </div>
  );
};

const HadithPanel: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [35, 90], [0, 1], clamp);
  return (
    <div style={{ width: "100%", padding: 34, border: `2px solid ${PALETTE.coral}`, background: "rgba(16,26,23,.86)", boxShadow: "0 30px 90px rgba(0,0,0,.4)" }}>
      <KineticReveal delay={6} distance={26}><div dir="rtl" style={{ fontFamily: "'Noto Naskh Arabic',serif", fontSize: 46, lineHeight: 1.8, color: PALETTE.ivory, textAlign: "center" }}>تَرْكُ الصَّلَاةِ</div></KineticReveal>
      <KineticReveal delay={20} distance={18}><div style={{ height: 3, background: PALETTE.coral, margin: "28px 0", transformOrigin: "left", transform: `scaleX(${interpolate(frame, [20, 42], [0, 1], clamp)})` }} /></KineticReveal>
      <KineticReveal delay={30} distance={24}><div style={{ color: PALETTE.ivory, fontSize: 30, lineHeight: 1.25, fontWeight: 850, textAlign: "center" }}>“Batas antara seseorang dengan kesyirikan dan kekafiran adalah meninggalkan salat.”</div></KineticReveal>
      <KineticReveal delay={48} distance={16}><div style={{ marginTop: 24, color: PALETTE.muted, fontSize: 20, textAlign: "center", letterSpacing: 2 }}>HR. MUSLIM · JABIR BIN ABDILLAH</div></KineticReveal>
    </div>
  );
};

const FiqhSplit: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [20, 85], [0, 1], clamp);
  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <KineticReveal delay={10} distance={44} scaleFrom={0.9}><div style={{ padding: 22, background: "rgba(199,124,104,.12)", border: `2px solid ${PALETTE.coral}` }}>
          <div style={{ color: PALETTE.coral, fontSize: 21, fontWeight: 950, letterSpacing: 2 }}>01 / PENGINGKARAN</div>
          <div style={{ color: PALETTE.ivory, fontSize: 26, fontWeight: 900, marginTop: 24 }}>Mengingkari kewajiban salat</div>
          <div style={{ color: PALETTE.muted, fontSize: 17, lineHeight: 1.25, marginTop: 12 }}>Dalam kondisi yang dijelaskan naskah.</div>
          <div style={{ color: PALETTE.coral, fontSize: 31, fontWeight: 950, marginTop: 24 }}>MURTAD</div>
        </div></KineticReveal>
        <KineticReveal delay={30} distance={44} scaleFrom={0.9}><div style={{ padding: 22, background: "rgba(141,175,145,.12)", border: `2px solid ${PALETTE.sage}` }}>
          <div style={{ color: PALETTE.sage, fontSize: 21, fontWeight: 950, letterSpacing: 2 }}>02 / KEMALASAN</div>
          <div style={{ color: PALETTE.ivory, fontSize: 26, fontWeight: 900, marginTop: 24 }}>Meninggalkan karena malas</div>
          <div style={{ color: PALETTE.muted, fontSize: 17, lineHeight: 1.25, marginTop: 12 }}>Tetap meyakini salat adalah kewajiban.</div>
          <div style={{ color: PALETTE.sage, fontSize: 25, fontWeight: 950, marginTop: 24 }}>TIDAK KAFIR · DOSA BESAR</div>
        </div></KineticReveal>
      </div>
      <KineticReveal delay={62} distance={24}><div style={{ padding: 20, borderLeft: `7px solid ${PALETTE.gold}`, background: "rgba(216,182,106,.1)", color: PALETTE.ivory, fontSize: 22, lineHeight: 1.3 }}>
        Ringkasan fikih klasik. Penerapan hukum terhadap individu bukan kewenangan pribadi.
      </div></KineticReveal>
    </div>
  );
};

const SceneVisual: React.FC<{ chapter: Chapter }> = ({ chapter }) => {
  switch (chapter.visual) {
    case "foundation":
      return <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}><PrayerMat /><FiveOrbits /></div>;
    case "definition":
      return <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 48 }}><FadeText size={94} align="center">الصَّلَاةُ</FadeText><FadeText size={35} color={PALETTE.gold} align="center">DOA · UCAPAN · PERBUATAN</FadeText><DefinitionFlow /></div>;
    case "journey":
      return <NightJourney />;
    case "clock":
      return <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}><PrayerClock /><QuranVerseCard /><div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>{["FAJAR","ZUHUR","ASAR","MAGHRIB","ISYA"].map((x, i) => <KineticReveal key={x} delay={72 + i * 9} distance={20} scaleFrom={0.82}><span style={{ display: "inline-block", padding: "12px 16px", border: "1px solid rgba(141,175,145,.6)", color: PALETTE.ivory, fontSize: 19, fontWeight: 850 }}>{x}</span></KineticReveal>)}</div></div>;
    case "pillar":
      return <PillarScene />;
    case "hadith":
      return <HadithPanel />;
    case "fiqh":
      return <FiqhSplit />;
    case "closing":
      return <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}><MosqueSilhouette /><PrayerMat /><FiveOrbits /></div>;
  }
};

const ChapterScene: React.FC<{ chapter: Chapter }> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inProgress = interpolate(frame, [0, 24], [0, 1], clamp);
  const beat = chapter.beats.reduce((active, item) => frame >= item.at ? item : active, chapter.beats[0]);
  const beatProgress = spring({ frame: Math.max(0, frame - beat.at), fps, config: { damping: 17, stiffness: 125 } });
  const fadeOut = interpolate(frame, [chapter.duration - 24, chapter.duration], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, #0C453B 0%, ${PALETTE.emerald} 46%, ${PALETTE.deep} 100%)`, color: PALETTE.ivory, padding: "92px 64px 94px", overflow: "hidden", opacity: fadeOut }}>
      <AbsoluteFill style={{ opacity: 0.12, backgroundImage: "linear-gradient(rgba(216,182,106,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(216,182,106,.18) 1px, transparent 1px)", backgroundSize: "64px 64px" }} />
      <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", height: "100%", opacity: inProgress }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <KineticReveal delay={0} distance={18}><div style={{ color: chapter.accent, fontSize: 18, fontWeight: 950, letterSpacing: 4 }}>{chapter.eyebrow}</div></KineticReveal>
          <KineticReveal delay={9} distance={12}><div style={{ color: PALETTE.muted, fontSize: 18, fontWeight: 850 }}>{chapter.id} / 08</div></KineticReveal>
        </div>
        <KineticReveal delay={7} distance={42} scaleFrom={0.96}><div style={{ marginTop: 32, fontSize: chapter.title.length > 22 ? 48 : 62, lineHeight: 0.98, fontWeight: 950, letterSpacing: -2 }}>{chapter.title}</div></KineticReveal>
        <div style={{ marginTop: 28, height: 5, width: 180, background: chapter.accent, scale: `${inProgress} 1`, transformOrigin: "left" }} />
        <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 0" }}>
          <SceneVisual chapter={chapter} />
        </div>
        <KineticReveal delay={16} distance={22}><div style={{ padding: "24px 26px", borderLeft: `7px solid ${chapter.accent}`, background: "rgba(0,0,0,.28)", fontSize: 25, lineHeight: 1.22, fontWeight: 800 }}>
          {chapter.line}
        </div></KineticReveal>
        <div style={{ minHeight: 92, display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 18 }}>
          <div key={beat.text} style={{ color: chapter.accent, fontSize: beat.text.length > 22 ? 31 : 42, fontWeight: 950, textAlign: "center", letterSpacing: 1, opacity: beatProgress, scale: 0.9 + beatProgress * 0.1 }}>{beat.text}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", color: PALETTE.muted, fontSize: 14, fontWeight: 850, letterSpacing: 3 }}>
          <span>رُبْعُ الْعِبَادَاتِ</span><span>KITAB SHALAT · EPISODE 01</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const KitabShalatEpisode01: React.FC = () => (
  <AbsoluteFill>
    <Audio src={staticFile("audio/bab_sholat.mp3")} volume={1} />
    {chapters.map((chapter) => (
      <Sequence key={chapter.id} from={chapter.start} durationInFrames={chapter.duration}>
        <ChapterScene chapter={chapter} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const KITAB_SHALAT_EPISODE_01_DURATION = TOTAL_FRAMES;
