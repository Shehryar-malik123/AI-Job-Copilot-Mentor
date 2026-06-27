from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI Job Application Copilot"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Environment
    ENV: str = "development"
    
    # Security
    SECRET_KEY: str = "super_secure_random_dev_secret_key_12345!"
    
    # Database (Placeholder for now, we will connect to PostgreSQL in Step 4)
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/copilot"
    
    # Gemini API Key (Configured through environment or .env file)
    GEMINI_API_KEY: str = ""

    # Pydantic Settings Configuration
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )

settings = Settings()
