import React, { useState } from 'react';
import { useProject } from '../context/ProjectContext';
import { Download, Film, RefreshCw, CheckCircle, ArrowLeft } from 'lucide-react';
import { api } from '../api/client';

export const Step6Export: React.FC = () => {
  const { project, exportVideo, isLoading, setCurrentStep } = useProject();
  const [exportTimestamp, setExportTimestamp] = useState<number>(Date.now());

  const handleStartExport = async () => {
    await exportVideo();
    setExportTimestamp(Date.now());
  };

  const isExported = Boolean(project?.exported_video_filename);

  return (
    <div className="glass-panel" style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Download size={24} color="var(--primary)" />
          Step 6: Render & Export Captioned Video
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
          Burn your styled Urdu captions into the video using local FFmpeg and download your finalized MP4 file.
        </p>
      </div>

      <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '0.75rem', padding: '1.5rem', marginBottom: '1.5rem' }}>
        {!isExported && !isLoading && (
          <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
            <div style={{ background: 'rgba(99, 102, 241, 0.1)', width: '4rem', height: '4rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              <Film size={32} color="var(--primary)" />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '0.5rem' }}>
              Ready to Render Final Video
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', maxWidth: '500px', margin: '0 auto 1.5rem' }}>
              Click below to trigger local FFmpeg encoding. Your styled Urdu captions will be burnt permanently into the video file.
            </p>
            <button className="btn btn-primary" onClick={handleStartExport} style={{ padding: '0.8rem 2rem', fontSize: '1rem' }}>
              <Film size={18} />
              Render Final MP4 Video
            </button>
          </div>
        )}

        {isLoading && (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <RefreshCw size={36} color="var(--primary)" style={{ margin: '0 auto 1rem', display: 'block', animation: 'spin 1.5s linear infinite' }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--primary)', marginBottom: '0.5rem' }}>
              FFmpeg Video Rendering in Progress...
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Burning Urdu captions and encoding audio/video streams. Please wait...
            </p>
          </div>
        )}

        {isExported && !isLoading && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem' }}>
              <CheckCircle size={24} color="var(--accent-green)" />
              <div>
                <div style={{ fontWeight: 600, color: 'var(--accent-green)' }}>Rendering Complete!</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Your finalized Urdu-captioned video is ready for local preview and download.
                </div>
              </div>
            </div>

            <div style={{ background: '#000', borderRadius: '0.75rem', overflow: 'hidden', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
              <video
                key={exportTimestamp}
                src={project ? `${api.getExportedStreamUrl(project.id)}?t=${exportTimestamp}` : undefined}
                controls
                style={{ width: '100%', maxHeight: '450px', objectFit: 'contain', display: 'block' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
              <a
                href={project ? `${api.getExportedStreamUrl(project.id)}?t=${exportTimestamp}` : '#'}
                download={`${project?.name || 'urdu_caption_video'}.mp4`}
                className="btn btn-success"
                style={{ padding: '0.8rem 2rem', fontSize: '1rem', textDecoration: 'none' }}
              >
                <Download size={18} />
                Download Final MP4 Video
              </a>

              <button className="btn btn-secondary" onClick={handleStartExport}>
                <RefreshCw size={16} />
                Re-Render Video
              </button>
            </div>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
        <button className="btn btn-secondary" onClick={() => setCurrentStep(5)}>
          <ArrowLeft size={16} />
          Back to Style
        </button>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
