import React from 'react';
import { Loader2, CheckCircle2, Circle, AlertTriangle } from 'lucide-react';

export default function AnalysisTimeline({ steps = [] }) {
  // Steps schema example:
  // [
  //   { id: 'upload', label: 'File Upload Verification', status: 'completed' }, // completed, processing, idle, error
  //   { id: 'ast', label: 'AST Token Parsing', status: 'processing' },
  //   { id: 'compliance', label: 'Curriculum Signature Matching', status: 'idle' },
  //   { id: 'report', label: 'Audit Synthesis & DB Record', status: 'idle' }
  // ]

  return (
    <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl shadow-sm space-y-5">
      <h3 className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
        AST Evaluation Pipeline
      </h3>

      <div className="relative pl-6 border-l border-slate-200 dark:border-slate-800 space-y-6">
        {steps.map((step, idx) => {
          const isCompleted = step.status === 'completed';
          const isProcessing = step.status === 'processing';
          const isError = step.status === 'error';
          
          return (
            <div key={step.id} className="relative flex items-center justify-between">
              {/* Timeline marker */}
              <div className="absolute -left-[31px] flex h-5 w-5 items-center justify-center rounded-full bg-white dark:bg-slate-900">
                {isCompleted && (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 fill-white dark:fill-slate-900" />
                )}
                {isProcessing && (
                  <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />
                )}
                {isError && (
                  <AlertTriangle className="h-5 w-5 text-rose-500 fill-white dark:fill-slate-900" />
                )}
                {!isCompleted && !isProcessing && !isError && (
                  <Circle className="h-4 w-4 text-slate-300 dark:text-slate-700" />
                )}
              </div>

              {/* Step Label */}
              <div className="pl-2.5">
                <p className={`text-sm font-semibold transition-colors duration-200 ${
                  isCompleted ? 'text-slate-800 dark:text-slate-200' :
                  isProcessing ? 'text-blue-600 dark:text-blue-400' :
                  isError ? 'text-rose-600 dark:text-rose-400' :
                  'text-slate-400 dark:text-slate-500'
                }`}>
                  {step.label}
                </p>
                {step.description && (
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 font-medium">
                    {step.description}
                  </p>
                )}
              </div>

              {/* Status Badge */}
              <span className={`text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded-full border transition-all ${
                isCompleted ? 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30' :
                isProcessing ? 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/30 animate-pulse' :
                isError ? 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30' :
                'bg-slate-50 text-slate-400 border-slate-100 dark:bg-slate-800/30 dark:text-slate-600 dark:border-slate-800/40'
              }`}>
                {step.status}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
