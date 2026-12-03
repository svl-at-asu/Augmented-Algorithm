"use client";
import useCodeStore from "@/hooks/useCodeStore";

import { useMemo } from "react";
import usePlayStore from "@/hooks/usePlayStore";
import pseudoAnalysisStore from "@/hooks/usePseudoAnalysisStore";

interface LineHighlighterProps {
  imageId: number;
  zoomLevel: number;
}

const LineHighlighter = ({ imageId, zoomLevel }: LineHighlighterProps) => {
  const editingFileKey = useCodeStore((state) => state.editingFileKey);
  const chunks = usePlayStore((state) => state.chunks);
  const cursor = usePlayStore((state) => state.cursor);

  const ocrData = pseudoAnalysisStore((state) => state.pseudoAnalysisResults);

  const textLineNumber = useMemo(() => {
    let result = -1;
    const currentChunks = chunks.slice(0, cursor);

    currentChunks.forEach((chunk) => {
      chunk.commands.forEach((command) => {
        if (
          command.method === "println" &&
          typeof command.args[0] === "string" &&
          command.args[0].startsWith("@line")
        ) {
          const log = command.args[0];
          const lineMatch = log.match(/@line\s*\(\s*(\d+)\s*\)/);
          if (lineMatch) {
            result = parseInt(lineMatch[1]);
          }
        }
      });
    });
    return result;
  }, [chunks, cursor]);

  const currentOCRData = useMemo(() => {
    return ocrData.find((data) => data.imageId === imageId && data.fileKey === editingFileKey);
  }, [ocrData, imageId, editingFileKey]);

  // textLineNumberに対応するOCR行を取得
  const highlightedLine = useMemo(() => {
    if (
      textLineNumber === undefined ||
      !currentOCRData ||
      !currentOCRData.ocr ||
      textLineNumber < 0 ||
      textLineNumber >= currentOCRData.ocr.length
    ) {
      return null;
    }

    return currentOCRData.ocr[textLineNumber];
  }, [textLineNumber, currentOCRData]);

  // ハイライト表示する要素がない場合は何も表示しない
  if (!highlightedLine) {
    return null;
  }

  // ズームレベルを考慮した座標を計算
  const scaledX = highlightedLine.x1 * zoomLevel;
  const scaledY = highlightedLine.y1 * zoomLevel;
  const scaledWidth = (highlightedLine.x2 - highlightedLine.x1) * zoomLevel;
  const scaledHeight = (highlightedLine.y2 - highlightedLine.y1) * zoomLevel;

  return (
    <div
      className="absolute pointer-events-none animate-pulse"
      style={{
        left: scaledX,
        top: scaledY,
        width: scaledWidth,
        height: scaledHeight,
        backgroundColor: "rgba(203, 19, 200, 0.3)", // blue-500 with opacity
        border: "2px solid rgb(240, 35, 206)", // blue-500 border
        borderRadius: "4px",
        zIndex: 10,
      }}
    />
  );
};

export default LineHighlighter;
