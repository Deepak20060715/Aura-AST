import React from 'react';
import { FileText, Calendar, User, Hash, CheckSquare, Printer, Award, AlertTriangle, ShieldCheck } from 'lucide-react';
import TopicDetectionCards from './TopicDetectionCards';
import RecommendationCards from './RecommendationCards';

export default function AuditReportViewer({ reportData, submissionId, reportId, filename, date }) {
  if (!reportData) return null;

  // Resolve properties safely from nested reportData
  const reportObj = reportData.report || reportData;
  
  const {
    coverage_percentage = 0,
    compliance_score = 0,
    compliance_level = "Needs Improvement",
    audit_summary = "No summary provided.",
    recommendations = []
  } = reportObj;

  const detectedTopics = reportData.detected_topics || reportObj.detected_topics || [];
  const missingTopics = reportData.missing_topics || reportObj.missing_topics || [];

  const handlePrint = () => {
    window.print();
  };

  // Score Ring circumference parameters
  const scoreRadius = 36;
  const scoreCircumference = 2 * Math.PI * scoreRadius; // 226.19
  const scoreDashoffset = scoreCircumference - (Math.min(100, Math.max(0, compliance_score)) / 100) * scoreCircumference;

  // Level Styling helper
  const getLevelStyles = (lvl) => {
    switch (lvl) {
      case 'Excellent':
        return {
          text: 'text-emerald-600 dark:text-emerald-400',
          bg: 'bg-emerald-50 dark:bg-emerald-950/20',
          border: 'border-emerald-250 dark:border-emerald-900/30',
          ring: 'stroke-emerald-500'
        };
      case 'Good':
        return {
          text: 'text-blue-600 dark:text-blue-400',
          bg: 'bg-blue-50 dark:bg-blue-950/20',
          border: 'border-blue-200 dark:border-blue-800/30',
          ring: 'stroke-blue-500'
        };
      case 'Moderate':
        return {
          text: 'text-amber-600 dark:text-amber-400',
          bg: 'bg-amber-50 dark:bg-amber-950/20',
          border: 'border-amber-200 dark:border-amber-900/30',
          ring: 'stroke-amber-500'
        };
      default:
        return {
          text: 'text-rose-600 dark:text-rose-450',
          bg: 'bg-rose-50 dark:bg-rose-950/20',
          border: 'border-rose-200 dark:border-rose-900/30',
          ring: 'stroke-rose-500'
        };
    }
  };

  const currentStyles = getLevelStyles(compliance_level);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg overflow-hidden transition-all duration-300 max-w-5xl mx-auto print:border-0 print:shadow-none">
      
      {/* Header bar */}
      <div className="bg-slate-900 dark:bg-slate-950 p-6 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4 print:bg-white print:text-slate-900 print:border-b print:border-slate-200 print:p-2">
        <div className="flex items-center space-x-3">
          <FileText className="h-6 w-6 text-blue-400 print:text-slate-900 shrink-0" />
          <div>
            <h2 className="text-lg font-bold tracking-tight print:text-lg">COMPLIANCE AUDIT DASHBOARD</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-mono print:text-slate-500">
              Aura-AST Static Code Analyzer Verification System
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 print:hidden">
          <button
            onClick={handlePrint}
            className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold px-3.5 py-2 rounded-lg border border-slate-700 transition-all text-slate-250 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print Audit Ledger</span>
          </button>
        </div>
      </div>

      {/* Metadata Panel */}
      <div className="bg-slate-50 dark:bg-slate-950/40 px-6 py-4 border-b border-slate-150 dark:border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-medium font-mono text-slate-500 dark:text-slate-400">
        <div className="flex items-center space-x-2">
          <User className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span className="truncate" title={filename || "cnn_test.py"}>
            File: {filename || "cnn_test.py"}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <Hash className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span>Submission ID: {submissionId || 5}</span>
        </div>
        <div className="flex items-center space-x-2">
          <CheckSquare className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span>Report ID: {reportId || 7}</span>
        </div>
        <div className="flex items-center space-x-2">
          <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span>Date: {date || new Date().toLocaleDateString()}</span>
        </div>
      </div>

      <div className="p-6 md:p-8 space-y-8 print:p-2">
        
        {/* Core KPI Layout Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Compliance Score Ring (Radial Circle) */}
          <div className="p-6 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-200/60 dark:border-slate-800/60 rounded-xl flex flex-col items-center justify-center text-center shadow-sm">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-4">
              Compliance Score Ring
            </span>
            <div className="relative flex items-center justify-center h-28 w-28">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={scoreRadius}
                  fill="transparent"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-slate-100 dark:text-slate-800/60 transition-colors"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={scoreRadius}
                  fill="transparent"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeDasharray={scoreCircumference}
                  strokeDashoffset={scoreDashoffset}
                  strokeLinecap="round"
                  className={`${currentStyles.ring} transition-all duration-1000 ease-out`}
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter">
                  {compliance_score}
                </span>
                <span className="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-wider block">
                  / 100
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Coverage Percentage Meter (Horizontal Meter) */}
          <div className="p-6 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-200/60 dark:border-slate-800/60 rounded-xl flex flex-col justify-center shadow-sm space-y-4">
            <div>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
                Coverage Percentage
              </span>
              <span className="text-3xl font-black text-slate-900 dark:text-white mt-1 block">
                {coverage_percentage}%
              </span>
            </div>
            
            <div className="space-y-1.5">
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                <div 
                  className={`h-2 rounded-full transition-all duration-1000 ${
                    coverage_percentage >= 80 ? 'bg-emerald-500' :
                    coverage_percentage >= 50 ? 'bg-blue-500' :
                    coverage_percentage >= 30 ? 'bg-amber-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${coverage_percentage}%` }}
                />
              </div>
              <span className="text-[9px] text-slate-450 dark:text-slate-500 font-mono">
                Static AST signature matches verified
              </span>
            </div>
          </div>

          {/* Card 3: Compliance Level Badge */}
          <div className="p-6 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-200/60 dark:border-slate-800/60 rounded-xl flex flex-col items-center justify-center text-center shadow-sm">
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-3">
              Compliance Level
            </span>
            
            <div className={`px-4 py-2.5 rounded-xl border text-sm font-black uppercase tracking-wider ${currentStyles.bg} ${currentStyles.border} ${currentStyles.text}`}>
              {compliance_level}
            </div>

            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-3 font-medium max-w-[140px] leading-relaxed">
              Curriculum status derived by code structures
            </p>
          </div>

        </div>

        {/* Audit summary */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-850 dark:text-slate-200 uppercase tracking-wider">
            Executive Audit Summary
          </h3>
          <div className="p-5 bg-slate-50/50 dark:bg-slate-950/20 rounded-xl border border-slate-200/50 dark:border-slate-800/60 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-350">
            {audit_summary}
          </div>
        </div>

        {/* Topics matching & missing */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 border-t border-slate-150 dark:border-slate-800 pt-8">
          
          {/* Detected Topics list */}
          <div className="lg:col-span-2">
            <TopicDetectionCards detectedTopics={detectedTopics} />
          </div>

          {/* Missing Topics Section */}
          <div className="lg:col-span-1 space-y-4">
            <div className="flex items-center space-x-1.5 text-rose-600 dark:text-rose-450">
              <AlertTriangle className="h-4.5 w-4.5" />
              <h3 className="text-sm font-semibold uppercase tracking-wider">
                Missing Blueprints
              </h3>
            </div>

            <div className="p-4 bg-rose-50/50 dark:bg-rose-950/10 border border-rose-100 dark:border-rose-900/30 rounded-xl space-y-3">
              {missingTopics.length === 0 ? (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  Zero missing topics. Full curriculum scope covered.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {missingTopics.map((topic, idx) => (
                    <span 
                      key={idx}
                      className="px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wide bg-rose-50 text-rose-600 border border-rose-100 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/40"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-950/30 border border-slate-200/50 dark:border-slate-800/60 rounded-xl text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed font-medium">
              Missing topics indicate target syntax elements required by standard curriculum schema that were not parsed in submission AST.
            </div>
          </div>

        </div>

        {/* Recommendations list */}
        <div className="border-t border-slate-150 dark:border-slate-800 pt-8">
          <RecommendationCards recommendations={recommendations} />
        </div>

      </div>

      {/* Footer bar */}
      <div className="bg-slate-50 dark:bg-slate-950/40 px-6 py-4 border-t border-slate-150 dark:border-slate-800/80 text-[11px] text-slate-400 dark:text-slate-550 text-center font-mono print:hidden">
        AST Signature Matching ledger v1.0.4 • Signed and persisted in MySQL database records.
      </div>
    </div>
  );
}
