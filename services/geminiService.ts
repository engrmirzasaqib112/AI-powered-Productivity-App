import { GoogleGenAI, Type, Schema, LiveServerMessage, Modality } from "@google/genai";
import { Task, Note } from "../types";

// Helper to get client
const getAiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// --- Task Prioritization (Flash-Lite for speed) ---
export const prioritizeTasksAI = async (tasks: Task[]): Promise<Task[]> => {
  const ai = getAiClient();
  const prompt = `Review these tasks and re-order them by priority (High first, then Medium, then Low). If priority is missing, infer it. Return JSON. Tasks: ${JSON.stringify(tasks)}`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-lite-latest',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            priority: { type: Type.STRING },
            completed: { type: Type.BOOLEAN },
            dueDate: { type: Type.STRING, nullable: true }
          }
        }
      }
    }
  });

  return JSON.parse(response.text || "[]");
};

// --- Note Organization (Flash) ---
export const organizeNotesAI = async (notes: Note[]): Promise<Note[]> => {
  const ai = getAiClient();
  const prompt = `Analyze these notes. Assign a short, 1-word category to each if missing. Fix typos. Return JSON. Notes: ${JSON.stringify(notes)}`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-latest', // gemini flash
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
            category: { type: Type.STRING },
            timestamp: { type: Type.NUMBER }
          }
        }
      }
    }
  });
  
  return JSON.parse(response.text || "[]");
};

// --- Chat Assistant with Maps Grounding (Gemini 3 Pro) ---
export const sendChatMessage = async (
  history: { role: string; parts: { text: string }[] }[],
  newMessage: string,
  location?: { lat: number; lng: number }
) => {
  const ai = getAiClient();
  
  // Use Pro for complex reasoning
  const modelId = 'gemini-3-pro-preview'; 
  
  const toolConfig = location ? {
    retrievalConfig: {
      latLng: {
        latitude: location.lat,
        longitude: location.lng
      }
    }
  } : undefined;

  const response = await ai.models.generateContent({
    model: modelId,
    contents: [...history, { role: 'user', parts: [{ text: newMessage }] }],
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: toolConfig,
    }
  });

  const text = response.text || "I couldn't generate a response.";
  
  // Extract Maps grounding if available
  let groundingLinks: { title: string; uri: string }[] = [];
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (chunks) {
    chunks.forEach((chunk: any) => {
      if (chunk.maps?.uri && chunk.maps?.title) {
        groundingLinks.push({ title: chunk.maps.title, uri: chunk.maps.uri });
      }
    });
  }

  return { text, groundingLinks };
};

// --- Image Editing (Gemini 2.5 Flash Image - Nano Banana) ---
export const editImageAI = async (base64Image: string, prompt: string): Promise<string | null> => {
  const ai = getAiClient();
  
  // Clean base64 string
  const data = base64Image.replace(/^data:image\/\w+;base64,/, "");
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/png', data: data } },
        { text: prompt }
      ]
    }
  });

  // Iterate to find image part
  if (response.candidates && response.candidates[0].content.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }
  return null;
};

// --- Video Generation (Veo 3.1) ---
export const generateVideoAI = async (base64Image: string, prompt: string): Promise<string> => {
  // Check for API key selection (required for Veo)
  if (window.aistudio) {
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await window.aistudio.openSelectKey();
    }
  }

  // Create NEW instance to pick up the potentially newly selected key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const data = base64Image.replace(/^data:image\/\w+;base64,/, "");

  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    image: {
      imageBytes: data,
      mimeType: 'image/png'
    },
    prompt: prompt || "Animate this image cinematically",
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '16:9'
    }
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) throw new Error("Video generation failed");

  // Fetch the actual bytes using the key
  const res = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
  const blob = await res.blob();
  return URL.createObjectURL(blob);
};

// --- Live API Utilities ---
export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64data = reader.result as string;
      resolve(base64data.split(',')[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export function createPcmBlob(data: Float32Array): { data: string; mimeType: string } {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  
  let binary = '';
  const bytes = new Uint8Array(int16.buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = btoa(binary);
  
  return {
    data: base64,
    mimeType: 'audio/pcm;rate=16000',
  };
}

export function decodeAudio(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
