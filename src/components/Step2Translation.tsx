import React, { useState, useEffect } from 'react';
import { useProject } from '../context/ProjectContext';
import { FileText, ArrowRight, ArrowLeft, Info, AlignRight } from 'lucide-react';

export const Step2Translation: React.FC = () => {
  const { project, saveTranslation, isLoading, setCurrentStep } = useProject();
  const [text, setText] = useState<string>('');

  useEffect(() => {
    if (project?.raw_translation) {
      setText(project.raw_translation);
    }
  }, [project?.raw_translation]);

  const handleSaveAndProceed = async () => {
    await saveTranslation(text);
    setCurrentStep(3);
  };

  const linesCount = text.split('\n').filter((l) => l.trim().length > 0).length;
  const wordsCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="glass-panel" style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <FileText size={24} color="var(--primary)" />
          Step 2: Enter Line-by-Line Urdu Translation
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
          Paste or write your Urdu translation. Each new line will be treated as an individual video caption.
        </p>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.3)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem' }}>
        <Info size={20} color="var(--primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div style={{ fontSize: '0.85rem', lineHeight: '1.5' }}>
          <strong>Format Rule:</strong> Each separate line in this box corresponds to 1 caption line.
          Line breaks are preserved exactly as typed without modification.
        </div>
      </div>

      <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <AlignRight size={16} />
            Urdu Text Input (RTL Unicode)
          </label>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <span style={{ fontWeight: 600, color: 'var(--accent-green)' }}>{linesCount}</span> caption lines | <span style={{ fontWeight: 600, color: 'var(--primary)' }}>{wordsCount}</span> words
          </div>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="یہاں اپنی اردو کا ترجمہ سطر بہ سطر درج کریں..."
          rows={12}
          className="urdu-text"
          style={{
            width: '100%',
            background: 'var(--bg-input)',
            color: 'var(--text-main)',
            border: '1px solid var(--border-color)',
            borderRadius: '0.5rem',
            padding: '1.25rem',
            fontSize: '1.3rem',
            resize: 'vertical',
            outline: 'none'
          }}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button
          className="btn btn-secondary"
          onClick={() => setCurrentStep(1)}
        >
          <ArrowLeft size={16} />
          Back to Video
        </button>

        <button
          className="btn btn-primary"
          onClick={handleSaveAndProceed}
          disabled={isLoading || !text.trim()}
        >
          Save & Proceed to Analysis (Step 3)
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};
