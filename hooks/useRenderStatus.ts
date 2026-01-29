import { useState, useEffect, useRef } from 'react';
import { RenderJob, RenderStatus } from '../types/index';
import { VideoRenderService } from '../services/videoRenderService';
import { logSystemEvent } from '../lib/logger';

interface UseRenderStatusResult {
  status: RenderStatus;
  progress: number;
  videoUrl?: string;
  error?: string;
}

export const useRenderStatus = (jobId: string | null): UseRenderStatusResult => {
  const [status, setStatus] = useState<RenderStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);
  
  const pollInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const retryCount = useRef(0);
  const MAX_RETRIES = 3;

  useEffect(() => {
    // RESET LOGIC: If jobId is null, reset all state to allow "New Render"
    if (!jobId) {
      setStatus('idle');
      setProgress(0);
      setVideoUrl(undefined);
      setError(undefined);
      retryCount.current = 0;
      if (pollInterval.current) clearInterval(pollInterval.current);
      return;
    }

    setStatus('polling');
    logSystemEvent('Polling started', { jobId });

    const checkStatus = async () => {
      try {
        const job = await VideoRenderService.getJobStatus(jobId);
        
        setStatus(job.status);

        // Simulation of progress based on status for the UI
        if (job.status === 'processing') {
            setProgress(prev => Math.min(prev + 10, 90));
        } else if (job.status === 'completed') {
            setProgress(100);
            setVideoUrl(job.outputUrl);
            if (pollInterval.current) clearInterval(pollInterval.current);
            logSystemEvent('Render Completed', { url: job.outputUrl });
        } else if (job.status === 'failed') {
            throw new Error("Render job reported failure");
        }
      } catch (err: any) {
        logSystemEvent('Polling error', err, 'warn');
        retryCount.current += 1;
        
        if (retryCount.current > MAX_RETRIES) {
            setStatus('failed');
            setError('Connection lost or render failed.');
            if (pollInterval.current) clearInterval(pollInterval.current);
        }
      }
    };

    // Initial check
    checkStatus();

    // Set Interval
    pollInterval.current = setInterval(checkStatus, 2000);

    return () => {
      if (pollInterval.current) {
        clearInterval(pollInterval.current);
      }
    };
  }, [jobId]);

  return { status, progress, videoUrl, error };
};