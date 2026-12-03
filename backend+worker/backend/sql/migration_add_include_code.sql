-- Migration: Add include_code column to pdf_page_images table
-- Date: 2024-01-XX

-- Add include_code column to pdf_page_images table
ALTER TABLE pdf_page_images 
ADD COLUMN include_code BOOLEAN DEFAULT FALSE;

-- Add comment to the column
COMMENT ON COLUMN pdf_page_images.include_code IS 'コードを含むかどうかのフラグ';

-- Update existing records to have include_code = FALSE
UPDATE pdf_page_images 
SET include_code = FALSE 
WHERE include_code IS NULL; 