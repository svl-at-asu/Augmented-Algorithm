import os
import tempfile
import logging
import shutil
import hashlib
import threading
import urllib.request
from typing import List, Tuple, Optional
import re
import io
from pathlib import Path

from fastapi import UploadFile, HTTPException, BackgroundTasks
from PIL import Image

# Pillow 10+ removed Image.LINEAR; detectron2 (used by LayoutParser) still references it.
if not hasattr(Image, "LINEAR"):
    _resampling = getattr(Image, "Resampling", None)
    Image.LINEAR = _resampling.BILINEAR if _resampling is not None else Image.BILINEAR

from pdf2image import convert_from_path
import layoutparser as lp
import vercel_blob
import boto3
from botocore.exceptions import ClientError, NoCredentialsError
from sqlalchemy.orm import Session
from db_models import File, PageImage, LayoutAnalysisResult
from concurrent.futures import ThreadPoolExecutor, as_completed
import numpy as np

# from transformers import pipeline


logger = logging.getLogger("uvicorn.error")
_LAYOUTPARSER_ASSET_LOCK = threading.Lock()


def _try_clear_bad_detectron2_iopath_cache(exc: BaseException) -> None:
    """
    Detectron2 config under ~/.torch/iopath_cache sometimes ends up truncated or as HTML.
    yaml.safe_load then fails with ScannerError. Remove the cached path and retry download.
    """
    text = str(exc)
    if "iopath_cache" not in text and "mapping values are not allowed" not in text:
        return
    m = re.search(r'in "([^"]+)"', text)
    if m:
        bad = Path(m.group(1))
        parent = bad.parent
        if parent.is_dir() and "iopath_cache" in str(parent.resolve()):
            shutil.rmtree(parent, ignore_errors=True)
            logger.warning("Removed corrupt iopath cache dir: %s", parent)
            return
    root = Path.home() / ".torch" / "iopath_cache"
    if root.is_dir():
        shutil.rmtree(root, ignore_errors=True)
        logger.warning("Removed iopath cache root: %s", root)


# 定数定義
MAX_FILE_SIZE = 100 * 1024 * 1024  # 100MB
ALLOWED_MIME_TYPES = {
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/jpg",
}
DPI = 300  # PDF変換時のDPI
KEYWORD_DENSITY_THRESHOLD = 0.2
LETTER_DENSITY_THRESHOLD = 0.0001

# layoutparser 0.3.x の lp:// catalog は Dropbox 依存でリンクが無効化されている。
# Hugging Face 上の公式ミラーを直接指定する。
_PUBLAYNET_FASTERRCNN_CONFIG_URL = (
    "https://huggingface.co/layoutparser/detectron2/resolve/main/"
    "PubLayNet/faster_rcnn_R_50_FPN_3x/config.yml"
)
_PUBLAYNET_FASTERRCNN_WEIGHTS_URL = (
    "https://huggingface.co/layoutparser/detectron2/resolve/main/"
    "PubLayNet/faster_rcnn_R_50_FPN_3x/model_final.pth"
)
_PUBLAYNET_LABEL_MAP = {
    0: "Text",
    1: "Title",
    2: "List",
    3: "Table",
    4: "Figure",
}


def _layoutparser_asset_cache_dir() -> Path:
    return Path(
        os.environ.get(
            "LAYOUTPARSER_ASSET_CACHE",
            str(Path.home() / ".cache" / "layoutparser"),
        )
    )


def _is_valid_publaynet_config_file(path: Path) -> bool:
    try:
        head = path.read_text(encoding="utf-8", errors="ignore")[:800]
    except OSError:
        return False
    if "<!DOCTYPE" in head or "<html" in head.lower():
        return False
    return (
        "CUDNN_BENCHMARK" in head
        or "MODEL:" in head
        or head.lstrip().startswith("BASE:")
    )


def _is_valid_detectron2_weight_file(path: Path) -> bool:
    try:
        if path.stat().st_size < 4096:
            return False
    except OSError:
        return False
    with path.open("rb") as f:
        return f.read(1) == b"\x80"


def _ensure_layoutparser_asset(
    url: str, suffix: str, validator, timeout_sec: int = 900
) -> Path:
    """Download PubLayNet config / weights to a local path (iopath cannot isfile() raw https URLs)."""
    base = _layoutparser_asset_cache_dir()
    base.mkdir(parents=True, exist_ok=True)
    name = hashlib.sha256(url.encode("utf-8")).hexdigest() + suffix
    dest = base / name
    if dest.is_file() and dest.stat().st_size > 0 and validator(dest):
        return dest

    with _LAYOUTPARSER_ASSET_LOCK:
        if dest.is_file() and dest.stat().st_size > 0 and validator(dest):
            return dest
        if dest.is_file():
            dest.unlink(missing_ok=True)

        logger.info("Downloading layoutparser asset from %s", url)
        tmp = dest.with_suffix(dest.suffix + ".part")
        try:
            req = urllib.request.Request(
                url, headers={"User-Agent": "augmented-algorithm-api/1.0"}
            )
            with urllib.request.urlopen(req, timeout=timeout_sec) as resp:
                with tmp.open("wb") as out:
                    shutil.copyfileobj(resp, out, length=1024 * 1024)
            tmp.replace(dest)
        except Exception:
            tmp.unlink(missing_ok=True)
            raise

        if not validator(dest):
            try:
                dest.unlink(missing_ok=True)
            except OSError:
                pass
            raise RuntimeError(f"Downloaded asset failed validation: {url}")
    return dest


def _clear_layoutparser_asset_cache() -> None:
    d = _layoutparser_asset_cache_dir()
    if d.is_dir():
        shutil.rmtree(d, ignore_errors=True)
        logger.warning("Removed layoutparser asset cache: %s", d)


def validate_file(file: UploadFile) -> None:
    """Validate uploaded file (PDF or image)"""
    logger.debug(f"File validation start: {file.filename}")

    # ファイルサイズチェック
    if file.size and file.size > MAX_FILE_SIZE:
        logger.warning(f"File size exceeds: {file.filename}, size: {file.size}")
        raise HTTPException(
            status_code=413,
            detail=f"File size exceeds. Maximum {MAX_FILE_SIZE // (1024*1024)}MB is supported.",
        )

    # MIME Typeチェック
    if file.content_type not in ALLOWED_MIME_TYPES:
        logger.warning(
            f"Unsupported file format: {file.filename}, format: {file.content_type}"
        )
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format. Supported formats: {', '.join(ALLOWED_MIME_TYPES)}",
        )

    logger.debug(f"File validation complete: {file.filename}")


def save_file(file: UploadFile) -> str:
    """Save uploaded file (PDF or image)"""
    logger.debug(f"File save start: {file.filename}")

    try:
        content = file.file.read()
        file.file.seek(0)  # ファイルポインタを先頭に戻す

        # 一時ファイルに保存
        with tempfile.NamedTemporaryFile(
            delete=False, suffix=f".{file.filename.split('.')[-1]}"
        ) as tmp_file:
            tmp_file.write(content)
            logger.debug(f"File save complete: {file.filename} -> {tmp_file.name}")
            return tmp_file.name

    except Exception as e:
        logger.error(f"File save error: {file.filename}, error: {str(e)}")
        raise HTTPException(status_code=500, detail="File save failed.")


def convert_pdf_to_images(pdf_path: str) -> List[Image.Image]:
    """Convert PDF to images using pdf2image"""
    logger.debug(f"PDF to image conversion start: {pdf_path}")

    try:
        # PDFを画像に変換
        pages = convert_from_path(pdf_path, dpi=DPI)
        logger.debug(f"PDF to image conversion complete: {len(pages)} pages")
        return pages

    except Exception as e:
        logger.error(f"PDF to image conversion error: {pdf_path}, error: {str(e)}")
        raise HTTPException(status_code=500, detail="PDF to image conversion failed.")


def load_image_file(image_path: str) -> Image.Image:
    """Load image file directly"""
    logger.debug(f"Image file load start: {image_path}")

    try:
        # 画像ファイルを直接読み込み
        image = Image.open(image_path)
        # RGBモードに変換（必要に応じて）
        if image.mode != "RGB":
            image = image.convert("RGB")
        logger.debug(f"Image file load complete: {image_path}, size: {image.size}")
        return image

    except Exception as e:
        logger.error(f"Image file load error: {image_path}, error: {str(e)}")
        raise HTTPException(status_code=500, detail="Image file load failed.")


def get_file_type(file_path: str) -> str:
    """Determine file type from file path"""
    file_extension = file_path.lower().split(".")[-1]
    if file_extension == "pdf":
        return "pdf"
    elif file_extension in ["png", "jpg", "jpeg"]:
        return "image"
    else:
        raise HTTPException(
            status_code=400, detail=f"Unsupported file type: {file_extension}"
        )


def convert_file_to_images(file_path: str) -> List[Image.Image]:
    """Convert file (PDF or image) to list of images"""
    logger.debug(f"File to images conversion start: {file_path}")

    try:
        file_type = get_file_type(file_path)

        if file_type == "pdf":
            return convert_pdf_to_images(file_path)
        elif file_type == "image":
            image = load_image_file(file_path)
            return [image]  # 画像ファイルは1つの画像として扱う
        else:
            raise HTTPException(
                status_code=400, detail=f"Unsupported file type: {file_type}"
            )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"File to images conversion error: {file_path}, error: {str(e)}")
        raise HTTPException(status_code=500, detail="File to images conversion failed.")


def calc_kw_density(text):
    """Rule-based check for pseudocode"""
    pseudocode_keywords = [
        r"\bif\b",
        r"\bthen\b",
        r"\belse\b",
        r"\belif\b",
        r"\belse if\b",
        r"\belseif\b",
        r"\bendif\b",
        r"\bfor\b",
        r"\bwhile\b",
        r"\bdo\b",
        r"\brepeat\b",
        r"\bendfor\b",
        r"\bendwhile\b",
        r"\bdownto\b",
        r"\buntil\b",
        r"\breturn\b",
        r"\bfunction\b",
        r"\bprocedure\b",
        r"\bbreak\b",
        r"\bcontinue\b",
        r"\bbegin\b",
        r"\bend\b",
        r"\bset\b",
        r"\bexchange\b",
        r"\+\+",
        r"--",
        r":=",
        r"=",
        r"\\\\",
        r"//",
        r"/\*",
        r"\*/",
        r"#",
        r"\[",
        r"\]",
        r"<",
        r">",
    ]

    keyword_count = 0
    for pattern in pseudocode_keywords:
        keyword_count += len(re.findall(pattern, text.lower()))

    keyword_density = keyword_count / max(len(text.split()), 1)

    return keyword_density


def calc_letter_density(text, width, height):
    """Calculate letter density"""
    letter_count = len(text)
    letter_density = letter_count / (width * height)
    return letter_density


def upload_image_to_vercel_blob(image: Image.Image, filename: str) -> str:
    """Upload image to Vercel Blob"""
    logger.debug(f"Vercel Blob upload start: {filename}")

    try:
        # PIL画像をバイトに変換
        img_byte_arr = io.BytesIO()
        image.save(img_byte_arr, format="PNG")
        img_byte_arr.seek(0)

        # Vercel Blobにアップロード
        blob = vercel_blob.put(
            filename,
            img_byte_arr.getvalue(),
        )
        logger.debug(f"Vercel Blob upload complete: {filename} -> {blob['url']}")
        return blob["url"]

    except Exception as e:
        logger.error(f"Vercel Blob upload error: {filename}, error: {str(e)}")
        raise HTTPException(
            status_code=500, detail="Image upload to Vercel Blob failed."
        )


def upload_image_to_s3(
    image: Image.Image, filename: str, bucket_name: str = None
) -> str:
    """Upload image to Amazon S3"""
    logger.debug(f"S3 upload start: {filename}")

    try:
        force_path_style = (
            os.getenv("AWS_S3_FORCE_PATH_STYLE", "false").strip().lower() == "true"
        )

        # S3クライアントの初期化
        s3_client = boto3.client(
            "s3",
            aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
            aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY"),
            region_name=os.getenv("AWS_REGION", "us-east-1"),
            endpoint_url=os.getenv("AWS_S3_ENDPOINT_URL"),
            config=boto3.session.Config(
                s3={"addressing_style": "path" if force_path_style else "auto"}
            ),
        )

        # バケット名の取得（環境変数またはデフォルト）
        bucket = bucket_name or os.getenv("AWS_S3_BUCKET_NAME")
        if not bucket:
            raise HTTPException(
                status_code=500,
                detail="AWS S3 bucket name not configured. Set AWS_S3_BUCKET_NAME environment variable.",
            )

        # PIL画像をバイトに変換
        img_byte_arr = io.BytesIO()
        image.save(img_byte_arr, format="PNG")
        img_byte_arr.seek(0)

        # S3にアップロード
        s3_client.upload_fileobj(
            img_byte_arr,
            bucket,
            filename,
        )

        # 公開URLを生成（MinIO使用時は公開エンドポイントを優先）
        public_endpoint = os.getenv("AWS_S3_PUBLIC_ENDPOINT")
        if public_endpoint:
            public_endpoint = public_endpoint.rstrip("/")
            if force_path_style:
                s3_url = f"{public_endpoint}/{bucket}/{filename}"
            else:
                s3_url = f"{public_endpoint}/{filename}"
        else:
            s3_url = f"https://{bucket}.s3.amazonaws.com/{filename}"
        logger.debug(f"S3 upload complete: {filename} -> {s3_url}")
        return s3_url

    except NoCredentialsError:
        logger.error("AWS credentials not found")
        raise HTTPException(
            status_code=500,
            detail="AWS credentials not configured. Set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY environment variables.",
        )
    except ClientError as e:
        logger.error(f"S3 upload error: {filename}, error: {str(e)}")
        raise HTTPException(
            status_code=500, detail=f"Image upload to S3 failed: {str(e)}"
        )
    except Exception as e:
        logger.error(f"Unexpected S3 upload error: {filename}, error: {str(e)}")
        raise HTTPException(status_code=500, detail="Image upload to S3 failed.")


def upload_image_to_storage(
    image: Image.Image, filename: str, storage_type: str
) -> str:
    """
    Upload image to specified storage service

    Args:
        image: PIL Image object
        filename: Filename for the image
        storage_type: Storage service type ("vercel" or "s3")

    Returns:
        str: URL of uploaded image
    """
    logger.debug(f"Upload image to {storage_type}: {filename}")

    if storage_type.lower() == "s3":
        return upload_image_to_s3(image, filename)
    elif storage_type.lower() == "vercel":
        return upload_image_to_vercel_blob(image, filename)
    else:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported storage type: {storage_type}. Supported types: vercel, s3",
        )


def analyze_layout_with_layoutparser(image: Image.Image) -> List[dict]:
    """Analyze layout using LayoutParser"""
    logger.debug(f"Layout analysis start: image size {image.size}")

    try:
        layout_model = None
        for attempt in range(2):
            try:
                config_local = _ensure_layoutparser_asset(
                    _PUBLAYNET_FASTERRCNN_CONFIG_URL,
                    ".yml",
                    _is_valid_publaynet_config_file,
                )
                weights_local = _ensure_layoutparser_asset(
                    _PUBLAYNET_FASTERRCNN_WEIGHTS_URL,
                    ".pth",
                    _is_valid_detectron2_weight_file,
                )
                layout_model = lp.Detectron2LayoutModel(
                    config_path=str(config_local),
                    model_path=str(weights_local),
                    label_map=_PUBLAYNET_LABEL_MAP,
                    extra_config=["MODEL.ROI_HEADS.SCORE_THRESH_TEST", 0.4],
                )
                break
            except Exception as e:
                if attempt == 0:
                    _try_clear_bad_detectron2_iopath_cache(e)
                    _clear_layoutparser_asset_cache()
                    logger.warning(
                        "Detectron2 layout model load failed; retrying after cache cleanup: %s",
                        e,
                    )
                    continue
                raise

        # レイアウト解析実行
        layout = layout_model.detect(image)
        logger.debug(f"Layout analysis complete: {layout}")

        # 結果を辞書のリストに変換
        results = []
        for block in layout:
            is_code = False
            kw_density = 0
            letter_density = 0
            ocr_text = ""

            if block.type in ["List", "Table", "Figure"]:
                logger.debug(f"OCR analysis start:  {block.type}")
                ocr_agent = lp.TesseractAgent(languages="eng")
                image_array = np.array(image)
                segment_image = (
                    block.pad(left=5, right=5, top=5, bottom=5)
                ).crop_image(image_array)
                ocr_text = ocr_agent.detect(segment_image)
                logger.debug(f"OCR analysis complete: {ocr_text}")
                kw_density = calc_kw_density(ocr_text.lower())
                letter_density = calc_letter_density(
                    ocr_text.lower(), block.width, block.height
                )

                if (
                    kw_density >= KEYWORD_DENSITY_THRESHOLD
                    and letter_density >= LETTER_DENSITY_THRESHOLD
                ):
                    is_code = True

            x1, y1, x2, y2 = block.coordinates
            results.append(
                {
                    "element_type": block.type,
                    "confidence_score": float(block.score),
                    "coordinates": {
                        "x1": int(x1),
                        "y1": int(y1),
                        "x2": int(x2),
                        "y2": int(y2),
                    },
                    "is_code": is_code,
                    "kw_density": kw_density,
                    "letter_density": letter_density,
                    "ocr_text": ocr_text,
                }
            )
        logger.debug(f"Layout analysis complete: {len(results)} elements detected")
        logger.debug(f"Layout analysis results: {results}")
        return results

    except Exception as e:
        logger.error(f"Layout analysis error: {str(e)}")
        raise HTTPException(status_code=500, detail="Layout analysis failed.")


def save_file_to_db(db: Session, filename: str, file_size: int, mime_type: str):
    """Save file information to database"""
    logger.debug(f"Save file to DB: {filename}")

    try:
        file_record = File(
            file_name=filename,
            file_size=file_size,
            mime_type=mime_type,
            processing_status="processing",
        )

        db.add(file_record)
        db.commit()
        db.refresh(file_record)

        logger.debug(f"File saved to DB: ID {file_record.id}")
        return file_record

    except Exception as e:
        logger.error(f"Save file to DB error: {str(e)}")
        db.rollback()
        raise HTTPException(status_code=500, detail="Database save failed.")


def save_page_image_to_db(
    db: Session,
    file_id: int,
    page_number: int,
    image_url: str,
    image_width: int,
    image_height: int,
    include_code: bool = False,
):
    """Save page image information to database with retry logic"""
    logger.debug(f"Save page image to DB: page {page_number}")

    max_retries = 3
    for attempt in range(max_retries):
        try:
            page_image = PageImage(
                file_id=file_id,
                page_number=page_number,
                image_url=image_url,
                image_width=image_width,
                image_height=image_height,
                include_code=include_code,
            )

            db.add(page_image)
            db.commit()
            db.refresh(page_image)

            logger.debug(f"Page image saved to DB: ID {page_image.id}")
            return page_image

        except Exception as e:
            logger.error(
                f"Save page image to DB error (attempt {attempt + 1}/{max_retries}): {str(e)}"
            )
            db.rollback()

            if attempt == max_retries - 1:
                raise HTTPException(
                    status_code=500, detail="Database save failed after retries."
                )

            # 少し待ってから再試行
            import time

            time.sleep(1)


def save_layout_results_to_db(
    db: Session, file_id: int, page_number: int, layout_results: List[dict]
):
    """Save layout analysis results to database with retry logic"""
    logger.debug(f"Save layout results to DB: page {page_number}")

    max_retries = 3
    for attempt in range(max_retries):
        try:
            layout_objects = []
            for result in layout_results:
                coords = result["coordinates"]
                layout_obj = LayoutAnalysisResult(
                    file_id=file_id,
                    page_number=page_number,
                    element_type=result["element_type"],
                    confidence_score=result["confidence_score"],
                    coordinates_x1=coords["x1"],
                    coordinates_y1=coords["y1"],
                    coordinates_x2=coords["x2"],
                    coordinates_y2=coords["y2"],
                    is_code=result["is_code"],
                    kw_density=result["kw_density"],
                    letter_density=result["letter_density"],
                )
                layout_objects.append(layout_obj)

            db.add_all(layout_objects)
            db.commit()

            logger.debug(f"Layout results saved to DB: {len(layout_objects)} elements")
            return layout_objects

        except Exception as e:
            logger.error(
                f"Save layout results to DB error (attempt {attempt + 1}/{max_retries}): {str(e)}"
            )
            db.rollback()

            if attempt == max_retries - 1:
                raise HTTPException(
                    status_code=500, detail="Database save failed after retries."
                )

            # 少し待ってから再試行
            import time

            time.sleep(1)


def update_file_status(
    db: Session, file_id: int, status: str, error_message: Optional[str] = None
):
    """Update file processing status"""
    logger.debug(f"Update file status: ID {file_id}, status {status}")

    try:
        file_record = db.query(File).filter(File.id == file_id).first()
        if file_record:
            file_record.processing_status = status
            if error_message:
                file_record.error_message = error_message
            db.commit()
            logger.debug(f"File status updated: ID {file_id}")
        else:
            logger.warning(f"File not found: ID {file_id}")

    except Exception as e:
        logger.error(f"Update file status error: {str(e)}")
        db.rollback()
        raise HTTPException(status_code=500, detail="Database update failed.")


def process_single_page(
    file_id: int,
    page_number: int,
    image: Image.Image,
    storage_type: str,
    include_code: bool = False,
) -> Tuple[int, str, int, int, List[dict]]:
    """
    Process a single page image (thread-safe)

    Args:
        file_id: File ID
        page_number: Page number
        image: PIL Image object
        storage_type: Storage service type ("vercel" or "s3")

    Returns:
        Tuple of (page_number, image_url, image_width, image_height, layout_results)
    """
    # スレッド固有のDBセッションを作成
    from database import get_db_session

    db = None
    try:
        db = get_db_session()
        logger.debug(f"Processing page {page_number} for file ID {file_id}")

        # 画像を指定されたストレージにアップロード
        image_filename = f"{file_id}/{page_number}.png"
        image_url = upload_image_to_storage(image, image_filename, storage_type)

        # LayoutParserでレイアウト解析
        layout_results = analyze_layout_with_layoutparser(image)

        # ページ画像情報をDBに保存
        save_page_image_to_db(
            db=db,
            file_id=file_id,
            page_number=page_number,
            image_url=image_url,
            image_width=image.width,
            image_height=image.height,
            include_code=include_code,
        )

        # レイアウト解析結果をDBに保存
        save_layout_results_to_db(
            db=db,
            file_id=file_id,
            page_number=page_number,
            layout_results=layout_results,
        )

        logger.debug(f"Page {page_number} processing completed for file ID {file_id}")
        return (page_number, image_url, image.width, image.height, layout_results)

    except Exception as e:
        logger.error(
            f"Error processing page {page_number} for file ID {file_id}: {str(e)}"
        )
        raise
    finally:
        if db:
            try:
                db.close()
            except Exception as e:
                logger.warning(f"Error closing database session: {str(e)}")


def process_file_background(file_id: int, temp_file_path: str, storage_type: str):
    """Background task for file processing with parallel page processing"""
    logger.info(
        f"Background file processing start: ID {file_id} with storage type: {storage_type}"
    )

    # 新しいデータベースセッションを作成（バックグラウンド処理用）
    from database import get_db_session

    db = None

    try:
        db = get_db_session()

        # ファイルを画像に変換
        images = convert_file_to_images(temp_file_path)
        total_pages = len(images)

        logger.info(f"File converted to {total_pages} images: ID {file_id}")

        # 並列処理のためのワーカー数を決定（CPU数に基づく）
        max_workers = min(total_pages, os.cpu_count() or 4)
        logger.info(f"Using {max_workers} workers for parallel processing")

        # ThreadPoolExecutorを使用して並列処理
        with ThreadPoolExecutor(max_workers=max_workers) as executor:
            # 各ページの処理を並列で実行
            future_to_page = {
                executor.submit(
                    process_single_page, file_id, page_number, image, storage_type
                ): page_number
                for page_number, image in enumerate(images, 1)
            }

            # 完了したタスクを処理
            completed_pages = 0
            for future in as_completed(future_to_page):
                page_number = future_to_page[future]
                try:
                    result = future.result()
                    completed_pages += 1
                    logger.info(
                        f"Page {page_number}/{total_pages} completed for file ID {file_id} "
                        f"({completed_pages}/{total_pages} total)"
                    )
                except Exception as e:
                    logger.error(
                        f"Error processing page {page_number} for file ID {file_id}: {str(e)}"
                    )
                    # エラーが発生した場合、処理を停止
                    update_file_status(
                        db,
                        file_id,
                        "failed",
                        f"Error on page {page_number}: {str(e)}",
                    )
                    raise

        # 処理完了ステータスに更新
        update_file_status(db, file_id, "completed")
        logger.info(f"Background file processing completed: ID {file_id}")

    except Exception as e:
        logger.error(f"Background file processing error: ID {file_id}, error: {str(e)}")
        update_file_status(db, file_id, "failed", str(e))
        raise
    finally:
        # 一時ファイルの削除
        if temp_file_path and os.path.exists(temp_file_path):
            try:
                os.unlink(temp_file_path)
                logger.debug(f"Temporary file deleted: {temp_file_path}")
            except Exception as e:
                logger.warning(f"Temporary file deletion error: {str(e)}")

        # データベースセッションを閉じる
        if db:
            try:
                db.close()
            except Exception as e:
                logger.warning(f"Error closing database session: {str(e)}")
