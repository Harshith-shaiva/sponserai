from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    groq_api_key: str
    database_url: str
    langfuse_public_key: str = ""
    langfuse_secret_key: str = ""
    langfuse_host: str = "https://cloud.langfuse.com"
    secret_key: str
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440
    tavily_api_key: str = ""
    sendgrid_api_key: str = ""
    sendgrid_from_email: str = "noreply@sponsorai.com"
    chroma_persist_dir: str = "./data/chroma"

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
