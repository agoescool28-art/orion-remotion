
import React from "react";
import { staticFile } from "remotion";
import type { V7Scene } from "./v7Project";

export type V7VisualStyle =
  | "kinetic" | "infographic" | "flat-2d" | "isometric"
  | "whiteboard" | "character" | "paper-cutout"
  | "3d" | "mixed-media" | "abstract";

type Props = {
  scene: V7Scene;
  frame: number;
  progress: number;
};

type SceneWithStyle = V7Scene & {
  visualStyle?: V7VisualStyle;
};

const AUTO_STYLE: Record<V7Scene["kind"], V7VisualStyle> = {
  neighborhood: "mixed-media",
  definition: "flat-2d",
  scripture: "paper-cutout",
  speech: "character",
  help: "character",
  privacy: "isometric",
  safety: "infographic",
  kindness: "mixed-media",
  respect: "whiteboard",
  closing: "3d",
};

const Person: React.FC<{
  x: number;
  y: number;
  color: string;
  frame: number;
}> = ({ x, y, color, frame }) => (
  <g transform={`translate(${x} ${y + Math.sin(frame / 8) * 5})`}>
    <circle cy="-42" r="23" fill="#D9A27D" />
    <path d="M-24 -47 Q-18 -78 8 -72 Q28 -64 23 -42 Q4 -57 -24 -47Z" fill="#49382D" />
    <path d="M-34 40 Q-30 -15 0 -15 Q30 -15 34 40Z" fill={color} />
    <path d="M-15 38 L-22 75 M15 38 L22 75" stroke="#51483D" strokeWidth="10" strokeLinecap="round" />
  </g>
);

const House: React.FC<{ x: number; y: number; color: string }> = ({ x, y, color }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-100 35 L0 -45 L100 35 V135 H-100Z" fill="#F1DFC0" stroke="#735B45" strokeWidth="5" />
    <path d="M-116 38 L0 -62 L116 38 L96 52 L0 -28 L-96 52Z" fill={color} stroke="#FFF0D4" strokeWidth="5" />
    <rect x="-22" y="72" width="44" height="63" fill="#735B45" />
    <rect x="-76" y="65" width="32" height="34" fill="#8FC6C0" />
    <rect x="44" y="65" width="32" height="34" fill="#8FC6C0" />
  </g>
);

const VisualArt: React.FC<Props & { style: V7VisualStyle }> = ({
  scene, frame, style
}) => {
  const a = scene.accent;

  if (style === "mixed-media") return (
    <>
      <rect width="900" height="900" fill="#142B25" />
      <image
        href={staticFile(scene.imageSrc)}
        x="0"
        y="0"
        width="900"
        height="900"
        preserveAspectRatio="xMidYMid slice"
      />
      <rect width="900" height="900" fill="#142B25" opacity=".25" />
      <path d="M55 720 H845" stroke={a} strokeWidth="8" />
      <circle cx="770" cy="145" r="42" fill={a} />
    </>
  );

  if (style === "flat-2d") return (
    <>
      <rect width="900" height="900" fill="#DCE9D8" />
      <circle cx="730" cy="130" r="55" fill="#FFF0C4" />
      <path d="M0 560 Q220 410 450 550 T900 540 V900 H0Z" fill="#8EAF83" />
      <House x={250} y={390} color={a} />
      <House x={650} y={375} color="#C78C58" />
      <path d="M0 650 Q450 550 900 650" stroke="#F8EBD2" strokeWidth="35" fill="none" />
      <Person x={390} y={610} color="#4E806D" frame={frame} />
      <Person x={520} y={610} color="#C58B5C" frame={frame + 9} />
    </>
  );

  if (style === "character") return (
    <>
      <rect width="900" height="900" fill="#E9E3D7" />
      <circle cx="450" cy="420" r="280" fill={a} opacity=".18" />
      <Person x={330} y={570} color="#3F7967" frame={frame} />
      <Person x={565} y={570} color="#B97850" frame={frame + 12} />
      <path d="M385 450 Q450 380 515 450" stroke={a} strokeWidth="12" fill="none" strokeLinecap="round" />
    </>
  );

  if (style === "isometric") return (
    <>
      <rect width="900" height="900" fill="#182F35" />
      <path d="M80 600 L450 390 L820 600 L450 815Z" fill="#315A58" stroke="#A9D8C9" strokeWidth="5" />
      <path d="M330 465 L450 395 L570 465 V590 L450 660 L330 590Z" fill="#D9B88A" />
      <path d="M330 465 L450 395 L570 465 L450 535Z" fill={a} />
      <path d="M450 395 V660" stroke="#FFF1D6" strokeWidth="5" />
      <g transform={`translate(450 ${300 + Math.sin(frame / 12) * 8})`}>
        <path d="M0 -95 L80 -48 V48 L0 95 L-80 48 V-48Z" fill="#F7F1E5" stroke={a} strokeWidth="9" />
        <circle r="24" fill={a} />
      </g>
    </>
  );

  if (style === "infographic") return (
    <>
      <rect width="900" height="900" fill="#142B35" />
      {[0, 1, 2].map(i => (
        <g key={i} transform={`translate(145 ${250 + i * 190})`}>
          <circle r="48" fill={a} opacity=".2" stroke={a} strokeWidth="5" />
          <circle r="15" fill={a} />
          <rect x="95" y="-18" width={420 - i * 50 + Math.sin(frame / 10) * 18} height="36" rx="18" fill={a} />
          <rect x="95" y="34" width="510" height="9" rx="4" fill="#FFF" opacity=".2" />
        </g>
      ))}
      <path d="M145 250 V630" stroke="#FFF" strokeWidth="5" strokeDasharray="10 14" opacity=".5" />
    </>
  );

  if (style === "whiteboard") return (
    <>
      <rect width="900" height="900" fill="#FBFAF4" />
      <g fill="none" stroke="#263A34" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round">
        <path d="M140 600 L270 470 L400 600 M180 600 V760 H360 V600" />
        <path d="M500 600 L630 470 L760 600 M540 600 V760 H720 V600" />
        <path d="M400 330 Q450 260 500 330" />
      </g>
      <path d="M120 790 Q450 820 780 790" stroke={a} strokeWidth="14" fill="none" />
    </>
  );

  if (style === "paper-cutout") return (
    <>
      <rect width="900" height="900" fill="#E8DCC6" />
      <path d="M0 620 Q220 470 450 610 T900 590 V900 H0Z" fill="#B6C4A0" />
      <path d="M90 600 L450 330 L810 600 L760 670 L450 430 L140 670Z" fill={a} />
      <path d="M160 610 L450 420 L740 610 V790 H160Z" fill="#F8F0DE" stroke="#A88D68" strokeWidth="8" />
      <rect x="390" y="620" width="120" height="170" fill="#9B7656" />
      <path d="M340 270 Q450 210 560 270 V400 Q450 360 340 400Z" fill="#FFF8E8" stroke="#B58A4E" strokeWidth="8" />
      <path d="M450 270 V400" stroke="#B58A4E" strokeWidth="5" />
    </>
  );

  if (style === "3d") return (
    <>
      <rect width="900" height="900" fill="#101E2B" />
      <circle cx="450" cy="440" r="245" fill={a} opacity=".12" />
      <g transform={`translate(450 450) rotate(${frame * .35})`}>
        <path d="M0 -205 L178 -102 L178 102 L0 205 L-178 102 L-178 -102Z" fill={a} />
        <path d="M0 -205 L0 205 L-178 102 L-178 -102Z" fill="#FFF" opacity=".2" />
        <path d="M0 -205 L178 -102 L0 0 L-178 -102Z" fill="#FFF" opacity=".35" />
      </g>
      <ellipse cx="450" cy="735" rx="230" ry="30" fill={a} opacity=".35" />
    </>
  );

  if (style === "kinetic") return (
    <>
      <rect width="900" height="900" fill="#101820" />
      {[0, 1, 2, 3].map(i => (
        <rect key={i} x={70 + i * 195} y={220 + Math.sin(frame / 7 + i) * 35}
          width="135" height="470" rx="16" fill={a} opacity={.2 + i * .12}
          transform={`rotate(${(i - 1.5) * 8} ${137 + i * 195} 455)`} />
      ))}
      <circle cx="450" cy="450" r={180 + Math.sin(frame / 8) * 18} fill="none" stroke={a} strokeWidth="8" />
    </>
  );

  return (
    <>
      <rect width="900" height="900" fill="#101A26" />
      <circle cx={280 + Math.sin(frame / 18) * 35} cy="390" r="230" fill={a} opacity=".35" />
      <circle cx={610 + Math.cos(frame / 16) * 45} cy="520" r="190" fill="#70C7B1" opacity=".28" />
      <path d={`M0 ${650 + Math.sin(frame / 12) * 30} Q450 220 900 ${550 + Math.cos(frame / 14) * 25}`}
        fill="none" stroke="#F7F1E5" strokeWidth="8" opacity=".65" />
    </>
  );
};

export const V7VisualEngine: React.FC<Props> = ({ scene, frame, progress }) => {
  const style =
    (scene as SceneWithStyle).visualStyle ?? AUTO_STYLE[scene.kind];

  return (
    <svg viewBox="0 0 900 900" width="100%" height="100%" role="img"
      aria-label={`Visual ${style} untuk ${scene.chapter}`}>
      <VisualArt scene={scene} frame={frame} progress={progress} style={style} />
    </svg>
  );
};
