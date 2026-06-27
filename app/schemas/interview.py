from pydantic import BaseModel, Field
from typing import List, Optional

class QuestionItem(BaseModel):
    question: str = Field(..., description="The interview question text.")
    type: str = Field(..., description="The category of the question, e.g., 'technical' or 'behavioral'.")
    prep_hint: str = Field(..., description="A helpful coaching tip or prompt on how to frame the response.")

class InterviewQuestionsResponse(BaseModel):
    questions: List[QuestionItem] = Field(..., description="List of generated interview questions.")

class EvaluationRequest(BaseModel):
    question: str = Field(..., description="The interview question being answered.")
    answer: str = Field(..., description="The candidate's response to the question.")

class EvaluationResponse(BaseModel):
    score: int = Field(..., description="Grading score from 0 to 100 based on thoroughness, accuracy, and tone.", ge=0, le=100)
    feedback: str = Field(..., description="Constructive detailed feedback highlighting strengths and specific improvement areas.")
    better_phrasing: str = Field(..., description="An improved, polished rewriting or alternative wording of a key part of their answer.")
    stellar_response: str = Field(..., description="An exemplary model answer showcasing elite standard competency.")
