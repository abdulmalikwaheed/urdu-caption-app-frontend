export interface CaptionItem {
  id: string;
  line_index: number;
  text: string;
  start_time: number;
  end_time: number;
  duration: number;
}

export interface StyleConfig {
  font_family: string;
  font_size: number;
  primary_color: string;
  outline_color: string;
  outline_width: number;
  bg_color: string;
  bg_opacity: number;
  position: 'bottom' | 'top' | 'middle';
  vertical_margin: number;
}

export interface ProjectSyncStatus {
  status: 'idle' | 'processing' | 'completed' | 'failed';
  progress: number;
  message: string;
}

export interface Project {
  id: string;
  name: string;
  created_at: number;
  updated_at: number;
  video_filename?: string | null;
  video_original_name?: string | null;
  video_duration?: number | null;
  video_width?: number | null;
  video_height?: number | null;
  raw_translation: string;
  captions: CaptionItem[];
  style: StyleConfig;
  sync_status: ProjectSyncStatus;
  exported_video_filename?: string | null;
}

export type WorkflowStep = 1 | 2 | 3 | 4 | 5 | 6;
