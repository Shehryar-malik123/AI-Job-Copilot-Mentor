from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session
import logging

from app.db.session import get_db
from app.models.resume import Resume
from app.services.roadmap_creator import RoadmapCreatorService
from app.schemas.roadmap import SkillGapResponse

logger = logging.getLogger("app")

router = APIRouter()

@router.post("/analyze/{resume_id}", response_model=SkillGapResponse)
def analyze_skill_gaps_endpoint(
    resume_id: int,
    job_description: str = Body(..., embed=True, description="The job description to perform gap analysis against."),
    db: Session = Depends(get_db)
):
    """
    Retrieve an uploaded resume from the database, compare it to the target job description,
    and generate a precise list of skill gaps and a highly detailed structured learning roadmap.
    """
    logger.info(f"Received skill gap roadmap request for Resume ID: {resume_id}")
    
    # 1. Fetch Resume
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
            detail="The requested resume has no parsed text to analyze gaps."
        )
    
    if not job_description.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Job description cannot be empty."
        )

    try:
        # 2. Generate roadmap
        roadmap_result = RoadmapCreatorService.generate_roadmap(
            resume_text=resume.raw_text,
            job_description=job_description
        )
        return roadmap_result
        
    except ValueError as val_err:
        logger.error(f"Configuration error: {str(val_err)}")
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail=str(val_err)
        )
    except Exception as e:
        logger.error(f"Roadmap generation failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during roadmap generation: {str(e)}"
        )
