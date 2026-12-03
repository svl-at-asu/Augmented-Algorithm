-- Migration: Add include_code column to pdf_page_images table
-- Date: 2024-01-XX

-- Add include_code column to pdf_page_images table
ALTER TABLE layout_analysis_results
ADD COLUMN is_code BOOLEAN DEFAULT FALSE;

-- Add comment to the column
COMMENT ON COLUMN pdf_page_images.include_code IS 'コードかどうかのフラグ';

-- Update existing records to have include_code = FALSE
UPDATE layout_analysis_results
SET is_code = FALSE 
WHERE is_code IS NULL; 