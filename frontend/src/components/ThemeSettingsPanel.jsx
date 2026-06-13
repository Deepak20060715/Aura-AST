import React from 'react';
import { Sun, Moon, Check, Laptop } from 'lucide-react';

export default function ThemeSettingsPanel({ theme, setTheme, isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="absolute right-0 top-16 w-72 rounded-xl border border-slate-200/80 bg-white/95 p-4 shadow-xl backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/95 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">System Preferences</h3>
        <button 
          onClick={onClose} 
          className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        >
          Close
        </button>
      </div>

      <div className="mt-4 space-y-2">
        <label className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          Appearance Theme
        </label>
        
        <div className="grid grid-cols-2 gap-2 mt-1">
          <button
            onClick={() => setTheme('light')}
            className={`flex flex-col items-center justify-center p-3 rounded-lg border text-sm transition-all ${
              theme === 'light'
                ? 'border-blue-500 bg-blue-50/40 text-blue-600 dark:text-blue-400 font-medium'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400'
            }`}
          >
            <Sun className="h-5 w-5 mb-1" />
            <span>Light</span>
            {theme === 'light' && <Check className="h-3 w-3 mt-1 text-blue-500" />}
          </button>

          <button
            onClick={() => setTheme('dark')}
            className={`flex flex-col items-center justify-center p-3 rounded-lg border text-sm transition-all ${
              theme === 'dark'
                ? 'border-blue-500 bg-blue-900/20 text-blue-400 font-medium'
                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400'
            }`}
          >
            <Moon className="h-5 w-5 mb-1" />
            <span>Dark</span>
            {theme === 'dark' && <Check className="h-3 w-3 mt-1 text-blue-400" />}
          </button>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 dark:text-slate-500">
        <p>Aura-AST version 1.0.0 (Cap-2026)</p>
        <p className="mt-0.5">AST Compliance Analyzer</p>
      </div>
    </div>
  );
}
