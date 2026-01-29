import { ProjectState } from '../types/index';
import { logSystemEvent } from './logger';

const STORAGE_KEY_PREFIX = 'marketgen_project_';

/**
 * Type Guard to validate project data structure before usage.
 * Prevents runtime crashes when loading corrupted JSON.
 */
export function validateProjectData(data: any): data is ProjectState {
  if (!data || typeof data !== 'object') return false;
  
  // Basic structural checks
  const hasAssets = Array.isArray(data.assets);
  const hasScript = typeof data.script === 'object' && data.script !== null;
  const hasSettings = typeof data.settings === 'object' && data.settings !== null;
  
  return hasAssets && hasScript && hasSettings;
}

export const storageService = {
  /**
   * Saves the project state to LocalStorage with error handling.
   */
  saveProject: (projectId: string, state: ProjectState): boolean => {
    try {
      if (!validateProjectData(state)) {
        throw new Error('Invalid project state structure');
      }
      const key = `${STORAGE_KEY_PREFIX}${projectId}`;
      const serialized = JSON.stringify(state);
      localStorage.setItem(key, serialized);
      return true;
    } catch (error) {
      logSystemEvent('Storage Save Error', { projectId, error }, 'error');
      return false;
    }
  },

  /**
   * Loads a project from LocalStorage with validation.
   */
  loadProject: (projectId: string): ProjectState | null => {
    try {
      const key = `${STORAGE_KEY_PREFIX}${projectId}`;
      const item = localStorage.getItem(key);
      
      if (!item) return null;

      const parsed = JSON.parse(item);
      
      if (validateProjectData(parsed)) {
        return parsed;
      } else {
        logSystemEvent('Storage Load Error', { projectId, reason: 'Invalid Data Schema' }, 'warn');
        return null;
      }
    } catch (error) {
      logSystemEvent('Storage Load Error', { projectId, error }, 'error');
      return null;
    }
  },

  /**
   * Exports the project state to a downloadable JSON file.
   */
  exportToFile: (project: ProjectState, filename: string = 'project_export.json'): void => {
    try {
      if (!validateProjectData(project)) {
        throw new Error('Cannot export invalid project data');
      }

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(project, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", filename);
      document.body.appendChild(downloadAnchorNode); // Required for firefox
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
      
      logSystemEvent('Project Exported', { filename });
    } catch (error) {
      logSystemEvent('Export Failed', error, 'error');
    }
  },

  /**
   * Generic getter for simple keys (backward compatibility/utility).
   */
  getGeneric: <T>(key: string): T | null => {
    try {
      const item = localStorage.getItem(key);
      if (!item) return null;
      return JSON.parse(item) as T;
    } catch (error) {
      return null;
    }
  },
  
  /**
   * Generic setter for simple keys.
   */
  setGeneric: (key: string, value: unknown): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error('Storage Set Error', e);
    }
  }
};
