// GraphTracerで使用する型定義

export interface Node {
  id: number;
  weight: number | null;
  x: number;
  y: number;
  visitedCount: number;
  selectedCount: number;
}

export interface Edge {
  source: number;
  target: number;
  weight: number | null;
  visitedCount: number;
  selectedCount: number;
}

export interface Dimensions {
  baseWidth: number;
  baseHeight: number;
  padding: number;
  nodeRadius: number;
  arrowGap: number;
  nodeWeightGap: number;
  edgeWeightGap: number;
}

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface LayoutCall {
  method: (...args: unknown[]) => void;
  args: unknown[];
}

export interface UpdateNodeParams {
  weight?: number | null;
  x?: number;
  y?: number;
  visitedCount?: number;
  selectedCount?: number;
}

export interface UpdateEdgeParams {
  weight?: number | null;
  visitedCount?: number;
  selectedCount?: number;
}

// Tracer基底クラスの型定義
export interface TracerConstructor {
  new (key: string, getObject: (key: string) => unknown, title: string): Tracer;
}

export interface Tracer {
  key: string;
  getObject: (key: string) => unknown;
  title: string;
  init(): void;
  getRendererClass(): unknown;
  render(): React.ReactElement;
  set(): void;
  reset(): void;
}
