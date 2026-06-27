import logging
import os
from google import genai
from google.genai import types
from app.core.config import settings
from app.schemas.interview import InterviewQuestionsResponse, EvaluationResponse

logger = logging.getLogger("app")

class InterviewSimulatorService:
    @staticmethod
    def get_client() -> genai.Client:
        """
        Lazily initialize and return the official google-genai Client.
        Ensures proper api key selection from settings or environment.
        """
        api_key = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY")
        if not api_key:
            logger.error("GEMINI_API_KEY is not set in configurations or environment variables.")
            raise ValueError("GEMINI_API_KEY environment variable is required to run the interview simulator.")
        
        # Initialize client with telemetry headers as per system instructions
        return genai.Client(
            api_key=api_key,
            http_options={"headers": {"User-Agent": "aistudio-build"}}
        )

    @classmethod
    def generate_questions(cls, resume_text: str, job_description: str) -> InterviewQuestionsResponse:
        """
        Generate 4 realistic technical and behavioral interview questions based on the resume and job requirements.
        """
        logger.info("Generating interview questions using Gemini...")
        client = cls.get_client()

        prompt = f"""
You are an elite Lead Engineer and tech recruiter.
Generate exactly 4 highly realistic and challenging interview preparation questions tailored for a candidate with the following resume applying to the target job description.

Candidate's Resume Background:
\"\"\"
{resume_text}
\"\"\"

Target Job Description:
\"\"\"
{job_description}
\"\"\"

Guidelines:
- Generate 2 technical questions and 2 behavioral/cultural questions.
- Each question must include a 'prep_hint' providing elite mentor-level coaching tips (e.g. how to frame it, mention specific tools, or apply the STAR framework).
- Ensure the response matches the JSON output schema precisely.
"""

        try:
            response = client.models.generate_content(
                model="gemini-3.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=InterviewQuestionsResponse,
                    temperature=0.7,
                )
            )

            logger.info("Interview questions generated successfully.")
            return InterviewQuestionsResponse.model_validate_json(response.text)

        except Exception as e:
            logger.error(f"Error calling Gemini API for interview questions: {str(e)}")
            raise RuntimeError(f"Gemini API interview questions generation failed: {str(e)}")

    @classmethod
    def evaluate_answer(cls, question: str, answer: str, resume_text: str) -> EvaluationResponse:
        """
        Evaluate and grade the candidate's answer to an interview question.
        """
        logger.info("Evaluating candidate answer using Gemini...")
        client = cls.get_client()

        prompt = f"""
You are an expert technical interviewer, Senior Engineering Director, and soft skills expert.
Evaluate the candidate's answer to the provided interview question. Consider their background resume text for context.

Interview Question:
\"\"\"
{question}
\"\"\"

Candidate's Answer:
\"\"\"
{answer}
\"\"\"

Candidate's Resume Context:
\"\"\"
{resume_text}
\"\"\"

Grading Guidelines:
- score: 0 to 100 based on thoroughness, correctness, application of structured frameworks (like STAR), and professional poise.
- feedback: Detailed critique of strengths and precise gaps to address.
- better_phrasing: Rewrite a key weak portion of their answer to make it punchy, quantified, and high-impact.
- stellar_response: Provide a masterpiece mock response that perfectly demonstrates elite standard knowledge.

Ensure the response matches the JSON output schema precisely.
"""

        try:
            response = client.models.generate_content(
                model="gemini-3.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=EvaluationResponse,
                    temperature=0.4,
                )
            )

            logger.info("Candidate answer evaluated successfully.")
            return EvaluationResponse.model_validate_json(response.text)

        except Exception as e:
            logger.error(f"Error calling Gemini API for answer evaluation: {str(e)}")
            raise RuntimeError(f"Gemini API answer evaluation failed: {str(e)}")
