import React from 'react';
import { ShieldAlert, BookOpen, ExternalLink } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-10 transition-colors duration-300">
      <div className="mx-auto max-w-7xl px-6 flex flex-col md:flex-row items-center justify-between text-slate-500 dark:text-slate-400 text-xs">
        <div className="flex flex-col space-y-1.5 text-center md:text-left mb-6 md:mb-0">
          <div className="flex items-center justify-center md:justify-start space-x-2 text-slate-700 dark:text-slate-300 font-semibold">
            <span>Aura-AST Engine v1.0.0</span>
            <span className="h-1 w-1 rounded-full bg-slate-400"></span>
            <span>Static Analyzer</span>
          </div>
          <p>
            Curriculum-Aware Code Verification & AI Ethics Audit Engine.
          </p>
          <p className="text-[10px] text-slate-400 dark:text-slate-500">
            Engineered for Academic Integrity & Curriculum Verification.
          </p>
        </div>

        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-1.5">
            <BookOpen className="h-3.5 w-3.5" />
            <span>AST Curriculum Schema v1.2</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Ethics Compliance Audit</span>
          </div>
          <span className="text-slate-300 dark:text-slate-700">|</span>
          <span className="font-mono">© {new Date().getFullYear()} Aura-AST. Academic License.</span>
        </div>
      </div>
    </footer>
  );
}
