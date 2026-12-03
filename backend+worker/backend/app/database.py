import os
import logging
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import QueuePool
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger("uvicorn.error")

# データベース接続設定
DATABASE_URL = os.getenv(
    "DATABASE_URL", "postgresql://username:password@localhost:5432/augmented_algorithm"
)

# 長時間の並列処理に対応した接続プール設定
engine = create_engine(
    DATABASE_URL,
    poolclass=QueuePool,
    pool_size=20,  # 並列処理用に増加
    max_overflow=30,  # 最大接続数を増加
    pool_pre_ping=True,  # 接続の健全性チェック
    pool_recycle=3600,  # 1時間で接続を再作成
    connect_args={
        "connect_timeout": 60,  # 接続タイムアウト60秒
        "application_name": "augmented_algorithm_back",  # アプリケーション名
        "keepalives_idle": 600,  # 10分間アイドル状態でkeepalive
        "keepalives_interval": 30,  # 30秒間隔でkeepalive
        "keepalives_count": 5,  # 5回までkeepaliveを試行
    },
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


# データベースセッションの依存性
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_db_session():
    """並列処理用のデータベースセッション取得"""
    db = SessionLocal()
    try:
        return db
    except Exception as e:
        logger.error(f"Database session creation error: {str(e)}")
        if db:
            db.close()
        raise
