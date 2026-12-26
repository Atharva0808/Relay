from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str
    GROQ_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    CACHE_SIMILARITY_THRESHOLD: float = 0.88
    REQUEST_TIMEOUT: float = 20.0

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()