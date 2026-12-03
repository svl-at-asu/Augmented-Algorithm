"use client";

import { useState, useCallback, useRef, RefObject } from "react";
import { EyeOff, Code, ChartLine, Loader, X } from "lucide-react";
import { ProgrammingLanguage } from "@/types/player";
import { LayoutAnalysisResults } from "@/lib/definitions";
import ResizeHandle from "./ResizeHandle";
import useCodeStore from "@/hooks/useCodeStore";
import LanguageSelector from "./LanguageSelector";
import { getLanguageFromFileName } from "@/lib/utils";
import VisualizationPanel from "./VisualizationPanel";
import pseudoAnalysisStore from "@/hooks/usePseudoAnalysisStore";
import LineHighlighter from "./LineHighlighter";
import VariableHighlighter from "./VariableHighlighter";

interface LayoutAnalysisOverlayProps {
  layoutAnalysisResults: LayoutAnalysisResults[];
  sourcePageImageId: number;
  zoomLevel: number;
  imageRef: RefObject<HTMLImageElement | null>;
  /** 追加直後など、ホバーなしで枠・ハンドルを数秒表示する */
  flashHighlightElementId?: number | null;
  onRemoveManualLayoutRegion?: (id: number) => void;
}

const LayoutAnalysisOverlay = ({
  layoutAnalysisResults,
  sourcePageImageId,
  zoomLevel,
  imageRef,
  flashHighlightElementId = null,
  onRemoveManualLayoutRegion,
}: LayoutAnalysisOverlayProps) => {
  const [hoveredElement, setHoveredElement] = useState<number | null>(null);
  const [touchedElement, setTouchedElement] = useState<number | null>(null);
  const [resizedElements, setResizedElements] = useState<
    Record<
      number,
      {
        x: number;
        y: number;
        width: number;
        height: number;
      }
    >
  >({});
  const [selectedLanguage, setSelectedLanguage] =
    useState<ProgrammingLanguage>("Python");

  // VisualizationPanelの状態管理
  const [showVisualizationPanel, setShowVisualizationPanel] = useState(false);
  const [fullScreenMode, setFullScreenMode] = useState(false);
  const pendingGenerations = useRef(new Set<string>());
  const [generatingKeys, setGeneratingKeys] = useState<Set<string>>(new Set());

  const editingFileKey = useCodeStore((state) => state.editingFileKey);
  const files = useCodeStore((state) => state.files);
  const addFile = useCodeStore((state) => state.addFile);
  const setEditingFileKey = useCodeStore((state) => state.setEditingFileKey);
  const deleteFile = useCodeStore((state) => state.deleteFile);
  const addPseudoAnalysisData = pseudoAnalysisStore(
    (state) => state.addPseudoAnalysisData,
  );
  const deletePseudoAnalysisData = pseudoAnalysisStore(
    (state) => state.deletePseudoAnalysisData,
  );

  const removeManualLayoutElement = useCallback(
    (elementId: number) => {
      if (elementId >= 0 || !onRemoveManualLayoutRegion) {
        return;
      }
      const targetFiles = files.filter((file) => file.imageId === elementId);
      deletePseudoAnalysisData(elementId);
      for (const file of targetFiles) {
        deleteFile(file.key);
      }
      onRemoveManualLayoutRegion(elementId);

      const { files: remaining, editingFileKey: currentKey } =
        useCodeStore.getState();
      const stillExists = remaining.some((f) => f.key === currentKey);
      if (!stillExists && remaining.length > 0) {
        setEditingFileKey(remaining[0].key);
      }
    },
    [
      deleteFile,
      deletePseudoAnalysisData,
      files,
      onRemoveManualLayoutRegion,
      setEditingFileKey,
    ],
  );

  const padding = 20;

  const getCoordinates = (element: LayoutAnalysisResults) => {
    const resized = resizedElements[element.id];

    if (resized) {
      return resized;
    }

    const activeFile = files.find((file) => file.key === editingFileKey && file.imageId === element.id);
    if (activeFile?.sourceRegion) {
      const r = activeFile.sourceRegion;
      return { x: r.x * zoomLevel, y: r.y * zoomLevel,
        width: r.width * zoomLevel, height: r.height * zoomLevel };
    }

    const x = (element.coordinates_x1 - padding) * zoomLevel;
    const y = (element.coordinates_y1 - padding) * zoomLevel;
    const width =
      (element.coordinates_x2 - element.coordinates_x1 + padding * 2) *
      zoomLevel;
    const height =
      (element.coordinates_y2 - element.coordinates_y1 + padding * 2) *
      zoomLevel;

    return { x, y, width, height };
  };

  const handleResize = useCallback(
    (elementId: number, position: string, deltaX: number, deltaY: number) => {
      // 枠をリサイズしたらOCRの結果とコードを削除する
      const targetFiles = files.filter((file) => file.imageId === elementId);
      if (targetFiles.length > 0) {
        deletePseudoAnalysisData(elementId);
        for (const file of targetFiles) {
          deleteFile(file.key);
        }
        setEditingFileKey(files[0].key);
      }

      setResizedElements((prev) => {
        const current =
          prev[elementId] ||
          getCoordinates(
            layoutAnalysisResults.find((e) => e.id === elementId)!,
          );

        let newX = current.x;
        let newY = current.y;
        let newWidth = current.width;
        let newHeight = current.height;

        // 感度調整: デルタ値を小さくする
        const sensitivity = 1;
        const adjustedDeltaX = deltaX * sensitivity;
        const adjustedDeltaY = deltaY * sensitivity;

        switch (position) {
          case "top-left":
            newX = current.x + adjustedDeltaX;
            newY = current.y + adjustedDeltaY;
            newWidth = current.width - adjustedDeltaX;
            newHeight = current.height - adjustedDeltaY;
            break;
          case "top-right":
            newY = current.y + adjustedDeltaY;
            newWidth = current.width + adjustedDeltaX;
            newHeight = current.height - adjustedDeltaY;
            break;
          case "bottom-left":
            newX = current.x + adjustedDeltaX;
            newWidth = current.width - adjustedDeltaX;
            newHeight = current.height + adjustedDeltaY;
            break;
          case "bottom-right":
            newWidth = current.width + adjustedDeltaX;
            newHeight = current.height + adjustedDeltaY;
            break;
        }

        // 最小サイズを保証
        const minSize = 50;
        if (newWidth < minSize) newWidth = minSize;
        if (newHeight < minSize) newHeight = minSize;

        return {
          ...prev,
          [elementId]: {
            x: newX,
            y: newY,
            width: newWidth,
            height: newHeight,
          },
        };
      });
    },
    [
      layoutAnalysisResults,
      deleteFile,
      deletePseudoAnalysisData,
      files,
      setEditingFileKey,
    ],
  );

  const cropImage = useCallback(
    async (
      imageElement: HTMLImageElement,
      x: number,
      y: number,
      width: number,
      height: number,
    ): Promise<string> => {
      return new Promise((resolve, reject) => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        if (!ctx) {
          reject(new Error("Canvas context not available"));
          return;
        }

        // キャンバスサイズを切り取り領域に設定
        canvas.width = width;
        canvas.height = height;

        // 画像をキャンバスに描画（切り取り領域のみ）
        ctx.drawImage(
          imageElement,
          x,
          y,
          width,
          height, // ソース画像の切り取り領域
          0,
          0,
          width,
          height, // キャンバス上の描画位置
        );

        // Base64エンコード
        try {
          const dataUrl = canvas.toDataURL("image/png", 0.9);
          resolve(dataUrl);
        } catch (error) {
          reject(error);
        }
      });
    },
    [],
  );

  // レイアウト分析結果の座標を画像座標に変換
  const convertToImageCoordinates = useCallback(
    (
      elementX: number,
      elementY: number,
      elementWidth: number,
      elementHeight: number,
      zoomLevel: number,
    ) => {
      // ズームレベルを考慮して座標を調整
      const x = elementX / zoomLevel;
      const y = elementY / zoomLevel;
      const width = elementWidth / zoomLevel;
      const height = elementHeight / zoomLevel;

      return { x, y, width, height };
    },
    [],
  );

  const getCodeByImageIdAndLanguage = (
    imageId: number,
    language: ProgrammingLanguage,
  ) => {
    const found = files.find(
      (file) =>
        file.imageId === imageId &&
        getLanguageFromFileName(file.name) === language,
    );

    return found;
  };

  const getCodeByImageId = (imageId: number) => {
    return files.filter((file) => file.imageId === imageId);
  };

  const handleGenerateVis = useCallback(
    async (
      coordinates: {
        x: number;
        y: number;
        width: number;
        height: number;
      },
      language: ProgrammingLanguage,
      imageId: number,
    ) => {
      const generationKey = `${imageId}:${language}`;
      if (pendingGenerations.current.has(generationKey)) return;
      pendingGenerations.current.add(generationKey);
      setGeneratingKeys(new Set(pendingGenerations.current));
      const generationStarted = performance.now();
      try {
        if (!imageRef.current) {
          console.error("Image element not found");
          return;
        }

        // 座標を画像座標に変換
        const imageCoords = convertToImageCoordinates(
          coordinates.x,
          coordinates.y,
          coordinates.width,
          coordinates.height,
          zoomLevel,
        );

        // 画像を切り取り
        const croppedImageDataUrl = await cropImage(
          imageRef.current,
          imageCoords.x,
          imageCoords.y,
          imageCoords.width,
          imageCoords.height,
        );

        // APIエンドポイントに送信
        const response = await fetch("/api/vis", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            sourcePageImageId,
            sourceRegion: imageCoords,
            imageUrl: croppedImageDataUrl,
            language: language,
            imageId: imageId,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        if (result.requestId) {
          void fetch("/api/vis/metrics", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ requestId: result.requestId,
              seconds: (performance.now() - generationStarted) / 1000 }),
          }).catch((error) => console.error("Failed to report generation timing", error));
        }

        addPseudoAnalysisData({
          fileKey: result.key,
          imageId: result.imageId,
          ocr: result.ocr,
          complexity: result.complexity,
        });

        addFile({
          name: result.name,
          key: result.key,
          content: result.content,
          resultId: result.resultId,
          sourceRegion: imageCoords,
          imageId: result.imageId,
        });

        setEditingFileKey(result.key);
        setShowVisualizationPanel(true);
        // 可視化パネルを表示するための状態更新は、LayoutAnalysisOverlay内で処理される
      } catch (error) {
        console.error("Error generating visualization:", error);
      } finally {
        pendingGenerations.current.delete(generationKey);
        setGeneratingKeys(new Set(pendingGenerations.current));
      }
    },
    [
      sourcePageImageId,
      cropImage,
      addFile,
      setEditingFileKey,
      zoomLevel,
    ],
  );

  // タッチイベントハンドラー
  const handleTouchStart = (elementId: number, e: React.TouchEvent) => {
    e.stopPropagation();
    setTouchedElement(elementId);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.stopPropagation();
    // タッチ終了後も少し表示を維持（ユーザビリティ向上）
    setTimeout(() => {
      setTouchedElement(null);
    }, 200); // 200msに延長
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    // タッチ移動時の処理（必要に応じて）
    e.stopPropagation();
  };

  // ポインターイベントハンドラー（タッチとマウスの両方に対応）
  const handlePointerDown = (elementId: number, e: React.PointerEvent) => {
    if (e.pointerType === "touch") {
      setTouchedElement(elementId);
    }
  };

  const handlePointerUp = (elementId: number, e: React.PointerEvent) => {
    if (e.pointerType === "touch") {
      setTimeout(() => {
        setTouchedElement(null);
      }, 200);
    }
  };

  return (
    <>
      <div className="absolute inset-0 pointer-events-none">
        {layoutAnalysisResults.map((element) => {
          const isHovered = hoveredElement === element.id;
          const isTouched = touchedElement === element.id;
          const isFlashed = flashHighlightElementId === element.id;
          const shouldHighlight = isHovered || isTouched || isFlashed;
          const { x, y, width, height } = getCoordinates(element);

          return (
            <div
              key={element.id}
              id={`layout-analysis-element-${element.id}-${element.element_type}`}
              className={`absolute pointer-events-auto ${
                shouldHighlight && "border-indigo-500 border-2"
              }`}
              style={{
                left: x,
                top: y,
                width: width,
                height: height,
                touchAction: "manipulation", // タッチ操作の最適化
              }}
              onMouseEnter={() => setHoveredElement(element.id)}
              onMouseLeave={() => setHoveredElement(null)}
              onTouchStart={(e) => handleTouchStart(element.id, e)}
              onTouchEnd={handleTouchEnd}
              onTouchMove={handleTouchMove}
              onPointerDown={(e) => handlePointerDown(element.id, e)}
              onPointerUp={(e) => handlePointerUp(element.id, e)}
            >
              {element.id < 0 && onRemoveManualLayoutRegion && shouldHighlight && (
                // 枠とボタンの隙間をカバーし、ボタンへ移動する途中でホバーが外れないようにする
                <div className="absolute -right-8 -top-8 z-[60] flex h-10 w-10 items-start justify-end">
                  <button
                    type="button"
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow hover:bg-red-50 hover:text-red-600"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeManualLayoutElement(element.id);
                    }}
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </button>
                </div>
              )}
              {showVisualizationPanel && files.some((file) => file.key === editingFileKey && file.imageId === element.id) && (
                <>
                  <LineHighlighter imageId={element.id} zoomLevel={zoomLevel} />
                  <VariableHighlighter
                    imageId={element.id}
                    zoomLevel={zoomLevel}
                  />
                </>
              )}
              {shouldHighlight && (
                <>
                  <div className="absolute -bottom-7 right-0 flex items-center space-x-1">
                    <div className="w-24">
                      <LanguageSelector
                        selectedLanguage={selectedLanguage}
                        onLanguageChange={(language) => {
                          setSelectedLanguage(language);
                          const savedFile = getCodeByImageIdAndLanguage(element.id, language);
                          if (savedFile) setEditingFileKey(savedFile.key);
                        }}
                      />
                    </div>
                    <button
                      disabled={generatingKeys.has(`${element.id}:${selectedLanguage}`)}
                      onClick={() => {
                        const coordinates = {
                          x,
                          y,
                          width,
                          height,
                        };

                        handleGenerateVis(
                          coordinates,
                          selectedLanguage,
                          element.id,
                        );
                      }}
                      className="px-3 py-1 bg-blue-500 text-white text-xs font-semibold rounded-r-lg shadow-md hover:bg-blue-600 transition-colors duration-150 flex items-center space-x-1"
                    >
                      {generatingKeys.has(`${element.id}:${selectedLanguage}`) ? (
                        <>
                          <Loader className="w-4 h-4 animate-spin" />
                          <span>Generating...</span>
                        </>
                      ) : (
                        <>
                          <Code className="w-4 h-4" />
                          <span>Gen Code</span>
                        </>
                      )}
                    </button>
                  </div>
                  {/* Toggleボタン */}
                  {getCodeByImageId(element.id).length > 0 && (
                    <div className="absolute -top-7 right-0 z-50 flex items-center space-x-1">
                      <button
                        onClick={() => {
                          if (showVisualizationPanel) {
                            setShowVisualizationPanel(false);
                            return;
                          }
                          const regionFiles = getCodeByImageId(element.id);
                          const currentKey = useCodeStore.getState().editingFileKey;
                          const targetFile =
                            getCodeByImageIdAndLanguage(element.id, selectedLanguage) ??
                            regionFiles.find((file) => file.key === currentKey) ??
                            regionFiles[0];
                          if (!targetFile) return;
                          setEditingFileKey(targetFile.key);
                          setShowVisualizationPanel(true);
                        }}
                        className="px-3 py-1 bg-green-500 text-white text-xs font-semibold rounded-r-lg shadow-md hover:bg-green-600 transition-colors duration-150 flex items-center space-x-1"
                      >
                        {showVisualizationPanel ? (
                          <>
                            <EyeOff className="w-4 h-4" />
                            <span>Hide Vis</span>
                          </>
                        ) : (
                          <>
                            <ChartLine className="w-4 h-4" />
                            <span>Show Vis</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {/* Resize handles */}
                  <ResizeHandle
                    position="top-left"
                    onResize={(deltaX, deltaY) =>
                      handleResize(element.id, "top-left", deltaX, deltaY)
                    }
                    className={`border-indigo-500`}
                  />
                  <ResizeHandle
                    position="top-right"
                    onResize={(deltaX, deltaY) =>
                      handleResize(element.id, "top-right", deltaX, deltaY)
                    }
                    className={`border-indigo-500`}
                  />
                  <ResizeHandle
                    position="bottom-left"
                    onResize={(deltaX, deltaY) =>
                      handleResize(element.id, "bottom-left", deltaX, deltaY)
                    }
                    className={`border-indigo-500`}
                  />
                  <ResizeHandle
                    position="bottom-right"
                    onResize={(deltaX, deltaY) =>
                      handleResize(element.id, "bottom-right", deltaX, deltaY)
                    }
                    className={`border-indigo-500`}
                  />
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* VisualizationPanel */}
      {showVisualizationPanel && (
        <VisualizationPanel
          fullScreenMode={fullScreenMode}
          onToggleFullScreen={() => setFullScreenMode(!fullScreenMode)}
          onClose={() => setShowVisualizationPanel(false)}
        />
      )}
    </>
  );
};

export default LayoutAnalysisOverlay;
