import { ScaleLinear } from "d3";

type AxisLeftProps = {
  yScale: ScaleLinear<number, number>;
  pixelsPerTick: number;
  width: number;
  showTicks?: boolean;
};

// tick length
const TICK_LENGTH = 6;

export default function AxisLeft({
  yScale,
  pixelsPerTick,
  width,
  showTicks = true,
}: AxisLeftProps) {
  const range = yScale.range();
  const height = range[0] - range[1];
  const numberOfTicksTarget = Math.floor(height / pixelsPerTick);

  return (
    <>
      {/* Main vertical line */}
      <line
        x1={0}
        y1={range[0]}
        x2={0}
        y2={range[1]}
        stroke="#E3E4E5"
        strokeWidth={1}
      />

      {/* Ticks and labels */}
      {showTicks &&
        yScale.ticks(numberOfTicksTarget).map((value) => (
          <g key={value} transform={`translate(0, ${yScale(value)})`}>
            <line x2={width} stroke="#E3E4E5" color="#E3E4E5" />
            <line x2={-TICK_LENGTH} stroke="#E3E4E5" color="#E3E4E5" />
            <text
              key={value}
              style={{
                fontSize: "14px",
                dominantBaseline: "middle",
                textAnchor: "end",
                transform: "translateX(-14px)",
                fill: "#d1d5db",
              }}
            >
              {value}
            </text>
          </g>
        ))}
    </>
  );
}
