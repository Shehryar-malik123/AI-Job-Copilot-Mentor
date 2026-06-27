import logging
import os
from google import genai
from google.genai import types
from app.core.config import settings
from app.schemas.analysis import ResumeAnalysisResponse

logger = logging.getLogger("app")

class ResumeAnalyzerService:
    @staticmethod
    def get_client() -> genai.Client:
        """
        Lazily initialize and return the official google-genai Client.
        Ensures proper api key selection from settings or environment.
        """
        api_key = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY")
        if not api_key:
            logger.error("GEMINI_API_KEY is not set in configurations or environment variables.")
            raise ValueError("GEMINI_API_KEY environment variable is required to run the analysis.")
        
        # Initialize client with telemetry headers as per system instructions
        return genai.Client(
            api_key=api_key,
            http_options={"headers": {"User-Agent": "aistudio-build"}}
        )

    @classmethod
    def analyze_resume(cls, resume_text: str, job_description: str) -> ResumeAnalysisResponse:
        """
        Analyze resume content against a job description using Gemini.
        Returns a structured Pydantic ResumeAnalysisResponse object.
        """
        logger.info("Initializing resume analysis using Gemini...")
        client = cls.get_client()

        prompt = f"""
You are an elite corporate Recruiter and expert ATS (Applicant Tracking System) Algorithm Optimizer.
Analyze the following candidate's resume text against the provided Job Description.

Target Job Description:
\"\"\"
{job_description}
\"\"\"

Candidate's Resume Text:
\"\"\"
{resume_text}
\"\"\"

Please perform the following tasks:
1. Calculate an accurate ATS Match Score (0 to 100) based on skill matching, keyword density, and experience alignment.
2. Provide a cohesive, high-quality professional match summary.
3. Identify which critical keywords/buzzwords from the job description are present (matched) and which are missing.
4. Extract required technical/hard skills and interpersonal/soft skills from the job description, and flag if they are "Present" or "Missing" in the resume.
5. Review the bullet points in the experience section of the resume. Identify at least 3 weak, passive, or non-quantified statements and write highly optimized, action-oriented, and quantified (metric-driven) improvements for them.
6. Provide general structural, formatting, or section organization feedback to help the candidate pass human review.

Return the results matching the structured schema precisely.
"""

        try:
            # We use gemini-3.5-flash as the default for high-speed, cost-effective structured tasks
            response = client.models.generate_content(
                model="gemini-3.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=ResumeAnalysisResponse,
                    temperature=0.2, # Lower temperature for analytical precision
                )
            )

            # google-genai structured output automatically parses into the Pydantic schema
            # We can access response.text, which will be a valid JSON string matching the ResumeAnalysisResponse model
            logger.info("Gemini analysis completed successfully.")
            return ResumeAnalysisResponse.model_validate_json(response.text)

        except Exception as e:
            logger.error(f"Error calling Gemini API for resume analysis: {str(e)}")
            raise RuntimeError(f"Gemini API analysis failed: {str(e)}")
