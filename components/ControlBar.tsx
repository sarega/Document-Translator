import React from 'react';
import { Language } from '../types';
import { SUPPORTED_LANGUAGES } from '../constants';
import { LoadingSpinner, UploadIcon, TranslateIcon, SwapIcon, SettingsIcon, DownloadIcon } from './Icons';

interface ControlBarProps {
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onTranslateAll: () => void;
  isTranslatingAll: boolean;
  isProcessingFile: boolean;
  sourceLanguage: Language;
  onSourceLanguageChange: (language: Language) => void;
  targetLanguage: Language;
  onLanguageChange: (language: Language) => void;
  onSwapLanguages: () => void;
  isDetectingLanguage: boolean;
  hasContent: boolean;
  onOpenSettings: () => void;
  onExport: () => void;
  hasTranslatedContent: boolean;
}

export const ControlBar: React.FC<ControlBarProps> = ({
  onFileChange,
  onTranslateAll,
  isTranslatingAll,
  isProcessingFile,
  sourceLanguage,
  onSourceLanguageChange,
  targetLanguage,
  onLanguageChange,
  onSwapLanguages,
  isDetectingLanguage,
  hasContent,
  onOpenSettings,
  onExport,
  hasTranslatedContent,
}) => {
  return (
    <div className="bg-slate-800 p-3 rounded-lg flex flex-wrap items-center justify-between gap-4 shadow-lg">
      <div className="flex items-center gap-4">
        <label
          htmlFor="file-upload"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-md cursor-pointer hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessingFile ? <LoadingSpinner className="w-5 h-5" /> : <UploadIcon className="w-5 h-5" />}
          <span>{isProcessingFile ? 'Processing...' : 'Upload .txt'}</span>
        </label>
        <input id="file-upload" type="file" accept=".txt" className="hidden" onChange={onFileChange} disabled={isProcessingFile || isTranslatingAll} />
         <button onClick={onOpenSettings} title="Settings" className="p-2 bg-slate-700 rounded-full hover:bg-slate-600 transition-colors duration-200 disabled:opacity-50" disabled={isTranslatingAll}>
            <SettingsIcon className="w-5 h-5 text-slate-200" />
        </button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 md:gap-3">
        <div className="flex items-center gap-2">
            <label htmlFor="source-language-select" className="font-medium text-slate-300">From:</label>
            <div className="relative">
              <select
                id="source-language-select"
                value={sourceLanguage.code}
                onChange={(e) => {
                  const selectedLang = SUPPORTED_LANGUAGES.find(lang => lang.code === e.target.value);
                  if (selectedLang) {
                    onSourceLanguageChange(selectedLang);
                  }
                }}
                className="bg-slate-700 border border-slate-600 rounded-md py-2 pl-3 pr-8 text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none transition appearance-none"
                disabled={isTranslatingAll}
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name}
                  </option>
                ))}
              </select>
              {isDetectingLanguage && <LoadingSpinner className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-cyan-400" />}
            </div>
        </div>

        <button onClick={onSwapLanguages} title="Swap languages" className="p-2 bg-slate-700 rounded-full hover:bg-slate-600 transition-colors duration-200 disabled:opacity-50" disabled={isTranslatingAll}>
            <SwapIcon className="w-5 h-5 text-slate-200" />
        </button>

        <div className="flex items-center gap-2">
            <label htmlFor="language-select" className="font-medium text-slate-300">To:</label>
            <select
              id="language-select"
              value={targetLanguage.code}
              onChange={(e) => {
                const selectedLang = SUPPORTED_LANGUAGES.find(lang => lang.code === e.target.value);
                if (selectedLang) {
                  onLanguageChange(selectedLang);
                }
              }}
              className="bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none transition"
              disabled={isTranslatingAll}
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
        </div>
        <button
          onClick={onTranslateAll}
          disabled={isTranslatingAll || !hasContent}
          className="flex items-center gap-2 px-4 py-2 bg-cyan-600 text-white font-semibold rounded-md hover:bg-cyan-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isTranslatingAll ? <LoadingSpinner className="w-5 h-5" /> : <TranslateIcon className="w-5 h-5" />}
          <span>{isTranslatingAll ? 'Translating...' : 'Translate All'}</span>
        </button>
        <button
          onClick={onExport}
          disabled={!hasTranslatedContent || isTranslatingAll}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          title="Export translated text as .txt file"
        >
          <DownloadIcon className="w-5 h-5" />
          <span>Export</span>
        </button>
      </div>
    </div>
  );
};