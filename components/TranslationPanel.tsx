
import React, { forwardRef } from 'react';
import { Chunk } from '../types';
import { CopyIcon, LoadingSpinner, TranslateIcon } from './Icons';

interface TranslationPanelProps {
  title: string;
  chunks: Chunk[];
  isSource: boolean;
  onTextChange?: (text: string) => void;
  onTranslateChunk?: (id: number) => void;
  isProcessingFile: boolean;
  WelcomeComponent: React.FC;
}

export const TranslationPanel = forwardRef<HTMLDivElement, TranslationPanelProps>(({
  title,
  chunks,
  isSource,
  onTextChange,
  onTranslateChunk,
  isProcessingFile,
  WelcomeComponent
}, ref) => {
  
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const combinedText = chunks.map(c => c.sourceText).join('\n\n');

  return (
    <div className="bg-slate-800 rounded-lg shadow-lg flex flex-col h-full">
      <h2 className="text-lg font-bold text-slate-200 p-4 border-b border-slate-700 sticky top-0 bg-slate-800 z-10">{title}</h2>
      <div ref={ref} className="p-4 flex-grow overflow-y-auto">
        {isProcessingFile ? (
          <div className="flex items-center justify-center h-full text-slate-400">
            <LoadingSpinner className="w-8 h-8 mr-2" /> Processing file...
          </div>
        ) : chunks.length === 0 ? (
          <div className="h-full">
            {isSource ? (
                 <textarea
                    className="w-full h-full bg-transparent text-slate-300 resize-none focus:outline-none placeholder:text-slate-500 p-2"
                    placeholder="Type or paste your text here to begin..."
                    onChange={(e) => onTextChange && onTextChange(e.target.value)}
                    value={combinedText}
                />
            ) : <WelcomeComponent />}
          </div>
        ) : (
          <div className="space-y-2">
            {chunks.map((chunk) => (
              <div key={chunk.id} className="bg-slate-700/50 rounded-md p-3 transition-colors duration-200 group relative">
                {isSource ? (
                  <p className="text-slate-300 whitespace-pre-wrap">{chunk.sourceText}</p>
                ) : (
                  <div className="min-h-[24px]">
                    {chunk.isTranslating ? (
                      <div className="flex items-center text-slate-400">
                        <LoadingSpinner className="w-5 h-5 mr-2" /> Translating...
                      </div>
                    ) : (
                      <p className="text-cyan-300 whitespace-pre-wrap">{chunk.translatedText}</p>
                    )}
                  </div>
                )}
                {!isSource && !chunk.isTranslating && onTranslateChunk && (
                    <div className="absolute top-2 right-2 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => onTranslateChunk(chunk.id)} title="Re-translate this chunk" className="p-1.5 bg-slate-600 rounded-full hover:bg-slate-500">
                           <TranslateIcon className="w-4 h-4 text-slate-200" />
                        </button>
                        {chunk.translatedText && (
                            <button onClick={() => handleCopy(chunk.translatedText)} title="Copy translation" className="p-1.5 bg-slate-600 rounded-full hover:bg-slate-500">
                               <CopyIcon className="w-4 h-4 text-slate-200" />
                            </button>
                        )}
                    </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});
