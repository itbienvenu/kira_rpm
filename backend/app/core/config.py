from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    database_url: str = "sqlite+aiosqlite:///./kira_dev.db"
    jwt_secret_key: str = "dev-only-change-me"
    jwt_access_minutes: int = 30
    jwt_refresh_days: int = 7
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    log_level: str = "INFO"
    pose_library_path: str = "./data/pose_library.json"
    environment: str = "local"
    jwt_algorithm: str = "HS256"

    # Throughput / pool (used for PostgreSQL; ignored for SQLite)
    db_pool_size: int = 20
    db_max_overflow: int = 40
    db_pool_timeout: int = 30

    # Rate limits (SECURITY.md)
    rate_limit_login_per_15min: int = 5
    rate_limit_api_per_minute: int = 100
    rate_limit_enabled: bool = True

    # Local only: create tables without Alembic (tests/dev sqlite)
    auto_create_tables: bool = True

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def is_sqlite(self) -> bool:
        return self.database_url.startswith("sqlite")


@lru_cache
def get_settings() -> Settings:
    return Settings()
