import { useMemo } from "react";
import { ScaleBand, ScaleLinear } from "d3";

type AxisBottomBandProps = {
  xScale: ScaleBand<string>;
  data: number[];
};

type AxisBottomLinearProps = {
  xScale: ScaleLinear<number, number>;
  showTicks?: boolean;
  pixelsPerTick: number;
};

// tick length
const TICK_LENGTH = 6;

export function AxisBottomBand({ xScale }: AxisBottomBandProps) {
  const ticks = useMemo(() => {
    return xScale.domain().map((value: string) => {
      const offset = xScale(value);
      if (offset === undefined) {
        console.warn(`xScale returned undefined for value: ${value}`);
        return { value, xOffset: 0 };
      }
      return {
        value,
        xOffset: offset + (xScale.bandwidth() ?? 0) / 2,
      };
    });
  }, [xScale]);

  return (
    <>
      <line
        x1={0}
        y1={0}
        x2={xScale.range()[1]}
        y2={0}
        stroke="#E3E4E5"
        strokeWidth={1}
      />

      {/* Ticks and labels */}
      {ticks.map(({ value, xOffset }) => (
        <g key={value} transform={`translate(${xOffset}, 0)`}>
          <line y2={TICK_LENGTH} stroke="#E3E4E5" color="#E3E4E5" />
          <text
            style={{
              fontSize: "14px",
              textAnchor: "middle",
              transform: "translateY(28px)",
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

export function AxisBottomLinear({
  xScale,
  showTicks = true,
  pixelsPerTick,
}: AxisBottomLinearProps) {
  const range = xScale.range();

  const ticks = useMemo(() => {
    const width = range[1] - range[0];
    const numberOfTicksTarget = Math.floor(width / pixelsPerTick);

    return xScale.ticks(numberOfTicksTarget).map((value) => {
      return {
        value,
        xOffset: xScale(value),
      };
    });
  }, [xScale, pixelsPerTick, range]);

  return (
    <>
      {/* Main horizontal line */}
      <line
        x1={range[0]}
        y1={0}
        x2={range[1]}
        y2={0}
        stroke="#E3E4E5"
        strokeWidth={1}
      />

      {/* Ticks and labels */}
      {showTicks &&
        ticks.map(({ value, xOffset }) => (
          <g key={value} transform={`translate(${xOffset}, 0)`}>
            <line y2={TICK_LENGTH} stroke="currentColor" />
            <text
              key={value}
              style={{
                fontSize: "14px",
                textAnchor: "middle",
                transform: "translateY(28px)",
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
