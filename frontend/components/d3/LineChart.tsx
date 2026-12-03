"use client";

import { useMemo, useId } from "react";
import * as d3 from "d3";
import { useChartDimensions } from "@/hooks/useChartDimensions";
import { AxisBottomLinear } from "./AxisBottom";
import AxisLeft from "./AxisLeft";

type LineChartProps = {
  data: { [key: string]: { x: number; y: number }[] };
  highlightKey: string | undefined;
  xMax?: number;
  yMax?: number;
  labelsX?: { [key: string]: number };
};

export default function LineChart({
  data,
  highlightKey,
  xMax,
  yMax,
  labelsX,
}: LineChartProps) {
  const [ref, dms] = useChartDimensions({
    marginTop: 50,
    marginLeft: 20,
    marginBottom: 20,
  });

  const xScale = useMemo(() => {
    return d3
      .scaleLinear()
      .domain([
        0,
        xMax ? xMax : d3.max(Object.values(data).flat(), (d) => d.x) || 0,
      ])
      .range([0, dms.boundedWidth]);
  }, [dms.boundedWidth, data, xMax]);

  const yScale = useMemo(() => {
    return d3
      .scaleLinear()
      .domain([
        0,
        yMax ? yMax : d3.max(Object.values(data).flat(), (d) => d.y) || 0,
      ])
      .range([dms.boundedHeight, 0])
      .nice();
  }, [dms.boundedHeight, data, yMax]);

  const lineBuilder = d3
    .line<{ x: number; y: number }>()
    .x((d) => xScale(d.x))
    .y((d) => yScale(d.y));

  const linePaths: { [key: string]: string | undefined } = useMemo(() => {
    return Object.entries(data).reduce((acc, [key, value]) => {
      acc[key] = lineBuilder(value) ?? undefined;
      return acc;
    }, {} as { [key: string]: string | undefined });
  }, [data, lineBuilder]);

  // クリッピング領域（チャート領域外のライン描画を抑制）
  const clipPathId = useId();

  return (
    <div className="Chart__wrapper h-full" ref={ref}>
      <svg width={dms.width} height={dms.height}>
        <g
          transform={`translate(${dms.marginLeft}, ${
            dms.boundedHeight + dms.marginTop
          })`}
        >
          <AxisBottomLinear
            xScale={xScale}
            showTicks={false}
            pixelsPerTick={40}
          />
        </g>
        <g transform={`translate(${dms.marginLeft}, ${dms.marginTop})`}>
          <AxisLeft
            yScale={yScale}
            pixelsPerTick={20}
            width={dms.boundedWidth}
            showTicks={false}
          />
        </g>
        <g transform={`translate(${dms.marginLeft}, ${dms.marginTop})`}>
          <defs>
            <clipPath id={clipPathId}>
              <rect
                x={0}
                y={0}
                width={dms.boundedWidth}
                height={dms.boundedHeight}
              />
            </clipPath>
          </defs>
          {/* ラインは描画領域にクリップ */}
          <g clipPath={`url(#${clipPathId})`}>
            {Object.entries(linePaths).map(([key, linePath]) => (
              <path
                key={key}
                d={linePath}
                fill="none"
                stroke={key === highlightKey ? "#3B82F6" : "#E3E4E5"}
                strokeWidth={2}
              />
            ))}
          </g>
          {/* ラベルはそのまま描画（必要なら clipPath に入れる） */}
          {Object.entries(linePaths).map(([key]) => {
            const labelIndex = labelsX?.[key] ?? 10;
            const labelX = xScale(labelIndex);
            const rawY = data[key][labelIndex]?.y ?? 0;
            const yUpper = yScale.domain()[1];
            const labelY = yScale(Math.min(rawY, yUpper));
            const fontSize = 14;
            const padding = 4;
            const textValue = key;
            const approxCharWidth = 0.6 * fontSize; // おおよその文字幅
            const textWidth = approxCharWidth * textValue.length;
            const rectX = labelX - textWidth / 2 - padding;
            const rectY = labelY - fontSize / 2 - padding;
            const rectWidth = textWidth + padding * 2;
            const rectHeight = fontSize + padding * 2;
            const fill = key === highlightKey ? "#3B82F6" : "#E3E4E5";

            return (
              <g key={`label-${key}`}>
                <rect
                  x={rectX}
                  y={rectY}
                  width={rectWidth}
                  height={rectHeight}
                  rx={4}
                  fill="#FFFFFF"
                  fillOpacity={0.8}
                />
                <text
                  x={labelX}
                  y={labelY}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={fill}
                  fontSize={fontSize}
                >
                  {textValue}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
