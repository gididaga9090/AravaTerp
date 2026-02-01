import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { ProjectSettings } from '../../types/index';
import { Card } from '../Card';
import { SafeRender } from '../SafeRender';
import { slideUp, staggerContainer } from '../../lib/animations';
import { Button } from '../Button';

interface StyleStepProps {
  settings: ProjectSettings;
  onSettingsChange: (settings: Partial<ProjectSettings>) => void;
  t: any;
}

// Cast motion components to any to resolve IntrinsicAttributes type errors
const MotionDiv = motion.div as any;

const MUSIC_TRACKS = [
  { id: 'upbeat_tech', label: 'Upbeat Tech', genre: 'Electronic' },
  { id: 'corporate_calm', label: 'Corporate Calm', genre: 'Ambient' },
  { id: 'cinematic_epic', label: 'Cinematic Epic', genre: 'Orchestral' },
  { id: 'lofi_chill', label: 'Lofi Chill', genre: 'Hip Hop' },
];

export const StyleStep: React.FC<StyleStepProps> = ({ settings, onSettingsChange, t }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleThemeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onSettingsChange({ theme: e.target.value as any });
  };

  const handleMusicSelect = (trackId: string) => {
    onSettingsChange({ backgroundMusicId: trackId, backgroundMusicUrl: undefined });
  };

  const handleCustomMusicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const url = URL.createObjectURL(file);
      onSettingsChange({ backgroundMusicUrl: url, backgroundMusicId: undefined });
  };

  const handleCaptionToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSettingsChange({ showCaptions: e.target.checked });
  };

  return (
    <MotionDiv variants={staggerContainer} initial="hidden" animate="visible" className="space-y-8">
      <MotionDiv variants={slideUp}>
        <h2 className="text-2xl font-bold text-white">{t.styleTitle}</h2>
        <p className="text-sm text-gray-400 mt-1">{t.styleDesc}</p>
      </MotionDiv>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left Col: Settings */}
        <MotionDiv variants={slideUp} className="space-y-6">
            
            {/* Captions Card */}
            <Card className="p-6 border-l-4 border-l-brand-500 rtl:border-l-0 rtl:border-r-4 rtl:border-r-brand-500">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="font-bold text-lg text-white">{t.captions}</h3>
                        <p className="text-xs text-gray-400">{t.captionsDesc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                            type="checkbox" 
                            className="sr-only peer"
                            checked={settings.showCaptions}
                            onChange={handleCaptionToggle}
                        />
                        <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600 rtl:peer-checked:after:-translate-x-full rtl:after:right-[2px] rtl:after:left-auto"></div>
                    </label>
                </div>
            </Card>

            {/* Theme Selector */}
            <Card className="p-6 space-y-3">
                 <h3 className="font-bold text-lg text-white">{t.visualTheme}</h3>
                 <select 
                    value={settings.theme || 'modern'}
                    onChange={handleThemeChange}
                    className="w-full bg-black/50 border border-gray-700 text-white text-sm rounded-lg focus:ring-brand-500 focus:border-brand-500 block p-2.5"
                 >
                    <option value="modern">Modern (Clean lines)</option>
                    <option value="bold">Bold (High contrast)</option>
                    <option value="minimal">Minimal (Subtle)</option>
                 </select>
            </Card>

        </MotionDiv>

        {/* Right Col: Music */}
        <MotionDiv variants={slideUp}>
            <Card className="p-6 h-full">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-lg text-white">{t.bgMusic}</h3>
                    <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => fileInputRef.current?.click()}
                        className="text-xs"
                    >
                        {t.uploadMusic}
                    </Button>
                    <input 
                        type="file" 
                        accept="audio/*" 
                        className="hidden" 
                        ref={fileInputRef} 
                        onChange={handleCustomMusicUpload}
                    />
                </div>
                
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                    {/* Custom Music Item if exists */}
                    {settings.backgroundMusicUrl && (
                        <div className="bg-brand-900/40 border-brand-500 text-white flex items-center justify-between p-3 rounded-lg border">
                             <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center bg-brand-500">
                                    <span className="text-xs">📂</span>
                                </div>
                                <div>
                                    <p className="text-sm font-medium">{t.customMusic}</p>
                                    <p className="text-[10px] text-gray-400">Local File</p>
                                </div>
                             </div>
                             <span className="text-brand-400 text-xs font-bold">Selected</span>
                        </div>
                    )}

                    {MUSIC_TRACKS.map(track => {
                        const isSelected = settings.backgroundMusicId === track.id;
                        return (
                            <div 
                                key={track.id}
                                onClick={() => handleMusicSelect(track.id)}
                                className={`
                                    flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all border
                                    ${isSelected
                                        ? 'bg-brand-900/40 border-brand-500 text-white' 
                                        : 'bg-gray-800/50 border-transparent hover:bg-gray-800 text-gray-300'}
                                `}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isSelected ? 'bg-brand-500' : 'bg-gray-700'}`}>
                                        <span className="text-xs">🎵</span>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium"><SafeRender data={track.label} /></p>
                                        <p className="text-[10px] text-gray-500"><SafeRender data={track.genre} /></p>
                                    </div>
                                </div>
                                {isSelected && (
                                    <span className="text-brand-400 text-xs font-bold">Selected</span>
                                )}
                            </div>
                        );
                    })}
                </div>
            </Card>
        </MotionDiv>
      </div>
    </MotionDiv>
  );
};