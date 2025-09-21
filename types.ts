
export type Chunk = {
  id: number;
  sourceText: string;
  translatedText: string;
  isTranslating: boolean;
};

export type Language = {
  code: string;
  name: string;
};

export type ApiProvider = 'gemini' | 'openrouter';

export type Settings = {
  provider: ApiProvider;
  openRouterApiKey: string;
  openRouterModel: string;
};
