import json
from pathlib import Path
from typing import Any

from app.core.config import get_settings
from app.core.exceptions import ResourceNotFoundException


class PoseLibraryRepository:
    """Reads the versioned exercise catalog from disk (no SQL)."""

    def __init__(self, path: str | None = None) -> None:
        settings = get_settings()
        self._path = Path(path or settings.pose_library_path)

    def load(self) -> dict[str, Any]:
        if not self._path.exists():
            raise ResourceNotFoundException(
                error_code="POSE_LIBRARY_MISSING",
                message="Pose library catalog file was not found",
                details={"path": str(self._path)},
            )
        with self._path.open(encoding="utf-8") as handle:
            return json.load(handle)

    def get_exercise(self, code: str) -> dict[str, Any]:
        catalog = self.load()
        for exercise in catalog.get("exercises", []):
            if exercise.get("code") == code:
                return exercise
        raise ResourceNotFoundException(
            error_code="EXERCISE_NOT_FOUND",
            message="Exercise code not found in pose library",
            details={"exercise_code": code},
        )
