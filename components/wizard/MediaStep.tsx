import React, { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { Asset } from '../../types/index';
import { Button } from '../Button';
import { SafeRender } from '../SafeRender';
import { GooglePhotosService } from '../../services/googlePhotosService';
import { logSystemEvent } from '../../lib/logger';
import { slideUp, staggerContainer } from '../../lib/animations';
import { localFileStore } from '../../lib/indexedDB';

interface MediaStepProps {
  assets: Asset[];
  onAssetsChange: (assets: Asset[]) => void;
  t: any;
}

// Cast motion components to any to resolve IntrinsicAttributes type errors
const MotionDiv = motion.div as any;

export const MediaStep: React.FC<MediaStepProps> = ({ assets, onAssetsChange, t }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');

  // --- Handlers ---

  const handleGooglePhotosConnect = async () => {
    setIsConnecting(true);
    try {
      const token = await GooglePhotosService.connect();
      const newAssets = await GooglePhotosService.listMediaItems(token, 8);
      
      const currentIds = new Set(assets.map(a => a.id));
      const uniqueNewAssets = newAssets.filter(a => !currentIds.has(a.id));
      
      if (uniqueNewAssets.length > 0) {
        onAssetsChange([...assets, ...uniqueNewAssets]);
        logSystemEvent('Google Photos: Assets imported', { count: uniqueNewAssets.length });
      }
    } catch (error) {
      logSystemEvent('Google Photos Connection Failed', error, 'error');
      alert('Failed to connect to Google Photos.');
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

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      setProgressMsg(`Saving locally ${i + 1}/${fileList.length}...`);

      try {
        if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
          continue;
        }

        // 1. Generate a Unique ID for the file
        const fileId = `file_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        // 2. Save actual binary data to IndexedDB (Free, unlimited)
        await localFileStore.saveFile(fileId, file);
        
        // 3. Create a temporary URL for immediate display
        const displayUrl = URL.createObjectURL(file);
        
        newAssets.push({
          id: `asset-${crypto.randomUUID()}`,
          url: displayUrl, // Display URL (volatile)
          source: 'upload',
          type: file.type.startsWith('video/') ? 'video' : 'image',
          label: file.name,
          localValidationStatus: 'valid',
          metadata: {
            mimeType: file.type,
            creationTime: new Date().toISOString(),
            // CRITICAL: We save the ID so we can restore the URL next time the app loads
            googlePhotosId: fileId // Reuse this field or add a new 'localFileId' to types if preferred, abusing this for now to avoid type errors
          }
        });

      } catch (err) {
        logSystemEvent('File save failed', err, 'error');
      }
    }

    if (newAssets.length > 0) {
      onAssetsChange([...assets, ...newAssets]);
      logSystemEvent('Assets saved locally', { count: newAssets.length });
    }
    
    e.target.value = '';
    setIsUploading(false);
    setProgressMsg('');
  }, [assets, onAssetsChange]);

  const removeAsset = (id: string) => {
    onAssetsChange(assets.filter(a => a.id !== id));
  };

  return (
    <MotionDiv variants={staggerContainer} initial="hidden" animate="visible" className="space-y-8">
      <MotionDiv variants={slideUp} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{t.mediaTitle}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {t.mediaDesc} <span className="text-green-500 font-bold text-xs bg-green-900/10 px-1 rounded">(Local Storage Mode Active)</span>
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
              bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-500/20
              text-sm font-medium
              flex items-center justify-center gap-2 transition-all
            ">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span>
                  {isUploading 
                    ? (progressMsg || 'Saving...') 
                    : t.uploadBtn}
              </span>
            </div>
          </label>

          <Button 
            onClick={handleGooglePhotosConnect} 
            isLoading={isConnecting}
            variant="secondary"
            className="flex-1 md:flex-none"
            leftIcon={
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M21.35,11.1H12.18V13.83H18.69C18.36,17.64 15.19,19.27 12.19,19.27C8.36,19.27 5,16.25 5,12C5,7.9 8.2,4.73 12.2,4.73C15.29,4.73 17.1,6.7 17.1,6.7L19,4.72C19,4.72 16.56,2 12.1,2C6.42,2 2.03,6.8 2.03,12C2.03,17.05 6.16,22 12.25,22C17.6,22 21.5,18.33 21.5,12.91C21.5,11.76 21.35,11.1 21.35,11.1V11.1Z" />
              </svg>
            }
          >
            {t.googlePhotos}
          </Button>
        </div>
      </MotionDiv>

      {/* Assets Grid */}
      <MotionDiv variants={slideUp} className="min-h-[300px] bg-white dark:bg-gray-900/30 rounded-xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm dark:shadow-none">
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
              <MotionDiv 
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
                </div>
              </MotionDiv>
            ))}
          </div>
        )}
      </MotionDiv>
    </MotionDiv>
  );
};