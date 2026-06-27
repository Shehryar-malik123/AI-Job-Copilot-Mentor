from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session
import logging

from app.db.session import get_db
from app.models.resume import Resume
from app.services.resume_analyzer import ResumeAnalyzerService
from app.schemas.analysis import ResumeAnalysisResponse

logger = logging.getLogger("app")

router = APIRouter()

@router.post("/analyze/{resume_id}", response_model=ResumeAnalysisResponse)
def analyze_resume_endpoint(
    resume_id: int,
    job_description: str = Body(..., embed=True, description="The job description to match the resume against."),
    db: Session = Depends(get_db)
):
    """
    Retrieve a previously uploaded resume from the database, compare it with the job description
    using Gemini API, and return an in-depth structured ATS audit.
    """
    logger.info(f"Received analysis request for Resume ID: {resume_id}")
    
    # 1. Fetch Resume from Database
    resume = db.query(Resume).filter(Resume.id == resume_id).first()
    if not resume:
        logger.warning(f"Resume with ID {resume_id} not found.")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Resume with ID {resume_id} not found."
        )
    
    if not resume.raw_text:
        logger.warning(f"Resume with ID {resume_id} has no extracted text.")
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="The requested resume has no parsed text to analyze."
        )
    
    # Validate job description
    if not job_description.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Job description cannot be empty."
        )
    
    try:
        # 2. Run Gemini Analysis
        analysis_result = ResumeAnalyzerService.analyze_resume(
            resume_text=resume.raw_text,
            job_description=job_description
        )
        
        # 3. Update ATS Score in database for persistence
        resume.ats_score = analysis_result.ats_score
        db.commit()
        db.refresh(resume)
        
        logger.info(f"Resume analysis complete. ATS Match Score: {analysis_result.ats_score}")
        return analysis_result
        
    except ValueError as val_err:
        logger.error(f"Configuration error: {str(val_err)}")
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail=str(val_err)
        )
    except Exception as e:
        logger.error(f"Analysis failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during resume analysis: {str(e)}"
        )
