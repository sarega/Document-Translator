
import { Language } from './types';

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'en', name: 'English' },
  { code: 'th', name: 'Thai' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'ja', name: 'Japanese' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'zh-CN', name: 'Chinese (Simplified)' },
  { code: 'ar', name: 'Arabic' },
  { code: 'ko', name: 'Korean' },
  { code: 'hi', name: 'Hindi' },
  { code: 'nl', name: 'Dutch' },
  { code: 'sv', name: 'Swedish' },
  { code: 'tr', name: 'Turkish' },
  { code: 'vi', name: 'Vietnamese' },
];

export const OPENROUTER_MODELS: string[] = [
    "anthropic/claude-3.5-sonnet",
    "google/gemini-flash-1.5",
    "mistralai/mistral-large",
    "meta-llama/llama-3-8b-instruct",
    "anthropic/claude-3-haiku",
    "mistralai/mixtral-8x7b-instruct",
    "openai/gpt-4o",
    "openai/gpt-3.5-turbo",
];
