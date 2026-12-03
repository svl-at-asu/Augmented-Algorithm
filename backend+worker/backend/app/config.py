import os
from typing import Optional


class Settings:
    """アプリケーション設定"""
    
    # API設定
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "Augmented Algorithm API"
    
    # ファイルアップロード設定
    MAX_FILE_SIZE: int = 10 * 1024 * 1024  # 10MB
    ALLOWED_IMAGE_TYPES: set = {
        "image/jpeg",
        "image/jpg", 
        "image/png",
        "image/webp",
        "image/bmp"
    }
    
    # OCR設定
    LINE_TOLERANCE: int = 10
    HEIGHT_TOLERANCE: int = 20
    INDENT_UNIT: int = 25
    
    # Google Cloud Vision API設定
    GOOGLE_CLOUD_PROJECT: Optional[str] = os.getenv("GOOGLE_CLOUD_PROJECT")
    GOOGLE_APPLICATION_CREDENTIALS: Optional[str] = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
    
    # ログ設定
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")
    
    # タイムアウト設定
    OCR_TIMEOUT: int = 30  # 秒
    API_TIMEOUT: int = 35  # 秒


settings = Settings() 