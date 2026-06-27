from unittest.mock import patch
from fastapi import status

def test_upload_resume_invalid_format(client):
    """
    Test that uploading a file that is not a PDF returns a 400 Bad Request error.
    """
    files = {"file": ("resume.txt", b"my resume text content", "text/plain")}
    response = client.post("/api/v1/resume/upload", files=files)
    assert response.status_code == status.HTTP_400_BAD_REQUEST
    assert "Only PDF files are supported." in response.json()["detail"]


@patch("app.services.pdf_extractor.PDFExtractorService.extract_text_from_bytes")
def test_upload_resume_success(mock_extract, client):
    """
    Test successful upload of a PDF resume.
    Ensures text is parsed and database record is created.
    """
    mock_extract.return_value = "Malik Shehryar - Python Backend Engineer and AI Developer"
    
    # Send mock pdf bytes
    files = {"file": ("resume.pdf", b"%PDF-1.4 mock binary pdf stream", "application/pdf")}
    response = client.post("/api/v1/resume/upload", files=files)
    
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert data["filename"] == "resume.pdf"
    assert "id" in data
    assert data["char_count"] > 0
    assert "Resume uploaded and parsed successfully!" in data["message"]
