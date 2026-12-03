import postgres from "postgres";
import { Files, PageImages, LayoutAnalysisResults, SavedOverlay } from "./definitions";

const databaseUrl = process.env.DATABASE_URL!;
const isLocalDatabase = (() => {
  try {
    const parsed = new URL(databaseUrl);
    return parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
  } catch {
    return false;
  }
})();

const sql = postgres(databaseUrl, {
  ssl: isLocalDatabase ? false : "require",
});

export const fetchFiles = async () => {
  try {
    const files = await sql<
      Files[]
    >`SELECT files.id, files.file_name, files.file_size, files.mime_type, files.upload_timestamp, page_images.image_url as thumbnail, page_images.image_width as thumbnail_width, page_images.image_height as thumbnail_height
      FROM files 
      LEFT JOIN page_images 
      ON files.id = page_images.file_id 
      WHERE page_images.page_number = 1
      ORDER BY files.id ASC`;
    return files;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch files data");
  }
};

export const fetchPageImages = async (fileId: number) => {
  try {
    const pageImages = await sql<
      PageImages[]
    >`SELECT id, page_number, image_url, image_width, image_height, include_code 
        FROM page_images
        WHERE file_id = ${fileId}
        ORDER BY page_number ASC`;
    return pageImages;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch page images data");
  }
};

export const fetchLayoutAnalysisResults = async (fileId: number) => {
  try {
    const layoutAnalysisResults = await sql<
      LayoutAnalysisResults[]
    >`SELECT id, page_number, element_type, coordinates_x1, coordinates_y1, coordinates_x2, coordinates_y2, is_code
      FROM layout_analysis_results
      WHERE file_id = ${fileId} 
        AND (
          element_type = 'List' 
          OR EXISTS (
            SELECT 1 
            FROM pseudocode_analysis_results 
            WHERE pseudocode_analysis_results.layout_id = layout_analysis_results.id
          )
        )`;
    return layoutAnalysisResults;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch layout analysis results");
  }
};

export const fetchFileInfo = async (fileId: number) => {
  try {
    const totalPages = await sql<
      { count: number }[]
    >`SELECT COUNT(*) FROM page_images WHERE file_id = ${fileId}`;
    const name = await sql<
      { file_name: string }[]
    >`SELECT file_name FROM files WHERE id = ${fileId}`;
    return { totalPages: totalPages[0].count, name: name[0].file_name };
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch file info");
  }
};

// One complete result per region: code and OCR must come from the same generation.
export const fetchSavedOverlays = async (fileId: number) => {
  return sql<SavedOverlay[]>`
    SELECT DISTINCT ON (COALESCE(p.layout_id, -p.source_page_image_id), p.client_image_id, p.language)
      p.id, COALESCE(p.layout_id, p.client_image_id) AS image_id,
      COALESCE(pi.page_number, l.page_number) AS page_number,
      p.algorithm_name, COALESCE(p.edited_vis_code, p.executable_vis_code) AS executable_vis_code, p.language,
      p.time_complexity, p.space_complexity, p.ocr_result, p.source_region
    FROM pseudocode_analysis_results p
    LEFT JOIN layout_analysis_results l ON l.id = p.layout_id
    LEFT JOIN page_images pi ON pi.id = p.source_page_image_id
    WHERE COALESCE(pi.file_id, l.file_id) = ${fileId}
      AND p.ocr_result IS NOT NULL AND p.executable_vis_code <> ''
    ORDER BY COALESCE(p.layout_id, -p.source_page_image_id), p.client_image_id, p.language, p.id DESC
  `;
};
