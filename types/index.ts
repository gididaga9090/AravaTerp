

// Core Project Types

export type RenderStatus = 'polling' | 'processing' | 'completed' | 'failed' | 'idle';
export type LogLevel = 'info' | 'warn' | 'error';
export type AssetType = 'image' | 'video' | 'audio';

export interface User {
  id: string;
  email: string;
  rtl_preference: boolean;
  created_at: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  data?: unknown;
  level: LogLevel;
}

export interface RenderLog {
  id: string;
  project_id: string;
  status: RenderStatus;
  payload: {
    snapshot?: ProjectState; // Full project state at time of render
    output_url?: string;
    downloaded_at?: string; // Track when user downloaded the file
    error?: string;
    [key: string]: any;
  }; 
  created_at: string;
}

export interface Asset {
  id: string;
  url: string;
  // Added 'system_simulation' to allow rendering UI mockups inside the player
  source: 'upload' | 'google_photos' | 'stock' | 'system_simulation';
  type: AssetType;
  label?: string;
  localValidationStatus: 'valid' | 'invalid' | 'pending';
  metadata?: {
    width?: number;
    height?: number;
    duration?: number;
    mimeType?: string;
    googlePhotosId?: string;
    creationTime?: string;
    simulationType?: 'media_screen' | 'script_screen' | 'style_screen' | 'render_screen'; // New field for simulation
  };
}

export interface FrameStyling {
  position: 'top' | 'center' | 'bottom';
  textColor: string;
  bgOpacity: number; // 0 to 100
  fontSize: 'sm' | 'md' | 'lg' | 'xl';
}

export interface ScriptFrame {
  id: string;
  content: string; // Voiceover/Text content
  durationSeconds: number;
  visualDescription?: string;
  transition?: 'cut' | 'fade' | 'dissolve';
  styling?: FrameStyling; // New styling config per frame
  audioUrl?: string; // Per-frame audio for perfect sync
}

export interface ScriptData {
  frames: ScriptFrame[];
  totalDuration: number;
  generatedAt?: string;
  voiceoverUrl?: string; // Legacy global URL (fallback)
  voiceProfile?: string; // e.g., 'Puck', 'Kore'
}

export interface ProjectSettings {
  aspectRatio: '16:9' | '9:16' | '1:1';
  backgroundMusicId?: string;
  backgroundMusicUrl?: string; // For custom user uploads
  showCaptions: boolean;
  voiceId?: string;
  language: 'en-US' | 'he-IL';
  theme?: 'modern' | 'bold' | 'minimal';
}

export interface ProjectMeta {
  name: string;
  audience: string;
  tone: string;
  targetDuration: number; // Defined in seconds
  
  // New Tracking Fields
  importedFrom?: string; // Filename of imported JSON
  importedAt?: string;   // Timestamp of import
  lastSavedAt?: string;  // Timestamp of last save
}

export interface TrackItem<T extends Asset | ScriptFrame> {
  item: T;
  startTime: number;
  duration: number;
  trackId: number;
}

export interface TimelineTracks {
  visuals: TrackItem<Asset>[];
  audio: TrackItem<Asset>[];
  captions: TrackItem<ScriptFrame>[];
}

// Full Project State (Wizard Data)
export interface ProjectState {
  version: number;
  currentStep: number;
  meta: ProjectMeta;
  assets: Asset[];
  script: ScriptData;
  settings: ProjectSettings;
  tracks: TimelineTracks;
  logs: LogEntry[];
  renderStatus: RenderStatus;
}

// Database Record Interface
export interface VideoProject {
  id: string;
  user_id: string;
  name: string;
  data: ProjectState; // Stores the full wizard state
  status: RenderStatus;
  created_at: string;
  updated_at: string;
}

export interface RenderJob {
  id: string;
  projectId: string;
  status: RenderStatus; 
  outputUrl?: string;
  retryCount: number;
  errorLogs?: string[];
}