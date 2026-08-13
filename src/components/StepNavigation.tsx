import React from 'react';
import { WorkflowStep } from '../types';
import { useProject } from '../context/ProjectContext';
import { Video, FileText, Sparkles, Edit3, Palette, Download, Check } from 'lucide-react';

const steps = [
  { id: 1 as WorkflowStep, title: 'STEP 1', label: 'VIDEO', icon: Video },
  { id: 2 as WorkflowStep, title: 'STEP 2', label: 'TRANSLATION', icon: FileText },
  { id: 3 as WorkflowStep, title: 'STEP 3', label: 'ANALYSIS', icon: Sparkles },
  { id: 4 as WorkflowStep, title: 'STEP 4', label: 'EDIT', icon: Edit3 },
  { id: 5 as WorkflowStep, title: 'STEP 5', label: 'STYLE', icon: Palette },
  { id: 6 as WorkflowStep, title: 'STEP 6', label: 'EXPORT', icon: Download },
];

export const StepNavigation: React.FC = () => {
  const { currentStep, setCurrentStep, project } = useProject();

  const isStepAvailable = (stepId: WorkflowStep): boolean => {
    if (stepId === 1) return true;
    if (stepId === 2) return Boolean(project?.video_filename);
    if (stepId === 3) return Boolean(project?.video_filename && project?.raw_translation?.trim());
    if (stepId === 4 || stepId === 5 || stepId === 6) return Boolean(project?.captions && project.captions.length > 0);
    return false;
  };

  return (
    <div className="glass-panel" style={{ margin: '1.5rem auto', maxWidth: '1400px', padding: '1rem 1.5rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '0.75rem', alignItems: 'center' }}>
        {steps.map((step) => {
          const Icon = step.icon;
          const isActive = currentStep === step.id;
          const available = isStepAvailable(step.id);
          const isCompleted = step.id < currentStep && available;

          let stepClass = 'step-pending';
          if (isActive) stepClass = 'step-active';
          else if (isCompleted) stepClass = 'step-completed';

          return (
            <button
              key={step.id}
              onClick={() => available && setCurrentStep(step.id)}
              disabled={!available}
              className={stepClass}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: '0.5rem',
                background: isActive ? 'rgba(99, 102, 241, 0.15)' : 'var(--bg-input)',
                border: isActive ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                cursor: available ? 'pointer' : 'not-allowed',
                opacity: available ? 1 : 0.45,
                transition: 'all 0.2s ease',
                textAlign: 'left'
              }}
            >
              <div className="step-badge">
                {isCompleted ? <Check size={14} /> : step.id}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: '0.65rem', fontWeight: 600, color: isActive ? 'var(--primary)' : 'var(--text-muted)', letterSpacing: '0.05em' }}>
                  {step.title}
                </div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Icon size={14} />
                  <span>{step.label}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
