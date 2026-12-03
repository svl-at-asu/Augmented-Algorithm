"use client";

import { useState, useRef, useEffect } from "react";
import { X, Move, Scaling } from "lucide-react";
import VisualizationViewer from "@/components/visualizer/general/VisualizationViewer";
import Player from "@/components/visualizer/general/Player";
import { AceEditorInstance } from "@/types/player";
import ResizableContainer from "@/components/visualizer/general/ResizableContainer";
import TabContainer from "@/components/visualizer/general/TabContainer";
import CodeEditor from "@/components/visualizer/general/CodeEditor";
import TimeSpaceComplexity from "@/components/textbook/LayoutAnalysisOverlay/TimeSpaceComplexity";

interface VisualizationPanelProps {
  fullScreenMode: boolean;
  onToggleFullScreen: () => void;
  onClose: () => void;
}

const VisualizationPanel = ({
  fullScreenMode,
  onToggleFullScreen,
  onClose,
}: VisualizationPanelProps) => {
  const [weights, setWeights] = useState(() =>
    fullScreenMode ? [1, 1, 1] : [0, 1, 0]
  );
  const editorRef = useRef<AceEditorInstance>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 20, y: 20 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const panelRef = useRef<HTMLDivElement>(null);

  const handleChangeWeights = (newWeights: number[]) => {
    setWeights(newWeights);
  };

  // ドラッグ開始（マウス）
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setIsDragging(true);
      const rect = panelRef.current?.getBoundingClientRect();
      if (rect) {
        setDragOffset({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
      }
    }
  };

  // ドラッグ開始（タッチ）
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.target === e.currentTarget) {
      setIsDragging(true);
      const touch = e.touches[0];
      const rect = panelRef.current?.getBoundingClientRect();
      if (rect) {
        setDragOffset({
          x: touch.clientX - rect.left,
          y: touch.clientY - rect.top,
        });
      }
    }
  };

  // ドラッグ中（マウス）
  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging) {
      const newPosition = {
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y,
      };
      setPosition(newPosition);
    }
  };

  // ドラッグ中（タッチ）
  const handleTouchMove = (e: TouchEvent) => {
    if (isDragging) {
      const touch = e.touches[0];
      const newPosition = {
        x: touch.clientX - dragOffset.x,
        y: touch.clientY - dragOffset.y,
      };
      setPosition(newPosition);
    }
  };

  // ドラッグ終了（マウス）
  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // ドラッグ終了（タッチ）
  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      // マウスイベントのリスナー
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);

      // タッチイベントのリスナー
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
  }, [isDragging, dragOffset]);

  useEffect(() => {
    setWeights(fullScreenMode ? [1, 1, 1] : [0, 1, 0]);
  }, [fullScreenMode]);

  return (
    <div
      ref={panelRef}
      className={`fixed z-50 bg-white rounded-3xl shadow-xl border border-gray-300 overflow-hidden ${
        fullScreenMode
          ? "w-full h-full top-0 left-0"
          : "w-1/2 h-1/2 md:w-xl md:h-2/3 min-w-[500px] min-h-[500px]"
      }`}
      style={{
        left: fullScreenMode ? 0 : position.x,
        top: fullScreenMode ? 0 : position.y,
        cursor: isDragging ? "grabbing" : "default",
        touchAction: "none", // タッチ操作の最適化
      }}
    >
      <div
        className="sticky top-0 z-10 flex items-center justify-between px-3 md:px-6 bg-gray-50 border-b border-gray-200 cursor-move touch-manipulation"
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        style={{
          touchAction: "none", // タッチ操作の最適化
        }}
      >
        <div className="flex items-center space-x-3">
          <Move className="w-5 h-5 text-gray-500" />
          <span className="text-lg font-semibold text-gray-900">
            Algorithm Visualizer
          </span>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={onToggleFullScreen}
            className="p-3 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-all duration-200"
            title={
              fullScreenMode
                ? "Exit full screen mode"
                : "Enter full screen mode"
            }
          >
            <Scaling className="w-5 h-5" />
          </button>
          <button
            onClick={onClose}
            className="p-3 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200"
            title="Close panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex flex-col h-[calc(100%-44px)]">
        <div className="flex-shrink-0 p-3 border-b border-gray-200 bg-gray-50 h-32 xl:h-48">
          <Player className="w-full h-full" />
        </div>

        <div className="flex-1 bg-gray-50 min-h-0">
          <div className="bg-white shadow-sm border border-gray-300 h-full">
            <ResizableContainer
              horizontal={true}
              weights={weights}
              onChangeWeights={handleChangeWeights}
            >
              <TabContainer>
                <CodeEditor ref={editorRef} />
              </TabContainer>
              <VisualizationViewer />
              <TimeSpaceComplexity />
            </ResizableContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisualizationPanel;
