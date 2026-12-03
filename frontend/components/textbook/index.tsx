"use client";

import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import { PageImages, LayoutAnalysisResults, FileInfo, SavedOverlay } from "@/lib/definitions";

import LayoutAnalysisOverlay from "./LayoutAnalysisOverlay";
import IncludeCodeButton from "./IncludeCodeButton";
import FilterButton from "./FilterButton";
import SizeController from "./SizeController";
import PageController from "./PageController";
import SelectionCaptureArea from "@/components/common/SelectionCaptureArea";
import usePlayStore from "@/hooks/usePlayStore";
import { extractInputFromOCR } from "@/lib/utils";
import useCodeStore from "@/hooks/useCodeStore";
import pseudoAnalysisStore from "@/hooks/usePseudoAnalysisStore";
import { getExtensionFromLanguage } from "@/lib/utils";
import { Plus } from "lucide-react";

interface TextbookViewerProps {
  savedOverlays: SavedOverlay[];
  pageImages: PageImages[];
  layoutAnalysisResults: LayoutAnalysisResults[];
  fileInfo: FileInfo;
}

const TextbookViewer = ({
  pageImages: pageImages,
  layoutAnalysisResults: originalLayoutResults,
  savedOverlays,
  fileInfo: fileInfo,
}: TextbookViewerProps) => {
  // Saved crop coordinates include the overlay's 20px padding.
  const layoutAnalysisResults = useMemo(() => {
    const layouts = [...originalLayoutResults];
    for (const saved of [...savedOverlays].sort((a, b) => a.id - b.id)) {
      if (!saved.source_region) continue;
      const r = saved.source_region;
      const region: LayoutAnalysisResults = {
        id: saved.image_id, page_number: saved.page_number,
        element_type: "List", is_code: true,
        coordinates_x1: r.x + 20, coordinates_y1: r.y + 20,
        coordinates_x2: r.x + r.width - 20,
        coordinates_y2: r.y + r.height - 20,
      };
      const index = layouts.findIndex((item) => item.id === region.id);
      if (index < 0) layouts.push(region);
      else layouts[index] = region;
    }
    return layouts;
  }, [originalLayoutResults, savedOverlays]);

  useEffect(() => {
    const codes = useCodeStore.getState();
    codes.setFiles(codes.files.filter((file) => file.imageId === undefined));
    codes.setEditingFileKey("");
    pseudoAnalysisStore.setState({ pseudoAnalysisResults: [] });
    for (const saved of savedOverlays) {
      const key = `saved-overlay-${saved.id}`;
      {
        codes.addFile({ key, resultId: saved.id, sourceRegion: saved.source_region ?? undefined, imageId: saved.image_id,
          name: `${saved.algorithm_name.toLowerCase()}_${saved.image_id}.${getExtensionFromLanguage(saved.language)}`,
          content: saved.executable_vis_code });
      }
      pseudoAnalysisStore.getState().addPseudoAnalysisData({
        fileKey: key, imageId: saved.image_id, ocr: saved.ocr_result.structured_text_lines,
        complexity: { time: saved.time_complexity, space: saved.space_complexity },
      });
    }
    const initialOverlay = savedOverlays.find((saved) => saved.language.toLowerCase() === "python")
      ?? savedOverlays[0];
    if (initialOverlay) codes.setEditingFileKey(`saved-overlay-${initialOverlay.id}`);
  }, [savedOverlays]);

  const [currentPage, setCurrentPage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [fitZoomLevel, setFitZoomLevel] = useState(1);
  const [pageInput, setPageInput] = useState<string>("1");
  const [isFiltered, setIsFiltered] = useState(false);

  // UI controls visibility (hover on desktop, tap to show on touch)
  const [showControls, setShowControls] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const controlsHideTimerRef = useRef<number | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const selectMode = usePlayStore((state) => state.selectMode);
  const setSelectMode = usePlayStore((state) => state.setSelectMode);
  const setArgInput = usePlayStore((state) => state.setArgInput);

  const imageUrl =
    pageImages.length > 0 ? pageImages[currentPage - 1].image_url : "";
  const width =
    pageImages.length > 0 ? pageImages[currentPage - 1].image_width : 1;
  const height =
    pageImages.length > 0 ? pageImages[currentPage - 1].image_height : 1;
  const includeCode =
    pageImages.length > 0 ? pageImages[currentPage - 1].include_code : false;

  // フィルタ適用時のページリストを計算
  const filteredPages = useMemo(() => {
    if (!isFiltered) {
      return pageImages.map((_, index) => index + 1);
    }
    return pageImages
      .map((page, index) => ({
        pageNumber: index + 1,
        includeCode: page.include_code,
      }))
      .filter(({ includeCode }) => includeCode)
      .map(({ pageNumber }) => pageNumber);
  }, [pageImages, isFiltered]);

  // フィルタ適用時の総ページ数
  const totalFilteredPages = filteredPages.length;

  // 現在のページがフィルタ適用後の何番目のページかを取得
  const getCurrentFilteredPageIndex = useCallback(() => {
    return filteredPages.indexOf(currentPage);
  }, [filteredPages, currentPage]);

  // フィルタ適用時のページ変更処理
  const handleFilteredPageChange = useCallback(
    (newPage: number) => {
      if (newPage >= 1 && newPage <= totalFilteredPages) {
        const actualPageNumber = filteredPages[newPage - 1];
        setCurrentPage(actualPageNumber);
        setPageInput(newPage.toString());

        // ページ変更時にスクロール位置をリセット
        if (containerRef.current) {
          requestAnimationFrame(() => {
            if (containerRef.current) {
              containerRef.current.scrollLeft = 0;
              containerRef.current.scrollTop = 0;
            }
          });
        }
      }
    },
    [filteredPages, totalFilteredPages],
  );

  // フィルタ切り替え処理
  const handleFilterToggle = useCallback(() => {
    const newFilterState = !isFiltered;
    setIsFiltered(newFilterState);

    if (newFilterState) {
      // フィルタを有効にした場合、現在のページがフィルタ結果に含まれているかチェック
      const currentPageIndex = getCurrentFilteredPageIndex();
      if (currentPageIndex === -1) {
        // 現在のページがフィルタ結果に含まれていない場合、最初のページに移動
        if (filteredPages.length > 0) {
          setCurrentPage(filteredPages[0]);
          setPageInput("1");
        }
      } else {
        // 現在のページがフィルタ結果に含まれている場合、フィルタ後のインデックスに更新
        setPageInput((currentPageIndex + 1).toString());
      }
    } else {
      // フィルタを無効にした場合、現在のページ番号をそのまま使用
      setPageInput(currentPage.toString());
    }
  }, [isFiltered, getCurrentFilteredPageIndex, filteredPages, currentPage]);

  // コンテナに収まるズームレベルを計算
  const calculateFitZoomLevel = useCallback(() => {
    if (containerRef.current) {
      const containerRect = containerRef.current.getBoundingClientRect();
      const containerWidth = containerRect.width;
      const containerHeight = containerRect.height;

      // 余白を考慮（20pxずつ）
      const availableWidth = containerWidth - 20;
      const availableHeight = containerHeight - 20;

      // アスペクト比を保ちながらフィットするズームレベルを計算
      const scaleX = availableWidth / width;
      const scaleY = availableHeight / height;

      return Math.min(scaleX, scaleY, 1); // 最大100%に制限
    }
    return 1;
  }, [width, height]);

  const handleZoom = useCallback(
    (direction: "in" | "out") => {
      const newZoom =
        direction === "in"
          ? Math.min(zoomLevel * 1.1, fitZoomLevel * 2) // 最大200%（フィットサイズの2倍）
          : Math.max(zoomLevel / 1.1, fitZoomLevel / 4); // 最小25%

      // ズーム変更時にスクロール位置を調整
      if (containerRef.current) {
        const container = containerRef.current;
        const scrollLeft = container.scrollLeft;
        const scrollTop = container.scrollTop;

        // ズーム比率を計算
        const zoomRatio = newZoom / zoomLevel;

        // 新しいスクロール位置を計算
        const newScrollLeft = scrollLeft * zoomRatio;
        const newScrollTop = scrollTop * zoomRatio;

        setZoomLevel(newZoom);

        // 次のフレームでスクロール位置を更新
        requestAnimationFrame(() => {
          if (containerRef.current) {
            containerRef.current.scrollLeft = newScrollLeft;
            containerRef.current.scrollTop = newScrollTop;
          }
        });
      } else {
        setZoomLevel(newZoom);
      }
    },
    [zoomLevel, fitZoomLevel],
  );

  const handlePageChange = useCallback(
    (newPage: number) => {
      if (isFiltered) {
        // フィルタ有効時はフィルタ適用後のページ変更処理を使用
        handleFilteredPageChange(newPage);
      } else {
        // フィルタ無効時は通常のページ変更処理
        if (newPage >= 1 && newPage <= fileInfo.totalPages) {
          setCurrentPage(newPage);
          setPageInput(newPage.toString());

          // ページ変更時にスクロール位置をリセット
          if (containerRef.current) {
            requestAnimationFrame(() => {
              if (containerRef.current) {
                containerRef.current.scrollLeft = 0;
                containerRef.current.scrollTop = 0;
              }
            });
          }
        }
      }
    },
    [isFiltered, handleFilteredPageChange, fileInfo.totalPages],
  );

  // ページ入力処理
  const handlePageInputChange = useCallback((value: string) => {
    setPageInput(value);
  }, []);

  const handlePageInputSubmit = useCallback(() => {
    const pageNumber = parseInt(pageInput, 10);
    const maxPage = isFiltered ? totalFilteredPages : fileInfo.totalPages;

    if (!isNaN(pageNumber) && pageNumber >= 1 && pageNumber <= maxPage) {
      handlePageChange(pageNumber);
    } else {
      // 無効なページ番号の場合は、現在のページの表示番号を設定
      if (isFiltered) {
        const currentIndex = getCurrentFilteredPageIndex();
        setPageInput((currentIndex + 1).toString());
      } else {
        setPageInput(currentPage.toString());
      }
    }
  }, [
    pageInput,
    isFiltered,
    totalFilteredPages,
    fileInfo.totalPages,
    handlePageChange,
    currentPage,
    getCurrentFilteredPageIndex,
  ]);

  const handlePageInputKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        handlePageInputSubmit();
      }
    },
    [handlePageInputSubmit],
  );

  // capture input argument from text
  const handleCapture = useCallback(
    async (dataUrl: string | null) => {
      if (!dataUrl) return;
      setSelectMode("ocr");
      const response = await fetch("/api/input-ocr", {
        method: "POST",
        body: JSON.stringify({
          imageUrl: dataUrl,
        }),
      });
      const data = await response.json();
      const input = extractInputFromOCR(data.text);
      setArgInput(input);
      setSelectMode("standby");
    },

    [selectMode, setSelectMode],
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
      const modifierKey = isMac ? e.metaKey : e.ctrlKey;

      if (!modifierKey) {
        return;
      }

      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault();
          if (isFiltered) {
            const currentIndex = getCurrentFilteredPageIndex();
            if (currentIndex > 0) {
              handlePageChange(currentIndex);
            }
          } else {
            handlePageChange(currentPage - 1);
          }
          break;
        case "ArrowRight":
          e.preventDefault();
          if (isFiltered) {
            const currentIndex = getCurrentFilteredPageIndex();
            if (currentIndex < totalFilteredPages - 1) {
              handlePageChange(currentIndex + 2);
            }
          } else {
            handlePageChange(currentPage + 1);
          }
          break;
        case "+":
          e.preventDefault();
          handleZoom("in");
          break;
        case "-":
          e.preventDefault();
          handleZoom("out");
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    currentPage,
    handlePageChange,
    handleZoom,
    isFiltered,
    getCurrentFilteredPageIndex,
    totalFilteredPages,
  ]);

  // ズームされた画像の実際のサイズを計算
  const scaledWidth = width * zoomLevel;
  const scaledHeight = height * zoomLevel;

  // フィットズームレベルを更新
  useEffect(() => {
    const newFitZoomLevel = calculateFitZoomLevel();
    setFitZoomLevel(newFitZoomLevel);

    // 初回ロード時はフィットズームレベルに設定
    if (zoomLevel === 1) {
      setZoomLevel(newFitZoomLevel);
    }
  }, [calculateFitZoomLevel, currentPage, zoomLevel]);

  // フィルタ適用時に現在のページがフィルタ結果に含まれていない場合の処理
  useEffect(() => {
    if (isFiltered && filteredPages.length > 0) {
      const currentIndex = getCurrentFilteredPageIndex();
      if (currentIndex === -1) {
        // 現在のページがフィルタ結果に含まれていない場合、最初のページに移動
        setCurrentPage(filteredPages[0]);
        setPageInput("1");
      }
    }
  }, [isFiltered, filteredPages, getCurrentFilteredPageIndex]);

  // タッチ端末向け：一時的にコントロールを表示
  const showControlsTemporarily = useCallback(() => {
    setShowControls(true);
    if (controlsHideTimerRef.current) {
      window.clearTimeout(controlsHideTimerRef.current);
    }
    controlsHideTimerRef.current = window.setTimeout(() => {
      setShowControls(false);
    }, 1500);
  }, []);

  useEffect(() => {
    return () => {
      if (controlsHideTimerRef.current) {
        window.clearTimeout(controlsHideTimerRef.current);
      }
    };
  }, []);

  const currentPageLayoutResults = layoutAnalysisResults.filter(
    (result) => result.page_number === currentPage,
  );

  /** 自動検出0件のページ向け：クライアントのみの手動領域（負の id でサーバー行と区別） */
  const [manualLayoutByPage, setManualLayoutByPage] = useState<
    Record<number, LayoutAnalysisResults[]>
  >({});
  const nextManualIdRef = useRef(Math.min(0, ...savedOverlays.map((saved) => saved.image_id)) - 1);
  const manualRegionFlashTimeoutRef = useRef<ReturnType<
    typeof setTimeout
  > | null>(null);
  const [flashManualRegionElementId, setFlashManualRegionElementId] = useState<
    number | null
  >(null);

  const currentPageImage = pageImages[currentPage - 1];

  const addManualLayoutRegion = useCallback(() => {
    if (!currentPageImage) return;
    const w = currentPageImage.image_width;
    const h = currentPageImage.image_height;
    const id = nextManualIdRef.current;
    nextManualIdRef.current -= 1;

    const newRegion: LayoutAnalysisResults = {
      id,
      page_number: currentPage,
      element_type: "ManualPseudo",
      coordinates_x1: Math.round(w * 0.08),
      coordinates_y1: Math.round(h * 0.18),
      coordinates_x2: Math.round(w * 0.92),
      coordinates_y2: Math.round(h * 0.72),
      is_code: true,
    };

    setManualLayoutByPage((prev) => ({
      ...prev,
      [currentPage]: [...(prev[currentPage] ?? []), newRegion],
    }));

    if (manualRegionFlashTimeoutRef.current) {
      clearTimeout(manualRegionFlashTimeoutRef.current);
    }
    setFlashManualRegionElementId(id);
    manualRegionFlashTimeoutRef.current = setTimeout(() => {
      setFlashManualRegionElementId(null);
      manualRegionFlashTimeoutRef.current = null;
    }, 4000);
  }, [currentPage, currentPageImage]);

  useEffect(() => {
    setFlashManualRegionElementId(null);
    if (manualRegionFlashTimeoutRef.current) {
      clearTimeout(manualRegionFlashTimeoutRef.current);
      manualRegionFlashTimeoutRef.current = null;
    }
  }, [currentPage]);

  useEffect(() => {
    return () => {
      if (manualRegionFlashTimeoutRef.current) {
        clearTimeout(manualRegionFlashTimeoutRef.current);
      }
    };
  }, []);

  const removeManualLayoutRegion = useCallback((id: number) => {
    setManualLayoutByPage((prev) => {
      const next = { ...prev };
      for (const page of Object.keys(next)) {
        const p = Number(page);
        next[p] = (next[p] ?? []).filter((r) => r.id !== id);
        if (next[p].length === 0) delete next[p];
      }
      return next;
    });
  }, []);

  const mergedPageLayoutResults = [
    ...currentPageLayoutResults,
    ...(manualLayoutByPage[currentPage] ?? []),
  ];

  return (
    <div
      className="relative w-full h-[calc(100vh-200px)] overflow-hidden"
      onTouchStart={showControlsTemporarily}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* 左上のマークボタンとフィルタボタン */}
      {/* 一時的にButtonを非表示にしている */}
      <div className="absolute top-4 left-4 z-10 flex items-center space-x-2 hidden">
        <IncludeCodeButton includeCode={includeCode} />
        <FilterButton
          handleFilterToggle={handleFilterToggle}
          isFiltered={isFiltered}
        />
      </div>

      {/* 右上：ズームコントローラと、その直下に手動領域追加（ホバー/タップで表示） */}
      <div
        className={`absolute top-4 right-4 z-30 flex w-68 flex-col items-stretch gap-2 transition-opacity duration-200 ${
          isHovering || showControls
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex w-full items-center justify-center space-x-2 rounded-xl border border-gray-300 bg-white/90 p-2 shadow-md backdrop-blur-sm">
          <SizeController
            handleZoom={handleZoom}
            zoomLevel={zoomLevel}
            fitZoomLevel={fitZoomLevel}
            setZoomLevel={setZoomLevel}
          />
        </div>
        <div className="w-full rounded-xl border border-gray-200 bg-white/95 px-3 py-2 text-right shadow-md backdrop-blur-sm">
          <p className="mb-2 text-left text-xs text-gray-600">
            Add a region manually to generate and run pseudocode (Gen Code) for
            that area.
          </p>
          <button
            type="button"
            onClick={addManualLayoutRegion}
            className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add Region
          </button>
        </div>
      </div>

      {/* 下中央：ページコントローラ（ホバー/タップで表示） */}
      <div
        className={`absolute bottom-4 left-1/2 transform -translate-x-1/2 z-30 bg-white/90 backdrop-blur-sm rounded-xl shadow-md border border-gray-300 p-2 transition-opacity duration-200 ${
          isHovering || showControls
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <PageController
          currentPage={currentPage}
          totalPages={fileInfo.totalPages}
          totalFilteredPages={totalFilteredPages}
          isFiltered={isFiltered}
          pageInput={pageInput}
          handlePageChange={handlePageChange}
          handlePageInputChange={handlePageInputChange}
          handlePageInputKeyDown={handlePageInputKeyDown}
          handlePageInputSubmit={handlePageInputSubmit}
          getCurrentFilteredPageIndex={getCurrentFilteredPageIndex}
        />
      </div>

      <SelectionCaptureArea
        isSelectMode={selectMode === "capture"}
        onCapture={handleCapture}
      >
        <div
          ref={containerRef}
          className={`relative w-full h-full overflow-auto ${
            selectMode === "capture" && "cursor-crosshair"
          }`}
        >
          <div
            className="relative"
            style={{ width: `${scaledWidth}px`, height: `${scaledHeight}px` }}
          >
            <Image
              ref={imageRef}
              src={imageUrl}
              alt={`Textbook Page ${currentPage}`}
              className="object-contain select-none"
              width={width}
              height={height}
              priority
              draggable={false}
            />
            {/* LayoutAnalysisOverlayや他のオーバーレイもここに配置 */}
            <LayoutAnalysisOverlay
              sourcePageImageId={currentPageImage.id}
              key={currentPage}
              layoutAnalysisResults={mergedPageLayoutResults}
              zoomLevel={zoomLevel}
              imageRef={imageRef}
              flashHighlightElementId={flashManualRegionElementId}
              onRemoveManualLayoutRegion={removeManualLayoutRegion}
            />
          </div>
        </div>
      </SelectionCaptureArea>
    </div>
  );
};

export default TextbookViewer;
