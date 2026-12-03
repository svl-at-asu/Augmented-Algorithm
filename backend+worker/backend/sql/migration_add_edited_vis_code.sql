-- Keep original generated code intact for evaluation.
ALTER TABLE pseudocode_analysis_results
ADD COLUMN IF NOT EXISTS edited_vis_code TEXT;
