import { DayPlan, GroundingChunk, Language } from "../types";

// Define interface for the global Puter object
interface PuterAI {
    chat: (prompt: string, ...args: any[]) => Promise<any>;
    txt2img: (prompt: string, ...args: any[]) => Promise<any>;
}

interface PuterApp {
    ai: PuterAI;
}

// Access global puter object
const getPuter = () => {
    const puter = (window as any).puter as PuterApp;
    if (!puter) {
        throw new Error("Puter.js not loaded. Please refresh the page.");
    }
    return puter;
}

// Helper to get language name
const getLangName = (lang: Language) => lang === 'it' ? 'Italian' : 'English';

const cleanJson = (text: string): string => {
    // Remove markdown code blocks if present
    let cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
    // Attempt to find the array bracket start/end if there is extra text
    const firstBracket = cleaned.indexOf('[');
    const lastBracket = cleaned.lastIndexOf(']');
    if (firstBracket !== -1 && lastBracket !== -1) {
        cleaned = cleaned.substring(firstBracket, lastBracket + 1);
    }
    return cleaned;
};

// 1. TRIP PLANNER
export const generateTripItinerary = async (
    destination: string,
    days: number,
    budget: string,
    interests: string,
    language: Language
): Promise<DayPlan[]> => {
    const langName = getLangName(language);
    const puter = getPuter();

    const systemPrompt = `You are a professional travel planner.
  Output ONLY valid JSON.
  Plan a ${days}-day trip to ${destination}.
  Budget: ${budget}.
  Interests: ${interests}.
  Language: ${langName}.
  
  The output must be a JSON array of objects with this structure:
  [
    {
      "day": number,
      "theme": "string (3-5 words theme)",
      "items": [
        {
          "time": "string (e.g. 09:00 AM)",
          "activity": "string (activity name)",
          "description": "string (2 sentences description)",
          "locationName": "string (place name)"
        }
      ]
    }
  ]
  Do not include any conversational text before or after the JSON.`;

    try {
        const response = await puter.ai.chat(systemPrompt, { model: 'gpt-4o' }) as any;
        const text = response?.message?.content || response?.text || response?.toString();

        if (!text) throw new Error("No response from Puter AI");

        // Parse JSON
        const jsonString = cleanJson(text);
        return JSON.parse(jsonString) as DayPlan[];
    } catch (error) {
        console.error("Puter Planner Error:", error);
        throw error;
    }
};

// Nominatim Interface
interface NominatimPlace {
    place_id: number;
    licence: string;
    osm_type: string;
    osm_id: number;
    boundingbox: string[];
    lat: string;
    lon: string;
    display_name: string;
    class: string;
    type: string;
    importance: number;
}

const searchNominatim = async (query: string, lat?: number, lng?: number): Promise<NominatimPlace[]> => {
    try {
        // Use accept-language param instead of header
        const langParam = navigator.language || 'en';
        let url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=10&addressdetails=1&accept-language=${langParam}`;

        if (lat && lng) {
            // Apply Viewbox (0.5 deg ~ 55km radius)
            const delta = 0.5;
            const x1 = lng - delta;
            const y1 = lat - delta;
            const x2 = lng + delta;
            const y2 = lat + delta;

            url += `&viewbox=${x1},${y1},${x2},${y2}&bounded=1`;
        }

        // Remove headers to avoid CORS issues
        const response = await fetch(url);

        if (!response.ok) return [];
        return await response.json();
    } catch (e) {
        console.error("Nominatim error:", e);
        return [];
    }
};

// 2. EXPLORER
export const searchPlacesNearby = async (
    query: string,
    lat: number | undefined,
    lng: number | undefined,
    language: Language
): Promise<{ text: string; chunks: GroundingChunk[] }> => {
    const langName = getLangName(language);
    const puter = getPuter();
    const locationContext = lat && lng
        ? `User location: ${lat}, ${lng}.`
        : '';

    // Step 1: Ask LLM to refine the search query and detect if location is explicit
    const keywordPrompt = `Analyze this user query for a map search.
    User Query: "${query}"
    ${locationContext}
    
    Return a JSON object with this structure:
    {
       "searchQuery": "string (cleaned search term, e.g. 'Pizzeria Napoli')",
       "hasExplicitLocation": boolean (true if user mentioned a specific city/place, false if generic like 'near me')
    }
    
    Rules:
    - If user says "near me", "here", or no location -> hasExplicitLocation: false.
    - If user names a city (e.g. "Catania") -> hasExplicitLocation: true.
    - searchQuery should be optimized for OpenStreetMap (Use Italian if the location is in Italy).`;

    let searchKeyword = query;
    let useLocationBias = true;

    try {
        const resp = await puter.ai.chat(keywordPrompt, { model: 'gpt-4o-mini' }) as any;
        const text = resp?.message?.content || resp?.text;
        const json = JSON.parse(cleanJson(text));

        if (json.searchQuery) searchKeyword = json.searchQuery;
        if (json.hasExplicitLocation === true) useLocationBias = false;

    } catch (e) {
        console.warn("Keyword extraction failed, using original query", e);
    }

    // Step 2: Search Nominatim
    // If user specified a location (e.g. Catania), we DO NOT use the GPS viewbox (Palermo).
    const nominalLat = useLocationBias ? lat : undefined;
    const nominalLng = useLocationBias ? lng : undefined;

    console.log("Nominatim Search:", searchKeyword, "Bias:", useLocationBias);
    const places = await searchNominatim(searchKeyword, nominalLat, nominalLng);
    console.log("Nominatim found:", places.length, "places");

    // Step 3: Summarize findings with LLM
    const placesList = places.map(p => `- ${p.display_name} (${p.type})`).join('\n');

    const summaryPrompt = `User asked: "${query}"
    We found these places:
    ${placesList}
    
    Provide a helpful summary/recommendation in ${langName}.
    If no places were found, suggest refining the search.`;

    let summaryText = "Found some interesting places...";
    try {
        const resp = await puter.ai.chat(summaryPrompt, { model: 'gpt-4o-mini' }) as any;
        summaryText = resp?.message?.content || resp?.text || "Here are the results.";
    } catch (e) {
        summaryText = "Here are the places we found.";
    }

    // Step 4: Map to GroundingChunks
    const chunks: GroundingChunk[] = places.map(p => ({
        maps: {
            title: p.display_name.split(',')[0], // Take first part of name
            uri: `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}`,
            placeAnswerSources: [{
                reviewSnippets: [{
                    snippet: p.display_name // Use full address as snippet
                }]
            }]
        }
    }));

    return { text: summaryText, chunks };
};

// 3. LENS
export const analyzeLandmark = async (base64Image: string, language: Language): Promise<string> => {
    const langName = getLangName(language);
    const puter = getPuter();

    // Ensure we have a data URI
    const imageUrl = base64Image.startsWith('data:')
        ? base64Image
        : `data:image/jpeg;base64,${base64Image}`;

    // Prompt engineering to force detailed, confident responses
    const prompt = `You are an encyclopedic art historian and expert tour guide.
    Analyze the image provided. It depicts a famous public landmark.
    
    Task: Provide a COMPREHENSIVE HISTORICAL REPORT.
    
    1. **Identity**: Name the building and location with high confidence. Do not be vague. If you recognize it, state the name clearly.
    2. **Origins & Construction**: When was it built? Who were the architects? 
    3. **Historical Evolution**: Discuss key events (e.g., wars, reconstructions, renovations).
    4. **Architectural Analysis**: Describe the style (e.g., Baroque, Gothic, Neoclassical), the facade, columns, and artistic elements in detail.
    5. **Cultural Significance**: Why is it important to the local people?
    
    Output format: Detailed paragraphs. Do not summarize. Give me a history lesson.
    Write the response in ${langName}.`;

    try {
        // According to Puter docs, we pass the image as an argument
        // puter.ai.chat(prompt, image_url_or_obj)
        const response = await puter.ai.chat(prompt, imageUrl, { model: 'gpt-4o' }) as any;

        return response?.message?.content || response?.text || response?.toString() || "Could not analyze image.";
    } catch (error) {
        console.error("Puter Vision Error FULL:", error);
        // If it's an object, log its properties
        if (typeof error === 'object') {
            console.error("Error details:", JSON.stringify(error));
        }
        throw error;
    }
};
