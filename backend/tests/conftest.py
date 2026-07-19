import json
from contextlib import asynccontextmanager
from pathlib import Path

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import get_settings
from app.db.base import Base
from app.db.session import get_db, reset_engine
from app.main import create_app

ROOT = Path(__file__).resolve().parents[1]
FIXTURES = ROOT.parent / "fixtures"


@asynccontextmanager
async def _noop_lifespan(_app):
    yield


@pytest.fixture(scope="session")
def pose_library_path(tmp_path_factory) -> Path:
    src = ROOT / "data" / "pose_library.json"
    dest = tmp_path_factory.mktemp("data") / "pose_library.json"
    dest.write_text(src.read_text(encoding="utf-8"), encoding="utf-8")
    return dest


@pytest.fixture
def valid_pose_frame() -> dict:
    return json.loads((FIXTURES / "ai_pose_frame.valid.json").read_text(encoding="utf-8"))


@pytest.fixture
def valid_session_upload() -> dict:
    return json.loads((FIXTURES / "session_upload.valid.json").read_text(encoding="utf-8"))


@pytest_asyncio.fixture
async def client(pose_library_path, monkeypatch, tmp_path):
    db_path = tmp_path / "test.db"
    monkeypatch.setenv("DATABASE_URL", f"sqlite+aiosqlite:///{db_path}")
    monkeypatch.setenv("JWT_SECRET_KEY", "test-secret-key-not-for-production")
    monkeypatch.setenv("POSE_LIBRARY_PATH", str(pose_library_path))
    monkeypatch.setenv("RATE_LIMIT_ENABLED", "false")
    monkeypatch.setenv("AUTO_CREATE_TABLES", "true")
    get_settings.cache_clear()
    reset_engine()

    engine = create_async_engine(f"sqlite+aiosqlite:///{db_path}", echo=False)
    session_factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    app = create_app()

    async def _override_db():
        async with session_factory() as session:
            yield session

    app.dependency_overrides[get_db] = _override_db
    app.router.lifespan_context = _noop_lifespan

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac

    await engine.dispose()
    reset_engine()
    get_settings.cache_clear()
