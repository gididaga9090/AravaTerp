import { useState, useEffect, useCallback } from 'react';
import { ProjectState, ProjectMeta, Asset, ScriptData, ProjectSettings } from '../types/index';
import { INITIAL_PROJECT_STATE, STEPS } from '../constants';
import { storageService, validateProjectData } from '../lib/storage';
import { logSystemEvent } from '../lib/logger';

interface UseWizardOptions {
  projectId?: string;
  autoSave?: boolean;
}

export const useWizard = ({ projectId = 'draft_v2', autoSave = true }: UseWizardOptions = {}) => {
  const [state, setState] = useState<ProjectState>(INITIAL_PROJECT_STATE);
  const [direction, setDirection] = useState<number>(0); // -1 for prev, 1 for next
  const [isLoaded, setIsLoaded] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // 1. Persistence: Load
  useEffect(() => {
    try {
      const saved = storageService.loadProject(projectId);
      if (saved && validateProjectData(saved)) {
        // Merge with initial state to ensure new fields (like meta) exist if schema changed
        setState(prev => ({
           ...prev,
           ...saved,
           meta: { ...prev.meta, ...(saved.meta || {}) },
           settings: { ...prev.settings, ...(saved.settings || {}) }
        }));
        logSystemEvent('Wizard: State loaded', { step: saved.currentStep });
      }
    } catch (e) {
      logSystemEvent('Wizard: Load failed', e, 'error');
    } finally {
      setIsLoaded(true);
    }
  }, [projectId]);

  // 2. Persistence: Save
  useEffect(() => {
    if (autoSave && isLoaded) {
      storageService.saveProject(projectId, state);
    }
  }, [state, projectId, autoSave, isLoaded]);

  // 3. Validation Logic
  const validateStep = useCallback((step: number): { valid: boolean; error?: string } => {
    switch (step) {
      case 1: // Media
        // Strict: Must have at least one asset to proceed? 
        // For now, let's say warn if empty but maybe allow if user wants text-only? 
        // Requirement says "Validate all stepData (especially media assets)".
        // We'll enforce at least 1 asset for the "Video Generator".
        if (!state.assets || state.assets.length === 0) {
           return { valid: false, error: 'Please select at least one media asset.' };
        }
        return { valid: true };
        
      case 2: // Script
        if (!state.meta.name) {
            return { valid: false, error: 'Project name is required.' };
        }
        if (!state.script.frames || state.script.frames.length === 0) {
            return { valid: false, error: 'You must generate a script before proceeding. Click "Generate Script" to create one.' };
        }
        return { valid: true };

      case 3: // Style
        // Always valid default styles
        return { valid: true };

      case 4: // Settings
        // Always valid default settings
        return { valid: true };

      default:
        return { valid: true };
    }
  }, [state]);

  // 4. Navigation
  const goToStep = (stepIndex: number) => {
    setError(null); // Clear error on attempt
    if (stepIndex < 1 || stepIndex > STEPS.length) return;
    
    // Only validate if moving forward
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
    if (error) setError(null); // Clear error on user interaction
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
  };

  return {
    state,
    direction,
    isLoaded,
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