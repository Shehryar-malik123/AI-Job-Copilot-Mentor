from pydantic import BaseModel, Field
from typing import List

class RoadmapTopic(BaseModel):
    topic: str = Field(..., description="Name of the study topic or technical competency.")
    description: str = Field(..., description="A detailed explanation of what the candidate needs to learn.")
    duration: str = Field(..., description="Estimated time required to master the topic (e.g. '3 days', '2 weeks').")
    resources: List[str] = Field(..., description="Two or three high-quality reference links or resources to study.")

class SkillGapResponse(BaseModel):
    skill_gaps: List[str] = Field(..., description="Major technical or conceptual skill gaps identified.")
    roadmap: List[RoadmapTopic] = Field(..., description="A structured step-by-step roadmap to bridge those gaps.")
