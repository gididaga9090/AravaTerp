import { GoogleGenAI, Modality } from "@google/genai";
import { logSystemEvent } from "../lib/logger";

// Initialize Gemini Client
// Ensure API key is available in environment or handle gracefully
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const SAMPLE_RATE = 24000;

export const GoogleSpeechService = {
  /**
   * Generates speech from text using Gemini TTS model.
   * Returns a Base64 Data URI containing a WAV file.
   */
  async generateSpeech(text: string, voiceName: string = 'Kore'): Promise<string> {
    try {
      logSystemEvent('TTS: Generating speech...', { voiceName, textLength: text.length });

      if (!apiKey) {
        throw new Error("API Key is missing for GoogleGenAI");
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      
      if (!base64Audio) {
        throw new Error("No audio data returned from Gemini API");
      }

      // Gemini returns raw PCM (16-bit signed, mono, 24kHz).
      const pcmData = this._base64ToUint8Array(base64Audio);
      const wavBlob = this._createWavBlob(pcmData, SAMPLE_RATE);
      
      // Convert Blob to Data URI for persistent JSON storage
      const url = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(wavBlob);
      });
      
      logSystemEvent('TTS: Generation successful', { urlLength: url.length });
      return url;

    } catch (error) {
      logSystemEvent('TTS: Generation failed', error, 'error');
      throw error;
    }
  },

  /**
   * Helper: Convert Base64 string to Uint8Array
   */
  _base64ToUint8Array(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  },

  /**
   * Helper: Wrap raw PCM data in a WAV container.
   */
  _createWavBlob(pcmData: Uint8Array, sampleRate: number): Blob {
    const numChannels = 1;
    const bitDepth = 16;
    const blockAlign = numChannels * (bitDepth / 8);
    const byteRate = sampleRate * blockAlign;
    const dataSize = pcmData.length;
    const fileSize = 36 + dataSize;

    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);

    // RIFF identifier
    this._writeString(view, 0, 'RIFF');
    // File size
    view.setUint32(4, fileSize, true);
    // WAVE identifier
    this._writeString(view, 8, 'WAVE');
    // fmt sub-chunk
    this._writeString(view, 12, 'fmt ');
    // Sub-chunk size
    view.setUint32(16, 16, true);
    // Audio format
    view.setUint16(20, 1, true);
    // Num channels
    view.setUint16(22, numChannels, true);
    // Sample rate
    view.setUint32(24, sampleRate, true);
    // Byte rate
    view.setUint32(28, byteRate, true);
    // Block align
    view.setUint16(32, blockAlign, true);
    // Bits per sample
    view.setUint16(34, bitDepth, true);
    // data sub-chunk
    this._writeString(view, 36, 'data');
    // Data size
    view.setUint32(40, dataSize, true);

    const wavBytes = new Uint8Array(buffer);
    wavBytes.set(pcmData, 44);

    return new Blob([buffer], { type: 'audio/wav' });
  },

  _writeString(view: DataView, offset: number, string: string) {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  }
};