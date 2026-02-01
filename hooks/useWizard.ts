import { useState, useEffect, useCallback } from 'react';
import { ProjectState, ProjectMeta, Asset, ScriptData, ProjectSettings } from '../types/index';
import { INITIAL_PROJECT_STATE, STEPS } from '../constants';
import { validateProjectData } from '../lib/storage';
import { PersistenceService } from '../services/persistenceService';
import { logSystemEvent } from '../lib/logger';
import { localFileStore } from '../lib/indexedDB';

interface UseWizardOptions {
  projectId?: string;
  autoSave?: boolean;
}

export const useWizard = ({ projectId = 'draft_v2', autoSave = true }: UseWizardOptions = {}) => {
  const [state, setState] = useState<ProjectState>(INITIAL_PROJECT_STATE);
  const [direction, setDirection] = useState<number>(0);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // 1. Persistence: ASYNC Load from DB & Rehydrate Files
  useEffect(() => {
    let mounted = true;

    const loadFromDb = async () => {
      try {
        logSystemEvent('Wizard: Loading from DB...');
        const saved = await PersistenceService.loadProjectState(projectId);
        
        if (mounted) {
          if (saved && validateProjectData(saved)) {
            
            // --- REHYDRATION LOGIC ---
            // URLs in saved state might be expired blob: URLs. 
            // We need to regenerate them from IndexedDB using the ID stored in metadata.
            const rehydratedAssets = await Promise.all(saved.assets.map(async (asset) => {
                // Check if we have a stored ID in the metadata (we reused googlePhotosId field for this)
                const storedId = asset.metadata?.googlePhotosId;
                if (storedId && storedId.startsWith('file_')) {
                    const newUrl = await localFileStore.getFileUrl(storedId);
                    if (newUrl) {
                        return { ...asset, url: newUrl };
                    }
                }
                return asset;
            }));

            setState(prev => ({
               ...prev,
               ...saved,
               assets: rehydratedAssets,
               meta: { ...prev.meta, ...(saved.meta || {}) },
               settings: { ...prev.settings, ...(saved.settings || {}) }
            }));
            
            logSystemEvent('Wizard: DB Load & Rehydration Success', { step: saved.currentStep });
          } else {
            logSystemEvent('Wizard: No DB state found, using initial.', null, 'warn');
          }
          setIsLoaded(true);
        }
      } catch (e) {
        if (mounted) {
          logSystemEvent('Wizard: DB Load Failed', e, 'error');
          setIsLoaded(true);
        }
      }
    };

    loadFromDb();

    return () => { mounted = false; };
  }, [projectId]);

  // 2. Persistence: ASYNC Save to DB
  useEffect(() => {
    if (!autoSave || !isLoaded) return;

    const timeoutId = setTimeout(async () => {
      setIsSaving(true);
      const success = await PersistenceService.saveProjectState(projectId, state);
      if (success) {
          // logSystemEvent('Wizard: Auto-saved to DB'); 
      } else {
          logSystemEvent('Wizard: Auto-save failed', null, 'error');
      }
      setIsSaving(false);
    }, 1000); 

    return () => clearTimeout(timeoutId);
  }, [state, projectId, autoSave, isLoaded]);

  // 3. Validation Logic
  const validateStep = useCallback((step: number): { valid: boolean; error?: string } => {
    switch (step) {
      case 1: // Media
        if (!state.assets || state.assets.length === 0) {
           return { valid: false, error: 'Please select at least one media asset.' };
        }
        return { valid: true };
        
      case 2: // Script
        if (!state.meta.name) {
            return { valid: false, error: 'Project name is required.' };
        }
        if (!state.script.frames || state.script.frames.length === 0) {
            return { valid: false, error: 'You must generate a script before proceeding.' };
        }
        return { valid: true };

      default:
        return { valid: true };
    }
  }, [state]);

  // 4. Navigation
  const goToStep = (stepIndex: number) => {
    setError(null);
    if (stepIndex < 1 || stepIndex > STEPS.length) return;
    
    if (stepIndex > state.currentStep) {
        const validation = validateStep(state.currentStep);
        if (!validation.valid) {
            logSystemEvent('Navigation blocked', { error: validation.error }, 'warn');
            setError(validation.error || "Unknown validation error");
            return;
        }
    }

    setDirection(stepIndex > state.currentStep ? 1 : -1);
    setState(prev => ({ ...prev, currentStep: stepIndex }));
  };

  const nextStep = () => goToStep(state.currentStep + 1);
  const prevStep = () => goToStep(state.currentStep - 1);

  // 5. State Setters
  const setMeta = (meta: Partial<ProjectMeta>) => {
    setState(prev => ({ ...prev, meta: { ...prev.meta, ...meta } }));
    if (error) setError(null);
  };

  const setAssets = (assets: Asset[]) => {
    setState(prev => ({ ...prev, assets }));
    if (error) setError(null);
  };

  const addAssets = (newAssets: Asset[]) => {
    setState(prev => ({ ...prev, assets: [...prev.assets, ...newAssets] }));
    if (error) setError(null);
  };

  const setScript = (scriptData: ScriptData) => {
    setState(prev => ({ ...prev, script: scriptData }));
    if (error) setError(null);
  };

  const setSettings = (settings: Partial<ProjectSettings>) => {
    setState(prev => ({ ...prev, settings: { ...prev.settings, ...settings } }));
    if (error) setError(null);
  };

  const importState = (newState: ProjectState) => {
      setState(newState);
      setDirection(0);
      setError(null);
      PersistenceService.saveProjectState(projectId, newState);
  };

  return {
    state,
    direction,
    isLoaded,
    isSaving,
    error,
    validateStep,
    goToStep,
    nextStep,
    prevStep,
    setMeta,
    setAssets,
    addAssets,
    setScript,
    setSettings,
    importState
  };
};