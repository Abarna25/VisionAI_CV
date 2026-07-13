import React, { useState } from 'react';
import { useToast } from '../hooks/useToast';
import { Save, ShieldAlert, Key } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { showToast } = useToast();
  
  const [apiKey, setApiKey] = useState(() => {
    return localStorage.getItem('user_gemini_key') || '';
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('user_gemini_key', apiKey);
    showToast("Settings updated successfully!", "success");
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">System Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Configure study preferences and API connectivity settings.</p>
      </div>

      <div className="glass-panel border rounded-3xl p-6 shadow-sm max-w-xl">
        <form onSubmit={handleSave} className="flex flex-col gap-6">
          
          <h3 className="font-bold text-lg border-b border-gray-100 dark:border-gray-800 pb-3 flex items-center gap-2">
            <Key className="w-5 h-5 text-primary" /> API Configuration
          </h3>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Custom Gemini API Key (Optional)</label>
            <input
              type="password"
              placeholder="AIzaSy..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-gray-900/40 outline-none text-sm focus:border-primary transition-all duration-200"
            />
            <p className="text-xs text-gray-400 leading-normal flex items-start gap-1 mt-1">
              <ShieldAlert className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
              <span>Provide your own Google Gemini Key if the backend is configured without one. Keys are stored locally in your browser.</span>
            </p>
          </div>

          <button
            type="submit"
            className="w-fit px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold text-sm shadow-md transition-colors flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> Save Configuration
          </button>

        </form>
      </div>
    </div>
  );
};
