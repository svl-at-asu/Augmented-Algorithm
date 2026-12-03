from fastapi import FastAPI

from api.main import api_router

app = FastAPI(
    title="Augmented Algorithm API",
    description="API for Augmented Algorithm",
    version="1.0.0",
)

app.include_router(api_router)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "__main__:app",
        host="0.0.0.0",
        port=8000,
        workers=1,
        log_config="log_config.yaml",
        reload=True,
    )
