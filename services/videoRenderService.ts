import { VideoProject, RenderJob } from '../types/index';
import { logSystemEvent } from '../lib/logger';

export const VideoRenderService = {
  /**
   * Compiles the 3-track timeline (Visuals, Audio, Captions) into a render job
   */
  async createRenderJob(project: VideoProject): Promise<RenderJob> {
    logSystemEvent('VideoRender: Initializing render job', { projectId: project.id });

    // Validate Project Data
    // We check assets instead of tracks because 'tracks' might be computed dynamically
    // and not persisted in the state object passed here.
    if (!project.data.assets || project.data.assets.length === 0) {
        throw new Error("Cannot render: No assets found in project");
    }

    const jobId = crypto.randomUUID();
    
    // Simulate orchestration call
    await new Promise(resolve => setTimeout(resolve, 1000));

    return {
      id: jobId,
      projectId: project.id,
      status: 'polling',
      retryCount: 0,
      outputUrl: undefined
    };
  },

  /**
   * Polls for status updates
   */
  async getJobStatus(jobId: string): Promise<RenderJob> {
    // Mock polling logic
    // Removed random failure logic for stability
    const status: 'polling' | 'processing' | 'completed' | 'failed' = 'processing';
    
    // In a real app, this URL would come from Cloudinary/Shotstack after processing.
    // For this demo, we return undefined so the UI falls back to the Client-Side Timeline Player.
    const url = undefined; 

    // Always succeed after a simulated delay (controlled by the Hook's randomizer or strict timing in real app)
    // The Hook simulates progress. Here we just say "completed" randomly to let the loop finish eventually.
    const isDone = Math.random() > 0.7; // Faster completion

    return {
      id: jobId,
      projectId: 'unknown', 
      status: isDone ? 'completed' : 'processing',
      retryCount: 0,
      outputUrl: url
    };
  }
};