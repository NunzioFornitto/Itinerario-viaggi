import { GoogleGenAI, Type, Schema } from "@google/genai";
import { DayPlan, GroundingChunk, Language } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to get language name
const getLangName = (lang: Language) => lang === 'it' ? 'Italian' : 'English';

// 1. TRIP PLANNER: Uses JSON Schema for structured output
export const generateTripItinerary = async (
  destination: string,
  days: number,
  budget: string,
  interests: string,
  language: Language
): Promise<DayPlan[]> => {
  if (!apiKey) throw new Error("API Key missing");

  const langName = getLangName(language);
  const prompt = `Plan a ${days}-day trip to ${destination}. 
  Budget: ${budget}. 
  Interests: ${interests}.
  Provide a detailed day-by-day itinerary.
  IMPORTANT: All text content (themes, activities, descriptions) MUST be written in ${langName}.`;

  const schema: Schema = {
    type: Type.ARRAY,
    description: "A list of daily plans",
    items: {
      type: Type.OBJECT,
      properties: {
        day: { type: Type.INTEGER, description: "Day number, starting at 1" },
        theme: { type: Type.STRING, description: `A short 3-5 word theme for the day in ${langName}` },
        items: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              time: { type: Type.STRING, description: "Time of day (e.g., 09:00 AM)" },
              activity: { type: Type.STRING, description: `Name of the activity in ${langName}` },
              description: { type: Type.STRING, description: `2 sentence description of what to do in ${langName}` },
              locationName: { type: Type.STRING, description: "Specific name of the place/landmark" },
            },
            required: ["time", "activity", "description", "locationName"]
          }
        }
      },
      required: ["day", "theme", "items"]
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.4,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    return JSON.parse(text) as DayPlan[];
  } catch (error) {
    console.error("Gemini Planner Error:", error);
    throw error;
  }
};

// 2. EXPLORER: Uses Google Maps Grounding
export const searchPlacesNearby = async (
  query: string,
  lat: number | undefined,
  lng: number | undefined,
  language: Language
): Promise<{ text: string; chunks: GroundingChunk[] }> => {
  if (!apiKey) throw new Error("API Key missing");

  const langName = getLangName(language);
  // Construct location context if available
  const locationContext = lat && lng
    ? `The user is currently at latitude: ${lat}, longitude: ${lng}. Prioritize places near here.`
    : '';

  const prompt = `Find real places matching this request: "${query}". ${locationContext}
  Provide a helpful summary of the options in ${langName}.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        // Pass location if we have it to center the search
        toolConfig: (lat && lng) ? {
          retrievalConfig: {
            latLng: {
              latitude: lat,
              longitude: lng
            }
          }
        } : undefined
      },
    });

    const text = response.text || "No details found.";
    const chunks = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || []) as GroundingChunk[];

    return { text, chunks };
  } catch (error) {
    console.error("Gemini Explorer Error:", error);
    throw error;
  }
};

// 3. LENS: Image Analysis
export const analyzeLandmark = async (base64Image: string, language: Language): Promise<string> => {
  if (!apiKey) throw new Error("API Key missing");
  const langName = getLangName(language);

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", // 2.5 flash handles vision well
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image
            }
          },
          {
            text: `Identify this landmark or object. Give me a 2-paragraph summary including its history and a fun fact. If it's not a landmark, describe what is in the image. Write the response in ${langName}.`
          }
        ]
      }
    });

    return response.text || "Could not analyze image.";
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    throw error;
  }
};
