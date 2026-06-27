import logging
from fastapi import FastAPI
from app.core.config import settings
from app.core.logging_config import setup_logging
from app.api.endpoints import resume, analysis, cover_letter, roadmap, interview

# Setup standard structured logging
setup_logging()
logger = logging.getLogger("app")

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Production-grade API for resume analysis, ATS score calculation, and interview prep.",
    version=settings.VERSION
)

# Register endpoints routers
app.include_router(resume.router, prefix="/api/v1/resume", tags=["resume"])
app.include_router(analysis.router, prefix="/api/v1/analysis", tags=["analysis"])
app.include_router(cover_letter.router, prefix="/api/v1/cover_letter", tags=["cover_letter"])
app.include_router(roadmap.router, prefix="/api/v1/roadmap", tags=["roadmap"])
app.include_router(interview.router, prefix="/api/v1/interview", tags=["interview"])

@app.on_event("startup")
async def startup_event():
    logger.info(f"Starting {settings.PROJECT_NAME} in '{settings.ENV}' environment mode...")

@app.get("/")
def read_root():
    return {
        "status": "online",
        "app_name": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "environment": settings.ENV,
        "message": "Welcome to your AI Job Application Copilot API!",
        "mentor_tip": "Step 10 Completed successfully. Mock Interview Simulator & Answer Grading System with Gemini is registered!"
    }

