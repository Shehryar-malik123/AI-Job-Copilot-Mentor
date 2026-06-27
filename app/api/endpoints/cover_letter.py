from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import logging

from app.db.session import get_db
from app.models.resume import Resume
from app.services.cover_letter_generator import CoverLetterGeneratorService
from app.schemas.cover_letter import CoverLetterRequest, CoverLetterResponse

logger = logging.getLogger("app")

router = APIRouter()

@router.post("/generate/{resume_id}", response_model=CoverLetterResponse)
def generate_cover_letter_endpoint(
    resume_id: int,
    request: CoverLetterRequest,
    db: Session = Depends(get_db)
):
    """
    Retrieve an uploaded resume from the database, match it with the provided job description,
    and generate a tailored corporate cover letter using the Gemini API.
    """
    logger.info(f"Received cover letter generation request for Resume ID: {resume_id}")
    
    # 1. Retrieve Resume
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
            detail="The requested resume has no parsed text to use for cover letter generation."
        )

    try:
        # 2. Invoke Generator Service
        cover_letter_response = CoverLetterGeneratorService.generate_cover_letter(
            resume_text=resume.raw_text,
            job_description=request.job_description,
            company=request.company,
            role=request.role
        )
        
        return cover_letter_response
        
    except ValueError as val_err:
        logger.error(f"Configuration error: {str(val_err)}")
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail=str(val_err)
        )
    except Exception as e:
        logger.error(f"Cover letter generation failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during cover letter generation: {str(e)}"
        )
