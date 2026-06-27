from unittest.mock import patch
from fastapi import status
from app.models.resume import Resume
from app.schemas.analysis import ResumeAnalysisResponse

def test_analyze_resume_not_found(client):
    """
    Test that calling analyze on a non-existent resume ID returns 404.
    """
    response = client.post(
        "/api/v1/analysis/analyze/9999",
        json={"job_description": "We need a Python developer."}
    )
    assert response.status_code == status.HTTP_404_NOT_FOUND
    assert "not found" in response.json()["detail"].lower()


@patch("app.services.resume_analyzer.ResumeAnalyzerService.analyze_resume")
def test_analyze_resume_success(mock_analyze, client, db_session):
    """
    Test successful analysis of an existing resume against a job description.
    """
    # 1. Seed a test resume record into our mock DB
    test_resume = Resume(
        filename="shehryar_resume.pdf",
        raw_text="Malik Shehryar. Core python developer. Machine learning engineer.",
        ats_score=None
    )
    db_session.add(test_resume)
    db_session.commit()
    db_session.refresh(test_resume)
    
    # 2. Setup mock return value from Gemini service
    mock_response = ResumeAnalysisResponse(
        ats_score=85,
        match_summary="Candidate has strong matching criteria for python role.",
        matched_keywords=["python"],
        missing_keywords=["fastapi"],
        hard_skills=[{"skill": "Python", "status": "Present"}],
        soft_skills=[{"skill": "Communication", "status": "Missing"}],
        bullet_point_improvements=[
            {
                "original_bullet": "did some python scripting",
                "improved_bullet": "Developed robust automation scripts in Python, saving 15 hours weekly.",
                "explanation": "Quantified result and added action verb."
            }
        ],
        structural_feedback=["Consider adding more sections."]
    )
    mock_analyze.return_value = mock_response

    # 3. Request analysis
    response = client.post(
        f"/api/v1/analysis/analyze/{test_resume.id}",
        json={"job_description": "We need a Python developer with FastAPI experience."}
    )

    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["ats_score"] == 85
    assert "strong matching" in data["match_summary"]
    
    # Check that ATS score got updated in our database session
    updated_resume = db_session.query(Resume).filter(Resume.id == test_resume.id).first()
    assert updated_resume.ats_score == 85
