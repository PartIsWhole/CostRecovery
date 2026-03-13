from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "UN RSCE Cost Recovery API"
    API_V1_STR: str = "/api/v1"
    
    # Placeholder for PostgreSQL URL. This should be overridden by environment variables.
    DATABASE_URL: str = "postgresql://user:password@localhost:5432/db_name"

    # Pydantic Settings config to read from .env if present
    model_config = SettingsConfigDict(
        env_file=".env", 
        env_file_encoding="utf-8", 
        case_sensitive=True, 
        extra="ignore"
    )

settings = Settings()
