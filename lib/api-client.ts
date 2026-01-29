import { logSystemEvent } from './logger';

interface ApiRequestOptions extends RequestInit {
  retries?: number;
  retryDelay?: number;
}

/**
 * Generic API Client with built-in retry logic and error handling.
 */
class ApiClient {
  private defaultRetries = 3;
  private defaultDelay = 1000;

  /**
   * Generic fetch wrapper with exponential backoff retry.
   */
  async fetch<T>(url: string, options: ApiRequestOptions = {}): Promise<T> {
    const { retries = this.defaultRetries, retryDelay = this.defaultDelay, ...fetchOptions } = options;
    
    let attempt = 0;
    
    while (attempt <= retries) {
      try {
        const response = await fetch(url, {
          ...fetchOptions,
          headers: {
            'Content-Type': 'application/json',
            ...fetchOptions.headers,
          },
        });

        if (!response.ok) {
          // Do not retry 4xx errors generally, as they are client faults
          if (response.status >= 400 && response.status < 500) {
            throw new Error(`API Client Error: ${response.status} ${response.statusText}`);
          }
          throw new Error(`API Server Error: ${response.status} ${response.statusText}`);
        }

        // Handle empty responses
        const text = await response.text();
        return text ? JSON.parse(text) : {} as T;

      } catch (error: any) {
        attempt++;
        
        logSystemEvent('API Request Failed', { url, attempt, error: error.message }, 'warn');

        if (attempt > retries) {
          logSystemEvent('API Request Aborted', { url }, 'error');
          throw error;
        }

        // Exponential backoff
        const delay = retryDelay * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw new Error('API Request Timeout');
  }

  // --- Specific Service Methods (Facade) ---

  /**
   * Google Photos Service Helpers
   */
  public googlePhotos = {
    listMediaItems: async (token: string, pageSize: number = 20) => {
      return this.fetch<{ mediaItems: any[] }>(`https://photoslibrary.googleapis.com/v1/mediaItems?pageSize=${pageSize}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
    }
  };

  /**
   * Google AI (Gemini) Service Helpers
   */
  public googleAI = {
    generateContent: async (apiKey: string, model: string, payload: any) => {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      return this.fetch<any>(url, {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    }
  };

  /**
   * Video Render Service Helpers (Shotstack/Cloudinary)
   */
  public videoRender = {
    postJob: async (endpoint: string, apiKey: string, payload: any) => {
      return this.fetch<any>(endpoint, {
        method: 'POST',
        headers: { 'x-api-key': apiKey },
        body: JSON.stringify(payload)
      });
    },
    getJobStatus: async (endpoint: string, apiKey: string, jobId: string) => {
      return this.fetch<any>(`${endpoint}/${jobId}`, {
        headers: { 'x-api-key': apiKey }
      });
    }
  };
}

export const apiClient = new ApiClient();
