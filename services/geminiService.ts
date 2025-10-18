import { GoogleGenAI, Type } from '@google/genai';
import { AnimeData } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const animeDataSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    summary: { type: Type.STRING },
    imageUrl: { type: Type.STRING, description: "A high-quality poster image URL for the anime series, preferably from MyAnimeList." },
    malRating: { type: Type.NUMBER, description: "The rating from MyAnimeList, as a number (e.g., 8.7)." },
    nextSeasonDate: { type: Type.STRING, description: "The expected air date of the next season, or 'N/A' if unknown." },
    trailerUrl: { type: Type.STRING },
    openingUrl: { type: Type.STRING, description: "A YouTube URL for one of the most popular official opening themes of the series." },
    streamingUrl: { type: Type.STRING },
    watchOrder: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          type: { type: Type.STRING, enum: ['Series', 'Movie', 'OVA', 'Special'] },
          details: { type: Type.STRING },
        },
        required: ['title', 'type', 'details'],
      },
    },
    arcs: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          summary: { type: Type.STRING, description: "A short, one or two sentence, non-spoilery summary of the story arc." },
          episodes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                number: { type: Type.INTEGER },
                title: { type: Type.STRING },
                type: { type: Type.STRING, enum: ['canon', 'filler', 'mixed-canon/filler', 'anime-canon'] },
              },
              required: ['number', 'title', 'type'],
            },
          },
        },
        required: ['name', 'summary', 'episodes'],
      },
    },
    relatedAnime: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    studio: { type: Type.STRING, description: "The animation studio that produced the series." },
    sourceMaterial: { type: Type.STRING, description: "The original source material of the anime (e.g., 'Manga', 'Light Novel', 'Original')." },
    fanRatings: {
        type: Type.OBJECT,
        description: "Fan ratings on a scale of 1-10 for Animation, Story, and Fun.",
        properties: {
            animation: { type: Type.NUMBER },
            story: { type: Type.NUMBER },
            fun: { type: Type.NUMBER },
        },
        required: ['animation', 'story', 'fun'],
    },
    characters: {
        type: Type.ARRAY,
        description: "A list of 5-7 main characters with their role and a high-quality image URL.",
        items: {
            type: Type.OBJECT,
            properties: {
                name: { type: Type.STRING },
                role: { type: Type.STRING },
                imageUrl: { type: Type.STRING },
            },
            required: ['name', 'role', 'imageUrl'],
        }
    },
    quotes: {
        type: Type.ARRAY,
        description: "A list of 3 iconic quotes from the series, including the character who said it.",
        items: {
            type: Type.OBJECT,
            properties: {
                text: { type: Type.STRING },
                character: { type: Type.STRING },
            },
            required: ['text', 'character'],
        }
    },
  },
  required: ['title', 'summary', 'imageUrl', 'malRating', 'nextSeasonDate', 'trailerUrl', 'openingUrl', 'streamingUrl', 'watchOrder', 'arcs', 'relatedAnime', 'studio', 'sourceMaterial', 'fanRatings', 'characters', 'quotes'],
};

export const fetchAnimeGuide = async (animeName: string): Promise<AnimeData> => {
  try {
    const prompt = `You are an expert anime database. For the anime series "${animeName}", generate a complete guide in a valid JSON format. Provide:
1.  **Official Title**: The primary title of the series.
2.  **Summary**: A concise, engaging summary.
3.  **Image URL**: A high-quality, vertical poster image URL (prioritize MyAnimeList).
4.  **MAL Rating**: The rating from MyAnimeList as a number (e.g., 8.7).
5.  **Next Season Date**: The expected air date of the next season, or 'N/A' if unknown.
6.  **Trailer URL**: A YouTube trailer URL.
7.  **Opening URL**: A YouTube URL for a popular, official opening theme.
8.  **Streaming URL**: A legal streaming URL (e.g., Crunchyroll).
9.  **Watch Order**: A chronological watch order including series, movies, OVAs.
10. **Story Arcs**: A list of all story arcs. Each arc must have a name, a short non-spoilery summary, and a list of its episodes (number, title, and type: 'canon', 'filler', 'mixed-canon/filler', or 'anime-canon').
11. **Related Anime**: Three related anime suggestions.
12. **Studio**: The primary animation studio.
13. **Source Material**: The original source (e.g., 'Manga', 'Light Novel').
14. **Fan Ratings**: Subjective fan ratings out of 10 for 'animation', 'story', and 'fun'.
15. **Characters**: A list of 5-7 key characters, each with their name, role (e.g., 'Protagonist'), and a high-quality character image URL.
16. **Quotes**: A list of 3 memorable quotes from the series, each including the text and the character who said it.

Ensure the entire output is a single, valid JSON object that strictly adheres to the provided schema. Do not include any text, markdown, or commentary outside of the JSON object.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: animeDataSchema,
      },
    });

    const jsonText = response.text.trim();
    const data = JSON.parse(jsonText);
    return data as AnimeData;
  } catch (error) {
    console.error("Error fetching anime guide:", error);
    throw new Error(`Failed to fetch guide for ${animeName}. The universe is silent on this one.`);
  }
};

export const askGeminiAboutAnime = async (animeTitle: string, question: string): Promise<string> => {
  try {
    const prompt = `You are a helpful and concise anime expert. Regarding the anime "${animeTitle}", answer the following question: "${question}". Keep your answer to a few sentences.`;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error asking Gemini:", error);
    return "I seem to have lost my connection to the spirit world. Please try again.";
  }
};

export const fetchWeeklyUpdates = async (): Promise<string> => {
    try {
        const prompt = `You are an anime news curator. Provide a short, exciting summary of what's new and trending in the anime world this week. Mention 2-3 specific popular anime and new episodes or announcements. Format the output as a simple list where each item starts with an emoji and is on a new line. For example: "🔥 Demon Slayer: Season 4 is confirmed!\\n🌀 Boruto: A new powerful villain appears in the latest episode."`;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text;
    } catch (error) {
        console.error("Error fetching weekly updates:", error);
        return "Could not retrieve the latest news from the Verse.";
    }
};