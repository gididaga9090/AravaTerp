import { ProjectState, RenderLog } from '../types/index';
import { logSystemEvent } from '../lib/logger';

const LOG_STORAGE_KEY = 'marketgen_render_logs';

export const PersistenceService = {
  /**
   * Saves the current wizard state to the 'projects' table (JSONB 'data' column).
   */
  async saveProjectState(projectId: string, state: ProjectState): Promise<boolean> {
    try {
      localStorage.setItem(`project_${projectId}`, JSON.stringify(state));
      return true;
    } catch (error) {
      logSystemEvent('Persistence: Save failed', error, 'error');
      return false;
    }
  },

  /**
   * Loads the wizard state.
   */
  async loadProjectState(projectId: string): Promise<ProjectState | null> {
    try {
      const raw = localStorage.getItem(`project_${projectId}`);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      logSystemEvent('Persistence: Load failed', error, 'error');
      return null;
    }
  },

  /**
   * Saves a new render log entry
   */
  async saveRenderLog(log: RenderLog): Promise<void> {
      try {
          const existing = await this.getRenderLogs();
          const updated = [log, ...existing];
          localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
          console.error("Failed to save log", e);
      }
  },

  /**
   * Updates an existing render log (e.g., adding download timestamp)
   */
  async updateRenderLog(logId: string, updates: Partial<RenderLog['payload']>): Promise<void> {
      try {
          const existing = await this.getRenderLogs();
          const updated = existing.map(log => {
              if (log.id === logId) {
                  return { ...log, payload: { ...log.payload, ...updates } };
              }
              return log;
          });
          localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
          console.error("Failed to update log", e);
      }
  },

  /**
   * Fetches render logs
   */
  async getRenderLogs(): Promise<RenderLog[]> {
    try {
      const raw = localStorage.getItem(LOG_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
      
      // Return empty array initially instead of mocks to encourage real usage
      return [];
    } catch (error) {
      console.error(error);
      return [];
    }
  }
};