export interface VocabItem {
  id: string;
  word: string; // The main character or word (e.g., "綠毯")
  pinyin: string; // e.g., "lǜ tǎn"
  definition: string; // Short meaning
  sentence: string; // Example sentence
  related?: string; // Optional related words or breakout (e.g., "无边-无际")
}

export enum AppMode {
  UPLOAD = 'UPLOAD',
  FLASHCARD = 'FLASHCARD',
  PRINT = 'PRINT'
}

export enum CardStyle {
  SIMPLE = 'SIMPLE', // Clean look
  GRID = 'GRID', // Tian Zi Ge style background
}

export type PrintSide = 'front' | 'back' | 'full';
