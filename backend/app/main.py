from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.app.api.routes.auth import router as auth_router
from backend.app.api.routes.projects import router as projects_router
from backend.app.api.routes.teams import router as teams_router
from backend.app.api.routes.tasks import router as tasks_router

app = FastAPI(
    title="TeamFlow API",
    description="Backend API for the TeamFlow collaboration platform",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(teams_router)
app.include_router(projects_router)
app.include_router(tasks_router)


@app.get("/health")
def health_check():
    return {"status": "healthy", "application": "TeamFlow"}
