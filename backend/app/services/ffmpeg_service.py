import json
import os
import subprocess
from pathlib import Path
from typing import Dict, List

from app.config import FFMPEG_PATH, FFPROBE_PATH
from app.models.project import CaptionItem, StyleConfig


def hex_to_ass_color(hex_str: str, alpha: float = 1.0) -> str:
    value = hex_str.lstrip("#")
    if len(value) == 3:
        value = "".join(c * 2 for c in value)

    try:
        r = int(value[0:2], 16)
        g = int(value[2:4], 16)
        b = int(value[4:6], 16)
    except (ValueError, IndexError):
        r, g, b = 255, 255, 255

    alpha_byte = max(0, min(255, round((1.0 - alpha) * 255)))
    return f"&H{alpha_byte:02X}{b:02X}{g:02X}{r:02X}"


def format_ass_time(seconds: float) -> str:
    total_cs = max(0, round(float(seconds) * 100))
    h, rem = divmod(total_cs, 360000)
    m, rem = divmod(rem, 6000)
    s, cs = divmod(rem, 100)
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


class FFmpegService:
    def __init__(
        self,
        ffmpeg_bin: str = FFMPEG_PATH,
        ffprobe_bin: str = FFPROBE_PATH,
    ):
        self.ffmpeg_bin = ffmpeg_bin
        self.ffprobe_bin = ffprobe_bin

    def get_font_dir(self) -> str:
        candidates = [
            "/usr/share/fonts/truetype/noto",
            "/usr/share/fonts/noto",
            "/usr/share/fonts/truetype",
            "/usr/share/fonts",
        ]

        for candidate in candidates:
            if os.path.isdir(candidate):
                return candidate

        return "/usr/share/fonts"

    def probe_video(self, video_path: Path) -> Dict:
        cmd = [
            self.ffprobe_bin,
            "-v",
            "quiet",
            "-print_format",
            "json",
            "-show_format",
            "-show_streams",
            str(video_path),
        ]

        res = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            check=True,
        )

        data = json.loads(res.stdout)

        duration = float(
            data.get("format", {}).get("duration", 0.0)
        )

        width, height = 1920, 1080

        for stream in data.get("streams", []):
            if stream.get("codec_type") == "video":
                width = int(stream.get("width", width))
                height = int(stream.get("height", height))
                break

        return {
            "duration": duration,
            "width": width,
            "height": height,
        }

    def generate_ass_subtitle_file(
        self,
        captions: List[CaptionItem],
        style: StyleConfig,
        output_ass_path: Path,
        video_w: int = 1920,
        video_h: int = 1080,
    ):
        alignment = 2

        if style.position == "top":
            alignment = 8
        elif style.position in ("middle", "center"):
            alignment = 5

        primary_col = hex_to_ass_color(
            style.primary_color,
            1.0,
        )

        outline_col = hex_to_ass_color(
            style.outline_color,
            1.0,
        )

        bg_col = hex_to_ass_color(
            style.bg_color,
            style.bg_opacity,
        )

        border_style = (
            3 if style.bg_opacity > 0.05 else 1
        )

        # IMPORTANT:
        # Fontname is ONE ASS field.
        # The old code inserted comma-separated fallback
        # fonts here, which corrupted the ASS style fields.
        primary_font = (
            style.font_family or "Noto Nastaliq Urdu"
        ).strip()

        if "," in primary_font:
            primary_font = "Noto Nastaliq Urdu"

        ass_content = [
            "[Script Info]",
            "ScriptType: v4.00+",
            f"PlayResX: {video_w}",
            f"PlayResY: {video_h}",
            "WrapStyle: 0",
            "ScaledBorderAndShadow: yes",
            "",
            "[V4+ Styles]",
            (
                "Format: Name, Fontname, Fontsize, "
                "PrimaryColour, SecondaryColour, "
                "OutlineColour, BackColour, Bold, Italic, "
                "Underline, StrikeOut, ScaleX, ScaleY, "
                "Spacing, Angle, BorderStyle, Outline, Shadow, "
                "Alignment, MarginL, MarginR, MarginV, Encoding"
            ),
            (
                f"Style: Default,{primary_font},"
                f"{int(style.font_size)},"
                f"{primary_col},"
                f"&H00000000,"
                f"{outline_col},"
                f"{bg_col},"
                f"0,0,0,0,100,100,0,0,"
                f"{border_style},"
                f"{int(style.outline_width)},"
                f"0,"
                f"{alignment},"
                f"20,20,"
                f"{int(style.vertical_margin)},"
                f"1"
            ),
            "",
            "[Events]",
            (
                "Format: Layer, Start, End, Style, Name, "
                "MarginL, MarginR, MarginV, Effect, Text"
            ),
        ]

        valid_caption_count = 0

        for cap in captions:
            text = cap.text.strip()

            if not text:
                continue

            start = max(0.0, float(cap.start_time))
            end = max(start, float(cap.end_time))

            if end <= start:
                continue

            escaped = (
                cap.text
                .replace("\\", "\\\\")
                .replace("\n", "\\N")
            )

            ass_content.append(
                "Dialogue: 0,"
                f"{format_ass_time(start)},"
                f"{format_ass_time(end)},"
                "Default,,0,0,0,,"
                f"{escaped}"
            )

            valid_caption_count += 1

        if valid_caption_count == 0:
            raise ValueError(
                "No valid captions with positive time ranges "
                "were supplied for export"
            )

        output_ass_path.parent.mkdir(
            parents=True,
            exist_ok=True,
        )

        output_ass_path.write_text(
            "\n".join(ass_content) + "\n",
            encoding="utf-8-sig",
        )

    def render_video_with_captions(
        self,
        video_path: Path,
        captions: List[CaptionItem],
        style: StyleConfig,
        output_mp4_path: Path,
        video_w: int = 1920,
        video_h: int = 1080,
    ) -> bool:

        ass_path = (
            output_mp4_path.parent / "subtitles.ass"
        )

        self.generate_ass_subtitle_file(
            captions,
            style,
            ass_path,
            video_w,
            video_h,
        )

        ass_path_str = (
            str(ass_path)
            .replace("\\", "/")
            .replace(":", "\\:")
        )

        font_dir = (
            self.get_font_dir()
            .replace("\\", "/")
            .replace(":", "\\:")
        )

        # Use filename= explicitly. This avoids ambiguity in
        # FFmpeg's subtitles filter when paths contain special
        # characters.
        filter_expr = (
            f"subtitles=filename='{ass_path_str}'"
            f":fontsdir='{font_dir}'"
        )

        cmd = [
            self.ffmpeg_bin,
            "-hide_banner",
            "-y",
            "-i",
            str(video_path),
            "-vf",
            filter_expr,
            "-map",
            "0:v:0",
            "-map",
            "0:a?",
            "-c:v",
            "libx264",
            "-preset",
            "fast",
            "-crf",
            "22",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-movflags",
            "+faststart",
            str(output_mp4_path),
        ]

        try:
            res = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
            )
        except OSError as exc:
            print(
                f"FFmpeg could not be started: {exc}"
            )
            return False

        if res.returncode != 0:
            print(
                "FFmpeg error:\n",
                res.stderr,
            )
            return False

        return (
            output_mp4_path.exists()
            and output_mp4_path.stat().st_size > 0
        )


ffmpeg_service = FFmpegService()
