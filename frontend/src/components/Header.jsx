import React, { useState } from 'react';
import { Settings, Shield, Terminal, Archive, Info, Compass, HelpCircle } from 'lucide-react';
import ThemeSettingsPanel from './ThemeSettingsPanel';

export default function Header({ currentPage, setCurrentPage, theme, setTheme }) {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const navigation = [
    { id: 'landing', label: 'Overview', icon: Compass },
    { id: 'analyzer', label: 'Verify Code', icon: Terminal },
    { id: 'history', label: 'Audit Archive', icon: Archive },
    { id: 'about', label: 'AST Architecture', icon: Info },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/70 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/70 transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
        {/* Brand logo & title */}
        <div 
          className="flex items-center space-x-3 cursor-pointer" 
          onClick={() => setCurrentPage('landing')}
        >
          <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900 transition-colors">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <span className="font-bold tracking-tight text-slate-900 dark:text-white text-base">
              AURA-AST
            </span>
            <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-blue-50 text-blue-600 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800">
              v1.0
            </span>
          </div>
        </div>

        {/* Navigation tabs */}
        <nav className="flex space-x-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id || (item.id === 'analyzer' && currentPage === 'report');
            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'text-slate-900 bg-slate-100 dark:text-white dark:bg-slate-800/60'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/30'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right action group */}
        <div className="flex items-center space-x-4 relative">
          <div className="hidden md:flex items-center space-x-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-mono bg-emerald-50 dark:bg-emerald-950/30 px-2.5 py-1 rounded-full border border-emerald-100 dark:border-emerald-900/30">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>AST Engine Active</span>
          </div>

          <button
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/80 text-slate-600 dark:text-slate-300 transition-all shadow-sm"
            title="Theme Settings"
          >
            <Settings className="h-4 w-4" />
          </button>

          <ThemeSettingsPanel
            theme={theme}
            setTheme={setTheme}
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
          />
        </div>
      </div>
    </header>
  );
}
