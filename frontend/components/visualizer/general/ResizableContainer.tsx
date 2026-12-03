"use client";

import React, { useCallback, useEffect, useRef } from "react"; // useCallback, useEffect, useRef をインポート
import Divider from "@/components/visualizer/general/Divider";

interface ResizableContainerProps {
  children: React.ReactNode[];
  horizontal?: boolean;
  weights: number[];
  onChangeWeights: (weights: number[]) => void;
}

export default function ResizableContainer({
  children,
  horizontal = false,
  weights,
  onChangeWeights,
}: ResizableContainerProps): React.ReactNode {
  const weightsRef = useRef(weights);

  useEffect(() => {
    weightsRef.current = weights;
  }, [weights]);

  const handleResize = useCallback(
    (
      prevIndex: number,
      index: number,
      targetElement: HTMLElement,
      clientX: number,
      clientY: number,
      isHorizontal: boolean
    ) => {
      const newWeights = [...weightsRef.current];

      const { left, top } = targetElement.getBoundingClientRect();
      const { offsetWidth, offsetHeight } = targetElement.parentElement!;
      const position = isHorizontal ? clientX - left : clientY - top;
      const containerSize = isHorizontal ? offsetWidth : offsetHeight;

      let totalWeight = 0;
      let subtotalWeight = 0;
      newWeights.forEach((weight, i) => {
        totalWeight += weight;
        if (i < index) subtotalWeight += weight;
      });

      const newWeight = (position / containerSize) * totalWeight;
      let deltaWeight = newWeight - subtotalWeight;
      deltaWeight = Math.max(deltaWeight, -newWeights[prevIndex]);
      deltaWeight = Math.min(deltaWeight, newWeights[index]);

      newWeights[prevIndex] += deltaWeight;
      newWeights[index] -= deltaWeight;

      onChangeWeights(newWeights);
    },
    []
  );

  const elements: React.ReactNode[] = [];
  let lastIndex = -1;
  const totalWeight = weights.reduce(
    (sumWeight, weight) => sumWeight + weight,
    0
  );

  children.forEach((child, i) => {
    if (lastIndex !== -1) {
      const prevIndex = lastIndex;
      elements.push(
        <Divider
          key={`divider-${i}`}
          horizontal={horizontal}
          onResize={(target, dx, dy) => {
            handleResize(prevIndex, i, target, dx, dy, horizontal);
          }}
        />
      );
    }
    elements.push(
      <div
        key={i}
        className="flex flex-1 flex-col items-stretch overflow-hidden border border-gray-200"
        style={{
          flexGrow: weights[i] / totalWeight,
        }}
      >
        {child}
      </div>
    );
    lastIndex = i;
  });

  return (
    <div
      className={`flex flex-1 items-stretch min-w-0 min-h-0 h-full ${
        horizontal ? "" : "flex-col"
      }`}
    >
      {elements}
    </div>
  );
}
