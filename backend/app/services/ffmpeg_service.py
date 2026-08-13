import json
import os
import subprocess
from pathlib import Path
from typing import Dict, List, Tuple
from app.config import FFMPEG_PATH, FFPROBE_PATH
from app.models.project import CaptionItem, StyleConfig

def hex_to_ass_color(hex_str: str, alpha: float = 1.0) -> str:
    """Convert hex color #RRGGBB and alpha (0.0 to 1.0) to ASS format &HAABBGGRR"""
    hex_str = hex_str.lstrip('#')
    if len(hex_str) == 3:
        hex_str = "".join([c*2 for c in hex_str])
    if len(hex_str) != 6:
        r, g, b = 255, 255, 255
    else:
        r = int(hex_str[0:2], 16)
        g = int(hex_str[2:4], 16)
        b = int(hex_str[4:6], 16)
    
    # ASS alpha: 00 = opaque, FF = transparent
    inv_alpha = max(0, min(255, int((1.0 - alpha) * 255)))
    return f"&H{inv_alpha:02X}{b:02X}{g:02X}{r:02X}"

def format_ass_time(seconds: float) -> str:
    """Format seconds into H:MM:SS.cs (centiseconds)"""
    h = int(seconds // 3600)
    m = int((seconds % 3600) // 60)
    s = int(seconds % 60)
    cs = int((seconds - int(seconds)) * 100)
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"

class FFmpegService:
    def __init__(self, ffmpeg_bin: str = FFMPEG_PATH, ffprobe_bin: str = FFPROBE_PATH):
        self.ffmpeg_bin = ffmpeg_bin
        self.ffprobe_bin = ffprobe_bin

    def get_font_dir(self) -> str:
        """Find local system font directory containing Urdu / Arabic fonts"""
        candidates = [
            "/usr/share/fonts/truetype/noto",
            "/usr/share/fonts/noto",
            "/usr/share/fonts/truetype",
            "/usr/share/fonts"
        ]
        for candidate in candidates:
            if os.path.exists(candidate):
                return candidate
        return "/usr/share/fonts"

    def probe_video(self, video_path: Path) -> Dict:
        """Run ffprobe to get video duration, resolution, fps"""
        cmd = [
            self.ffprobe_bin,
            "-v", "quiet",
            "-print_format", "json",
            "-show_format",
            "-show_streams",
            str(video_path)
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, check=True)
        data = json.loads(res.stdout)
        
        duration = float(data.get("format", {}).get("duration", 0.0))
        width, height = 1920, 1080
        for stream in data.get("streams", []):
            if stream.get("codec_type") == "video":
                width = int(stream.get("width", 1920))
                height = int(stream.get("height", 1080))
                break
        
        return {
            "duration": duration,
            "width": width,
            "height": height
        }

    def generate_ass_subtitle_file(self, captions: List[CaptionItem], style: StyleConfig, output_ass_path: Path, video_w: int = 1920, video_h: int = 1080):
        """Generate ASS subtitle file with user's style options and font fallbacks"""
        alignment = 2  # Bottom Center default
        if style.position == "top":
            alignment = 8
        elif style.position in ["middle", "center"]:
            alignment = 5

        primary_col = hex_to_ass_color(style.primary_color, 1.0)
        outline_col = hex_to_ass_color(style.outline_color, 1.0)
        bg_col = hex_to_ass_color(style.bg_color, style.bg_opacity)

        border_style = 3 if style.bg_opacity > 0.05 else 1

        # Font fallback list to ensure glyphs are found by libass
        primary_font = style.font_family or "Noto Nastaliq Urdu"
        font_family_str = f"{primary_font}, Noto Nastaliq Urdu, Noto Naskh Arabic, Noto Sans Arabic, Arial"

        ass_content = [
            "[Script Info]",
            "ScriptType: v4.00+",
            f"PlayResX: {video_w}",
            f"PlayResY: {video_h}",
            "",
            "[V4+ Styles]",
            "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
            f"Style: Default,{font_family_str},{style.font_size},{primary_col},&H00000000,{outline_col},{bg_col},0,0,0,0,100,100,0,0,{border_style},{style.outline_width},0,{alignment},20,20,{style.vertical_margin},0",
            "",
            "[Events]",
            "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"
        ]

        for cap in captions:
            if not cap.text.strip():
                continue
            start_str = format_ass_time(cap.start_time)
            end_str = format_ass_time(cap.end_time)
            escaped_text = cap.text.replace("\n", "\\N")
            ass_content.append(f"Dialogue: 0,{start_str},{end_str},Default,,0,0,0,,{escaped_text}")

        # Write with UTF-8 BOM encoding for libass UTF-8 compatibility
        with open(output_ass_path, "w", encoding="utf-8-sig") as f:
            f.write("\n".join(ass_content))

    def render_video_with_captions(self, video_path: Path, captions: List[CaptionItem], style: StyleConfig, output_mp4_path: Path, video_w: int = 1920, video_h: int = 1080) -> bool:
        """Render final MP4 using FFmpeg subtitle filter with fontsdir parameter"""
        ass_path = output_mp4_path.parent / "subtitles.ass"
        self.generate_ass_subtitle_file(captions, style, ass_path, video_w, video_h)

        ass_path_str = str(ass_path).replace("\\", "/").replace(":", "\\:")
        font_dir = self.get_font_dir()

        filter_expr = f"subtitles='{ass_path_str}':fontsdir='{font_dir}'"

        cmd = [
            self.ffmpeg_bin,
            "-y",
            "-i", str(video_path),
            "-vf", filter_expr,
            "-c:v", "libx264",
            "-preset", "fast",
            "-crf", "22",
            "-c:a", "aac",
            "-b:a", "192k",
            str(output_mp4_path)
        ]

        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            print("FFmpeg error:", res.stderr)
            return False
        return True

ffmpeg_service = FFmpegService()
