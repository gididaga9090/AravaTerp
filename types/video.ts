// Domain Types for Video Generation

export type AspectRatio = '16:9' | '9:16' | '1:1';
export type RenderStatus = 'draft' | 'polling' | 'processing' | 'completed' | 'failed';
export type AssetSource = 'upload' | 'google_photos' | 'stock' | 'ai_generated';

export interface VideoAsset {
  id: string;
  url: string;
  type: 'image' | 'video' | 'audio';
  source: AssetSource;
  metadata?: {
    width?: number;
    height?: number;
    durationSec?: number;
    mimeType?: string;
  };
}

export interface ScriptSegment {
  id: string;
  text: string;
  visualPrompt?: string;
  duration: number;
  orderIndex: number;
}

export interface ProjectSettings {
  aspectRatio: AspectRatio;
  showCaptions: boolean;
  themeId: string;
  musicTrackId?: string;
  language: 'en' | 'he' | 'es' | 'fr'; // Extendable
}

export interface RenderLog {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  details?: Record<string, unknown>; // JSONB compatible
}

// Main Entity
export interface VideoProject {
  id: string; // UUID
  userId: string;
  name: string;
  
  // Wizard State (JSONB in DB)
  assets: VideoAsset[];
  script: ScriptSegment[];
  settings: ProjectSettings;
  
  // System State
  status: RenderStatus;
  logs: RenderLog[];
  
  createdAt: string;
  updatedAt: string;
}
