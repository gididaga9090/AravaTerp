import React, { useState, useEffect, useRef } from 'react';
import { ProjectState, ScriptFrame, Asset } from '../types/index';
import { SafeRender } from './SafeRender';
import { AnimatePresence, motion } from 'framer-motion';

// Mock URLs for background music demo
const MUSIC_SOURCES: Record<string, string> = {
  'upbeat_tech': 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=future-technology-corporate-118804.mp3', 
  'corporate_calm': 'https://cdn.pixabay.com/download/audio/2022/02/07/audio_1821035e39.mp3?filename=business-presentation-corporate-9486.mp3', 
  'cinematic_epic': 'https://cdn.pixabay.com/download/audio/2022/03/10/audio_c8c8a73467.mp3?filename=epic-cinematic-trailer-9556.mp3', 
  'lofi_chill': 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_db65dadf58.mp3?filename=chill-lofi-song-8464.mp3', 
};

// Cast motion components to any to resolve IntrinsicAttributes type errors
const MotionDiv = motion.div as any;

// --- High Fidelity Simulation Screens ---
// These components visually mimic the real application steps for the tutorial video.

const SimulationScreen: React.FC<{ type?: string, active: boolean }> = ({ type, active }) => {
  // Common container that mimics the app window
  const Container = ({ children, stepTitle, stepNum }: { children?: React.ReactNode, stepTitle: string, stepNum: string }) => (
    <div className="w-full h-full bg-gray-900 flex flex-col relative overflow-hidden font-sans border border-gray-700" dir="rtl">
      {/* App Header Bar Mockup */}
      <div className="h-12 bg-gray-950 border-b border-gray-800 flex items-center px-4 justify-between shrink-0">
          <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
          </div>
          <div className="bg-gray-800 px-3 py-1 rounded text-[10px] text-gray-400 font-mono">
              MarketGen Studio / {stepTitle}
          </div>
          <div className="w-4"></div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
          {/* Sidebar Mockup */}
          <div className="w-16 bg-gray-950 border-l border-gray-800 flex flex-col items-center py-4 gap-4">
               <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${stepNum === '1' ? 'bg-brand-600 text-white' : 'bg-gray-800 text-gray-500'}`}>1</div>
               <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${stepNum === '2' ? 'bg-brand-600 text-white' : 'bg-gray-800 text-gray-500'}`}>2</div>
               <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${stepNum === '3' ? 'bg-brand-600 text-white' : 'bg-gray-800 text-gray-500'}`}>3</div>
               <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${stepNum === '4' ? 'bg-brand-600 text-white' : 'bg-gray-800 text-gray-500'}`}>4</div>
          </div>

          {/* Canvas */}
          <div className="flex-1 bg-gradient-to-br from-gray-900 to-gray-800 p-6 relative">
              {children}
              
              {/* Animated Cursor Mockup */}
              <AnimatePresence>
                {active && (
                    <MotionDiv 
                        initial={{ opacity: 0, x: 50, y: 50 }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        transition={{ duration: 2, repeat: Infinity, repeatType: "mirror" }}
                        className="absolute z-50 pointer-events-none drop-shadow-2xl"
                        style={{ bottom: '20%', left: '20%' }}
                    >
                        <svg className="w-6 h-6 text-white drop-shadow-md" fill="currentColor" viewBox="0 0 24 24"><path d="M7 2l12 11.2-5.8.5 3.3 7.3-2.2.9-3.2-7.4-4.4 4V2z"/></svg>
                    </MotionDiv>
                )}
              </AnimatePresence>
          </div>
      </div>
    </div>
  );

  if (type === 'media_screen') {
      return (
          <Container stepTitle="Media Library" stepNum="1">
              <div className="flex flex-col h-full gap-4">
                  <div className="flex justify-between items-center">
                      <div>
                          <div className="h-4 w-32 bg-white/20 rounded mb-2"></div>
                          <div className="h-2 w-48 bg-white/10 rounded"></div>
                      </div>
                      <div className="flex gap-2">
                           <div className="h-8 w-24 bg-blue-600 rounded flex items-center justify-center text-[10px] text-white">Google Photos</div>
                           <div className="h-8 w-24 bg-brand-600 rounded flex items-center justify-center text-[10px] text-white">Upload</div>
                      </div>
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                      {[1,2,3,4,5,6,7,8].map((i) => (
                          <MotionDiv 
                            key={i}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.1 }}
                            className="aspect-square bg-gray-700 rounded-lg border border-gray-600 relative overflow-hidden group"
                          >
                              <div className={`absolute inset-0 opacity-50 bg-gradient-to-br ${
                                  i % 3 === 0 ? 'from-pink-500 to-rose-500' :
                                  i % 3 === 1 ? 'from-blue-500 to-cyan-500' :
                                  'from-emerald-500 to-teal-500'
                              }`} />
                              {i === 1 && <div className="absolute top-1 right-1 w-3 h-3 bg-green-500 rounded-full border border-white"></div>}
                          </MotionDiv>
                      ))}
                  </div>
              </div>
          </Container>
      );
  }

  if (type === 'script_screen') {
      return (
          <Container stepTitle="AI Script" stepNum="2">
              <div className="flex h-full gap-4">
                  {/* Left Panel: Inputs */}
                  <div className="w-1/3 bg-gray-800/50 rounded-lg p-3 space-y-3 border border-gray-700">
                      <div className="space-y-1">
                          <div className="h-2 w-16 bg-gray-500 rounded"></div>
                          <div className="h-8 w-full bg-gray-900 rounded border border-gray-700"></div>
                      </div>
                      <div className="space-y-1">
                          <div className="h-2 w-16 bg-gray-500 rounded"></div>
                          <div className="h-8 w-full bg-gray-900 rounded border border-gray-700"></div>
                      </div>
                      <div className="h-8 w-full bg-gradient-to-r from-brand-600 to-purple-600 rounded mt-4 opacity-80"></div>
                  </div>
                  
                  {/* Right Panel: Script Frames */}
                  <div className="w-2/3 space-y-3">
                      {[1, 2, 3].map((i) => (
                          <MotionDiv 
                            key={i}
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: i * 0.2 }}
                            className="bg-gray-800 border border-gray-700 p-3 rounded-lg flex gap-3"
                          >
                              <div className="w-12 h-12 bg-gray-700 rounded shrink-0"></div>
                              <div className="flex-1 space-y-2">
                                  <div className="h-2 w-full bg-gray-600 rounded"></div>
                                  <div className="h-2 w-3/4 bg-gray-600 rounded"></div>
                                  <div className="flex gap-2 mt-1">
                                      <div className="h-4 w-12 bg-gray-700 rounded-full"></div>
                                      <div className="h-4 w-12 bg-gray-700 rounded-full"></div>
                                  </div>
                              </div>
                          </MotionDiv>
                      ))}
                  </div>
              </div>
          </Container>
      );
  }
  
  if (type === 'style_screen') {
      return (
           <Container stepTitle="Style & Design" stepNum="3">
               <div className="grid grid-cols-2 gap-6 h-full">
                   {/* Captions & Theme */}
                   <div className="space-y-4">
                       <div className="bg-gray-800 border border-gray-700 p-4 rounded-xl">
                           <div className="flex justify-between items-center mb-3">
                               <div className="h-3 w-20 bg-white/50 rounded"></div>
                               <div className="w-8 h-4 bg-green-500 rounded-full"></div>
                           </div>
                           <div className="space-y-2">
                               <div className="h-8 w-full bg-gray-900 rounded border border-gray-600"></div>
                           </div>
                       </div>
                       
                       <div className="grid grid-cols-3 gap-2">
                           <div className="aspect-square rounded-lg bg-gray-800 border-2 border-brand-500 flex items-center justify-center">
                               <div className="w-6 h-6 rounded-full bg-white/10"></div>
                           </div>
                           <div className="aspect-square rounded-lg bg-gray-800 border border-gray-700"></div>
                           <div className="aspect-square rounded-lg bg-gray-800 border border-gray-700"></div>
                       </div>
                   </div>

                   {/* Music Selection */}
                   <div className="bg-gray-800 border border-gray-700 p-4 rounded-xl flex flex-col gap-2">
                       <div className="h-3 w-24 bg-white/50 rounded mb-2"></div>
                       {[1,2,3,4].map(i => (
                           <div key={i} className={`h-10 rounded flex items-center px-2 gap-2 ${i === 2 ? 'bg-brand-900/50 border border-brand-500/50' : 'bg-gray-900'}`}>
                               <div className="w-6 h-6 rounded bg-gray-700"></div>
                               <div className="h-2 w-20 bg-gray-600 rounded"></div>
                           </div>
                       ))}
                   </div>
               </div>
           </Container>
      );
  }

  // Render Screen
  return (
      <Container stepTitle="Render & Finish" stepNum="4">
          <div className="flex items-center justify-center h-full">
              <div className="bg-black/40 border border-gray-700 rounded-2xl p-8 w-2/3 text-center backdrop-blur-sm">
                  <MotionDiv 
                     animate={{ rotate: 360 }}
                     transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                     className="w-20 h-20 rounded-full border-4 border-gray-800 border-t-brand-500 mx-auto mb-6"
                  />
                  <div className="h-4 w-32 bg-white/20 rounded mx-auto mb-2"></div>
                  <div className="h-2 w-16 bg-white/10 rounded mx-auto mb-6"></div>
                  
                  <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
                      <MotionDiv 
                         animate={{ width: ["0%", "45%", "80%", "100%"] }}
                         transition={{ duration: 6, ease: "easeInOut", repeat: Infinity }}
                         className="h-full bg-gradient-to-r from-brand-600 to-purple-600"
                      />
                  </div>
              </div>
          </div>
      </Container>
  );
};

interface TimelinePlayerProps {
  projectState: ProjectState;
}

export const TimelinePlayer: React.FC<TimelinePlayerProps> = ({ projectState }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [failedAssets, setFailedAssets] = useState<Set<string>>(new Set());
  
  // Refs
  const requestRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  
  const audioRef = useRef<HTMLAudioElement>(null);  
  const musicRef = useRef<HTMLAudioElement>(null);
  
  // To prevent audio looping overlap issues
  const currentAudioSrcRef = useRef<string | null>(null);

  const { assets, script, settings } = projectState;
  const totalDuration = script.totalDuration || 30;

  // Resolve Music URL
  const musicUrl = settings.backgroundMusicUrl || (settings.backgroundMusicId ? MUSIC_SOURCES[settings.backgroundMusicId] : undefined);

  // --- Frame Logic ---
  const getActiveFrameInfo = (time: number) => {
    let accumulated = 0;
    for (let i = 0; i < script.frames.length; i++) {
        const frame = script.frames[i];
        const dur = frame.durationSeconds || 5;
        if (time >= accumulated && time < accumulated + dur) {
            return { frame, index: i, startTime: accumulated };
        }
        accumulated += dur;
    }
    return { 
        frame: script.frames[script.frames.length - 1], 
        index: script.frames.length - 1, 
        startTime: accumulated 
    };
  };

  const activeInfo = getActiveFrameInfo(currentTime);
  const activeFrame = activeInfo?.frame;
  const activeIndex = activeInfo?.index || 0;

  // --- Main Animation Loop ---
  const animate = (time: number) => {
    if (startTimeRef.current === null) {
        startTimeRef.current = time - (currentTime * 1000);
    }
    
    // Calculate precise time delta
    const elapsed = (time - startTimeRef.current) / 1000;
    
    if (elapsed >= totalDuration) {
      handleStop();
      return;
    }

    setCurrentTime(elapsed);
    lastFrameTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animate);
  };

  // --- Audio Management ---
  useEffect(() => {
    if (!isPlaying) {
        if (audioRef.current) audioRef.current.pause();
        if (musicRef.current) musicRef.current.pause();
        return;
    }

    // 1. Music (Looping Background)
    if (musicRef.current && musicUrl) {
        if (musicRef.current.paused) {
             musicRef.current.volume = 0.15;
             musicRef.current.play().catch(() => {});
        }
        // Sync check (coarse)
        if (Math.abs(musicRef.current.currentTime - (currentTime % musicRef.current.duration)) > 0.5) {
             musicRef.current.currentTime = currentTime % musicRef.current.duration;
        }
    }

    // 2. Voiceover (Smart Sequencing)
    if (audioRef.current && activeFrame) {
        const desiredSrc = activeFrame.audioUrl || script.voiceoverUrl;
        
        if (desiredSrc) {
            // Case A: New Audio Source Needed
            if (currentAudioSrcRef.current !== desiredSrc) {
                currentAudioSrcRef.current = desiredSrc;
                audioRef.current.src = desiredSrc;
                
                // If using global voiceover, sync time. If per-frame, reset to 0.
                if (desiredSrc === script.voiceoverUrl) {
                     audioRef.current.currentTime = currentTime;
                } else {
                     audioRef.current.currentTime = 0;
                }
                
                audioRef.current.play().catch(e => console.warn("Audio play failed", e));
            } 
            // Case B: Same Source, check if paused (e.g. buffering finished)
            else if (audioRef.current.paused && audioRef.current.readyState >= 2) {
                audioRef.current.play().catch(() => {});
            }
        }
    }
  }, [isPlaying, activeFrame?.id, currentTime]); // Re-evaluate on frame change or play state

  // Handle Play/Pause
  const togglePlay = () => {
    if (currentTime >= totalDuration) {
      handleSeek(0);
      // Small timeout to allow seek to process before starting
      setTimeout(() => setIsPlaying(true), 100);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const handleStop = () => {
    setIsPlaying(false);
    setCurrentTime(totalDuration);
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    startTimeRef.current = null;
  };

  const handleSeek = (newTime: number) => {
    const clamped = Math.max(0, Math.min(newTime, totalDuration));
    setCurrentTime(clamped);
    startTimeRef.current = null; // Reset start reference for loop
    
    // Reset Audio State
    currentAudioSrcRef.current = null;
    if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
    }
  };

  useEffect(() => {
    if (isPlaying) {
        requestRef.current = requestAnimationFrame(animate);
    } else {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
        startTimeRef.current = null;
    }
    return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isPlaying]);

  // Asset Rendering Logic
  const activeAsset = assets.length > 0 ? assets[activeIndex % assets.length] : null;
  const isSimulation = activeAsset?.source === 'system_simulation';
  const styling = activeFrame?.styling || { position: 'bottom', textColor: '#ffffff', bgOpacity: 60, fontSize: 'lg' };

  return (
    <div className="w-full h-full flex flex-col bg-black rounded-lg overflow-hidden border border-gray-700 shadow-2xl relative group select-none">
      
      {/* Hidden Audio Elements */}
      <audio ref={audioRef} preload="auto" />
      {musicUrl && <audio ref={musicRef} src={musicUrl} preload="auto" loop />}

      {/* Viewport */}
      <div className="relative flex-grow overflow-hidden bg-gray-950 flex items-center justify-center">
        
        {/* RENDER CONTENT: Image vs Simulation vs Video */}
        {activeAsset ? (
           isSimulation ? (
               <SimulationScreen 
                   type={activeAsset.metadata?.simulationType} 
                   active={isPlaying} 
               />
           ) : activeAsset.type === 'video' ? (
             <video 
                src={activeAsset.url} 
                className="w-full h-full object-cover" 
                muted 
             />
           ) : (
             <img 
                src={activeAsset.url} 
                className="w-full h-full object-contain bg-black"
                style={{ 
                    animation: isPlaying ? `kenburns ${activeFrame?.durationSeconds || 5}s ease-out` : 'none' 
                }}
             />
           )
        ) : (
            <div className="text-gray-500">No Asset</div>
        )}

        {/* Captions Overlay (Standard) */}
        {settings.showCaptions && activeFrame?.content && (
             <div className="absolute bottom-10 left-0 right-0 text-center px-8 pointer-events-none z-20">
                 <span 
                    className="inline-block px-4 py-2 rounded-xl text-xl font-bold backdrop-blur-sm"
                    style={{ 
                        color: styling.textColor,
                        backgroundColor: `rgba(0,0,0,${styling.bgOpacity / 100})`,
                        fontFamily: settings.language === 'he-IL' ? 'Heebo' : 'Inter'
                    }}
                 >
                     <SafeRender data={activeFrame.content} />
                 </span>
             </div>
        )}

        {/* Play Overlay */}
        {!isPlaying && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/40 hover:bg-black/30 transition-colors cursor-pointer" onClick={togglePlay}>
                <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/40 shadow-xl hover:scale-110 transition-transform">
                     <svg className="w-10 h-10 text-white ml-2" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                </div>
            </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="bg-gray-900 p-3 border-t border-gray-800 flex flex-col gap-3 relative z-30" dir="ltr">
        <div 
            className="w-full h-1.5 bg-gray-700 rounded-full overflow-hidden cursor-pointer group/bar py-1 hover:h-2.5 transition-all" 
            onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const pct = Math.max(0, Math.min(1, x / rect.width));
                handleSeek(pct * totalDuration);
            }}
        >
            <div className="h-full w-full bg-gray-700 rounded-full overflow-hidden relative">
                <div 
                    className="h-full bg-gold-500 relative transition-all duration-75 ease-linear shadow-[0_0_10px_rgba(245,158,11,0.5)]" 
                    style={{ width: `${(currentTime / totalDuration) * 100}%` }}
                />
            </div>
        </div>
        
        <div className="flex justify-between items-center text-gray-400">
             <button onClick={togglePlay} className="text-white hover:text-gold-400 transition-colors">
                 {isPlaying ? (
                     <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                 ) : (
                     <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                 )}
             </button>
             <div className="font-mono text-xs">
                 {currentTime.toFixed(1)}s / {totalDuration.toFixed(1)}s
             </div>
        </div>
      </div>
    </div>
  );
};