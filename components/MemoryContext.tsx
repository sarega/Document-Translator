
import React from 'react';

interface MemoryContextProps {
  value: string;
  onChange: (value: string) => void;
}

export const MemoryContext: React.FC<MemoryContextProps> = ({ value, onChange }) => {
  return (
    <div className="bg-slate-800 p-4 rounded-lg shadow-lg">
      <label htmlFor="memory-context" className="block text-sm font-medium text-slate-300 mb-2">
        Memory Context (Optional)
      </label>
      <textarea
        id="memory-context"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Provide context, style guides, or a glossary to improve translation quality. E.g., 'Translate in a formal tone. The term 'product' should be translated as 'producto' not 'artículo'.'"
        className="w-full h-24 bg-slate-700 border border-slate-600 rounded-md p-3 text-slate-200 resize-y focus:ring-2 focus:ring-cyan-500 focus:outline-none transition placeholder:text-slate-500"
      />
    </div>
  );
};
