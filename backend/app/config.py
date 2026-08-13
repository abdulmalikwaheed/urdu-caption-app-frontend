import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
PROJECTS_DIR = BASE_DIR / "data" / "projects"
PROJECTS_DIR.mkdir(parents=True, exist_ok=True)

TEMP_DIR = BASE_DIR / "data" / "temp"
TEMP_DIR.mkdir(parents=True, exist_ok=True)

# Binaries path detection
BIN_DIR = Path("/home/amw/.gemini/antigravity/scratch/bin/bin")
BIN_DIR_ALT = Path("/home/amw/.gemini/antigravity/scratch/bin")

def resolve_bin(name: str) -> str:
    if (BIN_DIR / name).exists():
        return str(BIN_DIR / name)
    if (BIN_DIR_ALT / name).exists():
        return str(BIN_DIR_ALT / name)
    return name

FFMPEG_PATH = resolve_bin("ffmpeg")
FFPROBE_PATH = resolve_bin("ffprobe")

