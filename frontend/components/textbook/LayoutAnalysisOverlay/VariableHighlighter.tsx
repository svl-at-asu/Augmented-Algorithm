import useCodeStore from "@/hooks/useCodeStore";
import usePlayStore from "@/hooks/usePlayStore";
import pseudoAnalysisStore from "@/hooks/usePseudoAnalysisStore";
import {
  assignReplacementsToSymbols,
  calculateCombinedCoordinates,
} from "@/lib/utils";
import { useMemo, useState } from "react";
import AnimatedText from "@/components/common/AnimatedText";
import SimpleTooltip from "@/components/common/SimpleTooltip";

const CHAR_WIDTH = 10;

interface VariableHighlighterProps {
  imageId: number;
  zoomLevel: number;
}

export default function VariableHighlighter({
  imageId,
  zoomLevel,
}: VariableHighlighterProps) {
  const editingFileKey = useCodeStore((state) => state.editingFileKey);
  const chunks = usePlayStore((state) => state.chunks);
  const cursor = usePlayStore((state) => state.cursor);

  const pseudoAnalysisResults = pseudoAnalysisStore(
    (state) => state.pseudoAnalysisResults
  );

  // ツールチップの表示状態を管理
  const [tooltipIndex, setTooltipIndex] = useState<number | null>(null);

  const replacements = useMemo(() => {
    const result: Record<number, Array<{ from: string; to: string }>> = {};
    const currentChunks = chunks.slice(0, cursor);

    currentChunks.forEach((chunk) => {
      chunk.commands.forEach((command) => {
        if (
          command.method === "println" &&
          typeof command.args[0] === "string" &&
          command.args[0].startsWith("@line")
        ) {
          const log = command.args[0];
          // @line(数字) から行番号を抽出
          const lineMatch = log.match(/@line\s*\(\s*(\d+)\s*\)/);
          if (lineMatch) {
            const lineNumber = parseInt(lineMatch[1]);

            // @pos(from=<fromValue>, to=<toValue>) のパターンを全て抽出
            const posMatches = log.matchAll(
              /@pos\s*\(\s*from\s*=\s*([^,]+)\s*,\s*to\s*=\s*([^)]+)\s*\)/g
            );
            const currReplacements: Array<{ from: string; to: string }> = [];

            // 各@pos()からfromとtoの値を直接抽出
            for (const match of posMatches) {
              const fromValue = match[1].replace(/\s/g, ""); // すべての空白文字を削除
              const toValue = match[2].replace(/\s/g, ""); // すべての空白文字を削除

              if (fromValue && toValue) {
                currReplacements.push({
                  from: fromValue,
                  to: toValue,
                });
              }
            }

            // 既存のデータがあれば上書き
            result[lineNumber] = currReplacements;
          }
        }
      });
    });
    return result;
  }, [chunks, cursor]);

  // オーバーレイ表示用のデータを生成
  const overlays = useMemo(() => {
    const result: Array<{
      text: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      originalText: string;
    }> = [];

    const pseudoAnalysisResult = pseudoAnalysisResults.find((result) => {
      return result.imageId === imageId && result.fileKey === editingFileKey;
    });

    // 各行のreplacementsを処理
    if (pseudoAnalysisResult) {
      Object.entries(replacements).forEach(
        ([lineNumberStr, lineReplacements]) => {
          const lineNumber = parseInt(lineNumberStr);

          // 行番号が範囲内かチェック
          if (lineNumber >= 0 && lineNumber < pseudoAnalysisResult.ocr.length) {
            const symbols = pseudoAnalysisResult.ocr[lineNumber].symbols; // 0ベースのインデックス

            // @posの出現順に依存せず、各トークンを行内のsymbolに割り当てる
            const assigned = assignReplacementsToSymbols(
              symbols,
              lineReplacements
            );

            for (const { replacement, matching } of assigned) {
              const combinedCoords = calculateCombinedCoordinates(
                matching.map((symbol) => ({
                  x1: symbol.x1,
                  y1: symbol.y1,
                  x2: symbol.x2,
                  y2: symbol.y2,
                }))
              );

              result.push({
                text: replacement.to,
                x1: combinedCoords.x1,
                y1: combinedCoords.y1,
                x2: combinedCoords.x2,
                y2: combinedCoords.y2,
                originalText: replacement.from,
              });
            }
          }
        }
      );
    }

    return result;
  }, [replacements, pseudoAnalysisResults, imageId, editingFileKey]);

  if (overlays.length === 0) {
    return null;
  }

  return (
    <div className="absolute inset-0">
      {overlays.map((overlay, index) => {
        const scaledX = overlay.x1 * zoomLevel;
        const scaledY = overlay.y1 * zoomLevel;
        const scaledWidth = (overlay.x2 - overlay.x1) * zoomLevel;
        const scaledHeight = (overlay.y2 - overlay.y1) * zoomLevel;

        const isTextTruncated =
          overlay.text.length > Math.ceil(scaledWidth / CHAR_WIDTH);
        const displayText = isTextTruncated
          ? overlay.text.substring(0, Math.ceil(scaledWidth / CHAR_WIDTH) - 3) +
            "..."
          : overlay.text;

        return (
          <SimpleTooltip
            key={index}
            text={overlay.text}
            isVisible={tooltipIndex === index}
            onMouseEnter={() => setTooltipIndex(index)}
            onMouseLeave={() => setTooltipIndex(null)}
            position={{
              x: scaledX,
              y: scaledY,
              width: scaledWidth,
              height: scaledHeight,
            }}
          >
            <div
              className="absolute bg-blue-600/50 text-white p-1 px-2 text-sm font-semibold border border-blue-700"
              style={{
                left: `${scaledX}px`,
                top: `${scaledY}px`,
                width: `${scaledWidth}px`,
                height: `${scaledHeight}px`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 10,
                overflow: "hidden",
                whiteSpace: "nowrap",
              }}
            >
              <AnimatedText text={displayText} />
            </div>
          </SimpleTooltip>
        );
      })}
    </div>
  );
}
