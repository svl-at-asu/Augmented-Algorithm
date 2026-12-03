export type PseudoAnalysisData = {
  imageId: number;
  fileKey: string;
  ocr: {
    text: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    symbols: {
      character: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
    }[];
  }[];
  complexity: {
    time: HighlightKey;
    space: HighlightKey;
  };
};

export type HighlightKey =
  | "O(1)"
  | "O(N)"
  | "O(N^2)"
  | "O(logN)"
  | "O(NlogN)"
  | "O(2^N)"
  | "O(N!)";
