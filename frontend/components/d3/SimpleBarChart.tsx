import { useMemo } from "react";
import * as d3 from "d3";
import BarItemChange from "./BarItemChange";
import { ChartData } from "../visualizer/renderers/types";
import { AxisBottomBand } from "./AxisBottom";
import AxisLeft from "./AxisLeft";
import { useChartDimensions } from "@/hooks/useChartDimensions";

export default function SimpleBarChart({ data }: { data: ChartData[] }) {
  const [ref, dms] = useChartDimensions({});

  const xScale = useMemo(() => {
    return d3
      .scaleBand()
      .domain(data.map((_, i) => i.toString()))
      .range([0, dms.boundedWidth])
      .padding(0.1);
  }, [dms.boundedWidth, data]);

  const yScale = useMemo(() => {
    return d3
      .scaleLinear()
      .domain([0, (d3.max(data.map((d) => d.value as number)) || 0) + 1])
      .range([dms.boundedHeight, 0])
      .nice();
  }, [dms.boundedHeight, data]);

  return (
    <div className="Chart__wrapper h-full" ref={ref}>
      <svg width={dms.width} height={dms.height}>
        <g
          transform={`translate(${dms.marginLeft}, ${
            dms.boundedHeight + dms.marginTop
          })`}
        >
          <AxisBottomBand
            xScale={xScale}
            data={data.map((d) => d.value as number)}
          />
        </g>
        <g transform={`translate(${dms.marginLeft}, ${dms.marginTop})`}>
          <AxisLeft
            yScale={yScale}
            pixelsPerTick={40}
            width={dms.boundedWidth}
          />
        </g>
        <g transform={`translate(${dms.marginLeft}, ${dms.marginTop})`}>
          {data.map((d, i) => (
            <BarItemChange
              key={i}
              value={d.value as number}
              x={xScale(i.toString()) || 0}
              y={yScale(d.value as number)}
              barWidth={xScale.bandwidth()}
              barHeight={dms.boundedHeight - yScale(d.value as number)}
              color={d.backgroundColor}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
