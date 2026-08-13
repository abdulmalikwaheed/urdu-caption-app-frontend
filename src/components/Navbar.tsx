import React from 'react';
import { Video, Sparkles, Folder } from 'lucide-react';
import { useProject } from '../context/ProjectContext';

export const Navbar: React.FC = () => {
  const { project } = useProject();

  return (
    <header className="glass-panel" style={{ borderRadius: 0, borderTop: 0, borderLeft: 0, borderRight: 0, padding: '1rem 2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ background: 'linear-gradient(135deg, #6366F1, #10B981)', padding: '0.6rem', borderRadius: '0.5rem', display: 'flex' }}>
            <Video size={24} color="#ffffff" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.02em', background: 'linear-gradient(90deg, #FFFFFF, #9CA3AF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Urdu Subtitle Studio
            </h1>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Localhost Arabic Speech to Urdu Video Captioneer
            </p>
          </div>
        </div>

        {project && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--bg-input)', padding: '0.4rem 1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)', fontSize: '0.85rem' }}>
            <Folder size={16} color="var(--primary)" />
            <span style={{ color: 'var(--text-muted)' }}>Project:</span>
            <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{project.name}</span>
            <span style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem', borderRadius: '0.25rem', background: 'rgba(99, 102, 241, 0.2)', color: 'var(--primary)', fontWeight: 600 }}>
              Local JSON
            </span>
          </div>
        )}
      </div>
    </header>
  );
};
