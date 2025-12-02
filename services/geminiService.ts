import { GoogleGenAI, Type } from "@google/genai";
import { VocabItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are a Chinese language education assistant specializing in Traditional Chinese (繁体字).
Your task is to analyze images or documents containing Chinese text (like textbooks, storybooks, or worksheets).
Extract key vocabulary, idioms (成语), or new characters (生字) found in the content.

CRITICAL INSTRUCTIONS:
1. **Accurate OCR & Contextual Verification**: 
   - Analyze the visual strokes carefully, but MORE IMPORTANTLY, ensure the resulting characters form a valid, common Chinese word.
   - **Correction Logic**: If a word looks visually like "像夥" but that is not a standard term, check if it should be "傢伙" (guy/fellow). If it looks like "拔涉", it is likely "跋涉".
   - **Distinguish Similar Characters**: Be careful with "傢" vs "像", "析" vs "折", "未" vs "末". Always choose the one that makes sense in the word context.

2. **Strict Traditional Chinese Output**: Convert ALL content (words, definitions, sentences) to Traditional Chinese (繁体字). 
   - Example: If image says "蹑", output "躡".
   - Example: If image says "体", output "體".
   - Example: If image says "家伙", output "傢伙".

3. **Idiom Handling**: If an idiom (成语) is detected, extract it as a single vocabulary item.

4. **Pinyin**: Provide accurate Pinyin with tone marks.

For each extracted item, generate:
1. The Word/Character (Traditional Chinese).
2. Pinyin with tone marks.
3. A concise definition in Traditional Chinese.
4. A simple example sentence (造句) suitable for students (in Traditional Chinese).
5. **Related/Compound Words**: Provide common compound words (组词) or synonyms (同义词) for the character/word.

Ensure the output is strictly valid JSON.
`;

export interface FileInput {
  base64Data: string;
  mimeType: string;
}

export async function extractVocabulary(files: FileInput[]): Promise<VocabItem[]> {
  try {
    // Construct the parts array from multiple files
    const parts: any[] = files.map(file => ({
      inlineData: {
        mimeType: file.mimeType,
        data: file.base64Data,
      },
    }));

    // Add the prompt text
    const prompt = files.length > 1 
      ? "Extract vocabulary from these images/documents. Return a single JSON array. Convert to Traditional Chinese (繁体字). If you see '傢伙' (jiahuo), ensure it is recognized correctly, do not mistake it for '像'."
      : "Extract vocabulary from this image. Return a JSON array. Convert to Traditional Chinese (繁体字). If you see '傢伙' (jiahuo), ensure it is recognized correctly, do not mistake it for '像'.";

    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", 
      contents: {
        parts: parts,
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.1, // Lower temperature for more deterministic/accurate OCR extraction
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING, description: "The main vocabulary word or character in Traditional Chinese" },
              pinyin: { type: Type.STRING, description: "Pinyin with correct tone marks" },
              definition: { type: Type.STRING, description: "Simple definition in Traditional Chinese" },
              sentence: { type: Type.STRING, description: "Example sentence using the word" },
              related: { type: Type.STRING, description: "Common compound words (组词) or synonyms (同义词), e.g. '组词：...'" },
            },
            required: ["word", "pinyin", "definition", "sentence"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) return [];

    const data = JSON.parse(text) as Omit<VocabItem, 'id'>[];
    
    // Add IDs for React keys
    return data.map((item, index) => ({
      ...item,
      id: `vocab-${Date.now()}-${index}`,
    }));

  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    throw new Error("Failed to extract vocabulary. Please ensure images are clear and try again.");
  }
}