"use client";

import { useState, useCallback, useEffect } from "react";
import { ArrayElement } from "@/components/visualizer/renderers/types";
import Renderer from "@/components/visualizer/renderers/Renderer";
import { convertToString } from "@/common/utils";
import AnimatedArray from "@/components/common/AnimatedArray";

interface Array2DRendererProps {
  data: ArrayElement[][];
  title?: string;
  isArray1D?: boolean;
}

export default function Array2DRenderer({
  data = [],
  title = "2D Array",
  isArray1D = false,
}: Array2DRendererProps) {
  // パン・ズーム状態
  const [centerX, setCenterX] = useState(0);
  const [centerY, setCenterY] = useState(0);
  const [zoom, setZoom] = useState(1.1);

  // マウス・タッチ操作状態
  const [isDragging, setIsDragging] = useState(false);
  const [lastX, setLastX] = useState<number | null>(null);
  const [lastY, setLastY] = useState<number | null>(null);
  const [lastTouchDistance, setLastTouchDistance] = useState<number | null>(
    null
  );

  // ズーム設定
  const zoomFactor = 1.01;
  const zoomMax = 3;
  const zoomMin = 0.8;

  // パンハンドラー
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    setLastX(e.clientX);
    setLastY(e.clientY);
  }, []);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging || lastX === null || lastY === null) return;

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;

      setCenterX((prev) => prev - dx);
      setCenterY((prev) => prev - dy);
      setLastX(e.clientX);
      setLastY(e.clientY);
    },
    [isDragging, lastX, lastY]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setLastX(null);
    setLastY(null);
  }, []);

  // ズームハンドラー
  const handleWheel = useCallback((e: React.WheelEvent) => {
    const { deltaY } = e;

    setZoom((prev) => {
      const newZoom = prev * Math.pow(zoomFactor, deltaY);
      return Math.min(zoomMax, Math.max(zoomMin, newZoom));
    });
  }, []);

  // タッチイベントハンドラー
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    const touches = e.touches;

    if (touches.length === 1) {
      // 単一タッチ：パン操作
      setIsDragging(true);
      setLastX(touches[0].clientX);
      setLastY(touches[0].clientY);
    } else if (touches.length === 2) {
      // 二重タッチ：ピンチズーム
      const distance = Math.hypot(
        touches[0].clientX - touches[1].clientX,
        touches[0].clientY - touches[1].clientY
      );
      setLastTouchDistance(distance);
    }
  }, []);

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      e.preventDefault();
      const touches = e.touches;

      if (touches.length === 1 && isDragging) {
        // 単一タッチ：パン操作
        if (lastX !== null && lastY !== null) {
          const dx = touches[0].clientX - lastX;
          const dy = touches[0].clientY - lastY;

          setCenterX((prev) => prev - dx);
          setCenterY((prev) => prev - dy);
          setLastX(touches[0].clientX);
          setLastY(touches[0].clientY);
        }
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
    [isDragging, lastX, lastY, lastTouchDistance]
  );

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
    setLastX(null);
    setLastY(null);
    setLastTouchDistance(null);
  }, []);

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

  // 空配列チェック
  if (!data || data.length === 0) {
    return (
      <Renderer title={title}>
        <div className="flex items-center justify-center h-32 text-gray-500">
          <span className="text-sm">No data available</span>
        </div>
      </Renderer>
    );
  }

  return (
    <Renderer title={title}>
      <div
        style={{
          marginLeft: -centerX * 2,
          marginTop: -centerY * 2,
          transform: `scale(${zoom})`,
          touchAction: "none", // タッチ操作の最適化
        }}
        onMouseDown={handleMouseDown}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
      >
        <AnimatedArray
          data={data}
          isArray1D={isArray1D}
          convertToString={convertToString}
        />
      </div>
    </Renderer>
  );
}
