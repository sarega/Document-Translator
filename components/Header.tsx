
import React from 'react';
import { TranslateIcon } from './Icons';

export const Header: React.FC = () => {
  return (
    <header className="bg-slate-800 shadow-md p-4 flex items-center gap-3">
      <TranslateIcon className="w-8 h-8 text-cyan-400" />
      <h1 className="text-2xl font-bold text-white tracking-wide">AI Document Translator</h1>
    </header>
  );
};
