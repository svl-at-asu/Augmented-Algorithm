import { NodeType } from "../visualizer/renderers/types";
import { animated, useTransition } from "@react-spring/web";
import Node from "./Node";

export default function AnimatedNodes({
  nodes,
  nodeRadius,
  isWeighted,
  nodeWeightGap,
  shape,
}: {
  nodes: NodeType[];
  nodeRadius: number;
  isWeighted: boolean;
  nodeWeightGap: number;
  shape: "circle" | "rectangle";
}) {
  const colorMap = (selectedCount: number, visitedCount: number) => {
    if (selectedCount) return "#3B82F6";
    if (visitedCount) return "#059669";
    return "#6B7280";
  };

  const transitions = useTransition(nodes, {
    keys: (item) => item.id,
    from: { opacity: 0, scale: 0.8 },
    enter: { opacity: 1, scale: 1 },
    update: { opacity: 1, scale: 1 },
    leave: { opacity: 0, scale: 0.8 },
    config: { duration: 100 },
  });

  return (
    <>
      {transitions((style, item) => {
        const color = colorMap(item.selectedCount, item.visitedCount);

        return (
          <animated.g style={style}>
            <Node
              id={item.id.toString()}
              x={item.x}
              y={item.y}
              nodeRadius={nodeRadius}
              isWeighted={isWeighted}
              weight={item.weight}
              nodeWeightGap={nodeWeightGap}
              color={color}
              shape={shape}
            />
          </animated.g>
        );
      })}
    </>
  );
}
