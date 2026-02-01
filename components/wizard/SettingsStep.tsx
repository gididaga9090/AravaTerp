import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ProjectState, ProjectSettings, RenderLog } from '../../types/index';
import { Button } from '../Button';
import { Card } from '../Card';
import { SafeRender } from '../SafeRender';
import { slideUp, staggerContainer } from '../../lib/animations';
import { logSystemEvent, logger } from '../../lib/logger';
import { validateProjectData } from '../../lib/storage';
import { VideoRenderService } from '../../services/videoRenderService';
import { mapProjectToTimeline } from '../../lib/renderer';
import { useRenderStatus } from '../../hooks/useRenderStatus';
import { TimelinePlayer } from '../TimelinePlayer';
import { PersistenceService } from '../../services/persistenceService';
import { firebaseManager } from '../../lib/firebase';
import { CloudLightning, CheckCircle, XCircle } from 'lucide-react';

interface SettingsStepProps {
  projectState: ProjectState;
  onSettingsChange: (settings: Partial<ProjectSettings>) => void;
  onImportState: (newState: ProjectState) => void;
  t: any;
}

// Cast motion components to any to resolve IntrinsicAttributes type errors
const MotionDiv = motion.div as any;

export const SettingsStep: React.FC<SettingsStepProps> = ({ 
  projectState, 
  onSettingsChange,
  onImportState,
  t
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [currentRenderLogId, setCurrentRenderLogId] = useState<string | null>(null);
  
  // Firebase State
  const [firebaseConfigInput, setFirebaseConfigInput] = useState('');
  const [isFirebaseConnected, setIsFirebaseConnected] = useState(firebaseManager.isReady());
  const [connectionError, setConnectionError] = useState<string | null>(null);

  // Render Polling Hook
  const { status, progress, videoUrl, error: renderError } = useRenderStatus(activeJobId);

  // Check connection on mount
  useEffect(() => {
      setIsFirebaseConnected(firebaseManager.isReady());
  }, []);

  // When render completes, save the FULL snapshot to persistence/history
  useEffect(() => {
      if (status === 'completed' && activeJobId && !currentRenderLogId) {
          const logId = crypto.randomUUID();
          setCurrentRenderLogId(logId);
          
          const fullSnapshot = JSON.parse(JSON.stringify(projectState)); // Deep copy
          
          const newLog: RenderLog = {
              id: logId,
              project_id: projectState.meta.name || 'untitled',
              status: 'completed',
              payload: {
                  snapshot: fullSnapshot, // Save EVERYTHING
                  output_url: videoUrl,
                  downloaded_at: undefined
              },
              created_at: new Date().toISOString()
          };
          
          // Save to persistent storage (simulated DB or Firebase)
          PersistenceService.saveRenderLog(newLog);
          logSystemEvent('Render Completed & Saved to History', { logId });
      }
  }, [status, activeJobId, videoUrl, projectState, currentRenderLogId]);

  // --- Handlers: Firebase ---

  const handleFirebaseConnect = () => {
      setConnectionError(null);
      try {
          if (!firebaseConfigInput.trim()) return;
          
          // Attempt to parse JSON
          const config = JSON.parse(firebaseConfigInput);
          
          // Basic validation
          if (!config.apiKey || !config.projectId) {
              throw new Error("Invalid config: Missing apiKey or projectId.");
          }
          
          const success = firebaseManager.initialize(config);
          if (success) {
              setIsFirebaseConnected(true);
              setFirebaseConfigInput('');
              alert('Firebase Connected Successfully! Project history is now synced.');
          } else {
              throw new Error("Initialization failed. Check console.");
          }
      } catch (e: any) {
          setConnectionError(e.message || "Invalid JSON configuration.");
      }
  };

  const handleFirebaseDisconnect = () => {
      if (confirm('Are you sure? This will reload the app and revert to local storage.')) {
          firebaseManager.disconnect();
      }
  };

  // --- Handlers: Settings ---

  const handleAspectRatioChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onSettingsChange({ aspectRatio: e.target.value as any });
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onSettingsChange({ language: e.target.value as any });
  };

  // --- Handlers: Import/Export ---

  const handleExport = () => {
    try {
      if (!validateProjectData(projectState)) {
        throw new Error("Current project state is invalid.");
      }
      
      const fileName = `project-config-${projectState.meta.name?.replace(/\s+/g, '_') || 'untitled'}-${Date.now()}.json`;
      const dataStr = JSON.stringify(projectState, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      logSystemEvent('Configuration Exported', { fileName });
    } catch (error) {
      logSystemEvent('Export Failed', error, 'error');
      alert('Failed to export configuration.');
    }
  };

  const handleImportTrigger = () => {
    setImportError(null);
    fileInputRef.current?.click();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result;
        if (typeof text !== 'string') throw new Error("Failed to read file.");
        
        const parsed = JSON.parse(text);
        
        // Structural Validation
        if (!validateProjectData(parsed)) {
          throw new Error("Invalid project structure. Missing required fields (assets, script, settings).");
        }
        
        // Enrich with import metadata
        parsed.meta = {
            ...parsed.meta,
            importedFrom: file.name,
            importedAt: new Date().toISOString()
        };

        onImportState(parsed);
        logSystemEvent('Configuration Imported', { fileName: file.name });
        
      } catch (err: any) {
        const msg = err instanceof Error ? err.message : "Unknown import error";
        setImportError(msg);
        logSystemEvent('Import Failed', { message: msg }, 'error');
      } finally {
        // Reset input to allow re-importing same file if needed
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  // --- Handlers: Rendering ---

  const handleStartRender = async () => {
    try {
      logSystemEvent('Render Sequence Initiated');
      setCurrentRenderLogId(null); // Reset log tracking for new job
      
      // 1. Map to Timeline (pure function validation)
      mapProjectToTimeline(projectState);
      
      // 2. Mock ID generation for service
      const mockProject = { ...projectState, id: 'temp-render-id', user_id: 'current-user', name: projectState.meta.name, data: projectState, status: 'draft' } as any;
      
      const job = await VideoRenderService.createRenderJob(mockProject);
      setActiveJobId(job.id);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      logSystemEvent('Render Trigger Failed', { message: errorMessage }, 'error');
      alert('Cannot start render: ' + errorMessage);
    }
  };

  const handleTrackedDownload = () => {
      if (!videoUrl || !currentRenderLogId) return;
      
      // Update Log with download timestamp
      const now = new Date().toISOString();
      PersistenceService.updateRenderLog(currentRenderLogId, { downloaded_at: now });
      logSystemEvent('Video Downloaded', { url: videoUrl, time: now });

      // Trigger Download
      const link = document.createElement('a');
      link.href = videoUrl;
      link.download = `video_${projectState.meta.name || 'export'}_${Date.now()}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  return (
    <MotionDiv variants={staggerContainer} initial="hidden" animate="visible" className="space-y-8">
      <MotionDiv variants={slideUp}>
        <h2 className="text-2xl font-bold text-white">{t.settingsTitle}</h2>
        <p className="text-sm text-gray-400 mt-1">{t.settingsDesc}</p>
      </MotionDiv>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Column 1: Configuration & Data */}
        <MotionDiv variants={slideUp} className="lg:col-span-1 space-y-6">
            
            {/* Global Settings */}
            <Card className="p-5 space-y-4">
                <h3 className="font-bold text-white border-b border-gray-700 pb-2">{t.outputSettings}</h3>
                
                <div className="space-y-3">
                    <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">{t.aspectRatio}</label>
                        <select 
                            value={projectState.settings.aspectRatio}
                            onChange={handleAspectRatioChange}
                            className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2 text-sm text-white focus:ring-brand-500"
                        >
                            <option value="16:9">16:9 (Landscape)</option>
                            <option value="9:16">9:16 (Portrait/Story)</option>
                            <option value="1:1">1:1 (Square)</option>
                        </select>
                    </div>
                    
                    <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1">{t.language}</label>
                        <select 
                            value={projectState.settings.language}
                            onChange={handleLanguageChange}
                            className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2 text-sm text-white focus:ring-brand-500"
                        >
                            <option value="en-US">English (US)</option>
                            <option value="he-IL">Hebrew (IL)</option>
                            <option value="es-ES">Spanish (ES)</option>
                        </select>
                    </div>
                </div>
            </Card>

            {/* Cloud Connection Card */}
            <Card className="p-5 space-y-4 border-l-4 border-l-blue-500 rtl:border-l-0 rtl:border-r-4 rtl:border-r-blue-500">
                <div className="flex items-center gap-2 border-b border-gray-700 pb-2">
                    <CloudLightning className="w-5 h-5 text-blue-400" />
                    <h3 className="font-bold text-white">Firebase Sync</h3>
                </div>

                {isFirebaseConnected ? (
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-green-400 bg-green-900/20 p-3 rounded-lg border border-green-800">
                            <CheckCircle className="w-5 h-5" />
                            <div className="flex-1">
                                <p className="text-sm font-bold">Connected</p>
                                <p className="text-xs opacity-70">Projects syncing to Firestore</p>
                            </div>
                        </div>
                        <Button 
                            variant="destructive" 
                            size="sm" 
                            onClick={handleFirebaseDisconnect}
                            className="w-full"
                        >
                            Disconnect
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <p className="text-xs text-gray-400">
                           Paste your Firebase Config JSON below to enable cloud sync.
                        </p>
                        <textarea
                            value={firebaseConfigInput}
                            onChange={(e) => setFirebaseConfigInput(e.target.value)}
                            className="w-full h-24 bg-black/50 border border-gray-700 rounded text-xs text-gray-300 font-mono p-2 focus:ring-1 focus:ring-blue-500"
                            placeholder='{ "apiKey": "...", "projectId": "..." }'
                        />
                        {connectionError && (
                            <div className="flex items-center gap-2 text-red-400 text-xs">
                                <XCircle className="w-3 h-3" />
                                {connectionError}
                            </div>
                        )}
                        <Button 
                            size="sm" 
                            onClick={handleFirebaseConnect}
                            className="w-full bg-blue-600 hover:bg-blue-500"
                        >
                            Connect Cloud
                        </Button>
                    </div>
                )}
            </Card>

            {/* Data Management */}
            <Card className="p-5 space-y-4">
                <h3 className="font-bold text-white border-b border-gray-700 pb-2">{t.projectData}</h3>
                
                <div className="grid grid-cols-2 gap-3">
                    <Button 
                        variant="secondary" 
                        size="sm" 
                        onClick={handleExport}
                        leftIcon={
                           <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        }
                    >
                        {t.export}
                    </Button>
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleImportTrigger}
                        leftIcon={
                           <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                        }
                    >
                        {t.import}
                    </Button>
                </div>

                <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleImportFile}
                    accept=".json"
                    className="hidden" 
                />

                {importError && (
                    <div className="p-2 bg-red-900/20 border border-red-800 rounded text-xs text-red-200 break-words">
                        <strong>Error:</strong> <SafeRender data={importError} />
                    </div>
                )}
            </Card>
        </MotionDiv>

        {/* Column 2: Render Preview & Action */}
        <MotionDiv variants={slideUp} className="lg:col-span-2">
            <Card className="h-full min-h-[400px] flex flex-col items-center justify-center p-8 bg-black/40 border-dashed border-2 border-gray-800 relative overflow-hidden">
                
                {/* IDLE STATE */}
                {!activeJobId && (
                    <div className="text-center text-gray-500 space-y-4">
                        <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-4xl">🎬</span>
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-white">{t.readyRender}</h3>
                            <p className="text-sm max-w-xs mx-auto mt-2">
                                Review your settings on the left. When you're ready, click the button below to generate your video.
                            </p>
                        </div>
                        <Button 
                            size="lg" 
                            className="bg-gradient-to-r from-brand-600 to-nebula-600 hover:from-brand-500 hover:to-nebula-500 shadow-xl min-w-[200px]"
                            onClick={handleStartRender}
                        >
                            {t.startRender}
                        </Button>
                    </div>
                )}

                {/* POLLING STATE */}
                {activeJobId && status !== 'completed' && status !== 'failed' && (
                    <div className="w-full max-w-sm text-center space-y-4 z-10">
                        <div className="relative w-24 h-24 mx-auto">
                             <svg className="animate-spin w-full h-full text-brand-600" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                             </svg>
                        </div>
                        <h3 className="text-xl font-bold text-white animate-pulse">{t.rendering}</h3>
                        <p className="text-sm text-gray-400">{t.renderDesc}</p>
                        
                        {/* Progress Bar */}
                        <div className="w-full bg-gray-800 rounded-full h-2.5 mt-4 overflow-hidden">
                            <MotionDiv 
                                className="bg-brand-500 h-2.5 rounded-full" 
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                transition={{ duration: 0.5 }}
                            />
                        </div>
                        <p className="text-xs text-right text-gray-500 mt-1">{progress}%</p>
                    </div>
                )}

                {/* COMPLETED STATE (REMOTE OR LOCAL) */}
                {status === 'completed' && (
                    <div className="w-full h-full flex flex-col gap-4">
                        <div className="flex-grow rounded-lg overflow-hidden relative group border border-gray-700">
                             {/* Logic: If remote URL exists, show video. Else, show Client Player */}
                             {videoUrl ? (
                                <video 
                                    src={videoUrl} 
                                    controls 
                                    autoPlay 
                                    className="w-full h-full object-contain" 
                                />
                             ) : (
                                <TimelinePlayer projectState={projectState} />
                             )}
                        </div>
                        
                        <div className="flex justify-end gap-3 items-center">
                            {/* Message explaining local preview */}
                            {!videoUrl && (
                                <span className="text-xs text-gray-400 mr-auto">
                                    Running in Client Preview Mode
                                </span>
                            )}

                            <Button variant="outline" onClick={() => setActiveJobId(null)}>New Render</Button>
                            
                            {videoUrl ? (
                                <Button className="bg-green-600 hover:bg-green-500" onClick={handleTrackedDownload}>
                                    {t.download}
                                </Button>
                            ) : (
                                <Button className="bg-gray-700 cursor-not-allowed opacity-70" title="Cloud rendering required for download">
                                    {t.download}
                                </Button>
                            )}
                        </div>
                    </div>
                )}

                {/* FAILED STATE */}
                {status === 'failed' && (
                    <div className="text-center text-red-400">
                        <span className="text-4xl block mb-2">⚠️</span>
                        <h3 className="text-lg font-bold">Render Failed</h3>
                        <p className="text-sm mb-4 max-w-xs mx-auto">
                            <SafeRender data={renderError || 'An unexpected error occurred during rendering.'} />
                        </p>
                        <Button variant="secondary" onClick={() => setActiveJobId(null)}>Try Again</Button>
                    </div>
                )}

            </Card>
        </MotionDiv>
      </div>
    </MotionDiv>
  );
};