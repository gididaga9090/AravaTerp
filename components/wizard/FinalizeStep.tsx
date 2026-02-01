import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ProjectState } from '../../types/index';
import { Button } from '../Button';
import { Card } from '../Card';
import { SafeRender } from '../SafeRender';
import { VideoRenderService } from '../../services/videoRenderService';
import { mapProjectToTimeline } from '../../lib/renderer';
import { useRenderStatus } from '../../hooks/useRenderStatus';
import { logSystemEvent } from '../../lib/logger';
import { slideUp, staggerContainer } from '../../lib/animations';

interface FinalizeStepProps {
  projectState: ProjectState;
}

// Cast motion components to any to resolve IntrinsicAttributes type errors
const MotionDiv = motion.div as any;

export const FinalizeStep: React.FC<FinalizeStepProps> = ({ projectState }) => {
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  
  // Polling Hook
  const { status, progress, videoUrl, error } = useRenderStatus(activeJobId);

  const handleStartRender = async () => {
    try {
      logSystemEvent('Finalize: Starting render sequence...');
      
      // 1. Map to Timeline (pure function)
      const renderPayload = mapProjectToTimeline(projectState);
      
      // 2. Submit Job (Mock Service)
      // In a real app, we would type-cast projectState to VideoProject correctly or create a wrapper.
      // Here we mock the ID for the service call.
      const mockProject = { ...projectState, id: 'temp-id', user_id: 'user-1', name: projectState.meta.name, data: projectState, status: 'draft' } as any;
      
      const job = await VideoRenderService.createRenderJob(mockProject);
      
      setActiveJobId(job.id);

    } catch (err) {
      logSystemEvent('Render Trigger Failed', err, 'error');
      alert('Failed to start render. Check logs.');
    }
  };

  return (
    <MotionDiv variants={staggerContainer} initial="hidden" animate="visible" className="space-y-8">
      <MotionDiv variants={slideUp}>
         <h2 className="text-2xl font-bold text-white">4. Finalize & Render</h2>
         <p className="text-sm text-gray-400 mt-1">Review your configuration and generate the final video.</p>
      </MotionDiv>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Summary Column */}
        <MotionDiv variants={slideUp} className="lg:col-span-1 space-y-4">
             <Card className="p-5 space-y-4">
                <h3 className="font-bold text-white border-b border-gray-700 pb-2">Project Summary</h3>
                
                <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                        <span className="text-gray-400">Name</span>
                        <span className="text-white font-medium text-right"><SafeRender data={projectState.meta.name} /></span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-400">Format</span>
                        <span className="text-white font-medium"><SafeRender data={projectState.settings.aspectRatio} /></span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-400">Duration</span>
                        <span className="text-white font-medium"><SafeRender data={projectState.script.totalDuration} />s</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-400">Assets</span>
                        <span className="text-white font-medium"><SafeRender data={projectState.assets.length} /></span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-400">Music</span>
                        <span className="text-gold-500 font-medium text-xs">
                            <SafeRender data={projectState.settings.backgroundMusicId || 'None'} />
                        </span>
                    </div>
                </div>

                {!activeJobId && (
                    <Button 
                        size="lg" 
                        className="w-full mt-4 bg-gradient-to-r from-brand-600 to-nebula-600 hover:from-brand-500 hover:to-nebula-500 shadow-xl"
                        onClick={handleStartRender}
                    >
                        Render Video
                    </Button>
                )}
             </Card>
        </MotionDiv>

        {/* Preview / Status Column */}
        <MotionDiv variants={slideUp} className="lg:col-span-2">
            <Card className="h-full min-h-[400px] flex flex-col items-center justify-center p-8 bg-black/40 border-dashed border-2 border-gray-800 relative overflow-hidden">
                
                {/* IDLE STATE */}
                {!activeJobId && (
                    <div className="text-center text-gray-500">
                        <span className="text-4xl block mb-2">🎬</span>
                        <p>Ready to Render</p>
                    </div>
                )}

                {/* POLLING STATE */}
                {activeJobId && status !== 'completed' && status !== 'failed' && (
                    <div className="w-full max-w-sm text-center space-y-4 z-10">
                        <div className="relative w-20 h-20 mx-auto">
                             <svg className="animate-spin w-full h-full text-brand-600" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                             </svg>
                        </div>
                        <h3 className="text-xl font-bold text-white animate-pulse">Rendering Video...</h3>
                        <p className="text-sm text-gray-400">Using Gemini Orchestrator Engine</p>
                        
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

                {/* COMPLETED STATE */}
                {status === 'completed' && videoUrl && (
                    <div className="w-full h-full flex flex-col gap-4">
                        <div className="flex-grow bg-black rounded-lg overflow-hidden relative group">
                            <video 
                                src={videoUrl} 
                                controls 
                                autoPlay 
                                className="w-full h-full object-contain" 
                            />
                        </div>
                        <div className="flex justify-end gap-3">
                            <Button variant="outline" onClick={() => setActiveJobId(null)}>New Render</Button>
                            <a href={videoUrl} download="marketing_video.mp4">
                                <Button className="bg-green-600 hover:bg-green-500">Download MP4</Button>
                            </a>
                        </div>
                    </div>
                )}

                {/* FAILED STATE */}
                {status === 'failed' && (
                    <div className="text-center text-red-400">
                        <span className="text-4xl block mb-2">⚠️</span>
                        <h3 className="text-lg font-bold">Render Failed</h3>
                        <p className="text-sm mb-4"><SafeRender data={error} /></p>
                        <Button variant="secondary" onClick={() => setActiveJobId(null)}>Try Again</Button>
                    </div>
                )}

            </Card>
        </MotionDiv>
      </div>
    </MotionDiv>
  );
};