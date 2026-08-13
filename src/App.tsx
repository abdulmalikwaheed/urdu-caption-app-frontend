import React from 'react';
import { ProjectProvider, useProject } from './context/ProjectContext';
import { Navbar } from './components/Navbar';
import { StepNavigation } from './components/StepNavigation';
import { Step1Video } from './components/Step1Video';
import { Step2Translation } from './components/Step2Translation';
import { Step3Analysis } from './components/Step3Analysis';
import { Step4Edit } from './components/Step4Edit';
import { Step5Style } from './components/Step5Style';
import { Step6Export } from './components/Step6Export';
import { AlertCircle, X } from 'lucide-react';

const MainContent: React.FC = () => {
  const { currentStep, error, clearError } = useProject();

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <Step1Video />;
      case 2:
        return <Step2Translation />;
      case 3:
        return <Step3Analysis />;
      case 4:
        return <Step4Edit />;
      case 5:
        return <Step5Style />;
      case 6:
        return <Step6Export />;
      default:
        return <Step1Video />;
    }
  };

  return (
    <div style={{ paddingBottom: '3rem' }}>
      <Navbar />
      <StepNavigation />

      {error && (
        <div style={{ maxWidth: '1000px', margin: '0 auto 1.5rem', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#fca5a5', padding: '1rem 1.25rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <AlertCircle size={20} color="#ef4444" />
            <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{error}</span>
          </div>
          <button onClick={clearError} style={{ background: 'none', border: 'none', color: '#fca5a5', cursor: 'pointer', padding: '0.2rem' }}>
            <X size={18} />
          </button>
        </div>
      )}

      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 1rem' }}>
        {renderStep()}
      </main>
    </div>
  );
};

export function App() {
  return (
    <ProjectProvider>
      <MainContent />
    </ProjectProvider>
  );
}

export default App;
