import os
from dotenv import load_dotenv
from database import engine
from db_models import Base

load_dotenv()


def init_database():
    """Initialize database tables"""
    print("Creating database tables...")

    try:
        # テーブルを作成
        Base.metadata.create_all(bind=engine)
        print("Database tables created successfully!")

    except Exception as e:
        print(f"Error creating database tables: {str(e)}")
        raise


if __name__ == "__main__":
    init_database()
