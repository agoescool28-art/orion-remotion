import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const metrics = [
  {
    label: "Pendapatan",
    value: 42,
    prefix: "+",
    suffix: "%",
    color: "#4ADE80",
    icon: "↗",
  },
  {
    label: "Efisiensi Waktu",
    value: 3.5,
    prefix: "",
    suffix: "x",
    color: "#67E8F9",
    icon: "◷",
  },
  {
    label: "Kepuasan Klien",
    value: 98,
    prefix: "",
    suffix: "%",
    color: "#C4B5FD",
    icon: "★",
  },
];

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

export const MotionInfographic: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleSpring = spring({
    frame,
    fps,
    config: { damping: 10, stiffness: 100, mass: 0.7 },
  });

  const titleOpacity = interpolate(frame, [0, 8, 45], [0, 1, 1], clamp);
  const exitOpacity = interpolate(frame, [150, 180], [1, 0], clamp);
  const exitScale = interpolate(frame, [150, 180], [1, 0.88], clamp);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        overflow: "hidden",
        position: "relative",
        color: "#FFFFFF",
        fontFamily: "Arial, Helvetica, sans-serif",
        background: "linear-gradient(135deg, #1E1B4B 0%, #312E81 100%)",
        opacity: exitOpacity,
        transform: `scale(${exitScale})`,
        transformOrigin: "center center",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 45%, rgba(129,140,248,0.20), transparent 55%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          width: 650,
          height: 650,
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "50%",
          top: -350,
          right: -150,
        }}
      />

      <div
        style={{
          position: "absolute",
          width: 500,
          height: 500,
          border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: "50%",
          bottom: -300,
          left: -100,
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 180,
          width: "100%",
          textAlign: "center",
          opacity: titleOpacity,
          transform: `translateY(${interpolate(titleSpring, [0, 1], [100, 0])}px) scale(${interpolate(titleSpring, [0, 1], [0.65, 1])})`,
        }}
      >
        <div
          style={{
            fontSize: 20,
            letterSpacing: 8,
            color: "#A5B4FC",
            fontWeight: 700,
            marginBottom: 20,
          }}
        >
          BUSINESS PERFORMANCE
        </div>

        <div
          style={{
            fontSize: 64,
            fontWeight: 800,
            letterSpacing: -2,
            textShadow: "0 5px 30px rgba(129,140,248,0.35)",
          }}
        >
          Laporan Kinerja Kuartal Ini
        </div>

        <div
          style={{
            width: 180,
            height: 5,
            background: "#A5B4FC",
            borderRadius: 10,
            margin: "25px auto",
            transform: `scaleX(${titleSpring})`,
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          top: 470,
          left: 0,
          right: 0,
          display: "flex",
          gap: 35,
          justifyContent: "center",
          padding: "0 100px",
          boxSizing: "border-box",
        }}
      >
        {metrics.map((metric, index) => {
          const start = 45 + index * 10;
          const progress = spring({
            frame: frame - start,
            fps,
            config: { damping: 14, stiffness: 110, mass: 0.8 },
          });

          const opacity = interpolate(frame, [start, start + 8], [0, 1], clamp);
          const count = interpolate(
            frame,
            [start + 8, start + 55],
            [0, metric.value],
            clamp
          );

          const displayedValue =
            metric.value % 1 === 0 ? Math.round(count).toString() : count.toFixed(1);

          const barWidth = interpolate(
            count,
            [0, metric.value],
            [0, 100],
            clamp
          );

          return (
            <div
              key={metric.label}
              style={{
                width: 480,
                height: 310,
                boxSizing: "border-box",
                padding: 38,
                borderRadius: 28,
                background:
                  "linear-gradient(145deg, rgba(255,255,255,0.13), rgba(255,255,255,0.04))",
                border: "1px solid rgba(255,255,255,0.2)",
                boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
                opacity,
                transform: `translateY(${interpolate(progress, [0, 1], [100, 0])}px) scale(${interpolate(progress, [0, 1], [0.8, 1])})`,
              }}
            >
              <div
                style={{
                  width: 65,
                  height: 65,
                  borderRadius: 18,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  background: `${metric.color}22`,
                  border: `1px solid ${metric.color}66`,
                  color: metric.color,
                  fontSize: 34,
                  marginBottom: 25,
                }}
              >
                {metric.icon}
              </div>

              <div
                style={{
                  fontSize: 25,
                  fontWeight: 500,
                  color: "#C7D2FE",
                  marginBottom: 12,
                }}
              >
                {metric.label}
              </div>

              <div
                style={{
                  fontSize: 76,
                  fontWeight: 800,
                  letterSpacing: -3,
                  color: metric.color,
                  textShadow: `0 0 25px ${metric.color}55`,
                }}
              >
                {metric.prefix}
                {displayedValue}
                {metric.suffix}
              </div>

              <div
                style={{
                  height: 5,
                  width: `${barWidth}%`,
                  background: metric.color,
                  borderRadius: 10,
                  marginTop: 20,
                }}
              />
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 65,
          width: "100%",
          textAlign: "center",
          fontSize: 18,
          letterSpacing: 5,
          color: "rgba(255,255,255,0.5)",
        }}
      >
        QUARTERLY BUSINESS REPORT
      </div>
    </div>
  );
};
