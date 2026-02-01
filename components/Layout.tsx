import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ErrorFeedback } from './ErrorFeedback';
import { SafeRender } from './SafeRender';
import { ProjectState } from '../types/index';
import { fadeIn } from '../lib/animations';
import { MobileNavigation } from './wizard/MobileNavigation';
import { STEPS, SYSTEM_VERSION } from '../constants';
import { firebaseManager } from '../lib/firebase';
import { Megaphone, Sun, Moon, LayoutDashboard, HelpCircle, PlusCircle, Upload, Download, Settings, Database, CloudOff, HardDrive } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  projectState?: ProjectState;
  onImportClick?: () => void;
  onExportClick?: () => void;
  fileInputRef?: React.RefObject<HTMLInputElement>;
  onFileChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  currentView?: 'wizard' | 'dashboard' | 'help' | 'settings';
  onViewChange?: (view: 'wizard' | 'dashboard' | 'help' | 'settings') => void;
  onNextStep?: () => void;
  onPrevStep?: () => void;
  onToggleLanguage?: () => void;
  currentLang?: string;
  t: any;
}

// Cast motion components to any to resolve IntrinsicAttributes type errors
const MotionAside = motion.aside as any;
const MotionDiv = motion.div as any;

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
  const [isDark, setIsDark] = useState(true);
  const [isDbConnected, setIsDbConnected] = useState(false);

  // Toggle Dark Mode Class on HTML element
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Check DB Connection Status
  useEffect(() => {
      // Check immediately
      setIsDbConnected(firebaseManager.isReady());
      
      // Periodically check (simple poll) to update UI if connection drops
      const interval = setInterval(() => {
          setIsDbConnected(firebaseManager.isReady());
      }, 5000);
      
      return () => clearInterval(interval);
  }, []);

  const toggleTheme = () => setIsDark(!isDark);

  return (
    // Main Wrapper
    <div className="min-h-screen bg-gray-50 dark:bg-obsidian-950 text-gray-900 dark:text-white font-sans flex flex-col md:flex-row overflow-hidden text-start transition-colors duration-300" dir={currentLang === 'he-IL' ? 'rtl' : 'ltr'}>
      <ErrorFeedback />

      {/* Sidebar / Header */}
      <MotionAside 
        initial={{ x: currentLang === 'he-IL' ? 20 : -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="w-full md:w-72 bg-white dark:bg-obsidian-900/80 backdrop-blur-xl border-b md:border-b-0 md:border-e border-gray-200 dark:border-white/5 flex flex-row md:flex-col justify-between p-6 z-40 shrink-0 shadow-lg dark:shadow-2xl transition-colors duration-300"
      >
        {/* Brand */}
        <div>
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-gold-400 to-gold-600 rounded-2xl flex items-center justify-center shadow-lg shadow-gold-500/20 text-white shrink-0">
               <Megaphone className="w-6 h-6" strokeWidth={2.5} />
            </div>
            <div className="overflow-hidden">
              <h1 className="font-display font-bold text-lg leading-tight text-gray-900 dark:text-white truncate">
                אביגיל ערבה
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wide truncate">
                    מערכת תוכן שיווקי
                  </p>
                  <span className="text-[9px] bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded text-gray-600 dark:text-gray-300 font-mono">
                      v{SYSTEM_VERSION}
                  </span>
              </div>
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
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                      <PlusCircle className="w-5 h-5" />
                      {t.newProject}
                  </button>

                  <button 
                    onClick={() => onViewChange('dashboard')}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                        currentView === 'dashboard' 
                        ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/20' 
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                      <LayoutDashboard className="w-5 h-5" />
                      {t.dashboard}
                  </button>

                  <button 
                    onClick={() => onViewChange('settings')}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                        currentView === 'settings' 
                        ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/20' 
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                      <Settings className="w-5 h-5" />
                      {t.globalSettings || 'Settings'}
                  </button>

                  <button 
                    onClick={() => onViewChange('help')}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                        currentView === 'help' 
                        ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/20' 
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                      <HelpCircle className="w-5 h-5" />
                      {t.help}
                  </button>
              </nav>
          )}
        </div>

        {/* Status Indicator & Metadata */}
        <div className="hidden md:flex flex-col gap-4 mt-8 flex-grow">
            {/* DB Connection Status Widget */}
            <div className={`p-3 rounded-lg border flex items-center gap-3 transition-colors ${
                isDbConnected 
                ? 'bg-green-900/10 border-green-800/30' 
                : 'bg-red-900/10 border-red-800/30'
            }`}>
                <div className="relative">
                    {isDbConnected ? <Database className="w-5 h-5 text-green-500" /> : <CloudOff className="w-5 h-5 text-red-500" />}
                    <span className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-obsidian-900 ${isDbConnected ? 'bg-green-500' : 'bg-red-500'}`}></span>
                </div>
                <div className="flex-1">
                    <p className={`text-xs font-bold ${isDbConnected ? 'text-green-500' : 'text-red-500'}`}>
                        {isDbConnected ? 'System Online' : 'Offline Mode'}
                    </p>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400">
                        {isDbConnected ? 'Connected to DB' : 'Using Local Storage'}
                    </p>
                </div>
            </div>
            
            {/* Storage Mode Indicator */}
             <div className="p-3 rounded-lg border border-blue-800/30 bg-blue-900/10 flex items-center gap-3">
                 <HardDrive className="w-5 h-5 text-blue-400" />
                 <div className="flex-1">
                     <p className="text-xs font-bold text-blue-400">Hybrid Storage</p>
                     <p className="text-[10px] text-gray-500 dark:text-gray-400">
                         Files on Device (Free)
                     </p>
                 </div>
             </div>

            {/* Project Metadata (Only in Wizard) */}
            {currentView === 'wizard' && (
              <div className="space-y-3">
                <h3 className="text-[10px] font-bold text-gray-500 dark:text-gold-500 uppercase tracking-widest ps-1">
                    {currentLang === 'he-IL' ? 'סשן פעיל' : 'Active Session'}
                </h3>
                {isValidState ? (
                  <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/5 space-y-3">
                     <div className="flex justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Assets</span>
                        <span className="font-mono text-gray-900 dark:text-white font-bold"><SafeRender data={projectState?.assets.length || 0} /></span>
                     </div>
                     <div className="flex justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Duration</span>
                        <span className="font-mono text-gray-900 dark:text-white font-bold"><SafeRender data={projectState?.script.totalDuration || 0} />s</span>
                     </div>
                     <div className="flex justify-between text-sm">
                        <span className="text-gray-500 dark:text-gray-400">Status</span>
                        <span className="font-mono text-gold-600 dark:text-gold-400 capitalize text-xs bg-gold-100 dark:bg-gold-400/10 px-2 py-0.5 rounded font-bold">
                          <SafeRender data={projectState?.renderStatus || 'Idle'} />
                        </span>
                     </div>
                  </div>
                ) : (
                  <div className="p-3 bg-red-100 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-red-600 dark:text-red-300 text-xs">
                    State Uninitialized
                  </div>
                )}
              </div>
            )}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3 mt-auto">
             {/* Theme Toggle Mobile/Desktop */}
            <button 
                onClick={toggleTheme}
                className="flex items-center gap-3 px-4 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors w-full"
            >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
            </button>

            {currentView === 'wizard' && (
                <div className="flex items-center gap-3 md:flex-col md:items-stretch">
                    <input 
                        type="file" 
                        ref={fileInputRef}
                        onChange={onFileChange}
                        accept=".json"
                        className="hidden" 
                    />
                    
                    <button 
                        onClick={onImportClick}
                        className="h-10 flex items-center justify-center gap-2 px-4 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 border border-gray-200 dark:border-white/10 rounded-lg text-xs font-medium text-gray-700 dark:text-gray-300 transition-all"
                    >
                        <Upload className="w-3 h-3" />
                        <span>{t.import}</span>
                    </button>
                    <button 
                        onClick={onExportClick}
                        className="h-10 flex items-center justify-center gap-2 px-4 bg-gold-600 hover:bg-gold-500 text-white rounded-lg text-xs font-bold shadow-lg shadow-gold-500/20 dark:shadow-gold-900/20 transition-all transform active:scale-95"
                    >
                        <Download className="w-3 h-3" />
                        <span>{t.export}</span>
                    </button>
                </div>
            )}
        </div>
      </MotionAside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-[calc(100vh-80px)] md:h-screen overflow-hidden relative bg-gray-50 dark:bg-obsidian-950 transition-colors duration-300">
         {/* Background Glow (Only in Dark Mode usually, or subtle in Light) */}
         <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-nebula-500/10 dark:bg-nebula-900/20 rounded-full blur-[120px] pointer-events-none" />
         
         {/* Language Toggle in Header */}
         <div className="absolute top-4 right-4 z-50 flex gap-2">
            <button 
                onClick={onToggleLanguage}
                className="px-3 py-1 bg-white/80 dark:bg-gray-800/80 backdrop-blur border border-gray-200 dark:border-gray-600 rounded-full text-xs font-bold text-gray-800 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors shadow-sm"
            >
                {currentLang === 'he-IL' ? '🇮🇱 עברית' : '🇺🇸 English'}
            </button>
         </div>

         <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-10 scroll-smooth z-10">
            <AnimatePresence mode="wait">
               <MotionDiv 
                 key={currentView === 'wizard' ? projectState?.currentStep : currentView}
                 variants={fadeIn}
                 initial="hidden"
                 animate="visible"
                 exit="exit"
                 className="max-w-6xl mx-auto w-full pb-32 md:pb-0"
               >
                 {children}
               </MotionDiv>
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