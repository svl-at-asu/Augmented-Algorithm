export interface SelectionRange {
  id: string;
  pageNumber: number;
  x: number;
  y: number;
  width: number;
  height: number;
  name?: string;
  comment?: string;
  status: "selecting" | "confirmed" | "sent";
  createdAt: Date;
  screenshot?: string;
}

export interface ViewerState {
  currentPage: number;
  totalPages: number;
  zoom: number;
  rotation: number;
  isFullscreen: boolean;
  showOverlay: boolean;
  selections: SelectionRange[];
}

export interface PseudoCodeData {
  selectionId: string;
  coordinates: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  pageNumber: number;
  screenshot: string;
  metadata: {
    selectedAt: Date;
    userId: string;
    fileName: string;
  };
}

export interface ZoomLevel {
  value: number;
  label: string;
}

export const ZOOM_LEVELS: ZoomLevel[] = [
  { value: 0.25, label: "25%" },
  { value: 0.5, label: "50%" },
  { value: 0.75, label: "75%" },
  { value: 1, label: "100%" },
  { value: 1.25, label: "125%" },
  { value: 1.5, label: "150%" },
  { value: 2, label: "200%" },
  { value: 3, label: "300%" },
  { value: 4, label: "400%" },
  { value: 5, label: "500%" },
];

export interface KeyboardShortcuts {
  nextPage: string[];
  previousPage: string[];
  zoomIn: string[];
  zoomOut: string[];
  fullscreen: string[];
  selectMode: string[];
}

export const DEFAULT_SHORTCUTS: KeyboardShortcuts = {
  nextPage: ["ArrowRight", "PageDown"],
  previousPage: ["ArrowLeft", "PageUp"],
  zoomIn: ["+", "="],
  zoomOut: ["-"],
  fullscreen: ["F11"],
  selectMode: ["s"],
};
