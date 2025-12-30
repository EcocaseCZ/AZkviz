
import { GoogleGenAI, Type } from "@google/genai";
import { QuestionData } from "../types";

const API_KEY = process.env.API_KEY || "";

export const fetchQuestion = async (letter: string): Promise<QuestionData> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Vygeneruj zajímavou a věcnou vědomostní otázku v češtině. 
                 Odpověď musí začínat na písmeno "${letter}". 
                 Vrať ji ve formátu JSON s vlastnostmi: 
                 question (text otázky), 
                 answer (správná jednoslovná odpověď začínající na ${letter}), 
                 hint (malá nápověda pro případ, že hráč neví).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            answer: { type: Type.STRING },
            hint: { type: Type.STRING }
          },
          required: ["question", "answer", "hint"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    return {
      question: data.question || `Zadejte pojem začínající na ${letter}.`,
      answer: data.answer || "Neznámá",
      hint: data.hint || "Bohužel nápověda není k dispozici."
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      question: `Nastal problém s připojením. Jaký je váš oblíbený pojem na ${letter}?`,
      answer: "Error",
      hint: "Zkuste to znovu později."
    };
  }
};
