"use client";

import { GraphData } from "@/components/visualizer/renderers/types";
import GraphRenderer from "@/components/visualizer/renderers/GraphRenderer";

interface LinkedListRendererProps {
  data: GraphData;
  title?: string;
}

export default function LinkedListRenderer({
  data,
  title = "Linked List",
}: LinkedListRendererProps) {
  return <GraphRenderer data={data} useRectangleNodes={true} title={title} />;
}
