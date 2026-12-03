# 型の定義
from pydantic import BaseModel, Field
from typing import Optional, List, Literal
from datetime import datetime


ProgrammingLanguage = Literal["Python", "JavaScript"]


class StructuredTextLine(BaseModel):
    text: str = Field(..., description="Text")
    x1: int = Field(..., description="X1")
    y1: int = Field(..., description="Y1")
    x2: int = Field(..., description="X2")
    y2: int = Field(..., description="Y2")
    symbols: List[dict] = Field(..., description="Symbols")


class ArgsOCRResponse(BaseModel):
    success: bool = Field(..., description="Processing success flag")
    text: str = Field(..., description="Extracted text")
    error_message: Optional[str] = Field(None, description="Error message (failure)")


class OCRResponse(BaseModel):
    success: bool = Field(..., description="Processing success flag")
    image_id: Optional[int] = Field(None, description="Image ID")
    width: Optional[int] = Field(None, description="Image width")
    height: Optional[int] = Field(None, description="Image height")
    text: Optional[str] = Field(None, description="Extracted text (raw data)")
    structured_text_lines: Optional[List[StructuredTextLine]] = Field(
        None, description="Structured text lines"
    )
    error_message: Optional[str] = Field(None, description="Error message (failure)")


class OCRResult(BaseModel):
    width: int = Field(..., description="Image width")
    height: int = Field(..., description="Image height")
    text: str = Field(..., description="Extracted text (raw data)")
    structured_text_lines: List[StructuredTextLine] = Field(
        ..., description="Structured text lines"
    )


class ErrorResponse(BaseModel):
    error: str = Field(..., description="Error message")
    detail: Optional[str] = Field(None, description="Detailed information")


# PDF分析機能用のレスポンスモデル
class LayoutElement(BaseModel):
    element_type: str = Field(
        ..., description="Element type (Text, Title, List, Table, Figure)"
    )
    confidence_score: float = Field(..., description="Confidence score (0.0-1.0)")
    coordinates: dict = Field(..., description="Element coordinates {x1, y1, x2, y2}")
    is_code: bool = Field(..., description="Is code flag")


class PageAnalysisResult(BaseModel):
    page_number: int = Field(..., description="Page number")
    image_url: str = Field(..., description="Vercel Blob URL")
    layout_elements: List[LayoutElement] = Field(
        ..., description="Detected layout elements"
    )


class FileAnalysisResponse(BaseModel):
    success: bool = Field(..., description="Processing success flag")
    file_id: Optional[int] = Field(None, description="File ID")
    file_name: Optional[str] = Field(None, description="Original filename")
    processing_status: Optional[str] = Field(None, description="Processing status")
    total_pages: Optional[int] = Field(
        None, description="Total number of pages (available when completed)"
    )
    analysis_results: Optional[List[PageAnalysisResult]] = Field(
        None, description="Analysis results by page (available when completed)"
    )
    error_message: Optional[str] = Field(None, description="Error message (if failed)")
    created_at: Optional[datetime] = Field(None, description="Creation timestamp")
