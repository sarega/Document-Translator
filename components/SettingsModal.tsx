
import React, { useState, useEffect } from 'react';
import { Settings } from '../types';
import { OPENROUTER_MODELS } from '../constants';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (settings: Settings) => void;
  currentSettings: Settings;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onSave, currentSettings }) => {
  const [settings, setSettings] = useState<Settings>(currentSettings);

  useEffect(() => {
    setSettings(currentSettings);
  }, [currentSettings, isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleSave = () => {
    onSave(settings);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 transition-opacity" onClick={onClose}>
      <div className="bg-slate-800 rounded-lg shadow-2xl p-6 w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-white">Settings</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">&times;</button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="api-provider" className="block text-sm font-medium text-slate-300 mb-1">
              API Provider
            </label>
            <select
              id="api-provider"
              value={settings.provider}
              onChange={(e) => setSettings({ ...settings, provider: e.target.value as Settings['provider'] })}
              className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
            >
              <option value="gemini">Google Gemini</option>
              <option value="openrouter">OpenRouter.ai</option>
            </select>
          </div>

          {settings.provider === 'openrouter' && (
            <>
              <div>
                <label htmlFor="openrouter-api-key" className="block text-sm font-medium text-slate-300 mb-1">
                  OpenRouter API Key
                </label>
                <input
                  id="openrouter-api-key"
                  type="password"
                  placeholder="Enter your OpenRouter API key"
                  value={settings.openRouterApiKey}
                  onChange={(e) => setSettings({ ...settings, openRouterApiKey: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none placeholder:text-slate-500"
                />
              </div>
              <div>
                <label htmlFor="openrouter-model" className="block text-sm font-medium text-slate-300 mb-1">
                  Model
                </label>
                <select
                  id="openrouter-model"
                  value={settings.openRouterModel}
                  onChange={(e) => setSettings({ ...settings, openRouterModel: e.target.value })}
                  className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                >
                  {OPENROUTER_MODELS.map(model => (
                    <option key={model} value={model}>{model}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {settings.provider === 'gemini' && (
             <div className="text-slate-400 text-sm p-3 bg-slate-700/50 rounded-md">
                Google Gemini uses the API key configured in the application environment. No additional setup is needed.
             </div>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-600 text-white font-semibold rounded-md hover:bg-slate-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-cyan-600 text-white font-semibold rounded-md hover:bg-cyan-700 transition-colors"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};
