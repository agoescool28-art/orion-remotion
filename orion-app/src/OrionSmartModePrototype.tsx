import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const ink = "#F4F1E8";
const muted = "#A9B5B1";
const lime = "#D8F36A";
const orange = "#FF8A4C";
const cyan = "#6EE7E0";

const Panel: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{
    background: "rgba(13,25,29,.78)",
    border: "1px solid rgba(220,240,225,.18)",
    borderRadius: 28,
    boxShadow: "0 24px 70px rgba(0,0,0,.25)",
    ...style,
  }}>{children}</div>
);

const Label: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = lime }) => (
  <div style={{ color, fontSize: 22, fontWeight: 800, letterSpacing: 5, textTransform: "uppercase" }}>{children}</div>
);

const Headline: React.FC<{ top: string; bottom: string; accent?: string; frame: number }> = ({ top, bottom, accent = lime, frame }) => {
  const a = spring({ frame: frame - 8, fps: 30, config: { damping: 15, stiffness: 120 } });
  const b = spring({ frame: frame - 19, fps: 30, config: { damping: 13, stiffness: 105 } });
  return <div style={{ position: "absolute", left: 70, right: 70, top: 190 }}>
    <div style={{ color: ink, fontSize: 78, lineHeight: .98, fontWeight: 900, letterSpacing: -4,
      opacity: interpolate(a, [0, 1], [0, 1]), transform: `translateX(${interpolate(a, [0, 1], [-90, 0])}px)` }}>{top}</div>
    <div style={{ color: accent, fontSize: 88, lineHeight: .98, fontWeight: 900, letterSpacing: -5,
      opacity: interpolate(b, [0, 1], [0, 1]), transform: `translateY(${interpolate(b, [0, 1], [75, 0])}px)` }}>{bottom}</div>
  </div>;
};

const SceneOne: React.FC<{ frame: number }> = ({ frame }) => {
  const belt = (frame * 5) % 180;
  const machine = spring({ frame: frame - 32, fps: 30, config: { damping: 12, stiffness: 100 } });
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 72% 64%, #24494A 0%, #10272B 42%, #09171C 100%)", color: ink }}>
    <div style={{ position: "absolute", inset: 0, opacity: .13, backgroundImage: "linear-gradient(rgba(255,255,255,.16) 1px, transparent 1px),linear-gradient(90deg,rgba(255,255,255,.16) 1px,transparent 1px)", backgroundSize: "54px 54px", transform: "perspective(600px) rotateX(58deg) scale(1.8)", transformOrigin: "bottom" }} />
    <Label>ORION / SMART MODE HYBRID</Label>
    <Headline top="ALIRAN" bottom="PRODUKSI" frame={frame} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 700, height: 480, transform: "perspective(900px) rotateX(55deg) rotateZ(-9deg)", transformOrigin: "center" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, height: 130, borderRadius: 20, background: "linear-gradient(90deg,#263C40,#6C8880,#263C40)", border: "3px solid #89A69A", boxShadow: "0 30px 50px #0008" }} />
      {Array.from({ length: 7 }, (_, i) => <div key={i} style={{ position: "absolute", top: 185, left: ((i * 180 + belt) % 1120) - 100, width: 100, height: 95, borderRadius: 12, background: i % 2 ? orange : lime, boxShadow: "0 16px 20px #0008", transform: "translateZ(20px)" }} />)}
      <div style={{ position: "absolute", left: 350, top: 0, width: 250, height: 210, background: "linear-gradient(135deg,#E7E4D4,#718B82)", border: "8px solid #A7BDB1", borderRadius: 18, transform: `translateY(${interpolate(machine,[0,1],[80,0])}px)`, boxShadow: "0 30px 40px #0009" }}>
        <div style={{ position: "absolute", left: 35, right: 35, top: 35, height: 100, background: "#13282B", borderRadius: 12, border: "5px solid #B9D2C4" }} />
        <div style={{ position: "absolute", left: 92, top: 135, width: 50, height: 90, background: orange, borderRadius: 10 }} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 320, width: 180, height: 65, borderRadius: 12, background: "#D8F36A", color: "#102326", fontSize: 25, fontWeight: 900, display: "grid", placeItems: "center" }}>INPUT</div>
      <div style={{ position: "absolute", right: 0, top: 320, width: 180, height: 65, borderRadius: 12, background: cyan, color: "#102326", fontSize: 25, fontWeight: 900, display: "grid", placeItems: "center" }}>OUTPUT</div>
    </div>
    <Panel style={{ position: "absolute", left: 70, right: 70, bottom: 170, padding: 28 }}>
      <div style={{ fontSize: 29, lineHeight: 1.25, color: muted }}>Setiap proses saling terhubung. Satu titik melambat, seluruh aliran ikut tertahan.</div>
    </Panel>
    <div style={{ position: "absolute", right: 70, top: 80, color: lime, fontSize: 24, fontWeight: 800 }}>01 — FLOW</div>
  </AbsoluteFill>;
};

const SceneTwo: React.FC<{ frame: number }> = ({ frame }) => {
  const pulse = .5 + Math.sin(frame * .22) * .5;
  const queue = interpolate(frame, [0, 70], [1, 8], clamp);
  const gauge = interpolate(frame, [0, 100], [22, 94], clamp);
  return <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 55%, #543327 0%, #271E22 42%, #10171C 100%)", color: ink }}>
    <Label>DIAGNOSIS / BOTTLENECK</Label>
    <Headline top="SATU TITIK" bottom="MENGHAMBAT" accent={orange} frame={frame} />
    <div style={{ position: "absolute", top: 680, left: 65, right: 65, height: 360 }}>
      <div style={{ position: "absolute", top: 170, left: 0, right: 0, height: 70, borderRadius: 35, background: "linear-gradient(90deg,#596B67,#A6B6A6,#596B67)", border: "4px solid #D2D9C9" }} />
      {Array.from({ length: 8 }, (_, i) => <div key={i} style={{ position: "absolute", top: 115, left: 15 + i * 125, width: 86, height: 86, borderRadius: 12, background: i > 4 ? orange : lime, border: "4px solid #18292B", transform: `translateY(${Math.sin(frame * .18 + i) * 5}px)`, boxShadow: "0 10px 24px #0009" }} />)}
      <div style={{ position: "absolute", left: 560, top: 45, width: 155, height: 215, borderRadius: "24px 24px 12px 12px", background: "#D6D7C6", border: "8px solid #F2A16F", boxShadow: `0 0 ${30 + pulse * 35}px rgba(255,138,76,.5)` }}>
        <div style={{ position: "absolute", left: 22, right: 22, top: 28, height: 80, background: "#24363A", borderRadius: 12 }} />
        <div style={{ position: "absolute", left: 45, top: 128, width: 48, height: 70, background: orange, borderRadius: 8 }} />
      </div>
      <div style={{ position: "absolute", left: 555, top: 0, color: orange, fontSize: 28, fontWeight: 900, letterSpacing: 3 }}>BOTTLENECK</div>
    </div>
    <Panel style={{ position: "absolute", left: 70, right: 70, top: 1130, padding: 34 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <Label color={orange}>WIP / MENUMPUK</Label><div style={{ color: orange, fontSize: 54, fontWeight: 900 }}>{Math.round(queue)} UNIT</div>
      </div>
      <div style={{ height: 18, marginTop: 24, background: "#344346", borderRadius: 20, overflow: "hidden" }}>
        <div style={{ width: `${gauge}%`, height: "100%", background: `linear-gradient(90deg,${lime},${orange})`, borderRadius: 20 }} />
      </div>
      <div style={{ marginTop: 24, fontSize: 29, lineHeight: 1.2, color: muted }}>Antrean membesar. Mesin lain menunggu. Kapasitas sistem turun.</div>
    </Panel>
    <div style={{ position: "absolute", right: 70, top: 80, color: orange, fontSize: 24, fontWeight: 800 }}>02 — FIND</div>
  </AbsoluteFill>;
};

const SceneThree: React.FC<{ frame: number }> = ({ frame }) => {
  const reveal = spring({ frame: frame - 25, fps: 30, config: { damping: 14, stiffness: 90 } });
  const rotate = interpolate(frame, [0, 150], [0, 360]);
  const steps = ["AMATI", "UJI", "STANDARKAN"];
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, #284D45 0%, #122E2C 48%, #091A1D 100%)", color: ink }}>
    <Label>IMPROVEMENT / KAIZEN</Label>
    <Headline top="PERBAIKI" bottom="SISTEMNYA" frame={frame} />
    <div style={{ position: "absolute", top: 700, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div style={{ width: 500, height: 500, border: "5px dashed rgba(216,243,106,.6)", borderRadius: "50%", transform: `rotate(${rotate}deg)`, display: "grid", placeItems: "center" }}>
        <div style={{ width: 330, height: 330, borderRadius: "50%", background: "rgba(216,243,106,.1)", border: "2px solid rgba(216,243,106,.4)", display: "grid", placeItems: "center" }}>
          <div style={{ color: lime, fontSize: 100, fontWeight: 900, transform: `rotate(-${rotate}deg)` }}>改善</div>
        </div>
      </div>
      {steps.map((step, i) => {
        const angle = (i * Math.PI * 2) / 3 - Math.PI / 2;
        const x = 250 + Math.cos(angle) * 295;
        const y = 250 + Math.sin(angle) * 295;
        return <div key={step} style={{ position: "absolute", left: `calc(50% + ${x - 95}px)`, top: y - 36, width: 190, padding: "20px 10px", textAlign: "center", borderRadius: 18, background: i === 1 ? orange : lime, color: "#132326", fontSize: 22, fontWeight: 900, opacity: interpolate(reveal, [0, 1], [0, 1]), transform: `scale(${interpolate(reveal,[0,1],[.65,1])})` }}>{step}</div>;
      })}
    </div>
    <Panel style={{ position: "absolute", left: 70, right: 70, bottom: 180, padding: 34 }}>
      <div style={{ color: lime, fontSize: 34, fontWeight: 900, letterSpacing: 2 }}>KAIZEN = PERBAIKAN BERKELANJUTAN</div>
      <div style={{ marginTop: 16, color: muted, fontSize: 28, lineHeight: 1.25 }}>Hilangkan hambatan, uji cara baru, lalu jadikan standar kerja.</div>
    </Panel>
    <div style={{ position: "absolute", right: 70, top: 80, color: lime, fontSize: 24, fontWeight: 800 }}>03 — IMPROVE</div>
  </AbsoluteFill>;
};

export const OrionSmartModePrototype: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const scene = frame < 180 ? 0 : frame < 360 ? 1 : 2;
  const local = frame % 180;
  const fadeIn = interpolate(local, [0, 12], [0, 1], clamp);
  const fadeOut = interpolate(local, [165, 180], [1, 0], clamp);
  const opacity = Math.min(fadeIn, fadeOut);
  return <AbsoluteFill style={{ backgroundColor: "#09171C" }}>
    <AbsoluteFill style={{ opacity }}>
      {scene === 0 ? <SceneOne frame={local} /> : scene === 1 ? <SceneTwo frame={local} /> : <SceneThree frame={local} />}
    </AbsoluteFill>
    <div style={{ position: "absolute", left: 70, right: 70, bottom: 64, display: "flex", justifyContent: "space-between", color: "rgba(244,241,232,.5)", fontSize: 18, letterSpacing: 3 }}>
      <span>ORION SMART MODE / HYBRID PROTOTYPE</span><span>{String(Math.floor(frame / 30)).padStart(2, "0")}s / 18s</span>
    </div>
  </AbsoluteFill>;
};
