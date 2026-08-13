import React from 'react';
import { useProject } from '../context/ProjectContext';
import { Sparkles, ArrowRight, ArrowLeft, Cpu, CheckCircle, RefreshCw } from 'lucide-react';

export const Step3Analysis: React.FC = () => {
  const { project, syncCaptions, isLoading, setCurrentStep } = useProject();

  const handleStartSync = async () => {
    await syncCaptions();
  };

  const isCompleted = project?.sync_status?.status === 'completed' || (project?.captions && project.captions.length > 0);
  const rawLines = project?.raw_translation ? project.raw_translation.split('\n').filter(l => l.trim()).length : 0;

  return (
    <div className="glass-panel" style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Sparkles size={24} color="var(--primary)" />
          Step 3: AI Speech Analysis & Alignment
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
          Listen to the spoken Arabic audio and automatically determine start & end timestamps for each Urdu line.
        </p>
      </div>

      <div style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)', borderRadius: '0.75rem', padding: '1.5rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <Cpu size={20} color="var(--accent-green)" />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Speech Aligner Module</h3>
          <span style={{ fontSize: '0.75rem', background: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent-green)', padding: '0.2rem 0.6rem', borderRadius: '0.25rem', fontWeight: 600 }}>
            SpeechAlignerInterface
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Target Video</div>
            <div style={{ fontWeight: 600, marginTop: '0.2rem' }}>{project?.video_original_name || project?.video_filename || 'Not uploaded'}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--primary)', marginTop: '0.2rem' }}>
              Duration: {project?.video_duration ? `${project.video_duration.toFixed(1)} seconds` : 'N/A'}
            </div>
          </div>

          <div style={{ background: 'var(--bg-card)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Urdu Translation Input</div>
            <div style={{ fontWeight: 600, marginTop: '0.2rem' }}>{rawLines} Caption Lines</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--accent-green)', marginTop: '0.2rem' }}>
              Exact line structure preserved
            </div>
          </div>
        </div>

        {isLoading && (
          <div style={{ marginBottom: '1.5rem', textAlign: 'center', padding: '1rem' }}>
            <RefreshCw size={28} className="spin" color="var(--primary)" style={{ margin: '0 auto 0.5rem', display: 'block', animation: 'spin 1.5s linear infinite' }} />
            <div style={{ fontWeight: 600, color: 'var(--primary)' }}>Analyzing Arabic audio track...</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              {project?.sync_status?.message || 'Processing alignment timestamps'}
            </div>
          </div>
        )}

        {isCompleted && !isLoading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '1rem', borderRadius: '0.5rem' }}>
            <CheckCircle size={24} color="var(--accent-green)" />
            <div>
              <div style={{ fontWeight: 600, color: 'var(--accent-green)' }}>Synchronization Ready</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Generated timestamps for {project?.captions?.length || 0} caption lines. Proceed to fine-tune in Step 4.
              </div>
            </div>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button
          className="btn btn-secondary"
          onClick={() => setCurrentStep(2)}
        >
          <ArrowLeft size={16} />
          Back to Translation
        </button>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            className="btn btn-primary"
            onClick={handleStartSync}
            disabled={isLoading}
          >
            <Sparkles size={16} />
            {isCompleted ? 'Re-Analyze & Sync Captions' : 'Analyze & Sync Captions'}
          </button>

          {isCompleted && (
            <button
              className="btn btn-success"
              onClick={() => setCurrentStep(4)}
            >
              Proceed to Edit (Step 4)
              <ArrowRight size={16} />
            </button>
          )}
        </div>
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
