-- PostgreSQL Database Schema for PDF Analysis Feature

-- PDFファイル情報テーブル
CREATE TABLE pdf_files (
    id SERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,  -- ユーザーがアップロードしたファイル名
    file_size BIGINT NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    upload_timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    processing_status VARCHAR(50) DEFAULT 'pending', -- pending, processing, completed, failed
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- PDFページ画像テーブル
CREATE TABLE pdf_page_images (
    id SERIAL PRIMARY KEY,
    pdf_file_id INTEGER REFERENCES pdf_files(id) ON DELETE CASCADE,
    page_number INTEGER NOT NULL,
    image_url VARCHAR(500) NOT NULL, -- Vercel Blob URL
    image_width INTEGER,
    image_height INTEGER,
    dpi INTEGER DEFAULT 300,
    include_code BOOLEAN DEFAULT FALSE, -- コードを含むかどうかのフラグ
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- レイアウト解析結果テーブル
CREATE TABLE layout_analysis_results (
    id SERIAL PRIMARY KEY,
    pdf_file_id INTEGER REFERENCES pdf_files(id) ON DELETE CASCADE,
    page_number INTEGER NOT NULL,
    element_type VARCHAR(50) NOT NULL, -- Text, Title, List, Table, Figure
    confidence_score DECIMAL(5,4) NOT NULL,
    coordinates_x1 INTEGER NOT NULL,
    coordinates_y1 INTEGER NOT NULL,
    coordinates_x2 INTEGER NOT NULL,
    coordinates_y2 INTEGER NOT NULL,
    is_code BOOLEAN DEFAULT FALSE,
    kw_density DECIMAL(13,8) DEFAULT 0,
    letter_density DECIMAL(13,8) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- インデックス作成
CREATE INDEX idx_pdf_files_status ON pdf_files(processing_status);
CREATE INDEX idx_pdf_files_upload_timestamp ON pdf_files(upload_timestamp);
CREATE INDEX idx_pdf_page_images_pdf_file_id ON pdf_page_images(pdf_file_id);
CREATE INDEX idx_layout_analysis_results_pdf_file_id ON layout_analysis_results(pdf_file_id);
CREATE INDEX idx_layout_analysis_results_page_number ON layout_analysis_results(page_number);

-- 更新タイムスタンプ用のトリガー関数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- トリガーの作成
CREATE TRIGGER update_pdf_files_updated_at 
    BEFORE UPDATE ON pdf_files 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column(); 