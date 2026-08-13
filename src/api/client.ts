import { Project, CaptionItem, StyleConfig } from '../types';

const API_BASE = '/api';

export const api = {
  async listProjects(): Promise<Project[]> {
    const res = await fetch(`${API_BASE}/projects`);
    if (!res.ok) throw new Error('Failed to list projects');
    return res.json();
  },

  async createProject(name?: string): Promise<Project> {
    const query = name ? `?name=${encodeURIComponent(name)}` : '';
    const res = await fetch(`${API_BASE}/projects${query}`, {
      method: 'POST'
    });
    if (!res.ok) throw new Error('Failed to create project');
    return res.json();
  },

  async getProject(id: string): Promise<Project> {
    const res = await fetch(`${API_BASE}/projects/${id}`);
    if (!res.ok) throw new Error('Failed to fetch project');
    return res.json();
  },

  async uploadVideo(id: string, file: File): Promise<Project> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/projects/${id}/video`, {
      method: 'POST',
      body: formData
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Upload failed' }));
      throw new Error(err.detail || 'Failed to upload video');
    }
    return res.json();
  },

  async saveTranslation(id: string, raw_translation: string): Promise<Project> {
    const res = await fetch(`${API_BASE}/projects/${id}/translation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ raw_translation })
    });
    if (!res.ok) throw new Error('Failed to save translation');
    return res.json();
  },

  async syncCaptions(id: string): Promise<Project> {
    const res = await fetch(`${API_BASE}/projects/${id}/sync`, {
      method: 'POST'
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Sync failed' }));
      throw new Error(err.detail || 'Failed to sync captions');
    }
    return res.json();
  },

  async updateCaptions(id: string, captions: CaptionItem[]): Promise<Project> {
    const res = await fetch(`${API_BASE}/projects/${id}/captions`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ captions })
    });
    if (!res.ok) throw new Error('Failed to update captions');
    return res.json();
  },

  async updateStyle(id: string, style: StyleConfig): Promise<Project> {
    const res = await fetch(`${API_BASE}/projects/${id}/style`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(style)
    });
    if (!res.ok) throw new Error('Failed to update style');
    return res.json();
  },

  async exportVideo(id: string): Promise<Project> {
    const res = await fetch(`${API_BASE}/projects/${id}/export`, {
      method: 'POST'
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Export failed' }));
      throw new Error(err.detail || 'Failed to render video');
    }
    return res.json();
  },

  getVideoStreamUrl(id: string): string {
    return `${API_BASE}/projects/${id}/video-stream`;
  },

  getExportedStreamUrl(id: string): string {
    return `${API_BASE}/projects/${id}/exported-stream`;
  }
};
