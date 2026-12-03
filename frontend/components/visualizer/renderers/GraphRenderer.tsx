// TODO: d3を使ってグラフを描画する

"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { GraphData, NodeType } from "@/components/visualizer/renderers/types";
import Renderer from "@/components/visualizer/renderers/Renderer";
import { getDistance } from "@/common/utils";
import AnimatedNodes from "@/components/d3/AnimatedNodes";
import AnimatedEdges from "@/components/d3/AnimatedEdges";

// ノードの形状に応じた距離計算関数
const getNodeDistance = (
  coords: { x: number; y: number },
  node: { x: number; y: number; id: number },
  nodeRadius: number,
  useRectangleNodes: boolean
) => {
  if (useRectangleNodes) {
    // 四角形ノードの場合：境界内に含まれているかを判定
    const halfSize = nodeRadius;
    const inBounds =
      coords.x >= node.x - halfSize &&
      coords.x <= node.x + halfSize &&
      coords.y >= node.y - halfSize &&
      coords.y <= node.y + halfSize;
    return inBounds ? 0 : Infinity; // 境界内の場合は距離0、境界外の場合は無限大
  } else {
    // 円形ノードの場合：中心からの距離を計算
    return getDistance(coords, node);
  }
};

interface GraphRendererProps {
  data: GraphData;
  useRectangleNodes?: boolean; // 四角形ノードを使用するかどうか
  title?: string; // レンダラーのタイトル
}

export default function GraphRenderer({
  data,
  useRectangleNodes = false,
  title = "Graph",
}: GraphRendererProps) {
  // 初期位置の計算
  const calculateInitialPosition = useCallback(() => {
    const { nodes } = data;
    if (nodes.length > 0) {
      const minX = Math.min(...nodes.map((n) => n.x));
      const maxX = Math.max(...nodes.map((n) => n.x));
      const minY = Math.min(...nodes.map((n) => n.y));
      const maxY = Math.max(...nodes.map((n) => n.y));

      return {
        centerX: (minX + maxX) / 2,
        centerY: (minY + maxY) / 2,
      };
    }
    return { centerX: 0, centerY: 0 };
  }, [data]);

  const initialPosition = calculateInitialPosition();

  // パン・ズーム状態
  const [centerX, setCenterX] = useState(initialPosition.centerX);
  const [centerY, setCenterY] = useState(initialPosition.centerY);
  const [zoom, setZoom] = useState(1.1);

  // マウス・タッチ操作状態
  const [isDragging, setIsDragging] = useState(false);
  const [lastX, setLastX] = useState<number | null>(null);
  const [lastY, setLastY] = useState<number | null>(null);
  const [selectedNode, setSelectedNode] = useState<NodeType | null>(null);
  const [lastTouchDistance, setLastTouchDistance] = useState<number | null>(
    null
  );

  const svgRef = useRef<SVGSVGElement>(null);

  // ズーム設定
  const zoomFactor = 1.01;
  const zoomMax = 3;
  const zoomMin = 0.8;

  // データが変更されたときの位置更新
  useEffect(() => {
    const newPosition = calculateInitialPosition();
    setCenterX(newPosition.centerX);
    setCenterY(newPosition.centerY);
  }, [calculateInitialPosition]);

  // 座標計算
  const computeCoords = useCallback((e: React.MouseEvent | MouseEvent) => {
    if (!svgRef.current) return { x: 0, y: 0 };

    const svg = svgRef.current;
    const s = svg.createSVGPoint();
    s.x = e.clientX;
    s.y = e.clientY;
    const { x, y } = s.matrixTransform(
      svg.getScreenCTM()?.inverse() || new DOMMatrix()
    );
    return { x, y };
  }, []);

  // マウスダウンハンドラー
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      setIsDragging(true);
      setLastX(e.clientX);
      setLastY(e.clientY);

      const coords = computeCoords(e);
      const { nodes, dimensions } = data;
      const { nodeRadius } = dimensions;
      const node = nodes.find((node) => {
        const distance = getNodeDistance(
          coords,
          node,
          nodeRadius,
          useRectangleNodes
        );
        return useRectangleNodes ? distance === 0 : distance <= nodeRadius;
      }) as NodeType | undefined;
      setSelectedNode(node ?? null);
    },
    [data, computeCoords]
  );

  // マウスムーブハンドラー
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging || lastX === null || lastY === null) return;

      if (selectedNode) {
        // ノードのドラッグ
        const { x, y } = computeCoords(e);
        const node = data.findNode(selectedNode?.id ?? "");
        if (node) {
          node.x = x;
          node.y = y;
        }
      } else {
        // パン操作
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        setCenterX((prev) => prev - dx);
        setCenterY((prev) => prev - dy);
      }

      setLastX(e.clientX);
      setLastY(e.clientY);
    },
    [isDragging, lastX, lastY, selectedNode, data, computeCoords]
  );

  // マウスアップハンドラー
  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setLastX(null);
    setLastY(null);
    setSelectedNode(null);
  }, []);

  // ホイールハンドラー
  const handleWheel = useCallback((e: React.WheelEvent) => {
    const { deltaY } = e;
    setZoom((prev) => {
      const newZoom = prev * Math.pow(zoomFactor, deltaY);
      return Math.min(zoomMax, Math.max(zoomMin, newZoom));
    });
  }, []);

  // タッチイベントハンドラー
  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault();
      const touches = e.touches;

      if (touches.length === 1) {
        // 単一タッチ：パン操作またはノード選択
        setIsDragging(true);
        setLastX(touches[0].clientX);
        setLastY(touches[0].clientY);

        // タッチ位置でのノード選択
        const touchPoint = { x: touches[0].clientX, y: touches[0].clientY };
        const coords = computeCoordsFromTouch(touchPoint);
        const { nodes, dimensions } = data;
        const { nodeRadius } = dimensions;
        const node = nodes.find((node) => {
          const distance = getNodeDistance(
            coords,
            node,
            nodeRadius,
            useRectangleNodes
          );
          return useRectangleNodes ? distance === 0 : distance <= nodeRadius;
        }) as NodeType | undefined;
        setSelectedNode(node ?? null);
      } else if (touches.length === 2) {
        // 二重タッチ：ピンチズーム
        const distance = Math.hypot(
          touches[0].clientX - touches[1].clientX,
          touches[0].clientY - touches[1].clientY
        );
        setLastTouchDistance(distance);
      }
    },
    [data, computeCoords]
  );

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      e.preventDefault();
      const touches = e.touches;

      if (touches.length === 1 && isDragging) {
        if (selectedNode) {
          // ノードのドラッグ
          const touchPoint = { x: touches[0].clientX, y: touches[0].clientY };
          const coords = computeCoordsFromTouch(touchPoint);
          const node = data.findNode(selectedNode?.id ?? "");
          if (node) {
            node.x = coords.x;
            node.y = coords.y;
          }
        } else {
          // パン操作
          if (lastX !== null && lastY !== null) {
            const dx = touches[0].clientX - lastX;
            const dy = touches[0].clientY - lastY;
            setCenterX((prev) => prev - dx);
            setCenterY((prev) => prev - dy);
          }
        }
        setLastX(touches[0].clientX);
        setLastY(touches[0].clientY);
      } else if (touches.length === 2 && lastTouchDistance !== null) {
        // 二重タッチ：ピンチズーム
        const distance = Math.hypot(
          touches[0].clientX - touches[1].clientX,
          touches[0].clientY - touches[1].clientY
        );

        const scale = distance / lastTouchDistance;
        setZoom((prev) => {
          const newZoom = prev * scale;
          return Math.min(zoomMax, Math.max(zoomMin, newZoom));
        });

        setLastTouchDistance(distance);
      }
    },
    [isDragging, lastX, lastY, selectedNode, data, lastTouchDistance]
  );

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
    setLastX(null);
    setLastY(null);
    setSelectedNode(null);
    setLastTouchDistance(null);
  }, []);

  // タッチ座標からSVG座標への変換
  const computeCoordsFromTouch = useCallback(
    (touchPoint: { x: number; y: number }) => {
      if (!svgRef.current) return { x: 0, y: 0 };

      const svg = svgRef.current;
      const s = svg.createSVGPoint();
      s.x = touchPoint.x;
      s.y = touchPoint.y;
      const { x, y } = s.matrixTransform(
        svg.getScreenCTM()?.inverse() || new DOMMatrix()
      );
      return { x, y };
    },
    []
  );

  // マウス・タッチイベントリスナーの管理
  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.addEventListener("touchmove", handleTouchMove, {
        passive: false,
      });
      document.addEventListener("touchend", handleTouchEnd);

      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
        document.removeEventListener("touchmove", handleTouchMove);
        document.removeEventListener("touchend", handleTouchEnd);
      };
    }
  }, [
    isDragging,
    handleMouseMove,
    handleMouseUp,
    handleTouchMove,
    handleTouchEnd,
  ]);

  const { nodes, edges, isDirected, isWeighted, dimensions } = data;
  const {
    baseWidth,
    baseHeight,
    nodeRadius,
    arrowGap,
    nodeWeightGap,
    edgeWeightGap,
  } = dimensions;

  // viewBoxの計算を修正
  const viewBox = [
    centerX - baseWidth / 2 / zoom,
    centerY - baseHeight / 2 / zoom,
    baseWidth / zoom,
    baseHeight / zoom,
  ];

  return (
    <Renderer title={title}>
      <svg
        className="flex-1 w-full h-full touch-manipulation"
        viewBox={viewBox.join(" ")}
        ref={svgRef}
        onMouseDown={handleMouseDown}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        style={{ touchAction: "none" }}
      >
        <AnimatedEdges
          edges={edges}
          data={data}
          isWeighted={isWeighted ?? false}
          isDirected={isDirected ?? false}
          nodeRadius={nodeRadius}
          arrowGap={arrowGap}
          edgeWeightGap={edgeWeightGap}
        />

        <AnimatedNodes
          nodes={nodes}
          nodeRadius={nodeRadius}
          isWeighted={isWeighted ?? false}
          nodeWeightGap={nodeWeightGap}
          shape={useRectangleNodes ? "rectangle" : "circle"}
        />
      </svg>
    </Renderer>
  );
}
