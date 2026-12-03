-- LLM-generated algorithm names can exceed 50 characters. Preserve the full name.
ALTER TABLE pseudocode_analysis_results
    ALTER COLUMN algorithm_name TYPE TEXT;
