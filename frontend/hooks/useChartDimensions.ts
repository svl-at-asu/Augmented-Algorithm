"use client";

import { ResizeObserver } from "@juggle/resize-observer";
import { useState, useRef, useEffect, RefObject } from "react";

type ChartDimensions = {
  width?: number;
  height?: number;
  marginTop?: number;
  marginRight?: number;
  marginBottom?: number;
  marginLeft?: number;
};

type ChartSettings = {
  boundedHeight: number;
  boundedWidth: number;
  marginTop: number;
  marginRight: number;
  marginBottom: number;
  marginLeft: number;
  width: number;
  height: number;
};

export const useChartDimensions = (
  passedSettings: ChartDimensions
): [RefObject<HTMLDivElement | null>, ChartSettings] => {
  const ref = useRef<HTMLDivElement>(null);
  const dimensions = combineChartDimensions(passedSettings);

  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (dimensions.width && dimensions.height) return;

    const element = ref.current;
    if (!element) return;

    const resizeObserver = new ResizeObserver(
      (entries: ResizeObserverEntry[]) => {
        if (!Array.isArray(entries)) return;
        if (!entries.length) return;

        const entry = entries[0];

        if (width != entry.contentRect.width) setWidth(entry.contentRect.width);
        if (height != entry.contentRect.height)
          setHeight(entry.contentRect.height);
      }
    );
    resizeObserver.observe(element);

    return () => resizeObserver.unobserve(element);
  }, [dimensions.width, dimensions.height, width, height]);

  const newSettings = combineChartDimensions({
    ...dimensions,
    width: dimensions.width || width,
    height: dimensions.height || height,
  });

  return [ref, newSettings];
};

const combineChartDimensions = (dimensions: ChartDimensions): ChartSettings => {
  const parsedDimensions = {
    ...dimensions,
    marginTop: dimensions.marginTop || 20,
    marginRight: dimensions.marginRight || 10,
    marginBottom: dimensions.marginBottom || 30,
    marginLeft: dimensions.marginLeft || 70,
  };
  return {
    ...parsedDimensions,
    width: parsedDimensions.width ?? 0,
    height: parsedDimensions.height ?? 0,
    boundedHeight: Math.max(
      (parsedDimensions.height ?? 0) -
        parsedDimensions.marginTop -
        parsedDimensions.marginBottom,
      0
    ),
    boundedWidth: Math.max(
      (parsedDimensions.width ?? 0) -
        parsedDimensions.marginLeft -
        parsedDimensions.marginRight,
      0
    ),
  };
};
