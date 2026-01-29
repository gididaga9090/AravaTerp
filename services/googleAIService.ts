import { GoogleGenAI, Type } from "@google/genai";
import { ScriptFrame } from '../types/index';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const GoogleAIService = {
  async generateScript(
    productName: string,
    targetAudience: string,
    tone: string,
    targetDuration: number = 30,
    language: string = 'en-US'
  ): Promise<ScriptFrame[]> {

    const langInstruction = language === 'he-IL' 
        ? "WRITE THE SCRIPT CONTENT IN HEBREW." 
        : "Write the script content in English.";

    const prompt = `
      Create a ${targetDuration}-second video marketing script for ${productName}.
      Target Audience: ${targetAudience}.
      Tone: ${tone}.
      
      ${langInstruction}
      
      Break the script down into visual segments (approx 3-6 seconds each).
      Ensure the total duration of all segments sums up to approximately ${targetDuration} seconds.
      
      Return a JSON array where each item has: 
      - content (voiceover text, ensuring it matches the language requested)
      - visualDescription (for AI image gen or stock matching)
      - durationSeconds (number)
      - transition (cut, fade, or dissolve)
    `;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                content: { type: Type.STRING },
                durationSeconds: { type: Type.NUMBER },
                visualDescription: { type: Type.STRING },
                transition: { type: Type.STRING }
              },
              required: ['content', 'durationSeconds']
            }
          }
        }
      });

      const text = response.text;
      if (!text) return [];
      
      const parsed = JSON.parse(text);
      
      // Map to strict ScriptFrame interface
      return parsed.map((seg: any) => ({
        id: seg.id || crypto.randomUUID(),
        content: seg.content || seg.text || '', // Fallback for model variance
        durationSeconds: Number(seg.durationSeconds) || 5,
        visualDescription: seg.visualDescription || '',
        transition: seg.transition || 'cut'
      }));

    } catch (error) {
      console.error("Gemini Generation Error:", error);
      throw new Error("Failed to generate script");
    }
  }
};