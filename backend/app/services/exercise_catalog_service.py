from typing import Any

from app.repositories.pose_library_repository import PoseLibraryRepository


class ExerciseCatalogService:
    def __init__(self, catalog: PoseLibraryRepository) -> None:
        self._catalog = catalog

    def list_exercises(self) -> dict[str, Any]:
        return self._catalog.load()

    def get_exercise(self, code: str) -> dict[str, Any]:
        return self._catalog.get_exercise(code)
