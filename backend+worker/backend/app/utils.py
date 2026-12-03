import os
import tempfile
from fastapi import UploadFile, HTTPException
from PIL import Image
import io
from collections import defaultdict
import base64

from google.cloud import vision
import logging

# ロガーの設定
logger = logging.getLogger("uvicorn.error")

# 定数定義
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
# TODO: 必要な形式だけに限定する
ALLOWED_MIME_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/webp", "image/bmp"}


def validate_base64_image(base64_data: str) -> None:
    """Validate base64 encoded image data"""
    logger.debug("Base64 image validation start")

    try:
        # base64デコード
        image_data = base64.b64decode(base64_data)

        # ファイルサイズチェック
        if len(image_data) > MAX_FILE_SIZE:
            logger.warning(f"Base64 image size exceeds: {len(image_data)} bytes")
            raise HTTPException(
                status_code=413,
                detail=f"Image size exceeds. Maximum {MAX_FILE_SIZE // (1024*1024)}MB is supported.",
            )

        # PILで画像を開いて破損チェック
        try:
            image = Image.open(io.BytesIO(image_data))
            image.verify()  # 画像の破損チェック
        except Exception as e:
            logger.error(f"Base64 image check error: {str(e)}")
            raise HTTPException(
                status_code=400,
                detail="Base64 image data is damaged or invalid format.",
            )

        logger.debug("Base64 image validation complete")

    except base64.binascii.Error:
        logger.error("Invalid base64 encoding")
        raise HTTPException(status_code=400, detail="Invalid base64 encoding.")
    except Exception as e:
        logger.error(f"Base64 validation error: {str(e)}")
        raise HTTPException(status_code=400, detail="Invalid image data.")


def save_base64_image(base64_data: str) -> str:
    """Save base64 encoded image to temporary file"""
    logger.debug("Base64 image save start")

    try:
        # base64デコード
        image_data = base64.b64decode(base64_data)

        # 一時ファイルに保存
        with tempfile.NamedTemporaryFile(delete=False, suffix=".png") as tmp_file:
            tmp_file.write(image_data)
            logger.debug(f"Base64 image save complete: {tmp_file.name}")
            return tmp_file.name

    except Exception as e:
        logger.error(f"Base64 image save error: {str(e)}")
        raise HTTPException(status_code=500, detail="Base64 image save failed.")


def validate_image_file(file: UploadFile) -> None:
    """Validate image file"""
    logger.debug(f"Validation start: {file.filename}")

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

    logger.debug(f"Validation complete: {file.filename}")


def save_upload_file(file: UploadFile) -> str:
    """Save uploaded file"""
    logger.debug(f"File save start: {file.filename}")

    try:
        # 画像の破損チェック
        content = file.file.read()
        file.file.seek(0)  # ファイルポインタを先頭に戻す

        # PILで画像を開いて破損チェック
        try:
            image = Image.open(io.BytesIO(content))
            image.verify()  # 画像の破損チェック
        except Exception as e:
            logger.error(f"Image check error: {file.filename}, error: {str(e)}")
            raise HTTPException(
                status_code=400, detail="Image file is damaged or invalid format."
            )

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


def get_ocr_response(file_path: str):
    """Execute OCR processing using Google Cloud Vision API"""
    logger.debug(f"OCR processing start: {file_path}")

    try:
        creds = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS")
        if creds and not os.path.isfile(creds):
            logger.error(
                "GOOGLE_APPLICATION_CREDENTIALS is set but file is missing: %s",
                creds,
            )
            raise HTTPException(
                status_code=500,
                detail=(
                    "Google Cloud credentials file not found. "
                    "Set GOOGLE_APPLICATION_CREDENTIALS to the service account JSON path "
                    "or mount it in Docker (see docker-compose: "
                    "GOOGLE_APPLICATION_CREDENTIALS_HOST / /app/secrets/...)."
                ),
            )

        client = vision.ImageAnnotatorClient()

        with open(file_path, "rb") as image_file:
            content = image_file.read()

        image = vision.Image(content=content)
        response = client.text_detection(image=image)

        if response.error.message:
            logger.error(f"Google Cloud Vision API error: {response.error.message}")
            raise Exception(
                f"{response.error.message}\nFor more info on error messages, check: "
                "https://cloud.google.com/apis/design/errors"
            )

        return response

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"OCR processing error: {file_path}, error: {str(e)}")
        raise HTTPException(status_code=500, detail="OCR processing failed.")


def get_text_lines(
    full_text_annotation: list,
    height_tolerance: int,
    line_tolerance: int,
    char_width: int,
) -> list:
    """Get structured text lines from OCR result"""
    logger.debug(f"Text line structuring start")

    elements = []

    for page in full_text_annotation.pages:
        for block in page.blocks:
            for paragraph in block.paragraphs:
                for word in paragraph.words:
                    for symbol in word.symbols:
                        char = symbol.text
                        y_coords = [v.y for v in symbol.bounding_box.vertices]
                        x_coords = [v.x for v in symbol.bounding_box.vertices]
                        elements.append(
                            {
                                "character": char,
                                "x1": min(x_coords),
                                "y1": min(y_coords),
                                "x2": max(x_coords),
                                "y2": max(y_coords),
                            }
                        )

    logger.debug(f"Text line structuring start: element count {len(elements)}")

    # 行ごとにグルーピング（yが近いものを同じ行とみなす）
    lines = defaultdict(list)

    for element in elements:
        matched = False
        height = element["y2"] - element["y1"]
        mid_y = (element["y1"] + element["y2"]) / 2
        if height > height_tolerance:
            continue
        for line_y in lines:
            if abs(mid_y - line_y) < line_tolerance:
                lines[line_y].append(element)
                matched = True
                break
        if not matched:
            lines[mid_y].append(element)

    logger.debug(f"Text line dict complete: line count {len(lines)}")

    # 行をy順に、行内をx順にソート
    sorted_lines = []
    for line_y in sorted(lines.keys()):  # y順にソート
        # x座標の重複を処理し、重複や部分重複がある場合は範囲が大きい方を残す
        filtered_line = []

        # x1で昇順、x2で降順にソート（範囲が大きいものを優先）
        line = sorted(lines[line_y], key=lambda x: (x["x1"], -x["x2"]))

        for element in line:
            # 既に追加された要素と重複するかチェック
            is_duplicate = False
            for added in filtered_line:
                if element["x1"] < added["x2"] and element["x2"] < added["x2"]:
                    is_duplicate = True
                    break

            if not is_duplicate:
                filtered_line.append(element)

        # フィルタリング後の行でテキストを構築
        prev_x2 = 0
        line_text = ""
        for element in filtered_line:
            space = " " * round((element["x1"] - prev_x2) / char_width)
            line_text += space + element["character"]
            prev_x2 = element["x2"]

        sorted_lines.append(
            {
                "text": line_text,
                "x1": filtered_line[0]["x1"] if filtered_line else 0,
                "y1": (
                    min(filtered_line["y1"] for filtered_line in filtered_line)
                    if filtered_line
                    else 0
                ),
                "x2": filtered_line[-1]["x2"] if filtered_line else 0,
                "y2": (
                    max(filtered_line["y2"] for filtered_line in filtered_line)
                    if filtered_line
                    else 0
                ),
                "symbols": filtered_line,
            }
        )

    logger.debug(f"Text line structuring complete: line count {len(sorted_lines)}")
    return sorted_lines


def get_final_text(sorted_text_lines: list) -> str:
    """Combine text lines"""
    return "\n".join(sorted_text_lines)


def calc_average_char_size(full_text_annotation: vision.TextAnnotation) -> dict:
    """Calculate average character size"""
    sum_width = 0
    sum_height = 0
    char_count = 0

    for page in full_text_annotation.pages:
        for block in page.blocks:
            for paragraph in block.paragraphs:
                for word in paragraph.words:
                    for symbol in word.symbols:
                        y_coords = [v.y for v in symbol.bounding_box.vertices]
                        x_coords = [v.x for v in symbol.bounding_box.vertices]
                        width = max(x_coords) - min(x_coords)
                        height = max(y_coords) - min(y_coords)
                        sum_width += width
                        sum_height += height
                        char_count += 1

    return {"width": sum_width / char_count, "height": sum_height / char_count}
