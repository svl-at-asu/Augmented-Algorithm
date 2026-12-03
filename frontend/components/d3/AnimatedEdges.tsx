import { EdgeType, GraphData } from "../visualizer/renderers/types";
import { animated, useTransition } from "@react-spring/web";
import Edge from "./Edge";

// Extended edge type with pre-calculated coordinates
type ProcessedEdgeType = EdgeType & {
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  mx: number;
  my: number;
  degree: number;
};

export default function AnimatedEdges({
  edges,
  data,
  isWeighted,
  isDirected,
  nodeRadius,
  arrowGap,
  edgeWeightGap,
}: {
  edges: EdgeType[];
  data: GraphData;
  isWeighted: boolean;
  isDirected: boolean;
  nodeRadius: number;
  arrowGap: number;
  edgeWeightGap: number;
}) {
  // Sort edges by visited count for consistent ordering
  const sortedEdges = edges.sort(
    (a, b) => (a.visitedCount || 0) - (b.visitedCount || 0)
  );

  // Pre-process edges to include node coordinates, preventing "Node not found" errors during animations
  const processedEdges: ProcessedEdgeType[] = sortedEdges
    .map((edge) => {
      const sourceNode = data.findNode(edge.source);
      const targetNode = data.findNode(edge.target);

      if (!sourceNode || !targetNode) {
        return null; // Skip edges with missing nodes
      }

      const { x: sx, y: sy } = sourceNode;
      let { x: ex, y: ey } = targetNode;
      const mx = (sx + ex) / 2;
      const my = (sy + ey) / 2;
      const dx = ex - sx;
      const dy = ey - sy;
      const degree = (Math.atan2(dy, dx) / Math.PI) * 180;

      if (isDirected) {
        const length = Math.sqrt(dx * dx + dy * dy);
        if (length !== 0) {
          ex = sx + (dx / length) * (length - nodeRadius - arrowGap);
          ey = sy + (dy / length) * (length - nodeRadius - arrowGap);
        }
      }

      return {
        ...edge,
        sx,
        sy,
        ex,
        ey,
        mx,
        my,
        degree,
      };
    })
    .filter((edge): edge is ProcessedEdgeType => edge !== null); // Type-safe filter

  const transitions = useTransition(processedEdges, {
    keys: (item) => `${item.source}-${item.target}`,
    from: { opacity: 0, scale: 0.8 },
    enter: { opacity: 1, scale: 1 },
    update: { opacity: 1, scale: 1 },
    leave: { opacity: 0, scale: 0.8 },
    config: { duration: 300 },
  });

  const colorMap = (selectedCount: number, visitedCount: number) => {
    if (selectedCount) return "#3B82F6";
    if (visitedCount) return "#059669";
    return "#6B7280";
  };

  return (
    <>
      {transitions((style, edge) => {
        const {
          source,
          target,
          weight,
          visitedCount,
          selectedCount,
          sx,
          sy,
          ex,
          ey,
          mx,
          my,
          degree,
        } = edge;

        const color = colorMap(selectedCount, visitedCount);

        return (
          <animated.g key={`${source}-${target}`} style={style}>
            <Edge
              source={source}
              target={target}
              sx={sx}
              sy={sy}
              ex={ex}
              ey={ey}
              mx={mx}
              my={my}
              selectedCount={selectedCount}
              visitedCount={visitedCount}
              isDirected={isDirected}
              isWeighted={isWeighted}
              weight={weight}
              edgeWeightGap={edgeWeightGap}
              degree={degree}
              color={color}
            />
          </animated.g>
        );
      })}
    </>
  );
}
