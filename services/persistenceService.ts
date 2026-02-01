import { ProjectState, RenderLog } from '../types/index';
import { logSystemEvent } from '../lib/logger';
import { firebaseManager } from '../lib/firebase';
import { collection, doc, setDoc, getDoc, getDocs, query, orderBy, limit } from 'firebase/firestore';

const LOG_STORAGE_KEY = 'marketgen_render_logs';

export const PersistenceService = {
  /**
   * Saves the current wizard state.
   * Uses Firestore 'projects' collection if connected, otherwise localStorage.
   */
  async saveProjectState(projectId: string, state: ProjectState): Promise<boolean> {
    const db = firebaseManager.getDb();
    
    try {
      if (db) {
        // --- FIREBASE MODE ---
        await setDoc(doc(db, 'projects', projectId), {
          ...state,
          updatedAt: new Date().toISOString()
        });
        return true;
      } else {
        // --- LOCAL STORAGE MODE ---
        localStorage.setItem(`project_${projectId}`, JSON.stringify(state));
        return true;
      }
    } catch (error) {
      logSystemEvent('Persistence: Save failed', error, 'error');
      return false;
    }
  },

  /**
   * Loads the wizard state.
   */
  async loadProjectState(projectId: string): Promise<ProjectState | null> {
    const db = firebaseManager.getDb();

    try {
      if (db) {
        // --- FIREBASE MODE ---
        const docRef = doc(db, 'projects', projectId);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
            return docSnap.data() as ProjectState;
        }
        return null;
      } else {
        // --- LOCAL STORAGE MODE ---
        const raw = localStorage.getItem(`project_${projectId}`);
        return raw ? JSON.parse(raw) : null;
      }
    } catch (error) {
      logSystemEvent('Persistence: Load failed', error, 'error');
      return null;
    }
  },

  /**
   * Saves a new render log entry.
   */
  async saveRenderLog(log: RenderLog): Promise<void> {
    const db = firebaseManager.getDb();

    try {
      if (db) {
        // --- FIREBASE MODE ---
        await setDoc(doc(db, 'render_logs', log.id), log);
      } else {
        // --- LOCAL STORAGE MODE ---
        const existing = await this.getRenderLogs();
        const updated = [log, ...existing];
        localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(updated));
      }
    } catch (e) {
      console.error("Failed to save log", e);
    }
  },

  /**
   * Updates an existing render log (e.g., adding download timestamp).
   */
  async updateRenderLog(logId: string, updates: Partial<RenderLog['payload']>): Promise<void> {
    const db = firebaseManager.getDb();

    try {
      if (db) {
         // --- FIREBASE MODE ---
         // We need to merge the payload manually or use dot notation if we want to be precise, 
         // but for this structure, we often need to read-modify-write or set merge: true.
         // Simpler: Read, update payload, write back.
         const docRef = doc(db, 'render_logs', logId);
         const snap = await getDoc(docRef);
         if (snap.exists()) {
             const data = snap.data() as RenderLog;
             data.payload = { ...data.payload, ...updates };
             await setDoc(docRef, data);
         }
      } else {
        // --- LOCAL STORAGE MODE ---
        const existing = await this.getRenderLogs();
        const updated = existing.map(log => {
            if (log.id === logId) {
                return { ...log, payload: { ...log.payload, ...updates } };
            }
            return log;
        });
        localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(updated));
      }
    } catch (e) {
      console.error("Failed to update log", e);
    }
  },

  /**
   * Fetches render logs.
   */
  async getRenderLogs(): Promise<RenderLog[]> {
    const db = firebaseManager.getDb();

    try {
      if (db) {
         // --- FIREBASE MODE ---
         const q = query(collection(db, 'render_logs'), orderBy('created_at', 'desc'), limit(50));
         const querySnapshot = await getDocs(q);
         return querySnapshot.docs.map(d => d.data() as RenderLog);
      } else {
        // --- LOCAL STORAGE MODE ---
        const raw = localStorage.getItem(LOG_STORAGE_KEY);
        if (raw) return JSON.parse(raw);
        return [];
      }
    } catch (error) {
      console.error(error);
      return [];
    }
  }
};