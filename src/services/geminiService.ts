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
          type: { type: Type.STRING, enum: ['Series', 'Movie', 'OVA', 'Special', 'Donghua'] },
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
                imdbRating: { type: Type.NUMBER, description: "The IMDb rating for this specific episode. Use 0 if not available." },
              },
              required: ['number', 'title', 'type', 'imdbRating'],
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
    sourceMaterial: { type: Type.STRING, description: "The original source material (e.g., 'Manga', 'Light Novel', 'Manhua', 'Web Novel', 'Original')." },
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
        description: "A list of 3-4 of the most central main characters with their role and a high-quality, official image URL (not fan art).",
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
    sourceSummary: { type: Type.STRING, description: "A brief summary of the source material (manga, manhua, light novel, etc.)." },
    sourceStartPoint: { type: Type.STRING, description: "Where to start reading the source material after the latest animated episode (e.g., 'Chapter 97 of the manga')." },
    sourceReadUrl: { type: Type.STRING, description: "An official URL to read the source material (e.g., Manga Plus, Webtoon) or 'N/A'." },
    torrents: {
      type: Type.ARRAY,
      description: "A list of 3-5 torrent magnet links for the series from a site like nyaa.si. Include batch torrents where possible.",
      items: {
        type: Type.OBJECT,
        properties: {
          fileName: { type: Type.STRING },
          quality: { type: Type.STRING, description: "e.g., 1080p, 720p" },
          provider: { type: Type.STRING, description: "The release group or uploader." },
          magnetUrl: { type: Type.STRING },
        },
        required: ['fileName', 'quality', 'provider', 'magnetUrl'],
      }
    },
    fanEdits: {
      type: Type.ARRAY,
      description: "A list of 2-3 popular fan-made video edits (AMVs) from YouTube.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.NUMBER },
          title: { type: Type.STRING },
          url: { type: Type.STRING },
          author: { type: Type.STRING },
        },
        required: ['id', 'title', 'url', 'author'],
      }
    },
  },
  required: ['title', 'summary', 'imageUrl', 'malRating', 'nextSeasonDate', 'trailerUrl', 'openingUrl', 'streamingUrl', 'watchOrder', 'arcs', 'relatedAnime', 'studio', 'sourceMaterial', 'fanRatings', 'characters', 'quotes', 'sourceSummary', 'sourceStartPoint', 'sourceReadUrl', 'torrents', 'fanEdits'],
};

export const fetchAnimeGuide = async (animeName: string): Promise<AnimeData> => {
  try {
    const prompt = `You are an expert anime and donghua database. For the series "${animeName}", generate a complete guide in a valid JSON format. Provide the following details:
1.  **Official Title**: The primary title of the series.
2.  **Summary**: A concise, engaging summary.
3.  **Image URL**: A high-quality, vertical poster image URL (prioritize MyAnimeList or Anilist).
4.  **MAL/Anilist Rating**: The rating from MyAnimeList or Anilist as a number (e.g., 8.7).
5.  **Next Season Date**: The expected air date of the next season, or 'N/A' if unknown.
6.  **Trailer URL**: A YouTube trailer URL.
7.  **Opening URL**: A YouTube URL for a popular, official opening theme.
8.  **Streaming URL**: A legal streaming URL (e.g., Crunchyroll).
9.  **Watch Order**: A chronological watch order including series, movies, OVAs. For Donghua, use 'Donghua' as the type.
10. **Story Arcs**: A list of all story arcs. Each arc must have a name, a short non-spoilery summary, and a list of its episodes (number, title, type: 'canon', 'filler', etc., and its IMDb rating (use 0 if unavailable)).
11. **Related Anime**: Three related anime or donghua suggestions.
12. **Studio**: The primary animation studio.
13. **Source Material**: The original source (e.g., 'Manga', 'Light Novel', 'Manhua', 'Web Novel').
14. **Fan Ratings**: Subjective fan ratings out of 10 for 'animation', 'story', and 'fun'.
15. **Characters**: A list of 3-4 of the most central characters (e.g., protagonist, main friend, main rival), each with their name, role (e.g., 'Protagonist'), and a high-quality, official character image URL (not fan art).
16. **Quotes**: 3 memorable quotes, each including the text and character.
17. **Source Material Info**:
    - **sourceSummary**: A brief summary of the source material.
    - **sourceStartPoint**: Where to start reading after the latest animated content (e.g., "Chapter 150 of the manhua").
    - **sourceReadUrl**: An official URL to read the source (e.g., Manga Plus, Webtoon).
18. **Torrents**: A list of 3-5 magnet links for the series from a public tracker like nyaa.si. Include batch torrents if available, with file name, quality (e.g., 1080p), and provider.
19. **Fan Edits**: A list of 2-3 popular fan-made edits (AMVs) from YouTube, including a unique numeric ID, title, URL, and the author/channel name.

Ensure the entire output is a single, valid JSON object that strictly adheres to the provided schema. Do not include any text, markdown, or commentary outside of the JSON object.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: animeDataSchema,
      },
    });

    const jsonText = response.text;
    // Check for empty or whitespace-only response, often due to safety filters.
    if (!jsonText || jsonText.trim() === '') {
      console.error("Gemini API returned an empty response for anime guide.", response);
      throw new Error("The API returned no data. This can happen due to content safety filters. Please try a different or more specific anime title.");
    }
    
    const data = JSON.parse(jsonText.trim());
    return data as AnimeData;
  } catch (error) {
    console.error(`Error fetching anime guide for "${animeName}":`, error);

    if (error instanceof SyntaxError) {
      // This happens if Gemini returns a non-JSON string.
      throw new Error("The API returned an invalid response format. Please try again.");
    }

    if (error instanceof Error) {
        // Check for a specific message from our empty response check above.
        if (error.message.includes("The API returned no data")) {
            throw error;
        }
        // A common browser error message for network issues.
        if (error.message.toLowerCase().includes('failed to fetch')) {
            throw new Error("Network connection failed. Please check your internet connection and try again.");
        }
    }
    
    // A generic catch-all for other API or unexpected errors.
    throw new Error(`Could not fetch the guide for "${animeName}". The API might be busy or the title could not be found.`);
  }
};

export const askGeminiAboutAnime = async (animeTitle: string, question: string): Promise<string> => {
  try {
    const prompt = `You are a helpful and concise anime expert. Regarding the anime "${animeTitle}", answer the following question: "${question}". Keep your answer to a few sentences.`;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "I'm sorry, I couldn't generate a response right now. Please try again.";
  } catch (error) {
    console.error("Error asking Gemini:", error);
    return "I seem to have lost my connection to the spirit world. Please try again.";
  }
};

export const fetchWeeklyUpdates = async (): Promise<string> => {
    try {
        const prompt = `You are an anime news curator. Provide a short, exciting summary of what's new and trending in the anime and donghua world this week. Mention 2-3 specific popular series and new episodes or announcements. Format the output as a simple list where each item starts with an emoji and is on a new line. For example: "🔥 Demon Slayer: Season 4 is confirmed!\\n🌀 Boruto: A new powerful villain appears in the latest episode."`;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || "";
    } catch (error)
        {
        console.error("Error fetching weekly updates:", error);
        return "Could not retrieve the latest news from the Verse.";
    }
};

export const askGeneralQuestion = async (question: string): Promise<string> => {
  try {
    const prompt = `You are a helpful and concise anime expert. Answer the following general anime-related question: "${question}". Keep your answer to a few sentences.`;
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "I'm sorry, I couldn't generate a response right now. Please try again.";
  } catch (error) {
    console.error("Error asking Gemini (general):", error);
    return "I seem to have lost my connection to the spirit world. Please try again.";
  }
};