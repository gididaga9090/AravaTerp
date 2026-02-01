import React, { useRef, useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { StepIndicator } from './components/StepIndicator';
import { Button } from './components/Button';
import { MediaStep } from './components/wizard/MediaStep';
import { ScriptStep } from './components/wizard/ScriptStep';
import { StyleStep } from './components/wizard/StyleStep';
import { SettingsStep } from './components/wizard/SettingsStep'; 
import { Dashboard } from './components/Dashboard'; 
import { HelpPage } from './components/HelpPage'; 
import { GlobalSettings } from './components/GlobalSettings'; // Imported GlobalSettings
import { STEPS, INITIAL_PROJECT_STATE } from './constants';
import { logSystemEvent } from './lib/logger';
import { validateProjectData } from './lib/storage';
import { useWizard } from './hooks/useWizard';
import { SafeRender } from './components/SafeRender';
import { useTranslation, LanguageCode } from './lib/i18n';
import { ProjectState, Asset } from './types/index';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'wizard' | 'dashboard' | 'help' | 'settings'>('wizard');
  
  const { 
    state: projectState, 
    nextStep, 
    prevStep, 
    setMeta,
    setAssets, 
    setScript,
    setSettings,
    importState,
    error 
  } = useWizard();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Language Hook derived from project settings
  const currentLang = (projectState.settings.language as LanguageCode) || 'en-US';
  const t = useTranslation(currentLang);

  // Sync HTML dir attribute
  useEffect(() => {
    const dir = currentLang === 'he-IL' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = currentLang;
  }, [currentLang]);

  // --- Handlers ---

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleExport = () => {
     try {
        const now = new Date().toISOString();
        // Update last saved timestamp before export
        setMeta({ lastSavedAt: now });
        
        // Use current state with updated timestamp
        const stateToExport = {
             ...projectState,
             meta: { ...projectState.meta, lastSavedAt: now }
        };

        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(stateToExport, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `project_${projectState.meta.name || 'untitled'}_${Date.now()}.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
        
        logSystemEvent('Project Exported/Saved');
     } catch (e) {
         logSystemEvent('Export failed', e, 'error');
     }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileObj = event.target.files && event.target.files[0];
    if (!fileObj) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const text = e.target?.result;
            if (typeof text !== 'string') return;
            const importedState = JSON.parse(text);
            
            if (validateProjectData(importedState)) {
                // Enrich state with import metadata
                const enrichedState: ProjectState = {
                    ...importedState,
                    meta: {
                        ...importedState.meta,
                        importedFrom: fileObj.name,
                        importedAt: new Date().toISOString()
                    }
                };
                
                importState(enrichedState);
                logSystemEvent('Project imported successfully', { filename: fileObj.name });
            } else {
                alert('Invalid project file');
            }
        } catch (err) {
            logSystemEvent('Import parsing failed', err, 'error');
        }
    };
    reader.readAsText(fileObj);
    event.target.value = ''; 
  };

  // Handler for loading a project from the Dashboard (Duplication or Edit)
  const handleLoadProject = (state: ProjectState) => {
    logSystemEvent('Loading Project from History');
    importState(state);
    setCurrentView('wizard');
  };

  // Generate a tutorial project state
  const handleLoadTutorial = () => {
    // USING SYSTEM SIMULATION ASSETS
    // This instructs the TimelinePlayer to render the actual UI logic as "frames"
    const tutorialState: ProjectState = {
        ...INITIAL_PROJECT_STATE,
        currentStep: 2, // Start at script step so they see the script immediately
        meta: {
            name: "הדרכה מלאה למערכת",
            audience: "משתמשים חדשים",
            tone: "Professional",
            targetDuration: 24, // Matches the sum of frames
            importedFrom: "System Tutorial",
            importedAt: new Date().toISOString()
        },
        settings: {
            ...INITIAL_PROJECT_STATE.settings,
            language: 'he-IL',
            showCaptions: true,
            backgroundMusicId: 'corporate_calm'
        },
        assets: [
            // Frame 1: Media Step Simulation
            { 
                id: 'sim1', 
                url: '', 
                type: 'image', 
                source: 'system_simulation', 
                metadata: { simulationType: 'media_screen' },
                localValidationStatus: 'valid' 
            },
            // Frame 2: Script Step Simulation
            { 
                id: 'sim2', 
                url: '', 
                type: 'image', 
                source: 'system_simulation', 
                metadata: { simulationType: 'script_screen' },
                localValidationStatus: 'valid' 
            },
            // Frame 3: Style Step Simulation
            { 
                id: 'sim3', 
                url: '', 
                type: 'image', 
                source: 'system_simulation', 
                metadata: { simulationType: 'style_screen' },
                localValidationStatus: 'valid' 
            },
            // Frame 4: Render Step Simulation
            { 
                id: 'sim4', 
                url: '', 
                type: 'image', 
                source: 'system_simulation', 
                metadata: { simulationType: 'render_screen' },
                localValidationStatus: 'valid' 
            }
        ],
        script: {
            totalDuration: 24,
            frames: [
                { 
                    id: 'f1', 
                    content: 'בשלב הראשון במערכת, אנו מייבאים את קבצי המדיה או מתחברים ישירות לגוגל תמונות.', 
                    durationSeconds: 6, 
                    styling: { position: 'bottom', textColor: '#ffffff', bgOpacity: 80, fontSize: 'md' }
                },
                { 
                    id: 'f2', 
                    content: 'לאחר מכן, הבינה המלאכותית כותבת תסריט שיווקי, ואנחנו מייצרים קריינות בלחיצת כפתור.', 
                    durationSeconds: 6,
                    styling: { position: 'bottom', textColor: '#F59E0B', bgOpacity: 80, fontSize: 'md' }
                },
                { 
                    id: 'f3', 
                    content: 'בשלב העיצוב, אנחנו בוחרים מוזיקת רקע מתאימה ומפעילים את הכתוביות האוטומטיות.', 
                    durationSeconds: 6,
                    styling: { position: 'bottom', textColor: '#10B981', bgOpacity: 80, fontSize: 'md' }
                },
                { 
                    id: 'f4', 
                    content: 'לסיום, המערכת מרנדרת את הפרויקט ושומרת אותו בהיסטוריה להורדה בכל זמן.', 
                    durationSeconds: 6,
                    styling: { position: 'bottom', textColor: '#3B82F6', bgOpacity: 80, fontSize: 'md' }
                }
            ]
        },
        tracks: { visuals: [], audio: [], captions: [] },
        logs: [],
        renderStatus: 'idle'
    };

    importState(tutorialState);
    setCurrentView('wizard');
    logSystemEvent('Tutorial Project Loaded');
    alert('פרויקט ההדרכה (סימולציית מערכת) נטען!\n\nכעת, לחצו על כפתור המיקרופון "צור אודיו" כדי לייצר את הקריינות, ואז עברו למסך הרינדור לצפייה בהדגמה.');
  };

  const toggleLanguage = () => {
      const newLang = currentLang === 'en-US' ? 'he-IL' : 'en-US';
      setSettings({ language: newLang });
  };

  // --- Render Steps ---

  const renderStepContent = () => {
    switch (projectState.currentStep) {
      case 1: // Media Assets
        return (
          <MediaStep 
            assets={projectState.assets} 
            onAssetsChange={setAssets} 
            t={t}
          />
        );

      case 2: // AI Script & Voiceover
        return (
          <ScriptStep 
             meta={projectState.meta}
             script={projectState.script}
             settings={projectState.settings}
             onMetaChange={setMeta}
             onScriptChange={setScript}
             t={t}
          />
        );

      case 3: // Style & Captions
         return (
            <StyleStep 
                settings={projectState.settings}
                onSettingsChange={setSettings}
                t={t}
            />
         );

      case 4: // Settings & Render
        return (
            <SettingsStep 
                projectState={projectState} 
                onSettingsChange={setSettings}
                onImportState={importState}
                t={t}
            />
        );
      
      default:
        return null;
    }
  };

  const renderCurrentView = () => {
    if (currentView === 'dashboard') {
      return <Dashboard onLoadProject={handleLoadProject} t={t} />;
    }

    if (currentView === 'help') {
      return <HelpPage t={t} onLoadTutorial={handleLoadTutorial} />;
    }

    if (currentView === 'settings') {
      return <GlobalSettings t={t} />;
    }

    // Default: Wizard
    return (
      <>
        {/* Desktop Step Indicator (Hidden on Mobile) */}
        <div className="hidden md:block">
          <StepIndicator currentStep={projectState.currentStep} />
        </div>
        
        {/* Import Info Header */}
        {(projectState.meta.importedFrom || projectState.meta.lastSavedAt) && (
            <div className="flex justify-between items-center text-[10px] text-gray-500 px-4 mb-2 font-mono">
                <span>
                    {projectState.meta.importedFrom && (
                        <>📂 {t.importedFrom}: <span className="text-gray-300">{projectState.meta.importedFrom}</span> </>
                    )}
                    {projectState.meta.importedAt && (
                        <span className="opacity-70">({new Date(projectState.meta.importedAt).toLocaleTimeString()})</span>
                    )}
                </span>
                <span>
                    {projectState.meta.lastSavedAt && (
                        <>💾 {t.lastSaved}: <span className="text-gray-300">{new Date(projectState.meta.lastSavedAt).toLocaleTimeString()}</span></>
                    )}
                </span>
            </div>
        )}

        <div className="mt-2 md:mt-6 bg-gray-900/30 border border-gray-800 rounded-2xl p-4 sm:p-10 shadow-2xl min-h-[500px] relative overflow-hidden">
            {renderStepContent()}
        </div>
        
        {/* Validation Error Banner */}
        {error && (
            <div className="mt-6 mx-auto max-w-2xl p-4 bg-red-900/40 border border-red-500/50 rounded-xl flex items-start gap-4 text-red-100 animate-pulse shadow-lg shadow-red-900/20">
                <span className="text-xl shrink-0">⚠️</span>
                <div>
                    <h4 className="font-bold text-sm uppercase tracking-wide text-red-400">Action Required</h4>
                    <p className="text-sm font-medium"><SafeRender data={error} /></p>
                </div>
            </div>
        )}

        {/* Desktop Navigation Footer */}
        <div className="hidden md:flex mt-8 justify-between items-center pb-20 md:pb-0">
            <Button
                variant="ghost"
                onClick={prevStep}
                disabled={projectState.currentStep === 1}
            >
                {t.back}
            </Button>
            
            {projectState.currentStep < STEPS.length && (
                <Button onClick={nextStep}>
                    {projectState.currentStep === 3 ? t.render : t.next}
                </Button>
            )}
        </div>
      </>
    );
  };

  return (
    <Layout 
      projectState={projectState}
      onImportClick={handleImportClick}
      onExportClick={handleExport}
      fileInputRef={fileInputRef}
      onFileChange={handleFileChange}
      currentView={currentView}
      onViewChange={setCurrentView}
      onNextStep={nextStep}
      onPrevStep={prevStep}
      onToggleLanguage={toggleLanguage}
      currentLang={currentLang}
      t={t}
    >
        {renderCurrentView()}
    </Layout>
  );
};

export default App;