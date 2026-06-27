import logging
import os
from google import genai
from google.genai import types
from app.core.config import settings
from app.schemas.roadmap import SkillGapResponse

logger = logging.getLogger("app")

class RoadmapCreatorService:
    @staticmethod
    def get_client() -> genai.Client:
        """
        Lazily initialize and return the official google-genai Client.
        Ensures proper api key selection from settings or environment.
        """
        api_key = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY")
        if not api_key:
            logger.error("GEMINI_API_KEY is not set in configurations or environment variables.")
            raise ValueError("GEMINI_API_KEY environment variable is required to run the roadmap creator.")
        
        # Initialize client with telemetry headers as per system instructions
        return genai.Client(
            api_key=api_key,
            http_options={"headers": {"User-Agent": "aistudio-build"}}
        )

    @classmethod
    def generate_roadmap(cls, resume_text: str, job_description: str) -> SkillGapResponse:
        """
        Identify skill gaps between the candidate's resume and target job requirements,
        and generate a detailed personalized study roadmap.
        """
        logger.info("Initializing skill gap roadmap generation using Gemini...")
        client = cls.get_client()

        prompt = f"""
You are an expert technical interviewer, career mentor, and chief educational officer.
Perform a thorough GAP ANALYSIS between the candidate's resume and the requirements of the job description.

Candidate's Resume Background:
\"\"\"
{resume_text}
\"\"\"

Target Job Description:
\"\"\"
{job_description}
\"\"\"

Perform the following:
1. Identify the 3-5 most critical conceptual or technical skill gaps (e.g. Docker, Alembic, advanced DB indexing, async handling, pytest).
2. For each major gap, design a structured learning module (Topic, description of what to study, estimated duration to reach competency, and 2-3 genuine study resources or tutorial links).

Ensure the response strictly matches the provided JSON output schema.
"""

        try:
            response = client.models.generate_content(
                model="gemini-3.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=SkillGapResponse,
                    temperature=0.3,
                )
            )

            logger.info("Skill gap roadmap completed successfully.")
            return SkillGapResponse.model_validate_json(response.text)

        except Exception as e:
            logger.error(f"Error calling Gemini API for roadmap generation: {str(e)}")
            raise RuntimeError(f"Gemini API roadmap generation failed: {str(e)}")
