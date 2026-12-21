import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    database_url: str = os.getenv("CYBERLAB_DATABASE_URL", "sqlite:///./cyberlab.db")
    cors_origins: tuple[str, ...] = tuple(
        origin.strip()
        for origin in os.getenv(
            "CYBERLAB_CORS_ORIGINS",
            "http://localhost,http://localhost:8000,http://127.0.0.1,http://127.0.0.1:8000",
        ).split(",")
        if origin.strip()
    )
    osint_auth_token: str = os.getenv("CYBERLAB_OSINT_AUTH_TOKEN", "")
    osint_require_auth: bool = os.getenv("CYBERLAB_OSINT_REQUIRE_AUTH", "true").lower() in {"1", "true", "yes"}
    osint_timeout_seconds: int = int(os.getenv("CYBERLAB_OSINT_TIMEOUT_SECONDS", "30"))


settings = Settings()
