"use client";

import React, { useCallback, useRef } from "react";
import clsx from "clsx";

interface DividerProps {
  className?: string;
  horizontal?: boolean;
  onResize?: (target: HTMLElement, clientX: number, clientY: number) => void;
}

export default function Divider({
  className,
  horizontal = false,
  onResize,
}: DividerProps): React.ReactNode {
  const targetRef = useRef<HTMLElement | null>(null);
  const isDragging = useRef(false);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    targetRef.current = e.currentTarget as HTMLElement;
    isDragging.current = true;
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    targetRef.current = e.currentTarget as HTMLElement;
    isDragging.current = true;
    document.addEventListener("touchmove", handleTouchMove, { passive: false });
    document.addEventListener("touchend", handleTouchEnd);
  }, []);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (onResize && targetRef.current && isDragging.current) {
        onResize(targetRef.current.parentElement!, e.clientX, e.clientY);
      }
    },
    [onResize]
  );

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (onResize && targetRef.current && isDragging.current) {
        const touch = e.touches[0];
        onResize(
          targetRef.current.parentElement!,
          touch.clientX,
          touch.clientY
        );
      }
    },
    [onResize]
  );

  const handleMouseUp = useCallback(() => {
    isDragging.current = false;
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
    targetRef.current = null;
  }, [handleMouseMove]);

  const handleTouchEnd = useCallback(() => {
    isDragging.current = false;
    document.removeEventListener("touchmove", handleTouchMove);
    document.removeEventListener("touchend", handleTouchEnd);
    targetRef.current = null;
  }, [handleTouchMove]);

  return (
    <div
      className={clsx(
        "relative z-10 after:absolute after:bg-gray-300 hover:after:bg-blue-500 active:after:bg-blue-600 transition-all duration-150 touch-manipulation",
        {
          "w-2 -mx-1 cursor-ew-resize after:top-0 after:bottom-0 after:left-1/2 after-translate-x-1/2 after-w-px hover:after:w-0.5 active:after:w-1":
            horizontal,
          "h-2 -my-1 cursor-ns-resize after:left-0 after:right-0 after:top-1/2 after-translate-y-1/2 after-h-px hover:after:h-0.5 active:after:h-1":
            !horizontal,
        },
        className
      )}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
    />
  );
}
