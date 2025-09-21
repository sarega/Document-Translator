import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { MemoryContext } from './components/MemoryContext';
import { TranslationPanel } from './components/TranslationPanel';
import { ControlBar } from './components/ControlBar';
import { SettingsModal } from './components/SettingsModal';
import { Chunk, Language, Settings } from './types';
import { SUPPORTED_LANGUAGES, OPENROUTER_MODELS } from './constants';
import { translateText, detectLanguage } from './services/geminiService';
import { useSyncedScroll } from './hooks/useSyncedScroll';
import { LoadingSpinner, UploadIcon } from './components/Icons';

const App: React.FC = () => {
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [sourceLanguage, setSourceLanguage] = useState<Language>(SUPPORTED_LANGUAGES[0]);
  const [targetLanguage, setTargetLanguage] = useState<Language>(SUPPORTED_LANGUAGES.find(l => l.code === 'th') || SUPPORTED_LANGUAGES[1]);
  const [memoryContext, setMemoryContext] = useState<string>('');
  const [isProcessingFile, setIsProcessingFile] = useState<boolean>(false);
  const [isTranslatingAll, setIsTranslatingAll] = useState<boolean>(false);
  const [isDetectingLanguage, setIsDetectingLanguage] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [settings, setSettings] = useState<Settings>({
    provider: 'gemini',
    openRouterApiKey: '',
    openRouterModel: OPENROUTER_MODELS[0],
  });

  const sourcePanelRef = useRef<HTMLDivElement>(null);
  const targetPanelRef = useRef<HTMLDivElement>(null);
  const detectionTimeoutRef = useRef<number | null>(null);

  useSyncedScroll(sourcePanelRef, targetPanelRef);

  useEffect(() => {
    try {
        const savedSettings = localStorage.getItem('translatorSettings');
        if (savedSettings) {
            setSettings(JSON.parse(savedSettings));
        }
    } catch (error) {
        console.error("Could not load settings from localStorage", error);
    }
  }, []);

  const handleSaveSettings = (newSettings: Settings) => {
    setSettings(newSettings);
    try {
        localStorage.setItem('translatorSettings', JSON.stringify(newSettings));
    } catch (error) {
        console.error("Could not save settings to localStorage", error);
    }
  };

  const splitTextIntoChunks = (text: string): Chunk[] => {
    if (!text.trim()) {
      return [];
    }
    const paragraphs = text.split(/(\r\n|\n){2,}/).filter(p => p && p.trim().length > 0);
    let chunkId = 0;
    const finalChunks: string[] = [];

    paragraphs.forEach(paragraph => {
        const sentences = paragraph.match(/[^.!?\n]+([.!?\n]|\r\n)*/g) || [paragraph];
        sentences.forEach(sentence => {
            if (sentence.trim().length > 0) {
                finalChunks.push(sentence.trim());
            }
        });
    });

    return finalChunks.map((chunkText, index) => ({
      id: index,
      sourceText: chunkText,
      translatedText: '',
      isTranslating: false,
    }));
  };

  const handleLanguageDetection = useCallback(async (text: string) => {
    if (text.trim().length < 30) {
      return;
    }
    setIsDetectingLanguage(true);
    const detected = await detectLanguage(text.substring(0, 500), settings);
    if (detected) {
      const foundLang = SUPPORTED_LANGUAGES.find(lang => lang.name.toLowerCase() === detected.toLowerCase());
      if (foundLang) {
        setSourceLanguage(foundLang);
      }
    }
    setIsDetectingLanguage(false);
  }, [settings]);

  useEffect(() => {
    return () => {
        if (detectionTimeoutRef.current) {
            clearTimeout(detectionTimeoutRef.current);
        }
    };
  }, []);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsProcessingFile(true);
    event.target.value = ''; 
    try {
      if (file.type === "text/plain") {
        const text = await file.text();
        const newChunks = splitTextIntoChunks(text);
        setChunks(newChunks);
        handleLanguageDetection(text);
      } else {
        alert("Sorry, only .txt files are supported for direct reading in this demo.");
      }
    } catch (error) {
      console.error("Error reading file:", error);
      alert("There was an error processing the file.");
    } finally {
      setIsProcessingFile(false);
    }
  };

  const handleSourceTextChange = (text: string) => {
    const newChunks = splitTextIntoChunks(text);
    setChunks(newChunks);
    
    if (detectionTimeoutRef.current) {
        clearTimeout(detectionTimeoutRef.current);
    }
    detectionTimeoutRef.current = window.setTimeout(() => {
        handleLanguageDetection(text);
    }, 500);
  };
  
  const translateChunk = useCallback(async (chunkId: number) => {
    setChunks(prev => prev.map(c => c.id === chunkId ? { ...c, isTranslating: true } : c));
    
    const chunkToTranslate = chunks.find(c => c.id === chunkId);
    if (!chunkToTranslate) return;

    try {
      const translated = await translateText(chunkToTranslate.sourceText, sourceLanguage.name, targetLanguage.name, memoryContext, settings);
      setChunks(prev => prev.map(c => c.id === chunkId ? { ...c, translatedText: translated, isTranslating: false } : c));
    } catch (error) {
      console.error('Translation failed for chunk', chunkId, error);
      setChunks(prev => prev.map(c => c.id === chunkId ? { ...c, translatedText: "Translation failed.", isTranslating: false } : c));
    }
  }, [chunks, sourceLanguage, targetLanguage, memoryContext, settings]);

  const handleTranslateAll = async () => {
    setIsTranslatingAll(true);
    for (const chunk of chunks) {
      await translateChunk(chunk.id);
    }
    setIsTranslatingAll(false);
  };

  const handleSwapLanguages = () => {
    const currentSource = sourceLanguage;
    const currentTarget = targetLanguage;
    setSourceLanguage(currentTarget);
    setTargetLanguage(currentSource);

    const hasTranslatedText = chunks.some(c => c.translatedText.trim().length > 0);
    if (hasTranslatedText) {
        const newChunks = chunks.map(chunk => ({
            ...chunk,
            sourceText: chunk.translatedText,
            translatedText: '',
        })).filter(c => c.sourceText.trim().length > 0)
         .map((chunk, index) => ({ ...chunk, id: index }));
        setChunks(newChunks);
    }
  };

  const handleExport = () => {
    const translatedText = chunks.map(c => c.translatedText).join('\n\n');
    if (!translatedText.trim()) {
      alert("There is no translated text to export.");
      return;
    }

    const blob = new Blob([translatedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    const sourceLangCode = sourceLanguage.code;
    const targetLangCode = targetLanguage.code;
    link.download = `translation_${sourceLangCode}_to_${targetLangCode}.txt`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const WelcomeScreen: React.FC = () => (
    <div className="text-center text-slate-400 flex flex-col items-center justify-center h-full p-8 border-2 border-dashed border-slate-600 rounded-lg">
        <UploadIcon className="w-16 h-16 mb-4 text-slate-500" />
        <h2 className="text-2xl font-bold text-slate-200 mb-2">Start Your Translation</h2>
        <p className="max-w-md">
            Upload a document (.txt supported) or paste your text into the left panel to begin.
        </p>
    </div>
);

  const hasTranslatedContent = chunks.some(c => c.translatedText.trim().length > 0);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 flex flex-col font-sans">
      <Header />
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveSettings}
        currentSettings={settings}
      />
      <main className="flex-grow flex flex-col p-4 gap-4">
        <ControlBar
          onFileChange={handleFileChange}
          onTranslateAll={handleTranslateAll}
          isTranslatingAll={isTranslatingAll}
          sourceLanguage={sourceLanguage}
          onSourceLanguageChange={setSourceLanguage}
          targetLanguage={targetLanguage}
          onLanguageChange={setTargetLanguage}
          onSwapLanguages={handleSwapLanguages}
          isProcessingFile={isProcessingFile}
          isDetectingLanguage={isDetectingLanguage}
          hasContent={chunks.length > 0}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onExport={handleExport}
          hasTranslatedContent={hasTranslatedContent}
        />
        <MemoryContext value={memoryContext} onChange={setMemoryContext} />
        <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4 min-h-[50vh]">
          <TranslationPanel 
            ref={sourcePanelRef}
            title={`Source (${sourceLanguage.name})`} 
            chunks={chunks} 
            onTextChange={handleSourceTextChange}
            isSource={true} 
            isProcessingFile={isProcessingFile}
            WelcomeComponent={WelcomeScreen}
          />
          <TranslationPanel
            ref={targetPanelRef} 
            title={`Target (${targetLanguage.name})`} 
            chunks={chunks}
            onTranslateChunk={translateChunk}
            isSource={false} 
            isProcessingFile={isProcessingFile}
            WelcomeComponent={WelcomeScreen}
          />
        </div>
      </main>
    </div>
  );
};

export default App;