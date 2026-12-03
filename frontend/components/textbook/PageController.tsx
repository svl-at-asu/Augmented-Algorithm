"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export default function PageController({
  currentPage,
  totalPages,
  totalFilteredPages,
  isFiltered,
  pageInput,
  handlePageChange,
  handlePageInputChange,
  handlePageInputKeyDown,
  handlePageInputSubmit,
  getCurrentFilteredPageIndex,
}: {
  currentPage: number;
  totalPages: number;
  totalFilteredPages: number;
  isFiltered: boolean;
  pageInput: string;
  handlePageChange: (newPage: number) => void;
  handlePageInputChange: (value: string) => void;
  handlePageInputKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  handlePageInputSubmit: () => void;
  getCurrentFilteredPageIndex: () => number;
}) {
  const currentIndex = getCurrentFilteredPageIndex();

  const handlePrev = () => {
    if (isFiltered) {
      if (currentIndex > 0) {
        handlePageChange(currentIndex);
      }
    } else {
      handlePageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (isFiltered) {
      const currentIndex = getCurrentFilteredPageIndex();
      if (currentIndex < totalFilteredPages - 1) {
        handlePageChange(currentIndex + 2);
      }
    } else {
      handlePageChange(currentPage + 1);
    }
  };

  return (
    <div className="flex items-center space-x-4">
      <button
        onClick={handlePrev}
        disabled={isFiltered ? currentIndex <= 0 : currentPage <= 1}
        className="px-3 py-2 rounded-lg font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150 flex items-center space-x-1"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Prev</span>
      </button>

      <div className="flex items-center space-x-2">
        <input
          type="number"
          min="1"
          max={isFiltered ? totalFilteredPages : totalPages}
          value={pageInput}
          onChange={(e) => handlePageInputChange(e.target.value)}
          onKeyDown={handlePageInputKeyDown}
          onBlur={handlePageInputSubmit}
          className="w-16 px-2 py-1 text-sm font-semibold text-gray-700 text-center bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-150"
          title={`Enter page number (1-${
            isFiltered ? totalFilteredPages : totalPages
          })`}
        />
        <span className="text-sm font-semibold text-gray-700">
          / {isFiltered ? totalFilteredPages : totalPages}
          {isFiltered && (
            <span className="text-xs text-blue-600 ml-1">(Filtered)</span>
          )}
        </span>
      </div>

      <button
        onClick={handleNext}
        disabled={
          isFiltered
            ? getCurrentFilteredPageIndex() >= totalFilteredPages - 1
            : currentPage >= totalPages
        }
        className="px-3 py-2 rounded-lg font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150 flex items-center space-x-1"
      >
        <span>Next</span>
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
