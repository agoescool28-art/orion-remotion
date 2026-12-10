import React from "react";
import {interpolate, useCurrentFrame} from "remotion";
import type {VisualEvent} from "../engine/visualEvents";
import {getEventProgress} from "../engine/visualEvents";

type Props = {
  id: string;
  event: VisualEvent;
  children: React.ReactNode;
  style?: React.CSSProperties;
};

export const AnimatedObject: React.FC<Props> = ({id,event,children,style}) => {
  const frame = useCurrentFrame();
  const progress = getEventProgress(frame,event);
  if (event.target !== id) return <>{children}</>;
  const value = (key: "x"|"y"|"scale"|"opacity"|"rotate", fallback: number) =>
    interpolate(progress,[0,1],[event.from?.[key] ?? fallback,event.to?.[key] ?? fallback]);
  const transform = `translate(${value("x",0)}px,${value("y",0)}px) scale(${value("scale",1)}) rotate(${value("rotate",0)}deg)`;
  return <div style={{...style,opacity:value("opacity",1),transform,transformOrigin:"center"}}>{children}</div>;
};
