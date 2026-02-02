
import { GoogleGenAI } from "@google/genai";
import { Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateAppetizingDescription = async (dishName: string, lang: Language): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Write an appetizing short description (max 2 sentences) for a dish named "${dishName}" for a restaurant menu in Spanish language.`,
    });
    return response.text || "...";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Creación especial del chef.";
  }
};

// Simplified: Always returns texts as no multi-language support is required anymore
export const translateBatch = async (texts: string[], sourceLang: Language, targetLang: Language): Promise<string[]> => {
  return texts;
};
