import React, { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { Asset } from '../../types/index';
import { Button } from '../Button';
import { SafeRender } from '../SafeRender';
import { GooglePhotosService } from '../../services/googlePhotosService';
import { logSystemEvent } from '../../lib/logger';
import { slideUp, staggerContainer } from '../../lib/animations';

interface MediaStepProps {
  assets: Asset[];
  onAssetsChange: (assets: Asset[]) => void;
  t: any;
}

// Helper to convert File to Base64 string
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

export const MediaStep: React.FC<MediaStepProps> = ({ assets, onAssetsChange, t }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  // --- Handlers ---

  const handleGooglePhotosConnect = async () => {
    setIsConnecting(true);
    try {
      const token = await GooglePhotosService.connect();
      const newAssets = await GooglePhotosService.listMediaItems(token, 8);
      
      // Deduplicate assets based on ID
      const currentIds = new Set(assets.map(a => a.id));
      const uniqueNewAssets = newAssets.filter(a => !currentIds.has(a.id));
      
      if (uniqueNewAssets.length > 0) {
        onAssetsChange([...assets, ...uniqueNewAssets]);
        logSystemEvent('Google Photos: Assets imported', { count: uniqueNewAssets.length });
      } else {
        logSystemEvent('Google Photos: No new assets found', null, 'warn');
      }
    } catch (error) {
      logSystemEvent('Google Photos Connection Failed', error, 'error');
      alert('Failed to connect to Google Photos. Please check logs.');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const newAssets: Asset[] = [];
    const fileList = Array.from(files) as File[];

    for (const file of fileList) {
      try {
        if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
          logSystemEvent('Skipped invalid file type', { name: file.name, type: file.type }, 'warn');
          continue;
        }

        const base64Url = await fileToBase64(file);
        
        newAssets.push({
          id: `local-${crypto.randomUUID()}`,
          url: base64Url,
          source: 'upload',
          type: file.type.startsWith('video/') ? 'video' : 'image',
          label: file.name,
          localValidationStatus: 'valid',
          metadata: {
            mimeType: file.type,
            creationTime: new Date().toISOString()
          }
        });
      } catch (err) {
        logSystemEvent('File processing failed', err, 'error');
      }
    }

    if (newAssets.length > 0) {
      onAssetsChange([...assets, ...newAssets]);
      logSystemEvent('Local Upload: Assets added', { count: newAssets.length });
    }
    
    e.target.value = '';
    setIsUploading(false);
  }, [assets, onAssetsChange]);

  const removeAsset = (id: string) => {
    onAssetsChange(assets.filter(a => a.id !== id));
  };

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-8">
      <motion.div variants={slideUp} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t.mediaTitle}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {t.mediaDesc}
          </p>
        </div>
        
        <div className="flex gap-3 w-full md:w-auto">
          <label className="flex-1 md:flex-none">
            <input 
              type="file" 
              multiple 
              accept="image/*,video/*" 
              className="hidden" 
              onChange={handleFileUpload}
            />
            <div className="
              cursor-pointer h-10 px-4 rounded-lg 
              bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700
              border border-gray-200 dark:border-gray-700
              text-sm font-medium text-gray-700 dark:text-white 
              flex items-center justify-center gap-2 transition-all
            ">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span>{isUploading ? 'Processing...' : t.uploadBtn}</span>
            </div>
          </label>

          <Button 
            onClick={handleGooglePhotosConnect} 
            isLoading={isConnecting}
            variant="secondary"
            className="flex-1 md:flex-none bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-100 dark:border-blue-900/50 dark:hover:bg-blue-900/40"
            leftIcon={
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M21.35,11.1H12.18V13.83H18.69C18.36,17.64 15.19,19.27 12.19,19.27C8.36,19.27 5,16.25 5,12C5,7.9 8.2,4.73 12.2,4.73C15.29,4.73 17.1,6.7 17.1,6.7L19,4.72C19,4.72 16.56,2 12.1,2C6.42,2 2.03,6.8 2.03,12C2.03,17.05 6.16,22 12.25,22C17.6,22 21.5,18.33 21.5,12.91C21.5,11.76 21.35,11.1 21.35,11.1V11.1Z" />
              </svg>
            }
          >
            {t.googlePhotos}
          </Button>
        </div>
      </motion.div>

      {/* Assets Grid */}
      <motion.div variants={slideUp} className="min-h-[300px] bg-white dark:bg-gray-900/30 rounded-xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm dark:shadow-none">
        {assets.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-gray-500 border-2 border-dashed border-gray-300 dark:border-gray-800 rounded-lg">
            <svg className="w-12 h-12 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p>{t.noAssets}</p>
            <p className="text-xs mt-2">{t.noAssetsSub}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {assets.map((asset) => (
              <motion.div 
                key={asset.id} 
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="group relative aspect-square bg-gray-100 dark:bg-black rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800 shadow-sm hover:border-brand-500 transition-colors"
              >
                {/* Visual Content */}
                {asset.type === 'video' ? (
                  <video 
                    src={asset.url} 
                    className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" 
                  />
                ) : (
                  <img 
                    src={asset.url} 
                    alt={asset.label || 'Asset'} 
                    className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" 
                  />
                )}

                {/* Overlays */}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => removeAsset(asset.id)}
                    className="bg-red-600/90 text-white p-1.5 rounded-full backdrop-blur-sm shadow-sm"
                    title="Remove asset"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-6">
                  <p className="text-[10px] font-medium text-white truncate">
                    <SafeRender data={asset.label} />
                  </p>
                  <p className="text-[9px] text-gray-300 uppercase tracking-wider flex items-center gap-1">
                    {asset.source === 'google_photos' && (
                       <svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
                    )}
                    <SafeRender data={asset.type} />
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};