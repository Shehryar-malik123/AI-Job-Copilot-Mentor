from pydantic import BaseModel, Field
from typing import List

class HardSkillMatch(BaseModel):
    skill: str
    status: str = Field(description="Either 'Present' or 'Missing'")

class SoftSkillMatch(BaseModel):
    skill: str
    status: str = Field(description="Either 'Present' or 'Missing'")

class BulletPointImprovement(BaseModel):
    original_bullet: str = Field(description="The original bullet point or weak phrase from the resume.")
    improved_bullet: str = Field(description="A revised, highly impactful, action-oriented bullet point with quantified results.")
    explanation: str = Field(description="The reason why this change improves ATS scoring or readability.")

class ResumeAnalysisResponse(BaseModel):
    ats_score: int = Field(description="ATS match score from 0 to 100", ge=0, le=100)
    match_summary: str = Field(description="A concise summary explaining the alignment between the resume and the job description.")
    matched_keywords: List[str] = Field(description="Key terms/buzzwords from the job description found in the resume.")
    missing_keywords: List[str] = Field(description="Important key terms/buzzwords from the job description missing from the resume.")
    hard_skills: List[HardSkillMatch] = Field(description="Core technical or hard skills required by the job and their presence status.")
    soft_skills: List[SoftSkillMatch] = Field(description="Interpersonal or soft skills required by the job and their presence status.")
    bullet_point_improvements: List[BulletPointImprovement] = Field(description="Specific suggestions to rewrite experiences for higher ATS rating and human impact.")
    structural_feedback: List[str] = Field(description="Recommendations regarding resume formatting, section organization, or overall structure.")
