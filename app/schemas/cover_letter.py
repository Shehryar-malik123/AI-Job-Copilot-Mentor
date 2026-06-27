from pydantic import BaseModel, Field
from typing import Optional

class CoverLetterRequest(BaseModel):
    job_description: str = Field(..., description="The job description to tailor the cover letter for.")
    company: Optional[str] = Field(None, description="The name of the target company.")
    role: Optional[str] = Field(None, description="The specific role/title being applied for.")

class CoverLetterResponse(BaseModel):
    cover_letter: str = Field(..., description="The generated highly-tailored cover letter text.")
