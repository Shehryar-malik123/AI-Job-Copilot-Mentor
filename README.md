# AI Job Application Copilot 🚀

A production-grade, portfolio-ready **AI Job Application Copilot** built using **FastAPI (Python)**, **SQLAlchemy ORM**, **PostgreSQL**, **Alembic**, **Docker**, and **Pytest**. This application leverages the state-of-the-art **Gemini 3.5 Flash** model via the official `google-genai` SDK to optimize resumes for Applicant Tracking Systems (ATS), write personalized cover letters, generate study roadmaps, and simulate mock technical interviews.

---

## 🏗️ Clean Architecture Folder Structure

The backend is structured according to professional software engineering standards to promote separation of concerns, testability, and modular growth:

```text
├── alembic/                # Database migration scripts and versions
├── app/
│   ├── api/
│   │   └── endpoints/      # API Route Handlers (resumes, analyses, cover letters, roadmaps, interviews)
│   ├── core/               # App configuration (Pydantic settings, structured logging)
│   ├── db/                 # Database session managers and SQLAlchemy base models
│   ├── models/             # SQLAlchemy DB schemas (Resume, etc.)
│   ├── schemas/            # Pydantic response/request validation shapes
│   ├── services/           # Business logic & Gemini GenAI implementations
│   └── main.py             # FastAPI entrypoint
├── tests/                  # Unit tests using Pytest (SQLite in-memory test DB)
├── Dockerfile              # Docker container setup
├── docker-compose.yml      # Multi-container setup (FastAPI + PostgreSQL)
└── requirements.txt        # Backend dependencies
```

---

## 🌟 Core Copilot Features

### 1. PDF Resume Parsing & Database Persistence
- Implements `pdfplumber` to extract raw stream text from candidate PDF uploads.
- Persists file metadata, extraction data, and calculated scores into a relational **PostgreSQL** database managed with **SQLAlchemy ORM**.

### 2. ATS Audit & Resume Analyzer (Gemini AI)
- Uses Gemini structured generation (`response_schema`) to conduct deep keyword matching, extract hard/soft skills matching status, and propose action-oriented, quantified rewrite suggestions for resume bullet points.

### 3. Smart Cover Letter Writer
- Drafts persuasive, highly-tailored cover letters that directly connect the candidate's achievements with the job description criteria, outputting robust JSON structures.

### 4. Personalized Skills Gap Roadmap
- Analyzes competency gaps between the resume and job requirements and prepares a structured learning roadmap complete with recommended timelines and active learning links.

### 5. Interactive Interview Simulator & Answer Grading
- Generates 4 highly realistic behavioral/technical interview questions with custom hints.
- Grades candidate-submitted answers on a scale from 0 to 100, providing targeted tips, refined phrasings, and an exemplary model response.

---

## 🚀 Running the Project locally

### 📋 Prerequisites
- **Docker** and **Docker Compose** installed (optional if running natively).
- **Node.js** (v18+) and **Python** (v3.10+) installed for native running.
- A **Gemini API Key** from Google AI Studio.

### 🔌 Environment Setup
Create a `.env` file at the project root matching `.env.example`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=copilot_db
POSTGRES_HOST=db
POSTGRES_PORT=5432
```

---

## 💻 Native VS Code & Local Setup (Recommended)

You can run both the **FastAPI Backend (Port 8000)** and the **Vite + Express Frontend (Port 3000)** simultaneously without Docker for a fast development loop.

### 1. Backend Setup (FastAPI)
Open a terminal in the project root and execute:
```bash
# Create and activate a Python virtual environment
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate

# Install Python requirements
pip install -r requirements.txt

# Start the FastAPI server with auto-reload on port 8000
uvicorn app.main:app --reload --port 8000
```
Interactive API documentation will be available at `http://localhost:8000/docs`.

### 2. Frontend & Proxy Setup (Vite + Express)
Open a **second** terminal tab in VS Code and execute:
```bash
# Install frontend and proxy dependencies
npm install

# Run the unified React + Express development server on port 3000
npm run dev
```
The application UI and Interactive Career Mentor will be accessible at `http://localhost:3000`.

### 3. 🌟 VS Code One-Click Run (Compound Debugger)
We have configured pre-loaded VS Code launch files inside `.vscode/`. To launch both the Frontend and Backend simultaneously:
1. Open the project folder in VS Code.
2. Click on the **Run and Debug** tab in the sidebar (`Ctrl+Shift+D` or `Cmd+Shift+D`).
3. Select **"🌟 Full Stack Copilot (Frontend + Backend)"** from the dropdown menu.
4. Press **F5** or the green play button.
Both systems will boot up inside integrated VS Code terminal tabs automatically!

---

## 🐋 Containerized Launch with Docker Compose
To boot the FastAPI app and PostgreSQL database containers:

```bash
docker-compose up --build
```

The server will initialize on `http://localhost:8000`. You can explore the interactive API swagger docs at `http://localhost:8000/docs`.

---

## 🧪 Running the Test Suite (Pytest)

The test suite runs inside an isolated, synchronous, in-memory **SQLite database** to ensure zero side effects on your production database:

```bash
# To run all unit tests locally
pytest -v
```

Tests cover:
- Core FastAPI startup and configuration validity.
- PDF Upload formats and mock extraction parsing.
- DB record creation and state updating upon successful Gemini analysis.

---

## 🏆 Portfolio Spotlight
This project is engineered to represent high-quality back-end and AI engineering practices:
- **Zero Mocking on Production**: Integrates official SDK clients instead of generic wrapper mocks.
- **Type Safety**: Strictly modeled with **Pydantic v2** validation schemas.
- **Database Versioning**: Uses **Alembic** migrations instead of unstable autogeneration.
- **Resilience**: Lazily initializes the Google GenAI SDK to prevent app startup crashes when secrets are missing.
