export type Files = {
  id: number;
  file_name: string;
  file_size: number;
  mime_type: string;
  upload_timestamp: Date;
  thumbnail: string;
  thumbnail_width: number;
  thumbnail_height: number;
};

export type PageImages = {
  id: number;
  page_number: number;
  image_url: string;
  image_width: number;
  image_height: number;
  include_code: boolean;
};

export type LayoutAnalysisResults = {
  id: number;
  page_number: number;
  element_type: string;
  coordinates_x1: number;
  coordinates_y1: number;
  coordinates_x2: number;
  coordinates_y2: number;
  is_code: boolean;
};

export type FileInfo = {
  totalPages: number;
  name: string;
};

export type SavedOverlay = {
  id: number;
  image_id: number;
  page_number: number;
  algorithm_name: string;
  executable_vis_code: string;
  language: string;
  time_complexity: import("@/types/pseudo-analysis").HighlightKey;
  space_complexity: import("@/types/pseudo-analysis").HighlightKey;
  ocr_result: { structured_text_lines: import("@/types/pseudo-analysis").PseudoAnalysisData["ocr"] };
  source_region: { x: number; y: number; width: number; height: number } | null;
};
