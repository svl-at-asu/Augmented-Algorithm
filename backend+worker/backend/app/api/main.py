from fastapi import APIRouter

from api.routes import llm, file_analysis


api_router = APIRouter()

api_router.include_router(file_analysis.router)
api_router.include_router(llm.router)
# api_router.include_router(test.router)
