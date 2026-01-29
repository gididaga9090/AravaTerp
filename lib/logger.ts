import { LogEntry, LogLevel } from '../types/index';

type LogListener = (entry: LogEntry) => void;

class Logger {
  private listeners: LogListener[] = [];
  private history: LogEntry[] = [];
  private readonly MAX_HISTORY = 100;
  private readonly STORAGE_KEY = 'marketgen_system_logs';

  constructor() {
    // Load history from storage on init
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        this.history = JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load logs', e);
    }
  }

  subscribe(listener: LogListener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify(entry: LogEntry) {
    this.listeners.forEach(listener => listener(entry));
  }

  private persist() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.history));
    } catch (e) {
      // Ignore storage errors (quota exceeded etc)
    }
  }

  logSystemEvent(message: string, data?: unknown, level: LogLevel = 'info') {
    const entry: LogEntry = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      message,
      data,
      level
    };

    // Console fallback
    if (level === 'error') {
      console.error(`[${entry.timestamp}] ${message}`, data);
    } else if (level === 'warn') {
      console.warn(`[${entry.timestamp}] ${message}`, data);
    } else {
      console.log(`[${entry.timestamp}] ${message}`, data);
    }

    this.history.unshift(entry);
    if (this.history.length > this.MAX_HISTORY) {
      this.history.pop();
    }

    this.persist(); // Save to storage
    this.notify(entry);
  }

  getHistory(): LogEntry[] {
    return [...this.history];
  }
  
  clearHistory() {
      this.history = [];
      localStorage.removeItem(this.STORAGE_KEY);
      this.notify({
          id: 'system',
          timestamp: new Date().toISOString(),
          message: 'Logs cleared',
          level: 'info'
      });
  }
}

export const logger = new Logger();
export const logSystemEvent = logger.logSystemEvent.bind(logger);