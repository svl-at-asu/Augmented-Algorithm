-- Migration: Add updated_at to pseudocode_analysis_results
-- Allows measuring generate-code processing time as updated_at - created_at.

ALTER TABLE pseudocode_analysis_results
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE pseudocode_analysis_results
ALTER COLUMN layout_id DROP NOT NULL;

ALTER TABLE pseudocode_analysis_results
ADD COLUMN IF NOT EXISTS client_image_id INTEGER;

UPDATE pseudocode_analysis_results
SET updated_at = created_at
WHERE updated_at IS NULL;

UPDATE pseudocode_analysis_results
SET client_image_id = layout_id
WHERE client_image_id IS NULL;

CREATE OR REPLACE FUNCTION update_pseudocode_analysis_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = clock_timestamp();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_pseudocode_analysis_results_updated_at
ON pseudocode_analysis_results;

CREATE TRIGGER update_pseudocode_analysis_results_updated_at
    BEFORE UPDATE ON pseudocode_analysis_results
    FOR EACH ROW
    EXECUTE FUNCTION update_pseudocode_analysis_updated_at_column();
