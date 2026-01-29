import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ErrorFeedback } from './ErrorFeedback';
import { SafeRender } from './SafeRender';
import { ProjectState } from '../types/index';
import { fadeIn } from '../lib/animations';
import { MobileNavigation } from './wizard/MobileNavigation';
import { STEPS } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  projectState?: ProjectState;
  onImportClick?: () => void;
  onExportClick?: () => void;
  fileInputRef?: React.RefObject<HTMLInputElement>;
  onFileChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  currentView?: 'wizard' | 'dashboard' | 'help';
  onViewChange?: (view: 'wizard' | 'dashboard' | 'help') => void;
  onNextStep?: () => void;
  onPrevStep?: () => void;
  onToggleLanguage?: () => void;
  currentLang?: string;
  t: any;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  projectState,
  onImportClick,
  onExportClick,
  fileInputRef,
  onFileChange,
  currentView = 'wizard',
  onViewChange,
  onNextStep,
  onPrevStep,
  onToggleLanguage,
  currentLang = 'en-US',
  t
}) => {
  
  const isValidState = projectState && Array.isArray(projectState.assets);

  return (
    // bg-obsidian-950: Deepest dark background
    // text-start: Logical property for text alignment (Left in LTR, Right in RTL)
    <div className="min-h-screen bg-obsidian-950 text-white font-sans flex flex-col md:flex-row overflow-hidden text-start" dir={currentLang === 'he-IL' ? 'rtl' : 'ltr'}>
      <ErrorFeedback />

      {/* Sidebar / Header */}
      {/* border-e: Border End (Right in LTR, Left in RTL) */}
      <motion.aside 
        initial={{ x: currentLang === 'he-IL' ? 20 : -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="w-full md:w-72 bg-obsidian-900/80 backdrop-blur-xl border-b md:border-b-0 md:border-e border-white/5 flex flex-row md:flex-col justify-between p-6 z-40 shrink-0 shadow-2xl"
      >
        {/* Brand */}
        <div>
          <div className="flex items-center gap-4 mb-8">
            <div className="w-10 h-10 bg-gradient-to-br from-gold-400 to-gold-600 rounded-xl flex items-center justify-center shadow-lg shadow-gold-500/20">
               <svg className="w-6 h-6 text-obsidian-950" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
               </svg>
            </div>
            <div>
              <h1 className="font-display font-bold text-xl tracking-tight leading-none text-white">MarketGen AI</h1>
              <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">Premium Orchestrator</p>
            </div>
          </div>

          {/* Navigation Links */}
          {onViewChange && (
              <nav className="flex flex-col gap-2">
                  <button 
                    onClick={() => onViewChange('wizard')}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                        currentView === 'wizard' 
                        ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/20' 
                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      {t.newProject}
                  </button>

                  <button 
                    onClick={() => onViewChange('dashboard')}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                        currentView === 'dashboard' 
                        ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/20' 
                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                      </svg>
                      {t.dashboard}
                  </button>

                  <button 
                    onClick={() => onViewChange('help')}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                        currentView === 'help' 
                        ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/20' 
                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {t.help}
                  </button>
              </nav>
          )}
        </div>

        {/* Project Metadata (Only show in Wizard) */}
        {currentView === 'wizard' && (
            <div className="hidden md:flex flex-col gap-4 mt-8 flex-grow">
              <div className="space-y-3">
                <h3 className="text-[10px] font-bold text-gold-500 uppercase tracking-widest ps-1">Active Session</h3>
                {isValidState ? (
                  <div className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-3 backdrop-blur-sm">
                     <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Assets</span>
                        <span className="font-mono text-white"><SafeRender data={projectState?.assets.length || 0} /></span>
                     </div>
                     <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Duration</span>
                        <span className="font-mono text-white"><SafeRender data={projectState?.script.totalDuration || 0} />s</span>
                     </div>
                     <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Status</span>
                        <span className="font-mono text-gold-400 capitalize text-xs bg-gold-400/10 px-2 py-0.5 rounded">
                          <SafeRender data={projectState?.renderStatus || 'Idle'} />
                        </span>
                     </div>
                  </div>
                ) : (
                  <div className="p-3 bg-red-900/20 border border-red-800 rounded text-red-300 text-xs">
                    State Uninitialized
                  </div>
                )}
              </div>
            </div>
        )}

        {/* Actions (Only show in Wizard) */}
        {currentView === 'wizard' && (
            <div className="flex items-center gap-3 md:flex-col md:items-stretch mt-auto">
                 <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={onFileChange}
                    accept=".json"
                    className="hidden" 
                />
                
                <button 
                    onClick={onImportClick}
                    className="h-10 flex items-center justify-center gap-2 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-xs font-medium text-gray-300 transition-all hover:border-white/20"
                >
                    <span>{t.import}</span>
                </button>
                <button 
                    onClick={onExportClick}
                    className="h-10 flex items-center justify-center gap-2 px-4 bg-gold-600 hover:bg-gold-500 text-white rounded-lg text-xs font-bold shadow-lg shadow-gold-900/20 transition-all transform active:scale-95"
                >
                    <span>{t.export}</span>
                </button>
            </div>
        )}
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-[calc(100vh-80px)] md:h-screen overflow-hidden relative bg-obsidian-950">
         {/* Background Glow */}
         <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-nebula-900/20 rounded-full blur-[120px] pointer-events-none" />
         
         {/* Language Toggle in Header */}
         <div className="absolute top-4 right-4 z-50 flex gap-2">
            <button 
                onClick={onToggleLanguage}
                className="px-3 py-1 bg-gray-800/80 backdrop-blur border border-gray-600 rounded-full text-xs font-bold hover:bg-gray-700 transition-colors"
            >
                {currentLang === 'he-IL' ? '🇮🇱 עברית' : '🇺🇸 English'}
            </button>
         </div>

         <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-10 scroll-smooth z-10">
            <AnimatePresence mode="wait">
               <motion.div 
                 key={currentView === 'wizard' ? projectState?.currentStep : currentView}
                 variants={fadeIn}
                 initial="hidden"
                 animate="visible"
                 exit="exit"
                 className="max-w-6xl mx-auto w-full pb-32 md:pb-0"
               >
                 {children}
               </motion.div>
            </AnimatePresence>
         </div>

         {/* Mobile Navigation Footer (Wizard Only) */}
         {currentView === 'wizard' && projectState && onNextStep && onPrevStep && (
            <MobileNavigation 
              currentStep={projectState.currentStep}
              totalSteps={STEPS.length}
              onNext={onNextStep}
              onPrev={onPrevStep}
              t={t}
            />
         )}
      </main>
    </div>
  );
};