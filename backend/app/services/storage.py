import json
import os
import shutil
from pathlib import Path
from typing import List, Optional
import time
from app.config import PROJECTS_DIR
from app.models.project import Project

class ProjectStorage:
    def __init__(self, projects_dir: Path = PROJECTS_DIR):
        self.projects_dir = projects_dir

    def get_project_dir(self, project_id: str) -> Path:
        p_dir = self.projects_dir / project_id
        p_dir.mkdir(parents=True, exist_ok=True)
        return p_dir

    def get_project_json_path(self, project_id: str) -> Path:
        return self.get_project_dir(project_id) / "project.json"

    def save_project(self, project: Project) -> Project:
        project.updated_at = time.time()
        json_path = self.get_project_json_path(project.id)
        with open(json_path, "w", encoding="utf-8") as f:
            f.write(project.model_dump_json(indent=2))
        return project

    def load_project(self, project_id: str) -> Optional[Project]:
        json_path = self.get_project_json_path(project_id)
        if not json_path.exists():
            return None
        with open(json_path, "r", encoding="utf-8") as f:
            data = json.load(f)
            return Project(**data)

    def list_projects(self) -> List[Project]:
        projects = []
        if not self.projects_dir.exists():
            return projects
        for p_dir in self.projects_dir.iterdir():
            if p_dir.is_dir():
                proj = self.load_project(p_dir.name)
                if proj:
                    projects.append(proj)
        projects.sort(key=lambda p: p.updated_at, reverse=True)
        return projects

    def save_video_file(self, project_id: str, file_bytes: bytes, filename: str) -> str:
        p_dir = self.get_project_dir(project_id)
        ext = Path(filename).suffix or ".mp4"
        saved_filename = f"video{ext}"
        saved_path = p_dir / saved_filename
        with open(saved_path, "wb") as f:
            f.write(file_bytes)
        return saved_filename

    def get_video_file_path(self, project_id: str, filename: str) -> Optional[Path]:
        path = self.get_project_dir(project_id) / filename
        if path.exists():
            return path
        return None

    def delete_project(self, project_id: str) -> bool:
        p_dir = self.projects_dir / project_id
        if p_dir.exists():
            shutil.rmtree(p_dir)
            return True
        return False

storage_service = ProjectStorage()
