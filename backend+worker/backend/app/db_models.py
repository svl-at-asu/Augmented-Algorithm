from sqlalchemy import (
    Column,
    Integer,
    String,
    BigInteger,
    DateTime,
    Text,
    DECIMAL,
    ForeignKey,
    Boolean,
    JSON,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base


class File(Base):
    __tablename__ = "files"

    id = Column(Integer, primary_key=True, index=True)
    file_name = Column(String(255), nullable=False)
    file_size = Column(BigInteger, nullable=False)
    mime_type = Column(String(100), nullable=False)
    upload_timestamp = Column(DateTime(timezone=True), server_default=func.now())
    processing_status = Column(String(50), default="pending")
    error_message = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    # リレーションシップ
    page_images = relationship(
        "PageImage", back_populates="file", cascade="all, delete-orphan"
    )
    layout_results = relationship(
        "LayoutAnalysisResult", back_populates="file", cascade="all, delete-orphan"
    )


class PageImage(Base):
    __tablename__ = "page_images"

    id = Column(Integer, primary_key=True, index=True)
    file_id = Column(Integer, ForeignKey("files.id"), nullable=False)
    page_number = Column(Integer, nullable=False)
    image_url = Column(String(500), nullable=False)
    image_width = Column(Integer)
    image_height = Column(Integer)
    include_code = Column(Boolean, default=False)  # コードを含むかどうかのフラグ
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # リレーションシップ
    file = relationship("File", back_populates="page_images")


class LayoutAnalysisResult(Base):
    __tablename__ = "layout_analysis_results"

    id = Column(Integer, primary_key=True, index=True)
    file_id = Column(Integer, ForeignKey("files.id"), nullable=False)
    page_number = Column(Integer, nullable=False)
    element_type = Column(String(50), nullable=False)
    confidence_score = Column(DECIMAL(5, 4), nullable=False)
    coordinates_x1 = Column(Integer, nullable=False)
    coordinates_y1 = Column(Integer, nullable=False)
    coordinates_x2 = Column(Integer, nullable=False)
    coordinates_y2 = Column(Integer, nullable=False)
    is_code = Column(Boolean, default=False)
    kw_density = Column(DECIMAL(13, 8), default=0)
    letter_density = Column(DECIMAL(13, 8), default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # リレーションシップ
    pseudocode_results = relationship(
        "PseudocodeAnalysisResult",
        back_populates="layout_results",
        cascade="all, delete-orphan",
    )
    file = relationship("File", back_populates="layout_results")


class PseudocodeAnalysisResult(Base):
    __tablename__ = "pseudocode_analysis_results"

    id = Column(Integer, primary_key=True, index=True)
    layout_id = Column(
        Integer, ForeignKey("layout_analysis_results.id"), nullable=True
    )
    client_image_id = Column(Integer)
    ocr_result = Column(JSON, nullable=True)
    source_page_image_id = Column(Integer, ForeignKey("page_images.id", ondelete="CASCADE"), nullable=True)
    source_region = Column(JSON, nullable=True)
    algorithm_name = Column(Text, nullable=False)
    pseudocode = Column(Text, nullable=False)
    executable_code = Column(Text, nullable=False)
    executable_vis_code = Column(Text, nullable=False)
    edited_vis_code = Column(Text, nullable=True)
    visualization_methods = Column(JSON, nullable=False)
    time_complexity = Column(String(50), nullable=False)
    space_complexity = Column(String(50), nullable=False)
    language = Column(String(50), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.clock_timestamp(),
    )

    # リレーションシップ
    layout_results = relationship(
        "LayoutAnalysisResult", back_populates="pseudocode_results"
    )
