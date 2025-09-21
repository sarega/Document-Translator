
import { GoogleGenAI } from "@google/genai";
import { Settings } from '../types';

const GEMINI_API_KEY = process.env.API_KEY;

if (!GEMINI_API_KEY) {
  console.error("GEMINI_API_KEY environment variable not set. Gemini provider will not work.");
}

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY! });

const callOpenRouter = async (prompt: string, systemInstruction: string, settings: Settings) => {
    if (!settings.openRouterApiKey) {
        throw new Error("OpenRouter API key is missing.");
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${settings.openRouterApiKey}`,
            "Content-Type": "application/json",
            "X-Title": "AI Document Translator",
        },
        body: JSON.stringify({
            model: settings.openRouterModel,
            messages: [
                { role: "system", content: systemInstruction },
                { role: "user", content: prompt },
            ],
            temperature: 0.5,
        }),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`OpenRouter API error: ${response.status} ${response.statusText} - ${errorData.error?.message || ''}`);
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
};

export const detectLanguage = async (text: string, settings: Settings): Promise<string | null> => {
  if (!text.trim()) return null;

  const prompt = `Detect the language of the following text. Respond with only the name of the language in English (e.g., "English", "French", "Spanish"). Do not add any other text or punctuation. If you cannot determine the language, respond with "Unknown".\n\nText:\n"""\n${text}\n"""`;
  const systemInstruction = `You are a language detection expert. Your only job is to identify the language of the provided text and respond with its English name.`;

  try {
    let detectedLanguage: string;
    if (settings.provider === 'openrouter') {
        detectedLanguage = await callOpenRouter(prompt, systemInstruction, settings);
    } else {
        if (!GEMINI_API_KEY) return "Error: Gemini API Key not configured.";
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: { temperature: 0 },
        });
        detectedLanguage = response.text.trim();
    }
    
    if (detectedLanguage && detectedLanguage.toLowerCase() !== 'unknown') {
        return detectedLanguage;
    }
    return null;
  } catch (error) {
    console.error("Error detecting language:", error);
    return null;
  }
};

export const translateText = async (
  text: string,
  sourceLanguage: string,
  targetLanguage: string,
  context: string,
  settings: Settings
): Promise<string> => {
  if (!text.trim()) return "";
  
  const prompt = `Translate the following text from ${sourceLanguage} into ${targetLanguage}. Do not add any extra commentary or explanations, just provide the direct translation.\n\nText to translate:\n"""\n${text}\n"""`;
  const systemInstruction = context.trim() || `You are an expert translator. Your task is to provide accurate and natural-sounding translations. Pay close attention to nuances, context, and idiomatic expressions.`;

  try {
    if (settings.provider === 'openrouter') {
        return await callOpenRouter(prompt, systemInstruction, settings);
    } 
    
    // Default to Gemini
    if (!GEMINI_API_KEY) return "Error: Gemini API Key not configured.";
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            systemInstruction,
            temperature: 0.5,
        },
    });
    return response.text.trim();

  } catch (error) {
    console.error("Error translating text:", error);
    if (error instanceof Error) {
        return `Error: ${error.message}`;
    }
    return `Error: Could not translate. An unknown error occurred.`;
  }
};
