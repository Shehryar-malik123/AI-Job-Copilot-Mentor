from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status
from sqlalchemy.orm import Session
import logging

from app.db.session import get_db
from app.models.resume import Resume
from app.services.pdf_extractor import PDFExtractorService

logger = logging.getLogger("app")

router = APIRouter()

@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Upload a PDF resume, parse its content, and save the extracted text to the database.
    """
    logger.info(f"Received file upload request: {file.filename}")
    
    # 1. Validate file extension
    if not file.filename.lower().endswith(".pdf"):
        logger.warning(f"Rejected file with invalid format: {file.filename}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file format. Only PDF files are supported."
        )
    
    try:
        # 2. Read file bytes
        file_bytes = await file.read()
        
        # 3. Extract text
        extracted_text = PDFExtractorService.extract_text_from_bytes(file_bytes)
        
        if not extracted_text:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="No readable text could be extracted from the PDF."
            )
        
        # 4. Save to Database
        db_resume = Resume(
            filename=file.filename,
            raw_text=extracted_text
        )
        db.add(db_resume)
        db.commit()
        db.refresh(db_resume)
        
        logger.info(f"Resume saved successfully with ID: {db_resume.id}")
        
        return {
            "id": db_resume.id,
            "filename": db_resume.filename,
            "char_count": len(extracted_text),
            "word_count": len(extracted_text.split()),
            "message": "Resume uploaded and parsed successfully!",
            "extracted_preview": extracted_text[:400] + "..." if len(extracted_text) > 400 else extracted_text
        }
        
    except ValueError as val_err:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(val_err)
        )
    except Exception as e:
        logger.error(f"Internal server error during resume upload: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while saving the parsed resume."
        )
