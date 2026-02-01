import { initializeApp, FirebaseApp, getApps } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import { logSystemEvent } from './logger';

const CONFIG_STORAGE_KEY = 'marketgen_firebase_config';

// HARDCODED CONFIGURATION - PRIMARY SOURCE OF TRUTH
const DEFAULT_CONFIG = {
  apiKey: "AIzaSyAHS8Be2iI_v9ifameiQ8eeLVPoRXNRybI",
  authDomain: "aravadb-5a0c1.firebaseapp.com",
  projectId: "aravadb-5a0c1",
  storageBucket: "aravadb-5a0c1.firebasestorage.app",
  messagingSenderId: "454491726556",
  appId: "1:454491726556:web:cf27691623ff8461c64a19"
};

class FirebaseManager {
  private app: FirebaseApp | null = null;
  private db: Firestore | null = null;
  private storage: FirebaseStorage | null = null;
  private isInitialized = false;

  constructor() {
    this.initDefault();
  }

  private initDefault() {
      // Always try to initialize with the hardcoded default first
      this.initialize(DEFAULT_CONFIG, false);
  }

  /**
   * Initializes Firebase with the provided configuration object.
   */
  public initialize(config: any, saveToStorage = true): boolean {
    try {
      // Prevent multiple initializations
      if (getApps().length === 0) {
        this.app = initializeApp(config);
      } else {
        this.app = getApps()[0];
      }

      this.db = getFirestore(this.app);
      this.storage = getStorage(this.app);
      this.isInitialized = true;

      if (saveToStorage) {
        localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
      }

      console.log('Firebase Initialized with Project:', config.projectId);
      return true;
    } catch (error) {
      console.error('Firebase Init Error:', error);
      this.isInitialized = false;
      return false;
    }
  }

  public disconnect() {
    localStorage.removeItem(CONFIG_STORAGE_KEY);
    // We cannot really "un-initialize" firebase SDK without page reload in this context
    this.isInitialized = false;
    window.location.reload();
  }

  public getDb(): Firestore | null {
    return this.db;
  }

  public getStorage(): FirebaseStorage | null {
    return this.storage;
  }

  public isReady(): boolean {
    return this.isInitialized;
  }
  
  public hasConfig(): boolean {
      return true; // Always true now due to hardcoded config
  }
}

export const firebaseManager = new FirebaseManager();