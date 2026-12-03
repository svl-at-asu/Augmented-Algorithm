import os
import logging
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, BackgroundTasks
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from typing import List

from models import FileAnalysisResponse, LayoutElement, PageAnalysisResult
from file_utils import (
    validate_file,
    save_file,
    save_file_to_db,
    process_file_background,
)
from database import get_db
from dotenv import load_dotenv

load_dotenv()


storage_type = os.getenv("STORAGE_TYPE", "vercel")

logger = logging.getLogger("uvicorn.error")

router = APIRouter(prefix="/file-analysis", tags=["file-analysis"])


@router.post("/upload", response_model=FileAnalysisResponse)
def upload_and_analyze_file(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(description="File for layout analysis (PDF, PNG, JPEG)"),
    db: Session = Depends(get_db),
):
    """
    Upload a File and start background layout analysis.

    - **file**: File (PDF, PNG, JPEG - max 100MB)

    Response:
    - **success**: Processing success flag (always true for upload)
    - **file_id**: File ID in database
    - **file_name**: Original filename
    - **processing_status**: Current processing status (processing)
    - **total_pages**: Not available during upload
    - **analysis_results**: Not available during upload
    - **error_message**: Error message (if failed)
    """
    temp_file_path = None
    file_id = None

    try:
        logger.info(f"File upload start: {file.filename}")

        # ファイルバリデーション
        validate_file(file)

        # ファイルを一時保存
        temp_file_path = save_file(file)

        # データベースにファイル情報を保存
        file_record = save_file_to_db(
            db=db,
            filename=file.filename,
            file_size=file.size,
            mime_type=file.content_type,
        )
        file_id = file_record.id

        background_tasks.add_task(
            process_file_background,
            file_id=file_id,
            temp_file_path=temp_file_path,
            storage_type=storage_type,
        )

        logger.info(
            f"File upload completed and background processing started: ID {file_id}"
        )

        # 即座にレスポンスを返す
        return FileAnalysisResponse(
            success=True,
            file_id=file_id,
            file_name=file_record.file_name,
            processing_status="processing",
            total_pages=None,
            analysis_results=None,
            created_at=file_record.created_at,
        )

    except HTTPException:
        # HTTPExceptionはそのまま再送出
        raise
    except Exception as e:
        logger.error(f"Unexpected error during upload: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error occurred.")


@router.delete("/{file_id}")
async def delete_file(file_id: int, db: Session = Depends(get_db)):
    """
    Delete a file and its related analysis records.

    - **file_id**: File ID
    """
    try:
        from db_models import File

        file = db.query(File).filter(File.id == file_id).first()
        if not file:
            raise HTTPException(status_code=404, detail="File not found")

        db.delete(file)
        db.commit()

        logger.info(f"File deleted: ID {file_id}")
        return {"success": True, "file_id": file_id}
    except HTTPException:
        raise
    except SQLAlchemyError as e:
        db.rollback()
        logger.error(f"Delete file database error: ID {file_id}, error: {str(e)}")
        raise HTTPException(status_code=500, detail="Database error occurred.")
    except Exception as e:
        db.rollback()
        logger.error(f"Delete file error: ID {file_id}, error: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error occurred.")


@router.get("/status/{file_id}", response_model=FileAnalysisResponse)
async def get_file_analysis_status(file_id: int, db: Session = Depends(get_db)):
    """
    Get File analysis status and results.

    - **file_id**: File ID

    Response:
    - **success**: Processing success flag
    - **file_id**: File ID in database
    - **filename**: Original filename
    - **processing_status**: Current processing status
    - **total_pages**: Total number of pages
    - **analysis_results**: Layout analysis results by page
    - **error_message**: Error message (if failed)
    """
    try:
        # ファイル情報を取得
        from db_models import File, PageImage, LayoutAnalysisResult

        file = db.query(File).filter(File.id == file_id).first()
        if not file:
            raise HTTPException(status_code=404, detail="File not found")

        # 処理中の場合
        if file.processing_status == "processing":
            return FileAnalysisResponse(
                success=False,
                file_id=file.id,
                file_name=file.file_name,
                processing_status=file.processing_status,
                total_pages=None,
                analysis_results=None,
                created_at=file.created_at,
            )

        # 処理失敗の場合
        if file.processing_status == "failed":
            return FileAnalysisResponse(
                success=False,
                file_id=file.id,
                file_name=file.file_name,
                processing_status=file.processing_status,
                total_pages=None,
                analysis_results=None,
                error_message=file.error_message,
                created_at=file.created_at,
            )

        # 処理完了の場合、結果を取得
        if file.processing_status == "completed":
            # ページ画像情報を取得
            page_images = (
                db.query(PageImage)
                .filter(PageImage.file_id == file_id)
                .order_by(PageImage.page_number)
                .all()
            )

            # レイアウト解析結果を取得
            layout_results = (
                db.query(LayoutAnalysisResult)
                .filter(LayoutAnalysisResult.file_id == file_id)
                .order_by(LayoutAnalysisResult.page_number)
                .all()
            )

            # レスポンス用のデータ構造を作成
            analysis_results = []
            for page_image in page_images:
                # 該当ページのレイアウト結果を取得
                page_layout_results = [
                    result
                    for result in layout_results
                    if result.page_number == page_image.page_number
                ]

                layout_elements = []
                for result in page_layout_results:
                    layout_element = LayoutElement(
                        element_type=result.element_type,
                        confidence_score=float(result.confidence_score),
                        coordinates={
                            "x1": result.coordinates_x1,
                            "y1": result.coordinates_y1,
                            "x2": result.coordinates_x2,
                            "y2": result.coordinates_y2,
                        },
                    )
                    layout_elements.append(layout_element)

                page_result = PageAnalysisResult(
                    page_number=page_image.page_number,
                    image_url=page_image.image_url,
                    layout_elements=layout_elements,
                )
                analysis_results.append(page_result)

            return FileAnalysisResponse(
                success=True,
                file_id=file.id,
                file_name=file.file_name,
                processing_status=file.processing_status,
                total_pages=len(page_images),
                analysis_results=analysis_results,
                created_at=file.created_at,
            )

        # 予期しないステータスの場合
        return FileAnalysisResponse(
            success=False,
            file_id=file.id,
            file_name=file.file_name,
            processing_status=file.processing_status,
            total_pages=None,
            analysis_results=None,
            error_message="Unknown processing status",
            created_at=file.created_at,
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Get File analysis status error: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error occurred.")
