import logging
import os
from typing import Optional
from google import genai
from google.genai import types
from app.core.config import settings
from app.schemas.cover_letter import CoverLetterResponse

logger = logging.getLogger("app")

class CoverLetterGeneratorService:
    @staticmethod
    def get_client() -> genai.Client:
        """
        Lazily initialize and return the official google-genai Client.
        Ensures proper api key selection from settings or environment.
        """
        api_key = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY")
        if not api_key:
            logger.error("GEMINI_API_KEY is not set in configurations or environment variables.")
            raise ValueError("GEMINI_API_KEY environment variable is required to run cover letter generation.")
        
        # Initialize client with telemetry headers as per system instructions
        return genai.Client(
            api_key=api_key,
            http_options={"headers": {"User-Agent": "aistudio-build"}}
        )

    @classmethod
    def generate_cover_letter(
        cls,
        resume_text: str,
        job_description: str,
        company: Optional[str] = None,
        role: Optional[str] = None
    ) -> CoverLetterResponse:
        """
        Generates a highly-tailored, professional, and persuasive cover letter
        by matching the candidate's experiences in the resume with the requirements
        of the target job description.
        """
        logger.info("Initializing cover letter generation using Gemini...")
        client = cls.get_client()

        company_name = company or "the company"
        role_title = role or "the specified position"

        prompt = f"""
You are an elite, professional career coach and expert resume writer.
Draft a compelling, highly personalized, and persuasive Cover Letter for a candidate applying for the role of "{role_title}" at "{company_name}".

Candidate's Resume Background:
\"\"\"
{resume_text}
\"\"\"

Target Job Description:
\"\"\"
{job_description}
\"\"\"

Requirements for the Cover Letter:
1. Establish a strong connection between the candidate's achievements (from their resume) and the job requirements (from the job description).
2. Maintain an extremely professional, business-appropriate, and confident tone.
3. Keep the letter concise (around 3 to 4 short paragraphs).
4. Use standard modern letter structure, avoiding any placeholder markers, brackets (e.g. [Insert Name], [Company]), or raw variables. Write complete sentences and fill out appropriate details cleanly.
5. Focus heavily on how the candidate's skills will bring value to the company.

Return the final cover letter text wrapped exactly in the required structured JSON schema under the field "cover_letter".
"""

        try:
            response = client.models.generate_content(
                model="gemini-3.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=CoverLetterResponse,
                    temperature=0.7,  # slightly higher temperature for creative yet professional output
                )
            )

            logger.info("Cover letter generation completed successfully.")
            return CoverLetterResponse.model_validate_json(response.text)

        except Exception as e:
            logger.error(f"Error calling Gemini API for cover letter generation: {str(e)}")
            raise RuntimeError(f"Gemini API cover letter generation failed: {str(e)}")
