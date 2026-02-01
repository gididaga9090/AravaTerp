import { ProjectState } from './types/index';

export const SYSTEM_VERSION = '2.1.0'; // Hybrid Storage Edition

export const STEPS = [
  { id: 1, label: 'Media Assets' },
  { id: 2, label: 'AI Script' },
  { id: 3, label: 'Style & Captions' },
  { id: 4, label: 'Settings & Render' },
];

export const INITIAL_PROJECT_STATE: ProjectState = {
  version: 2, // Bumped for schema migration if needed
  currentStep: 1,
  meta: {
    name: '',
    audience: 'Tech enthusiasts',
    tone: 'Exciting',
    targetDuration: 30 // Default duration in seconds
  },
  assets: [],
  script: {
    frames: [],
    totalDuration: 0,
  },
  settings: {
    aspectRatio: '16:9',
    showCaptions: true,
    language: 'he-IL',
    theme: 'modern'
  },
  tracks: {
    visuals: [],
    audio: [],
    captions: []
  },
  logs: [],
  renderStatus: 'idle'
};