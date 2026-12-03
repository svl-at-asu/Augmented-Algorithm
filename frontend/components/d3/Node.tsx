import { convertToString } from "@/common/utils";

export default function Node({
  id,
  x,
  y,
  nodeRadius,
  isWeighted,
  weight,
  nodeWeightGap,
  color,
  shape = "circle", // デフォルトは円形
}: {
  id: string;
  x: number;
  y: number;
  nodeRadius: number;
  isWeighted?: boolean;
  weight?: number;
  nodeWeightGap: number;
  color: string;
  shape?: "circle" | "rectangle";
}) {
  const textProps = {
    className: "transition-colors duration-150 text-sm font-medium fill-white",
    textAnchor: "middle" as const,
    alignmentBaseline: "central" as const,
  };

  const weightTextProps = {
    className: "transition-colors duration-150 text-xs font-bold",
    textAnchor: "start" as const,
    alignmentBaseline: "central" as const,
  };

  return (
    <g key={id} transform={`translate(${x},${y})`} className="cursor-pointer">
      {shape === "circle" ? (
        <circle
          fill={color}
          r={nodeRadius}
          className="transition-colors duration-300 ease-in-out"
        />
      ) : (
        <rect
          x={-nodeRadius}
          y={-nodeRadius}
          width={nodeRadius * 2}
          height={nodeRadius * 2}
          fill={color}
          className="transition-colors duration-300 ease-in-out"
        />
      )}

      <text {...textProps}>{id}</text>

      {isWeighted && (
        <text {...weightTextProps} x={nodeRadius + nodeWeightGap} fill={color}>
          {weight ? convertToString(weight) : ""}
        </text>
      )}
    </g>
  );
}
