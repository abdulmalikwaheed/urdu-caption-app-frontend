import React, { useRef } from 'react';
import { useProject } from '../context/ProjectContext';
import { Upload, Video, Trash2, ArrowRight, Clock, Film } from 'lucide-react';
import { api } from '../api/client';

export const Step1Video: React.FC = () => {
  const { project, uploadVideo, isLoading, setCurrentStep } = useProject();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      uploadVideo(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      uploadVideo(e.dataTransfer.files[0]);
    }
  };

  const formatDuration = (secs?: number | null) => {
    if (!secs) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="glass-panel" style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Video size={24} color="var(--primary)" />
          Step 1: Upload Spoken Arabic Video
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
          Select or drag & drop the Arabic source video file from your computer.
        </p>
      </div>

      {!project?.video_filename ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: '2px dashed var(--border-color)',
            borderRadius: '0.75rem',
            padding: '4rem 2rem',
            textAlign: 'center',
            background: 'var(--bg-input)',
            cursor: 'pointer',
            transition: 'border-color 0.2s ease'
          }}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="video/*"
            style={{ display: 'none' }}
          />
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', width: '4rem', height: '4rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <Upload size={32} color="var(--primary)" />
          </div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem' }}>
            {isLoading ? 'Processing Video...' : 'Click to Upload or Drag & Drop Video'}
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Supports MP4, MOV, AVI, MKV formats
          </p>
        </div>
      ) : (
        <div>
          <div style={{ position: 'relative', background: '#000', borderRadius: '0.75rem', overflow: 'hidden', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
            <video
              src={api.getVideoStreamUrl(project.id)}
              controls
              style={{ width: '100%', maxHeight: '480px', objectFit: 'contain', display: 'block' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', background: 'var(--bg-input)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Film size={18} color="var(--primary)" />
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Filename</div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {project.video_original_name || project.video_filename}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={18} color="var(--accent-green)" />
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Duration</div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                  {formatDuration(project.video_duration)} ({project.video_duration?.toFixed(1)}s)
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Video size={18} color="#f59e0b" />
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Resolution</div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                  {project.video_width || 1920} x {project.video_height || 1080}
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="video/*"
              style={{ display: 'none' }}
            />
            <button
              className="btn btn-secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={16} />
              Replace Video
            </button>

            <button
              className="btn btn-primary"
              onClick={() => setCurrentStep(2)}
            >
              Proceed to Translation (Step 2)
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
