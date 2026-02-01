import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ProjectMeta, ScriptData, ScriptFrame, FrameStyling, ProjectSettings } from '../../types/index';
import { Button } from '../Button';
import { SafeRender } from '../SafeRender';
import { GoogleAIService } from '../../services/googleAIService';
import { GoogleSpeechService } from '../../services/googleSpeechService';
import { logSystemEvent } from '../../lib/logger';
import { slideUp, staggerContainer } from '../../lib/animations';

interface ScriptStepProps {
  meta: ProjectMeta;
  script: ScriptData;
  settings: ProjectSettings;
  onMetaChange: (meta: Partial<ProjectMeta>) => void;
  onScriptChange: (script: ScriptData) => void;
  t: any;
}

// Cast motion components to any to resolve IntrinsicAttributes type errors
const MotionDiv = motion.div as any;

const DEFAULT_STYLING: FrameStyling = {
  position: 'bottom',
  textColor: '#ffffff',
  bgOpacity: 60,
  fontSize: 'lg'
};

const COLOR_PRESETS = [
  '#FFFFFF', // White
  '#F59E0B', // Gold/Yellow
  '#000000', // Black
  '#EF4444', // Red
  '#3B82F6', // Blue
  '#10B981'  // Green
];

export const ScriptStep: React.FC<ScriptStepProps> = ({ 
  meta, 
  script,
  settings, 
  onMetaChange, 
  onScriptChange,
  t
}) => {
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
  const [voiceName, setVoiceName] = useState<string>(script.voiceProfile || 'Kore');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [generationProgress, setGenerationProgress] = useState<string>('');

  const handleScriptGeneration = async () => {
    if (!meta.name || !meta.audience) return;
    
    setIsGeneratingScript(true);
    try {
      logSystemEvent('Script: Generating...', { ...meta, lang: settings.language });
      const frames = await GoogleAIService.generateScript(
        meta.name, 
        meta.audience, 
        meta.tone,
        meta.targetDuration,
        settings.language || 'en-US'
      );
      
      const styledFrames = frames.map(f => ({
          ...f,
          styling: { ...DEFAULT_STYLING }
      }));
      
      onScriptChange({
        ...script,
        frames: styledFrames,
        totalDuration: frames.reduce((acc: number, f: ScriptFrame) => acc + (f.durationSeconds || 0), 0),
        generatedAt: new Date().toISOString()
      });
      
      logSystemEvent('Script: Generated successfully');
    } catch (error) {
      logSystemEvent('Script Generation Failed', error, 'error');
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleVoiceoverGeneration = async () => {
    if (script.frames.length === 0) {
      alert("No script content to generate audio from.");
      return;
    }

    setVoiceError(null);
    setIsGeneratingVoice(true);
    setGenerationProgress('Starting...');
    
    try {
      // Cleanup old URLs
      script.frames.forEach(f => {
          if (f.audioUrl) URL.revokeObjectURL(f.audioUrl);
      });
      if (script.voiceoverUrl) URL.revokeObjectURL(script.voiceoverUrl);

      const newFrames = [...script.frames];
      let successCount = 0;

      for (let i = 0; i < script.frames.length; i++) {
        const frame = script.frames[i];
        
        if (!frame.content.trim()) continue;

        setGenerationProgress(`${t.synthesizing} (${i + 1}/${script.frames.length})`);
        
        try {
           const url = await GoogleSpeechService.generateSpeech(frame.content, voiceName);
           newFrames[i] = { ...newFrames[i], audioUrl: url };
           successCount++;
        } catch (e) {
           console.error(`Failed to generate audio for frame ${i}`, e);
        }
        
        await new Promise(r => setTimeout(r, 200));
      }

      if (successCount === 0) {
          throw new Error("Failed to generate any audio segments.");
      }

      onScriptChange({
        ...script,
        frames: newFrames,
        voiceoverUrl: undefined, 
        voiceProfile: voiceName
      });
      
      logSystemEvent('Voiceover: Generated successfully', { count: successCount });

    } catch (error: any) {
      const msg = error.message || "Unknown error";
      setVoiceError(`Failed: ${msg}`);
      logSystemEvent('Voiceover Generation Failed', error, 'error');
    } finally {
      setIsGeneratingVoice(false);
      setGenerationProgress('');
    }
  };

  const updateFrame = (index: number, updates: Partial<ScriptFrame>) => {
      const newFrames = [...script.frames];
      newFrames[index] = { ...newFrames[index], ...updates };
      onScriptChange({ ...script, frames: newFrames });
  };

  const updateFrameStyle = (index: number, styleUpdates: Partial<FrameStyling>) => {
      const newFrames = [...script.frames];
      const currentStyle = newFrames[index].styling || DEFAULT_STYLING;
      newFrames[index] = { 
          ...newFrames[index], 
          styling: { ...currentStyle, ...styleUpdates } 
      };
      onScriptChange({ ...script, frames: newFrames });
  };

  const hasGeneratedAudio = script.frames.some(f => !!f.audioUrl);

  return (
    <MotionDiv variants={staggerContainer} initial="hidden" animate="visible" className="space-y-8">
      <MotionDiv variants={slideUp} className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
           <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t.scriptTitle}</h2>
           <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
             {t.scriptDesc}
           </p>
        </div>
      </MotionDiv>

      {/* Input Section */}
      <MotionDiv variants={slideUp} className="grid grid-cols-1 md:grid-cols-4 gap-6">
         <div className="md:col-span-1 space-y-4 bg-white dark:bg-gray-900/30 p-6 rounded-xl border border-gray-200 dark:border-gray-800 h-fit shadow-sm dark:shadow-none">
             <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">{t.projName}</label>
                <input 
                    type="text"
                    value={meta.name}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => onMetaChange({ name: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-700 rounded-lg p-2.5 text-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all text-gray-900 dark:text-white"
                    placeholder={t.placeholderName}
                />
             </div>
             <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">{t.targetAudience}</label>
                <input 
                    type="text"
                    value={meta.audience}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => onMetaChange({ audience: e.target.value })}
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-700 rounded-lg p-2.5 text-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all text-gray-900 dark:text-white"
                    placeholder={t.placeholderAudience}
                />
             </div>
             <div className="grid grid-cols-2 gap-2">
                 <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">{t.tone}</label>
                    <select 
                        value={meta.tone}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onMetaChange({ tone: e.target.value })}
                        className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-700 rounded-lg p-2.5 text-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all text-gray-900 dark:text-white"
                    >
                        <option value="Exciting">{t.exciting}</option>
                        <option value="Professional">{t.professional}</option>
                        <option value="Dramatic">{t.dramatic}</option>
                        <option value="Humorous">{t.humorous}</option>
                        <option value="Minimalist">{t.minimalist}</option>
                    </select>
                 </div>
                 <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">{t.seconds}</label>
                    <input 
                        type="number"
                        min={5}
                        max={300}
                        value={meta.targetDuration || 30}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => onMetaChange({ targetDuration: parseInt(e.target.value) || 30 })}
                        className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-700 rounded-lg p-2.5 text-sm focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all text-gray-900 dark:text-white text-center"
                    />
                 </div>
             </div>
             
             <Button 
                onClick={handleScriptGeneration} 
                isLoading={isGeneratingScript}
                disabled={!meta.name || !meta.audience}
                className="w-full mt-2"
                leftIcon={<span>✨</span>}
             >
                {isGeneratingScript ? t.writing : t.genScript}
             </Button>

             {/* Stats Footer */}
             {script.frames.length > 0 && (
                 <div className="pt-4 border-t border-gray-200 dark:border-gray-800 space-y-4">
                    <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
                        {t.totalDur}: <span className="text-gray-900 dark:text-white font-bold">{script.totalDuration}s</span>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{t.voiceAi}</label>
                        <div className="flex flex-col gap-2">
                            <div className="flex gap-2">
                                <select 
                                    value={voiceName}
                                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setVoiceName(e.target.value)}
                                    className="bg-gray-50 dark:bg-gray-950 border border-gray-300 dark:border-gray-700 text-xs text-gray-900 dark:text-white rounded px-2 py-2 flex-1 focus:ring-1 focus:ring-brand-500"
                                >
                                    <option value="Kore">Kore (Balanced)</option>
                                    <option value="Puck">Puck (Energetic)</option>
                                    <option value="Fenrir">Fenrir (Deep)</option>
                                    <option value="Zephyr">Zephyr (Soft)</option>
                                </select>
                                <Button 
                                    size="sm" 
                                    variant="secondary"
                                    onClick={handleVoiceoverGeneration}
                                    isLoading={isGeneratingVoice}
                                    className="min-w-[80px]"
                                >
                                    {isGeneratingVoice ? '...' : `🎙️ ${t.genVoice}`}
                                </Button>
                            </div>
                            
                            {/* Visual Feedback for Voiceover */}
                            {isGeneratingVoice && (
                                <div className="text-[10px] text-brand-600 dark:text-brand-400 animate-pulse text-center font-mono">
                                    {generationProgress}
                                </div>
                            )}
                            {voiceError && (
                                <div className="text-[10px] text-red-500 dark:text-red-400 text-center bg-red-100 dark:bg-red-900/20 p-1 rounded">
                                    {voiceError}
                                </div>
                            )}
                        </div>
                    </div>

                     {(hasGeneratedAudio || script.voiceoverUrl) && (
                         <div className="bg-green-100 dark:bg-green-900/10 border border-green-200 dark:border-green-800/50 p-2 rounded-lg animate-fade-in">
                             <div className="flex items-center gap-2 mb-1">
                                 <svg className="w-3 h-3 text-green-600 dark:text-green-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                                 <span className="text-[10px] font-bold text-green-700 dark:text-green-400 uppercase">{t.voiceReady}</span>
                             </div>
                             {script.voiceoverUrl ? (
                                <audio controls src={script.voiceoverUrl} className="w-full h-6 opacity-90" />
                             ) : (
                                <div className="text-[10px] text-gray-500 dark:text-gray-400 italic">Audio synced per frame</div>
                             )}
                         </div>
                     )}
                 </div>
             )}
         </div>

         {/* Editable Frames List */}
         <div className="md:col-span-3 space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
             {script.frames.length === 0 ? (
                 <div className="flex flex-col items-center justify-center h-full text-gray-500 space-y-4 border-2 border-dashed border-gray-300 dark:border-gray-800 rounded-xl p-10">
                     <span className="text-4xl opacity-50">📝</span>
                     <p>{t.scriptDesc}</p>
                 </div>
             ) : (
                 script.frames.map((frame, idx) => (
                     <div key={frame.id || idx} className="bg-white dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-4 flex flex-col gap-4 relative group hover:border-brand-500/50 transition-colors shadow-sm dark:shadow-none">
                         <div className="absolute top-2 left-2 md:left-auto md:right-2 flex gap-2 items-center">
                             {frame.audioUrl && (
                                 <span className="text-[10px] bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-400 px-1.5 py-0.5 rounded border border-green-200 dark:border-green-800" title="Audio generated">
                                     ♫
                                 </span>
                             )}
                             <span className="text-[10px] font-mono text-gray-500 dark:text-gray-600">
                                 #{idx + 1} • {frame.durationSeconds}s
                             </span>
                         </div>
                         
                         {/* Content Editor */}
                         <div className="flex-1">
                             <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase mb-1">{t.textContent}</label>
                             <textarea
                                value={frame.content}
                                onChange={(e) => updateFrame(idx, { content: e.target.value })}
                                className="w-full bg-gray-50 dark:bg-black/30 border border-gray-300 dark:border-gray-700 rounded-lg p-2 text-sm text-gray-900 dark:text-white focus:ring-1 focus:ring-brand-500 min-h-[60px]"
                                dir={settings.language === 'he-IL' ? 'rtl' : 'ltr'}
                                placeholder="Enter caption text..."
                             />
                         </div>

                         {/* Styling Controls */}
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-end bg-gray-50 dark:bg-black/20 p-3 rounded-lg border border-gray-200 dark:border-white/5">
                             
                             {/* Position - CLEARER BUTTONS */}
                             <div className="lg:col-span-4">
                                 <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase mb-1">{t.textPos}</label>
                                 <div className="flex bg-gray-200 dark:bg-gray-950 rounded-lg p-1 gap-1 border border-gray-300 dark:border-gray-800">
                                     {(['top', 'center', 'bottom'] as const).map(pos => {
                                         const isActive = (frame.styling?.position || 'bottom') === pos;
                                         return (
                                            <button
                                                key={pos}
                                                onClick={() => updateFrameStyle(idx, { position: pos })}
                                                className={`
                                                    flex-1 py-1.5 px-2 rounded-md text-xs font-medium transition-all flex items-center justify-center gap-2
                                                    ${isActive 
                                                        ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/50 ring-1 ring-white/20' 
                                                        : 'text-gray-500 hover:text-gray-700 dark:text-gray-500 dark:hover:text-gray-300 hover:bg-white/50 dark:hover:bg-white/5'
                                                    }
                                                `}
                                                title={`Align ${pos}`}
                                            >
                                                {pos === 'top' && (
                                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
                                                )}
                                                {pos === 'center' && (
                                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" /></svg>
                                                )}
                                                {pos === 'bottom' && (
                                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
                                                )}
                                            </button>
                                         );
                                     })}
                                 </div>
                             </div>

                             {/* Color Presets */}
                             <div className="lg:col-span-4">
                                 <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase mb-1">{t.textColor}</label>
                                 <div className="flex items-center gap-2 flex-wrap">
                                     {COLOR_PRESETS.map(color => (
                                         <button
                                            key={color}
                                            onClick={() => updateFrameStyle(idx, { textColor: color })}
                                            className={`
                                                w-6 h-6 rounded-full border border-gray-300 dark:border-gray-600 shadow-sm transition-transform hover:scale-110
                                                ${(frame.styling?.textColor || '#ffffff') === color ? 'ring-2 ring-brand-500 ring-offset-1 ring-offset-white dark:ring-offset-gray-900 scale-110' : ''}
                                            `}
                                            style={{ backgroundColor: color }}
                                            title={color}
                                         />
                                     ))}
                                     <div className="relative group">
                                        <input 
                                            type="color" 
                                            value={frame.styling?.textColor || '#ffffff'}
                                            onChange={(e) => updateFrameStyle(idx, { textColor: e.target.value })}
                                            className="w-6 h-6 rounded-full overflow-hidden cursor-pointer opacity-0 absolute inset-0 z-10"
                                        />
                                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-red-500 via-green-500 to-blue-500 border border-gray-300 dark:border-gray-600 flex items-center justify-center">
                                            <span className="text-[8px] text-white font-bold">+</span>
                                        </div>
                                     </div>
                                 </div>
                             </div>

                             {/* Font Size */}
                             <div className="lg:col-span-2">
                                <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase mb-1">{t.fontSize}</label>
                                <select 
                                    value={frame.styling?.fontSize || 'lg'}
                                    onChange={(e) => updateFrameStyle(idx, { fontSize: e.target.value as any })}
                                    className="w-full bg-white dark:bg-gray-950 border border-gray-300 dark:border-gray-700 text-xs text-gray-900 dark:text-white rounded-lg py-1.5 px-2 focus:ring-1 focus:ring-brand-500"
                                >
                                    <option value="sm">Small</option>
                                    <option value="md">Medium</option>
                                    <option value="lg">Large</option>
                                    <option value="xl">X-Large</option>
                                </select>
                             </div>

                             {/* BG Opacity */}
                             <div className="lg:col-span-2">
                                 <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase mb-1">
                                     {t.background}
                                 </label>
                                 <div className="flex items-center gap-2">
                                     <input 
                                        type="range"
                                        min="0"
                                        max="100"
                                        step="10"
                                        value={frame.styling?.bgOpacity ?? 60}
                                        onChange={(e) => updateFrameStyle(idx, { bgOpacity: parseInt(e.target.value) })}
                                        className="w-full accent-brand-500 h-1.5 bg-gray-300 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                                     />
                                     <span className="text-[10px] text-gray-500 dark:text-gray-400 w-6">{frame.styling?.bgOpacity ?? 60}%</span>
                                 </div>
                             </div>

                         </div>
                         
                         <div className="text-[10px] text-gray-500 dark:text-gray-600 italic truncate pl-1">
                             {t.visualCue}: <SafeRender data={frame.visualDescription} />
                         </div>
                     </div>
                 ))
             )}
         </div>
      </MotionDiv>
    </MotionDiv>
  );
};