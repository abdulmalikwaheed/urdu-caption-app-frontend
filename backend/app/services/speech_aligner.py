from abc import ABC, abstractmethod
from typing import List
from pathlib import Path
from app.models.project import CaptionItem

class SpeechAlignerInterface(ABC):
    """
    Abstract interface for Arabic Speech to Urdu Line Alignment AI Services.
    Components can extend this interface to integrate Whisper, Wav2Vec2 CTC alignment, or Gemini Audio API.
    """

    @abstractmethod
    async def align_speech(self, video_path: Path, raw_urdu_text: str, video_duration: float) -> List[CaptionItem]:
        """
        Analyze spoken Arabic audio in video_path and align each line of raw_urdu_text to precise timestamps.
        
        Requirements:
        1. Must preserve exact user translation lines.
        2. Must return structured list of CaptionItem objects.
        """
        pass

class ModularSpeechAligner(SpeechAlignerInterface):
    """
    Pluggable AI alignment module.
    
    This service is structured specifically for plugging in AI providers in subsequent steps.
    """
    def __init__(self, provider_name: str = "Configurable AI Aligner"):
        self.provider_name = provider_name

    async def align_speech(self, video_path: Path, raw_urdu_text: str, video_duration: float) -> List[CaptionItem]:
        lines = [line.strip() for line in raw_urdu_text.splitlines() if line.strip()]
        
        if not lines:
            return []

        # Draft distribution algorithm used as fallback until AI engine is attached in next step
        total_dur = video_duration if video_duration > 0 else (len(lines) * 3.0)
        time_per_line = total_dur / len(lines)
        
        captions: List[CaptionItem] = []
        for idx, text in enumerate(lines):
            start = round(idx * time_per_line, 2)
            end = round(min((idx + 1) * time_per_line, total_dur), 2)
            dur = round(end - start, 2)
            
            captions.append(CaptionItem(
                id=f"cap_{idx+1}",
                line_index=idx + 1,
                text=text,
                start_time=start,
                end_time=end,
                duration=dur
            ))

        return captions

speech_aligner_service = ModularSpeechAligner()
