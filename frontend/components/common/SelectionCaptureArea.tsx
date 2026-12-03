"use client";

import React, { useRef, useState, useCallback, useEffect } from "react";
import html2canvas from "html2canvas-pro";

export interface SelectionRange {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface SelectionCaptureAreaProps {
  isSelectMode: boolean;
  onCapture?: (dataUrl: string | null) => void;
  children: React.ReactNode;
}

export default function SelectionCaptureArea({
  isSelectMode,
  onCapture,
  children,
}: SelectionCaptureAreaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<SelectionRange | null>(null);

  const handleMouseDown = useCallback(
    (event: React.MouseEvent) => {
      if (!isSelectMode || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left + containerRef.current.scrollLeft;
      const y = event.clientY - rect.top + containerRef.current.scrollTop;
      setSelection({ x, y, width: 0, height: 0 });
    },
    [isSelectMode]
  );

  const handleMouseMove = useCallback(
    (event: React.MouseEvent) => {
      if (!isSelectMode || !selection || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left + containerRef.current.scrollLeft;
      const y = event.clientY - rect.top + containerRef.current.scrollTop;
      setSelection((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          width: x - prev.x,
          height: y - prev.y,
        };
      });
    },
    [isSelectMode, selection]
  );

  const handleMouseUp = useCallback(async () => {
    if (!selection || !containerRef.current) return;
    const scrollLeft = containerRef.current.scrollLeft;
    const scrollTop = containerRef.current.scrollTop;
    try {
      if (selection.width === 0 || selection.height === 0) {
        return;
      }
      const canvas = await html2canvas(containerRef.current, {
        x: selection.x - scrollLeft,
        y: selection.y - scrollTop,
        width: Math.abs(selection.width),
        height: Math.abs(selection.height),
        scale: 1.2,
      });
      const dataUrl = canvas.toDataURL("image/png");
      onCapture?.(dataUrl);
    } catch (error) {
      console.error("Error in captureScreenshot:", error);
      onCapture?.(null);
    }
    setSelection(null);
  }, [selection, onCapture]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelection(null);
      }
    };

    if (isSelectMode) {
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      setSelection(null);
    };
  }, [isSelectMode]);

  // Handle touch events with native listeners to avoid passive listener issues
  useEffect(() => {
    if (!isSelectMode || !containerRef.current) return;

    const container = containerRef.current;
    const body = document.body;

    const handleTouchStart = (e: TouchEvent) => {
      if (!isSelectMode) return;

      // Check if the touch target is a button or interactive element
      const target = e.target as HTMLElement;
      if (
        target.closest("button") ||
        target.closest("a") ||
        target.closest('[role="button"]') ||
        target.closest("input") ||
        target.closest("select") ||
        target.closest("textarea") ||
        target.closest("[tabindex]") ||
        target.closest("[onclick]") ||
        target.closest("[data-interactive]")
      ) {
        return; // Allow normal touch behavior for interactive elements
      }

      e.preventDefault();
      e.stopPropagation();

      const touch = e.touches[0];
      const rect = container.getBoundingClientRect();
      const x = touch.clientX - rect.left + container.scrollLeft;
      const y = touch.clientY - rect.top + container.scrollTop;
      setSelection({ x, y, width: 0, height: 0 });
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isSelectMode || !selection) return;

      // Check if the touch target is a button or interactive element
      const target = e.target as HTMLElement;
      if (
        target.closest("button") ||
        target.closest("a") ||
        target.closest('[role="button"]') ||
        target.closest("input") ||
        target.closest("select") ||
        target.closest("textarea") ||
        target.closest("[tabindex]") ||
        target.closest("[onclick]") ||
        target.closest("[data-interactive]")
      ) {
        return; // Allow normal touch behavior for interactive elements
      }

      e.preventDefault();
      e.stopPropagation();

      const touch = e.touches[0];
      const rect = container.getBoundingClientRect();
      const x = touch.clientX - rect.left + container.scrollLeft;
      const y = touch.clientY - rect.top + container.scrollTop;

      setSelection((prev) => {
        if (!prev) return null;
        const newSelection = {
          ...prev,
          width: x - prev.x,
          height: y - prev.y,
        };
        return newSelection;
      });
    };

    const handleTouchEnd = async (e: TouchEvent) => {
      if (!isSelectMode) return;

      // Check if the touch target is a button or interactive element
      const target = e.target as HTMLElement;
      if (
        target.closest("button") ||
        target.closest("a") ||
        target.closest('[role="button"]') ||
        target.closest("input") ||
        target.closest("select") ||
        target.closest("textarea") ||
        target.closest("[tabindex]") ||
        target.closest("[onclick]") ||
        target.closest("[data-interactive]")
      ) {
        return; // Allow normal touch behavior for interactive elements
      }

      await handleMouseUp();
    };

    // Add native event listeners with passive: false
    container.addEventListener("touchstart", handleTouchStart, {
      passive: false,
    });
    container.addEventListener("touchmove", handleTouchMove, {
      passive: false,
    });
    container.addEventListener("touchend", handleTouchEnd, { passive: false });

    // Prevent body scroll when in select mode
    const preventBodyScroll = (e: TouchEvent) => {
      if (isSelectMode && selection) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    body.addEventListener("touchmove", preventBodyScroll, { passive: false });

    return () => {
      container.removeEventListener("touchstart", handleTouchStart);
      container.removeEventListener("touchmove", handleTouchMove);
      container.removeEventListener("touchend", handleTouchEnd);
      body.removeEventListener("touchmove", preventBodyScroll);
    };
  }, [isSelectMode, selection, handleMouseUp]);

  const getSelectionStyle = (sel: SelectionRange) => {
    const isNegativeWidth = sel.width < 0;
    const isNegativeHeight = sel.height < 0;
    return {
      position: "absolute" as const,
      left: isNegativeWidth ? sel.x + sel.width : sel.x,
      top: isNegativeHeight ? sel.y + sel.height : sel.y,
      width: Math.abs(sel.width),
      height: Math.abs(sel.height),
      border: "2px solid #3b82f6",
      background: "rgba(59, 130, 246, 0.1)",
      pointerEvents: "none" as const,
      zIndex: 20,
    };
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-auto select-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      {children}
      {isSelectMode && selection && (
        <div style={getSelectionStyle(selection)} />
      )}
    </div>
  );
}
