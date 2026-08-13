import React, { createContext, useContext, useState, useEffect } from 'react';
import { Project, WorkflowStep, CaptionItem, StyleConfig } from '../types';
import { api } from '../api/client';

interface ProjectContextType {
  project: Project | null;
  currentStep: WorkflowStep;
  setCurrentStep: (step: WorkflowStep) => void;
  isLoading: boolean;
  error: string | null;
  initProject: () => Promise<void>;
  uploadVideo: (file: File) => Promise<void>;
  saveTranslation: (text: string) => Promise<void>;
  syncCaptions: () => Promise<void>;
  updateCaptions: (captions: CaptionItem[]) => Promise<void>;
  updateStyle: (style: StyleConfig) => Promise<void>;
  exportVideo: () => Promise<void>;
  clearError: () => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [project, setProject] = useState<Project | null>(null);
  const [currentStep, setCurrentStep] = useState<WorkflowStep>(1);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const initProject = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Check existing projects or create a new one
      const existing = await api.listProjects();
      if (existing.length > 0) {
        setProject(existing[0]);
      } else {
        const newProj = await api.createProject('My Urdu Video Project');
        setProject(newProj);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to initialize project');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    initProject();
  }, []);

  const uploadVideo = async (file: File) => {
    if (!project) return;
    setIsLoading(true);
    setError(null);
    try {
      const updated = await api.uploadVideo(project.id, file);
      setProject(updated);
    } catch (err: any) {
      setError(err.message || 'Video upload failed');
    } finally {
      setIsLoading(false);
    }
  };

  const saveTranslation = async (text: string) => {
    if (!project) return;
    setIsLoading(true);
    setError(null);
    try {
      const updated = await api.saveTranslation(project.id, text);
      setProject(updated);
    } catch (err: any) {
      setError(err.message || 'Failed to save translation');
    } finally {
      setIsLoading(false);
    }
  };

  const syncCaptions = async () => {
    if (!project) return;
    setIsLoading(true);
    setError(null);
    try {
      const updated = await api.syncCaptions(project.id);
      setProject(updated);
    } catch (err: any) {
      setError(err.message || 'Failed to sync captions');
    } finally {
      setIsLoading(false);
    }
  };

  const updateCaptions = async (captions: CaptionItem[]) => {
    if (!project) return;
    try {
      const updated = await api.updateCaptions(project.id, captions);
      setProject(updated);
    } catch (err: any) {
      setError(err.message || 'Failed to update captions');
    }
  };

  const updateStyle = async (style: StyleConfig) => {
    if (!project) return;
    try {
      const updated = await api.updateStyle(project.id, style);
      setProject(updated);
    } catch (err: any) {
      setError(err.message || 'Failed to update style');
    }
  };

  const exportVideo = async () => {
    if (!project) return;
    setIsLoading(true);
    setError(null);
    try {
      const updated = await api.exportVideo(project.id);
      setProject(updated);
    } catch (err: any) {
      setError(err.message || 'Video render export failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ProjectContext.Provider
      value={{
        project,
        currentStep,
        setCurrentStep,
        isLoading,
        error,
        initProject,
        uploadVideo,
        saveTranslation,
        syncCaptions,
        updateCaptions,
        updateStyle,
        exportVideo,
        clearError: () => setError(null)
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProject = () => {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error('useProject must be used within ProjectProvider');
  return ctx;
};
