from typing import List, Optional
from pydantic import BaseModel, Field
import time

class CaptionItem(BaseModel):
    id: str
    line_index: int
    text: str
    start_time: float = 0.0
    end_time: float = 0.0
    duration: float = 0.0

class StyleConfig(BaseModel):
    font_family: str = "Noto Nastaliq Urdu"
    font_size: int = 32
    primary_color: str = "#FFFFFF"
    outline_color: str = "#000000"
    outline_width: int = 2
    bg_color: str = "#000000"
    bg_opacity: float = 0.6
    position: str = "bottom"  # "bottom", "top", "middle"
    vertical_margin: int = 40

class ProjectSyncStatus(BaseModel):
    status: str = "idle"  # "idle", "processing", "completed", "failed"
    progress: float = 0.0
    message: str = "Ready"

class Project(BaseModel):
    id: str
    name: str = "Untitled Urdu Caption Project"
    created_at: float = Field(default_factory=time.time)
    updated_at: float = Field(default_factory=time.time)
    video_filename: Optional[str] = None
    video_original_name: Optional[str] = None
    video_duration: Optional[float] = None
    video_width: Optional[int] = None
    video_height: Optional[int] = None
    raw_translation: str = ""
    captions: List[CaptionItem] = []
    style: StyleConfig = Field(default_factory=StyleConfig)
    sync_status: ProjectSyncStatus = Field(default_factory=ProjectSyncStatus)
    exported_video_filename: Optional[str] = None
