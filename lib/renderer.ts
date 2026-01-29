import { VideoProject, ProjectState, ScriptFrame, Asset, TimelineTracks } from '../types/index';
import { logSystemEvent } from './logger';

// Shotstack-inspired Timeline Interface
export interface TimelineClip {
  assetId: string;
  start: number;
  length: number;
  type: 'video' | 'image' | 'audio' | 'html';
  src: string;
  effect?: 'zoomIn' | 'slideLeft' | 'fade';
  volume?: number;
  text?: string; // For captions
  style?: string; // CSS for captions
}

export interface RenderPayload {
  timeline: {
    tracks: {
      clips: TimelineClip[];
    }[];
  };
  output: {
    format: 'mp4';
    resolution: '1080' | '720';
  };
}

/**
 * PURE FUNCTION: Maps the Wizard State to a specific Timeline format.
 * Syncs Script Frames (Duration) with Visual Assets (Round-Robin).
 */
export const mapProjectToTimeline = (state: ProjectState): RenderPayload => {
  try {
    const { script, assets, settings } = state;
    const tracks: { clips: TimelineClip[] }[] = [];

    // --- Track 1: Visuals (Bottom Layer) ---
    const visualClips: TimelineClip[] = [];
    let currentTime = 0;

    // Safety: Ensure we have assets
    if (!assets || assets.length === 0) {
      throw new Error("Cannot render timeline: No media assets available.");
    }

    script.frames.forEach((frame, index) => {
      // Round-robin selection of assets
      const asset = assets[index % assets.length];
      const duration = frame.durationSeconds || 5;

      visualClips.push({
        assetId: asset.id,
        type: asset.type === 'video' ? 'video' : 'image',
        src: asset.url,
        start: currentTime,
        length: duration,
        effect: index % 2 === 0 ? 'zoomIn' : 'slideLeft'
      });

      currentTime += duration;
    });

    tracks.push({ clips: visualClips });

    // --- Track 2: Audio (Voiceover + Music) ---
    const audioClips: TimelineClip[] = [];

    // 1. Voiceover (Generated Blob URL)
    if (script.voiceoverUrl) {
      audioClips.push({
        assetId: 'voiceover-main',
        type: 'audio',
        src: script.voiceoverUrl,
        start: 0,
        length: currentTime, // Assuming VO covers the whole duration for this MVP
        volume: 1.0
      });
    }

    // 2. Background Music
    if (settings.backgroundMusicId) {
       // Mock music URL mapping
       const musicUrl = `https://cdn.example.com/music/${settings.backgroundMusicId}.mp3`;
       audioClips.push({
         assetId: 'bg-music',
         type: 'audio',
         src: musicUrl,
         start: 0,
         length: currentTime,
         volume: 0.15 // Ducking under voiceover
       });
    }

    tracks.push({ clips: audioClips });

    // --- Track 3: Captions (HTML/Text Overlays) ---
    if (settings.showCaptions) {
      const captionClips: TimelineClip[] = [];
      let captionTime = 0;

      script.frames.forEach((frame) => {
        const duration = frame.durationSeconds || 5;
        
        captionClips.push({
          assetId: `cap-${frame.id}`,
          type: 'html',
          src: '', // HTML content is generated server-side or via specific text fields
          text: frame.content,
          start: captionTime,
          length: duration,
          style: `
            font-family: 'Heebo', sans-serif; 
            font-size: 42px; 
            color: white; 
            text-shadow: 2px 2px 4px black; 
            text-align: center;
            bottom: 10%;
          `
        });

        captionTime += duration;
      });

      tracks.push({ clips: captionClips });
    }

    logSystemEvent('Timeline Mapped', { 
        visualClips: visualClips.length, 
        duration: currentTime 
    });

    return {
      timeline: { tracks },
      output: {
        format: 'mp4',
        resolution: settings.aspectRatio === '9:16' ? '1080' : '1080'
      }
    };

  } catch (error) {
    logSystemEvent('Timeline Mapping Failed', error, 'error');
    throw error;
  }
};
