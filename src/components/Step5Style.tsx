import React, { useState, useEffect, useRef } from 'react';
import { useProject } from '../context/ProjectContext';
import { StyleConfig, CaptionItem } from '../types';
import { Palette, ArrowRight, ArrowLeft, Type, Layout, Eye, Save } from 'lucide-react';
import { api } from '../api/client';

export const Step5Style: React.FC = () => {
  const { project, updateStyle, setCurrentStep } = useProject();
  const [style, setStyle] = useState<StyleConfig>({
    font_family: 'Noto Nastaliq Urdu',
    font_size: 32,
    primary_color: '#FFFFFF',
    outline_color: '#000000',
    outline_width: 2,
    bg_color: '#000000',
    bg_opacity: 0.6,
    position: 'bottom',
    vertical_margin: 40
  });

  const [currentTime, setCurrentTime] = useState<number>(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (project?.style) {
      setStyle(project.style);
    }
  }, [project?.style]);

  const handleChange = (field: keyof StyleConfig, value: any) => {
    const updated = { ...style, [field]: value };
    setStyle(updated);
    updateStyle(updated);
  };

  // Find active caption for video time
  const activeCaption = project?.captions?.find(
    (cap) => currentTime >= cap.start_time && currentTime <= cap.end_time
  );

  const getPositionStyles = (): React.CSSProperties => {
    const margin = `${style.vertical_margin}px`;
    if (style.position === 'top') {
      return { top: margin, bottom: 'auto', left: '50%', transform: 'translateX(-50%)' };
    }
    if (style.position === 'middle') {
      return { top: '50%', bottom: 'auto', left: '50%', transform: 'translate(-50%, -50%)' };
    }
    return { bottom: margin, top: 'auto', left: '50%', transform: 'translateX(-50%)' };
  };

  const hexToRgba = (hex: string, alpha: number) => {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const r = parseInt(c.substring(0, 2), 16) || 0;
    const g = parseInt(c.substring(2, 4), 16) || 0;
    const b = parseInt(c.substring(4, 6), 16) || 0;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  return (
    <div className="glass-panel" style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Palette size={24} color="var(--primary)" />
          Step 5: Customize Caption Styling & Position
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
          Adjust font, background box, stroke outline, position, and preview captions in real time.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 450px', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Left Column: Live Video Preview Overlay */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <Eye size={18} color="var(--accent-green)" />
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>Live Video Subtitle Preview</span>
          </div>

          <div style={{ position: 'relative', background: '#000', borderRadius: '0.75rem', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
            <video
              ref={videoRef}
              src={project ? api.getVideoStreamUrl(project.id) : undefined}
              controls
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              style={{ width: '100%', maxHeight: '420px', objectFit: 'contain', display: 'block' }}
            />

            {/* Subtitle Overlay Element */}
            {activeCaption && (
              <div
                className="urdu-text"
                style={{
                  position: 'absolute',
                  ...getPositionStyles(),
                  fontFamily: style.font_family === 'Noto Nastaliq Urdu' ? "'Noto Nastaliq Urdu', serif" : style.font_family === 'Amiri' ? "'Amiri', serif" : 'sans-serif',
                  fontSize: `${style.font_size * 0.75}px`,
                  color: style.primary_color,
                  WebkitTextStroke: style.outline_width > 0 ? `${style.outline_width}px ${style.outline_color}` : 'none',
                  backgroundColor: hexToRgba(style.bg_color, style.bg_opacity),
                  padding: '0.4rem 1.25rem',
                  borderRadius: '0.35rem',
                  maxWidth: '90%',
                  textAlign: 'center',
                  pointerEvents: 'none',
                  whiteSpace: 'pre-wrap',
                  lineHeight: '1.8',
                  boxShadow: style.bg_opacity > 0.1 ? '0 4px 12px rgba(0,0,0,0.5)' : 'none'
                }}
              >
                {activeCaption.text}
              </div>
            )}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem', textAlign: 'center' }}>
            {activeCaption ? `Showing Caption #${activeCaption.line_index}` : 'Play video or scrub timeline to view caption preview'}
          </div>
        </div>

        {/* Right Column: Style Options Panel */}
        <div style={{ background: 'var(--bg-input)', padding: '1.5rem', borderRadius: '0.75rem', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
              Font Family
            </label>
            <select
              value={style.font_family}
              onChange={(e) => handleChange('font_family', e.target.value)}
              style={{
                width: '100%',
                background: 'var(--bg-card)',
                color: 'var(--text-main)',
                border: '1px solid var(--border-color)',
                borderRadius: '0.35rem',
                padding: '0.5rem 0.75rem',
                fontSize: '0.95rem'
              }}
            >
              <option value="Noto Nastaliq Urdu">Noto Nastaliq Urdu (Recommended)</option>
              <option value="Amiri">Amiri (Naskh / Classical)</option>
              <option value="Outfit">Outfit / Sans Serif</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                Font Size ({style.font_size}px)
              </label>
              <input
                type="range"
                min="18"
                max="60"
                value={style.font_size}
                onChange={(e) => handleChange('font_size', parseInt(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                Position
              </label>
              <select
                value={style.position}
                onChange={(e) => handleChange('position', e.target.value)}
                style={{
                  width: '100%',
                  background: 'var(--bg-card)',
                  color: 'var(--text-main)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '0.35rem',
                  padding: '0.45rem 0.5rem',
                  fontSize: '0.85rem'
                }}
              >
                <option value="bottom">Bottom</option>
                <option value="middle">Middle</option>
                <option value="top">Top</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                Text Color
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="color"
                  value={style.primary_color}
                  onChange={(e) => handleChange('primary_color', e.target.value)}
                  style={{ border: 'none', width: '2.5rem', height: '2rem', borderRadius: '0.25rem', cursor: 'pointer', background: 'transparent' }}
                />
                <span style={{ fontSize: '0.85rem', fontFamily: 'monospace' }}>{style.primary_color}</span>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                Outline Stroke Width ({style.outline_width}px)
              </label>
              <input
                type="range"
                min="0"
                max="6"
                value={style.outline_width}
                onChange={(e) => handleChange('outline_width', parseInt(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                Box Background Color
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="color"
                  value={style.bg_color}
                  onChange={(e) => handleChange('bg_color', e.target.value)}
                  style={{ border: 'none', width: '2.5rem', height: '2rem', borderRadius: '0.25rem', cursor: 'pointer', background: 'transparent' }}
                />
                <span style={{ fontSize: '0.85rem', fontFamily: 'monospace' }}>{style.bg_color}</span>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>
                Box Opacity ({Math.round(style.bg_opacity * 100)}%)
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={style.bg_opacity}
                onChange={(e) => handleChange('bg_opacity', parseFloat(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button className="btn btn-secondary" onClick={() => setCurrentStep(4)}>
          <ArrowLeft size={16} />
          Back to Edit
        </button>

        <button className="btn btn-primary" onClick={async () => {
          await updateStyle(style);
          setCurrentStep(6);
        }}>
          Proceed to Export (Step 6)
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};
