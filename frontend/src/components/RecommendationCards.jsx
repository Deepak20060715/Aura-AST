import React from 'react';
import { ArrowUpRight, GraduationCap, Code2, AlertCircle } from 'lucide-react';

export default function RecommendationCards({ recommendations = [] }) {
  // If recommendations list is empty, display a placeholder for fully compliant submissions
  if (!recommendations || recommendations.length === 0) {
    return (
      <div className="p-6 text-center border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-sm">
        <GraduationCap className="h-8 w-8 mx-auto text-emerald-500 mb-3" />
        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">Full Curriculum Coverage Achieved</h4>
        <p className="text-xs text-slate-450 dark:text-slate-500 mt-1">
          No recommendations needed. The student submission successfully implements all required AST targets.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <GraduationCap className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400" />
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
          Curriculum Remediation & Directives
        </h3>
      </div>

      <div className="space-y-3">
        {recommendations.map((rec, index) => {
          let topicName = '';
          let actionText = '';

          // Safely decode recommendation item
          if (rec && typeof rec === 'object') {
            topicName = rec.topic || '';
            actionText = rec.action || rec.description || '';
          } else {
            actionText = String(rec || '');
          }

          const isCode = actionText.includes('import') || actionText.includes('(') || actionText.includes('class ') || actionText.includes('def ');
          
          return (
            <div 
              key={index}
              className="p-4 rounded-xl border border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900 flex flex-col md:flex-row md:items-start justify-between gap-3 shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="space-y-1.5 flex-grow">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 text-xs font-semibold">
                    {index + 1}
                  </span>
                  
                  {topicName && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-100 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900/30">
                      {topicName}
                    </span>
                  )}

                  <span className="text-[10px] font-semibold text-slate-405 dark:text-slate-550">
                    Remediation Directive
                  </span>
                </div>
                
                <p className="text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed pl-7">
                  {actionText}
                </p>

                {isCode && (
                  <div className="pl-7 pt-1">
                    <span className="inline-flex items-center text-[10px] text-amber-600 dark:text-amber-400 font-mono font-medium">
                      <Code2 className="h-3 w-3 mr-1" /> Requires source syntax modification
                    </span>
                  </div>
                )}
              </div>

              <div className="shrink-0 flex items-center self-end md:self-start">
                <a 
                  href={`https://pytorch.org/docs/stable/search.html?q=${encodeURIComponent(topicName || actionText)}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center text-xs text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/40 dark:hover:bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-200/60 dark:border-slate-800/60 transition-all font-medium"
                >
                  <span>Docs Reference</span>
                  <ArrowUpRight className="h-3.5 w-3.5 ml-1 text-slate-400" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
