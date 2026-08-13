import React, { useState, useEffect, useRef } from 'react';
import { useProject } from '../context/ProjectContext';
import { CaptionItem } from '../types';
import { Edit3, ArrowRight, ArrowLeft, Plus, Trash2, Play, Save } from 'lucide-react';
import { api } from '../api/client';

export const Step4Edit: React.FC = () => {
  const { project, updateCaptions, setCurrentStep } = useProject();
  const [captions, setCaptions] = useState<CaptionItem[]>([]);
  const [hasChanges, setHasChanges] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (project?.captions) {
      setCaptions(project.captions);
    }
  }, [project?.captions]);

  const handleFieldChange = (index: number, field: keyof CaptionItem, value: any) => {
    const next = [...captions];
    const item = { ...next[index], [field]: value };

    if (field === 'start_time' || field === 'end_time') {
      const numVal = parseFloat(value) || 0;
      item[field] = numVal;
      item.duration = Math.max(0, roundTime(item.end_time - item.start_time));
    }

    next[index] = item;
    setCaptions(next);
    setHasChanges(true);
  };

  const roundTime = (num: number) => Math.round(num * 100) / 100;

  const handleAddCaption = () => {
    const lastCap = captions[captions.length - 1];
    const startTime = lastCap ? lastCap.end_time : 0;
    const endTime = startTime + 3.0;

    const newCap: CaptionItem = {
      id: `cap_${Date.now()}`,
      line_index: captions.length + 1,
      text: 'نئی سطر کا متن درج کریں',
      start_time: roundTime(startTime),
      end_time: roundTime(endTime),
      duration: 3.0
    };

    const next = [...captions, newCap];
    setCaptions(next);
    setHasChanges(true);
  };

  const handleRemoveCaption = (index: number) => {
    const next = captions.filter((_, idx) => idx !== index).map((cap, idx) => ({
      ...cap,
      line_index: idx + 1
    }));
    setCaptions(next);
    setHasChanges(true);
  };

  const handleSave = async () => {
    await updateCaptions(captions);
    setHasChanges(false);
  };

  const handleSeekTo = (timeSec: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = timeSec;
      videoRef.current.play().catch(() => {});
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Edit3 size={24} color="var(--primary)" />
            Step 4: Edit Caption Timestamps & Text
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Manually edit text, start times, end times, or add/remove caption lines. Click play to test timestamps.
          </p>
        </div>

        {hasChanges && (
          <button className="btn btn-success" onClick={handleSave}>
            <Save size={16} />
            Save Changes
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '400px 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Left column: Video preview player */}
        <div style={{ position: 'sticky', top: '1rem' }}>
          <div style={{ background: '#000', borderRadius: '0.75rem', overflow: 'hidden', border: '1px solid var(--border-color)', marginBottom: '1rem' }}>
            <video
              ref={videoRef}
              src={project ? api.getVideoStreamUrl(project.id) : undefined}
              controls
              style={{ width: '100%', maxHeight: '300px', objectFit: 'contain', display: 'block' }}
            />
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', background: 'var(--bg-input)', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
            💡 <strong>Tip:</strong> Click the Play icon on any caption row to jump the video directly to that timestamp!
          </div>
        </div>

        {/* Right column: Captions table */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Total Captions: {captions.length}
            </span>
            <button className="btn btn-secondary" onClick={handleAddCaption} style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
              <Plus size={14} />
              Add Caption Line
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '500px', overflowY: 'auto', paddingRight: '0.5rem' }}>
            {captions.map((item, index) => (
              <div
                key={item.id || index}
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '0.5rem',
                  padding: '1rem',
                  display: 'grid',
                  gridTemplateColumns: '40px 1fr 100px 100px 70px 40px 40px',
                  gap: '0.75rem',
                  alignItems: 'center'
                }}
              >
                <div style={{ fontWeight: 700, color: 'var(--primary)', textAlign: 'center', fontSize: '0.9rem' }}>
                  #{item.line_index}
                </div>

                <input
                  type="text"
                  value={item.text}
                  onChange={(e) => handleFieldChange(index, 'text', e.target.value)}
                  className="urdu-text"
                  style={{
                    background: 'var(--bg-card)',
                    color: 'var(--text-main)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '0.35rem',
                    padding: '0.4rem 0.75rem',
                    fontSize: '1.1rem',
                    outline: 'none'
                  }}
                />

                <div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '2px' }}>Start (s)</div>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={item.start_time}
                    onChange={(e) => handleFieldChange(index, 'start_time', e.target.value)}
                    style={{
                      width: '100%',
                      background: 'var(--bg-card)',
                      color: 'var(--text-main)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '0.35rem',
                      padding: '0.35rem 0.5rem',
                      fontSize: '0.85rem'
                    }}
                  />
                </div>

                <div>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '2px' }}>End (s)</div>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={item.end_time}
                    onChange={(e) => handleFieldChange(index, 'end_time', e.target.value)}
                    style={{
                      width: '100%',
                      background: 'var(--bg-card)',
                      color: 'var(--text-main)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '0.35rem',
                      padding: '0.35rem 0.5rem',
                      fontSize: '0.85rem'
                    }}
                  />
                </div>

                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '2px' }}>Duration</div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-green)' }}>
                    {item.duration}s
                  </span>
                </div>

                <button
                  onClick={() => handleSeekTo(item.start_time)}
                  title="Jump video to start time"
                  style={{
                    background: 'rgba(99, 102, 241, 0.2)',
                    border: '1px solid var(--primary)',
                    borderRadius: '0.35rem',
                    color: 'var(--primary)',
                    cursor: 'pointer',
                    padding: '0.4rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Play size={14} />
                </button>

                <button
                  onClick={() => handleRemoveCaption(index)}
                  title="Delete line"
                  style={{
                    background: 'rgba(239, 68, 68, 0.15)',
                    border: '1px solid #ef4444',
                    borderRadius: '0.35rem',
                    color: '#ef4444',
                    cursor: 'pointer',
                    padding: '0.4rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button className="btn btn-secondary" onClick={() => setCurrentStep(3)}>
          <ArrowLeft size={16} />
          Back to Analysis
        </button>

        <button
          className="btn btn-primary"
          onClick={async () => {
            if (hasChanges) await handleSave();
            setCurrentStep(5);
          }}
        >
          Proceed to Styling (Step 5)
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};
