from fastapi import FastAPI

app = FastAPI(
    title="TeamFlow API",
    description="Backend API for the TeamFlow collaboration platform",
    version="0.1.0",
)


@app.get("/health")
def health_check():
    return {"status": "healthy", "application": "TeamFlow"}
