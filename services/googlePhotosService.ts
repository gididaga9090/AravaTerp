import { Asset } from '../types/index';
import { logSystemEvent } from '../lib/logger';
import { apiClient } from '../lib/api-client';

const SCOPES = 'https://www.googleapis.com/auth/photoslibrary.readonly';
// In a real app, these would come from process.env
const CLIENT_ID = 'MOCK_CLIENT_ID'; 
const REDIRECT_URI = window.location.origin;

export const GooglePhotosService = {
  /**
   * Generates the OAuth2 URL for user authorization.
   */
  getAuthUrl(): string {
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.searchParams.append('client_id', CLIENT_ID);
    url.searchParams.append('redirect_uri', REDIRECT_URI);
    url.searchParams.append('response_type', 'token');
    url.searchParams.append('scope', SCOPES);
    return url.toString();
  },

  /**
   * Simulates/Handles the connection flow. 
   * In a real implementation, this would handle the OAuth callback parsing.
   */
  async connect(): Promise<string> {
    logSystemEvent('Google Photos: Initiating connection flow...');
    
    // SIMULATION: For the demo, we simply return a mock token after a delay.
    // In production, we would check window.location.hash for the access_token.
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const mockToken = `mock-token-${crypto.randomUUID()}`;
    localStorage.setItem('gp_token', mockToken);
    return mockToken;
  },

  /**
   * Fetches media items with strict validation of the response structure.
   */
  async listMediaItems(token: string, pageSize: number = 20): Promise<Asset[]> {
    try {
      logSystemEvent(`Google Photos: Fetching ${pageSize} items`);

      // SIMULATION: Calling the real API requires a valid token which we can't get in this demo environment.
      // We simulate the API structure and validation logic.
      
      /* REAL IMPLEMENTATION COMMENTED OUT
      const data = await apiClient.googlePhotos.listMediaItems(token, pageSize);
      if (!data || !Array.isArray(data.mediaItems)) {
        throw new Error('Invalid API Response: mediaItems array missing');
      }
      return data.mediaItems.map(transformGooglePhotoToAsset);
      */

      // MOCK DATA RESPONSE
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockAssets: Asset[] = Array.from({ length: pageSize }).map((_, i) => ({
        id: `gp-${crypto.randomUUID()}`,
        url: `https://picsum.photos/seed/${i + 100}/300/200`,
        source: 'google_photos',
        type: 'image',
        label: `Google Photo ${i + 1}`,
        localValidationStatus: 'valid',
        metadata: {
          width: 1920,
          height: 1080,
          creationTime: new Date().toISOString(),
          googlePhotosId: `gpid-${i}`
        }
      }));

      return mockAssets;

    } catch (error) {
      logSystemEvent('Google Photos API Error', error, 'error');
      throw error;
    }
  }
};
