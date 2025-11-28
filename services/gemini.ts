import { GoogleGenAI, Modality, Type } from "@google/genai";
import { ImageSize } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to validate key presence
const checkApiKey = () => {
  if (!apiKey) {
    throw new Error("API_KEY is missing via process.env.API_KEY");
  }
};

/**
 * Generate Image using gemini-3-pro-image-preview
 */
export const generateChristmasImage = async (prompt: string, size: ImageSize): Promise<string> => {
  checkApiKey();
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          imageSize: size, // 1K, 2K, 4K
          aspectRatio: "1:1"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data found in response");
  } catch (error: any) {
    console.error("Image generation error:", error);
    throw new Error(error.message || "Failed to generate image");
  }
};

/**
 * Chat with gemini-3-pro-preview
 */
export const sendChatMessage = async (history: {role: string, parts: {text: string}[]}[], message: string): Promise<string> => {
  checkApiKey();
  
  try {
    const chat = ai.chats.create({
      model: 'gemini-3-pro-preview',
      history: history,
      config: {
        systemInstruction: "You are a warm, cheerful, and magical Christmas Spirit helper. Your goal is to spread happiness and holiday cheer. Keep responses relatively short, poetic, and full of Christmas wonder.",
      }
    });

    const response = await chat.sendMessage({ message });
    return response.text || "";
  } catch (error: any) {
    console.error("Chat error:", error);
    throw new Error(error.message || "Failed to get chat response");
  }
};

/**
 * Text to Speech using gemini-2.5-flash-preview-tts
 */
export const generateChristmasSpeech = async (text: string): Promise<ArrayBuffer> => {
  checkApiKey();

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }, // Kore has a nice tone
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("No audio data returned");
    }

    // Decode base64 to ArrayBuffer
    const binaryString = atob(base64Audio);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;

  } catch (error: any) {
    console.error("TTS error:", error);
    throw new Error(error.message || "Failed to generate speech");
  }
};