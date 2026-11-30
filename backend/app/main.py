from fastapi import FastAPI

from backend.app.api.routes.auth import router as auth_router

app = FastAPI(
    title="TeamFlow API",
    description="Backend API for the TeamFlow collaboration platform",
    version="0.1.0",
)

app.include_router(auth_router)


@app.get("/health")
def health_check():
    return {"status": "healthy", "application": "TeamFlow"}
