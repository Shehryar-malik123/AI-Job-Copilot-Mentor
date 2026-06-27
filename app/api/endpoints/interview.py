from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.orm import Session
import logging

from app.db.session import get_db
from app.models.resume import Resume
from app.services.interview_simulator import InterviewSimulatorService
from app.schemas.interview import InterviewQuestionsResponse, EvaluationRequest, EvaluationResponse

logger = logging.getLogger("app")

router = APIRouter()

@router.post("/questions/{resume_id}", response_model=InterviewQuestionsResponse)
def generate_questions_endpoint(
    resume_id: int,
    job_description: str = Body(..., embed=True, description="The job description to generate questions for."),
    db: Session = Depends(get_db)
):
    """
    Retrieve an uploaded resume from the database, compare it with the job description,
    and generate exactly 4 professional technical and behavioral interview questions with custom hints.
    """
    logger.info(f"Received interview questions request for Resume ID: {resume_id}")
    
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
            detail="The requested resume has no parsed text to generate questions."
        )

    if not job_description.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Job description cannot be empty."
        )

    try:
        # 2. Generate questions
        questions = InterviewSimulatorService.generate_questions(
            resume_text=resume.raw_text,
            job_description=job_description
        )
        return questions
        
    except ValueError as val_err:
        logger.error(f"Configuration error: {str(val_err)}")
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail=str(val_err)
        )
    except Exception as e:
        logger.error(f"Questions generation failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during interview questions generation: {str(e)}"
        )


@router.post("/evaluate/{resume_id}", response_model=EvaluationResponse)
def evaluate_answer_endpoint(
    resume_id: int,
    request: EvaluationRequest,
    db: Session = Depends(get_db)
):
    """
    Evaluate the candidate's answer to an interview question using the candidate's resume
    background for additional context and personalization.
    """
    logger.info(f"Received interview answer evaluation request for Resume ID: {resume_id}")
    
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
            detail="The requested resume has no parsed text to provide context for evaluation."
        )

    try:
        # 2. Evaluate answer
        evaluation = InterviewSimulatorService.evaluate_answer(
            question=request.question,
            answer=request.answer,
            resume_text=resume.raw_text
        )
        return evaluation
        
    except ValueError as val_err:
        logger.error(f"Configuration error: {str(val_err)}")
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail=str(val_err)
        )
    except Exception as e:
        logger.error(f"Answer evaluation failed: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during answer evaluation: {str(e)}"
        )
