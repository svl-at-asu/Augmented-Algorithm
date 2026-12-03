import { useMemo } from "react";
import * as d3 from "d3";
import { ChartData } from "../visualizer/renderers/types";
import { AxisBottomBand } from "./AxisBottom";
import AxisLeft from "./AxisLeft";
import { useChartDimensions } from "@/hooks/useChartDimensions";
import BarItemChange from "./BarItemChange";

const GROUP_GAP = 40; // グループ間のギャップ

export default function BarChart({ data }: { data: ChartData[] }) {
  const [ref, dms] = useChartDimensions({});

  // グループごとにデータを分類
  const groupedData = useMemo(() => {
    const groups: { [key: number]: ChartData[] } = {};
    data.forEach((item) => {
      const group = item.group || 0;
      if (!groups[group]) {
        groups[group] = [];
      }
      groups[group].push(item);
    });

    return groups;
  }, [data]);

  // グループの順序を定義（数値の昇順）
  const groupOrder = useMemo(() => {
    const groups = Object.keys(groupedData).map(Number);
    return groups.sort((a, b) => a - b);
  }, [groupedData]);

  // 統一されたXスケールを計算（全データ総数ベースでバー幅を決定）
  const unifiedXScale = useMemo(() => {
    const totalDataLength = data.length;
    return d3
      .scaleBand()
      .domain(Array.from({ length: totalDataLength }, (_, i) => i.toString()))
      .range([0, dms.boundedWidth])
      .padding(0.1);
  }, [dms.boundedWidth, data]);

  // 各グループのYスケールを事前計算
  const unifiedYScale = useMemo(() => {
    const groupHeight =
      (dms.boundedHeight - GROUP_GAP * (groupOrder.length - 1)) /
      groupOrder.length;

    const yScale = d3
      .scaleLinear()
      .domain([0, (d3.max(data.map((d) => d.value as number)) || 0) + 1])
      .range([groupHeight, 0])
      .nice();

    return yScale;
  }, [data, dms.boundedHeight]);

  const renderGroup = (groupKey: number, groupIndex: number) => {
    const groupData = groupedData[groupKey];
    const yScale = unifiedYScale;
    if (!groupData || groupData.length === 0 || !yScale) return null;

    const groupHeight =
      (dms.boundedHeight - GROUP_GAP * (groupOrder.length - 1)) /
      groupOrder.length;
    const groupY = groupIndex * (groupHeight + GROUP_GAP) + dms.marginTop;

    const isDuplicate =
      new Set(groupData.map((d) => d.value)).size !== groupData.length;

    const allRects = groupData.map((col, idx) => {
      const x = unifiedXScale(idx.toString()) || 0;
      const y = yScale(col.value as number);

      // TODO: 重複の場合でも対応できるように一意なIDを追加する必要がある
      if (isDuplicate) {
        return (
          <BarItemChange
            key={`${groupKey}-${idx}`}
            // key={`${groupKey}-${col.value}`}
            barWidth={unifiedXScale.bandwidth()}
            barHeight={groupHeight - yScale(col.value as number)}
            x={x}
            y={y}
            color={col.backgroundColor}
            value={col.value as number}
          />
        );
      }
      // delayのタイミングによって、重複が発生する場合があるため、どちらの場合もBarItemChangeを使う
      return (
        <BarItemChange
          key={`${groupKey}-${idx}`}
          value={col.value as number}
          barHeight={groupHeight - yScale(col.value as number)}
          barWidth={unifiedXScale.bandwidth()}
          x={x}
          y={y}
          color={col.backgroundColor}
        />
      );
    });

    return (
      <g key={groupKey} transform={`translate(${dms.marginLeft}, ${groupY})`}>
        <g transform={`translate(0, ${groupHeight})`}>
          <AxisBottomBand
            xScale={unifiedXScale}
            data={groupData.map((d) => d.value as number)}
          />
        </g>
        <g>
          <AxisLeft
            yScale={yScale}
            pixelsPerTick={40}
            width={dms.boundedWidth}
          />
        </g>
        <g>{allRects}</g>
      </g>
    );
  };

  return (
    <div className="Chart__wrapper h-full" ref={ref}>
      <svg width={dms.width} height={dms.height}>
        {groupOrder.map((groupKey, index) => renderGroup(groupKey, index))}
      </svg>
    </div>
  );
}
