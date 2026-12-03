export interface ChartData {
  value: number;
  backgroundColor: string;
  group?: number;
}
export interface ArrayElement {
  value: number | string | boolean | [number, number];
  selected: boolean;
  patched: boolean;
  locked: boolean;
  group?: number; // グループ識別子を数値型に変更
}

export interface ArrayData {
  data: ArrayElement[][];
}

export interface NodeType {
  id: number;
  x: number;
  y: number;
  visitedCount: number;
  selectedCount: number;
  weight?: number;
}

export interface EdgeType {
  source: number;
  target: number;
  visitedCount: number;
  selectedCount: number;
  weight?: number;
}

interface GraphDimensions {
  baseWidth: number;
  baseHeight: number;
  padding: number;
  nodeRadius: number;
  arrowGap: number;
  nodeWeightGap: number;
  edgeWeightGap: number;
}

export interface GraphData {
  nodes: NodeType[];
  edges: EdgeType[];
  isDirected?: boolean;
  isWeighted?: boolean;
  dimensions: GraphDimensions;
  findNode: (id: string | number) => NodeType | undefined;
}
