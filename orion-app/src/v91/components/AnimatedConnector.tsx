import React from "react";
import {interpolate, useCurrentFrame} from "remotion";

type Props = {
  from: [number,number];
  to: [number,number];
  startFrame?: number;
  durationFrames?: number;
  color?: string;
  strokeWidth?: number;
};

export const AnimatedConnector: React.FC<Props> = ({from,to,startFrame=0,durationFrames=24,color="#17231f",strokeWidth=6}) => {
  const frame=useCurrentFrame();
  const progress=interpolate(frame,[startFrame,startFrame+durationFrames],[0,1],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  const length=Math.hypot(to[0]-from[0],to[1]-from[1]);
  return <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeDasharray={length} strokeDashoffset={length*(1-progress)}/>;
};
