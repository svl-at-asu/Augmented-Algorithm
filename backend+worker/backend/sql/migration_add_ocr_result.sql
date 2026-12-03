-- Existing results remain NULL; no OCR backfill is performed.
ALTER TABLE pseudocode_analysis_results
    ADD COLUMN IF NOT EXISTS ocr_result JSON,
    ADD COLUMN IF NOT EXISTS source_page_image_id INTEGER REFERENCES page_images(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS source_region JSON;
