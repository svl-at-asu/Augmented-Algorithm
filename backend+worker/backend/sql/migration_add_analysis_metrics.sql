CREATE TABLE IF NOT EXISTS analysis_metrics (
    request_id UUID PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data JSONB NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_analysis_metrics_created_at ON analysis_metrics(created_at);
