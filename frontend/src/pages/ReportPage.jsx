import React from 'react';
import { ArrowLeft, CheckCircle, RefreshCw } from 'lucide-react';
import AuditReportViewer from '../components/AuditReportViewer';

export default function ReportPage({ reportData, onBack }) {
  if (!reportData) return null;

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
      
      {/* Top action controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <button
            onClick={onBack}
            className="flex items-center space-x-1.5 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-all font-semibold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Code Analyzer</span>
          </button>
          <div className="flex items-center space-x-2 mt-2">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Audit Report Compiled
            </h1>
            <span className="flex items-center space-x-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 font-mono bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded border border-emerald-100 dark:border-emerald-900/30">
              <CheckCircle className="h-3 w-3" />
              <span>Verifiable Ledger</span>
            </span>
          </div>
        </div>

        <button
          onClick={onBack}
          className="flex items-center justify-center space-x-2 bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 px-4 py-2.5 rounded-lg text-xs font-semibold transition-all shadow-sm"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Upload Another File</span>
        </button>
      </div>

      {/* Audit Report Viewer core component */}
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
        <AuditReportViewer
          reportData={reportData}
          submissionId={reportData.submission_id}
          reportId={reportData.report_id}
          filename={reportData.filename}
          date={reportData.date ? new Date(reportData.date).toLocaleDateString() : new Date().toLocaleDateString()}
        />
      </div>

    </div>
  );
}
