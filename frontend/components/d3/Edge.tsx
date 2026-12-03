import { convertToString } from "@/common/utils";
import GraphDef from "./GraphDef";

export default function Edge({
  source,
  target,
  sx,
  sy,
  ex,
  ey,
  mx,
  my,
  selectedCount,
  visitedCount,
  isDirected,
  isWeighted,
  weight,
  edgeWeightGap,
  degree,
  color,
}: {
  source: number;
  target: number;
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  mx: number;
  my: number;
  selectedCount: number;
  visitedCount: number;
  isDirected?: boolean;
  isWeighted?: boolean;
  weight?: number;
  edgeWeightGap: number;
  degree: number;
  color: string;
}) {
  return (
    <>
      <GraphDef />
      <g key={`${source}-${target}`}>
        <path
          d={`M${sx},${sy} L${ex},${ey}`}
          stroke={color}
          className={`transition-colors duration-150 stroke-2 fill-none ${
            isDirected && "marker-end:url(#markerArrowSelected)"
          }`}
          style={{
            markerEnd: isDirected
              ? selectedCount
                ? "url(#markerArrowSelected)"
                : visitedCount
                ? "url(#markerArrowVisited)"
                : "url(#markerArrow)"
              : undefined,
          }}
        />
        {isWeighted && (
          <g transform={`translate(${mx},${my})`}>
            <text
              fill={color}
              className="transition-colors duration-150 text-xs font-medium"
              transform={`rotate(${degree})`}
              y={-edgeWeightGap}
              textAnchor="middle"
              alignmentBaseline="baseline"
            >
              {weight ? convertToString(weight) : ""}
            </text>
          </g>
        )}
      </g>
    </>
  );
}
