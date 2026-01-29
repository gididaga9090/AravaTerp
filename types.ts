// PostgreSQL Database Types matches db/schema.sql

export interface User {
  id: string; // UUID
  email: string;
  created_at: Date;
}

export enum ProjectStatus {
  DRAFT = 'draft',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

export interface WizardState {
  currentStep: number;
  mediaAssets: MediaAsset[];
  generatedScript: ScriptSegment[];
  settings: ProjectSettings;
}

export interface MediaAsset {
  id: string;
  url: string;
  source: 'upload' | 'google_photos' | 'stock';
  type: 'image' | 'video';
  label?: string;
}

export interface ScriptSegment {
  id: string;
  text: string;
  durationSeconds: number;
  visualDescription?: string;
}

export interface ProjectSettings {
  aspectRatio: '16:9' | '9:16' | '1:1';
  backgroundMusicId?: string;
  showCaptions: boolean;
  voiceId?: string;
  language: string;
}

export interface VideoProject {
  id: string; // UUID
  user_id: string;
  name: string;
  wizard_state: WizardState;
  background_music_id?: string;
  show_captions: boolean;
  status: ProjectStatus;
  created_at?: Date;
  updated_at?: Date;
}

export interface RenderJob {
  id: string;
  project_id: string;
  shotstack_id?: string;
  status: 'pending' | 'rendering' | 'done' | 'error';
  logs: Record<string, any>; // JSONB
  output_url?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
