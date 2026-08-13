import uuid
from typing import List
from fastapi import APIRouter, File, HTTPException, UploadFile, BackgroundTasks
from fastapi.responses import FileResponse
from pydantic import BaseModel

from app.models.project import CaptionItem, Project, StyleConfig
from app.services.storage import storage_service
from app.services.ffmpeg_service import ffmpeg_service
from app.services.speech_aligner import speech_aligner_service

router = APIRouter(prefix="/api")

class TranslationRequest(BaseModel):
    raw_translation: str

class CaptionsUpdateRequest(BaseModel):
    captions: List[CaptionItem]

class ExportRequest(BaseModel):
    pass

@router.get("/projects", response_model=List[Project])
def get_projects():
    return storage_service.list_projects()

@router.post("/projects", response_model=Project)
def create_project(name: str = "New Urdu Caption Project"):
    project_id = str(uuid.uuid4())[:8]
    project = Project(id=project_id, name=name)
    storage_service.save_project(project)
    return project

@router.get("/projects/{project_id}", response_model=Project)
def get_project(project_id: str):
    project = storage_service.load_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@router.delete("/projects/{project_id}")
def delete_project(project_id: str):
    success = storage_service.delete_project(project_id)
    if not success:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"status": "success"}

@router.post("/projects/{project_id}/video", response_model=Project)
async def upload_video(project_id: str, file: UploadFile = File(...)):
    project = storage_service.load_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    content = await file.read()
    saved_filename = storage_service.save_video_file(project_id, content, file.filename or "video.mp4")
    video_path = storage_service.get_video_file_path(project_id, saved_filename)

    # Probe duration and resolution
    try:
        info = ffmpeg_service.probe_video(video_path)
        project.video_filename = saved_filename
        project.video_original_name = file.filename
        project.video_duration = info["duration"]
        project.video_width = info["width"]
        project.video_height = info["height"]
        
        # If translation already exists, update default caption distribution
        if project.raw_translation and not project.captions:
            project.captions = await speech_aligner_service.align_speech(
                video_path, project.raw_translation, project.video_duration
            )

        storage_service.save_project(project)
        return project
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process video: {str(e)}")

@router.post("/projects/{project_id}/translation", response_model=Project)
def save_translation(project_id: str, req: TranslationRequest):
    project = storage_service.load_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    project.raw_translation = req.raw_translation
    storage_service.save_project(project)
    return project

@router.post("/projects/{project_id}/sync", response_model=Project)
async def sync_captions(project_id: str):
    project = storage_service.load_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if not project.video_filename:
        raise HTTPException(status_code=400, detail="Video file must be uploaded before syncing captions")

    if not project.raw_translation.strip():
        raise HTTPException(status_code=400, detail="Urdu translation text must be provided before syncing")

    video_path = storage_service.get_video_file_path(project_id, project.video_filename)
    if not video_path:
        raise HTTPException(status_code=404, detail="Video file not found on disk")

    project.sync_status.status = "processing"
    project.sync_status.progress = 20.0
    project.sync_status.message = "Analyzing Arabic speech and aligning Urdu lines..."
    storage_service.save_project(project)

    # Invoke speech aligner interface
    try:
        captions = await speech_aligner_service.align_speech(
            video_path, project.raw_translation, project.video_duration or 0.0
        )
        project.captions = captions
        project.sync_status.status = "completed"
        project.sync_status.progress = 100.0
        project.sync_status.message = f"Successfully generated timestamps for {len(captions)} caption lines."
        storage_service.save_project(project)
        return project
    except Exception as e:
        project.sync_status.status = "failed"
        project.sync_status.message = f"Synchronization error: {str(e)}"
        storage_service.save_project(project)
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/projects/{project_id}/captions", response_model=Project)
def update_captions(project_id: str, req: CaptionsUpdateRequest):
    project = storage_service.load_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Recalculate durations and sort
    for cap in req.captions:
        cap.duration = round(max(0.0, cap.end_time - cap.start_time), 2)

    project.captions = req.captions
    project.exported_video_filename = None
    storage_service.save_project(project)
    return project

@router.put("/projects/{project_id}/style", response_model=Project)
def update_style(project_id: str, style: StyleConfig):
    project = storage_service.load_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    project.style = style
    project.exported_video_filename = None
    storage_service.save_project(project)
    return project

@router.post("/projects/{project_id}/export", response_model=Project)
def export_video(project_id: str):
    project = storage_service.load_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    if not project.video_filename:
        raise HTTPException(status_code=400, detail="No video file present in project")

    video_path = storage_service.get_video_file_path(project_id, project.video_filename)
    p_dir = storage_service.get_project_dir(project_id)
    output_path = p_dir / "exported_output.mp4"

    # Remove old export if exists
    if output_path.exists():
        output_path.unlink()

    success = ffmpeg_service.render_video_with_captions(
        video_path=video_path,
        captions=project.captions,
        style=project.style,
        output_mp4_path=output_path,
        video_w=project.video_width or 1920,
        video_h=project.video_height or 1080
    )

    if not success or not output_path.exists() or output_path.stat().st_size == 0:
        raise HTTPException(status_code=500, detail="Failed to render video with FFmpeg")

    project.exported_video_filename = "exported_output.mp4"
    storage_service.save_project(project)
    return project

@router.get("/projects/{project_id}/video-stream")
def get_video_stream(project_id: str):
    project = storage_service.load_project(project_id)
    if not project or not project.video_filename:
        raise HTTPException(status_code=404, detail="Video not found")

    path = storage_service.get_video_file_path(project_id, project.video_filename)
    if not path or not path.exists() or path.stat().st_size == 0:
        raise HTTPException(status_code=404, detail="File missing")
    return FileResponse(path, media_type="video/mp4")

@router.get("/projects/{project_id}/exported-stream")
def get_exported_stream(project_id: str):
    project = storage_service.load_project(project_id)
    if not project or not project.exported_video_filename:
        raise HTTPException(status_code=404, detail="Exported video not ready")

    path = storage_service.get_video_file_path(project_id, project.exported_video_filename)
    if not path or not path.exists() or path.stat().st_size == 0:
        raise HTTPException(status_code=404, detail="File missing or empty")
    return FileResponse(path, media_type="video/mp4", filename=f"{project.name}_urdu_captioned.mp4")
