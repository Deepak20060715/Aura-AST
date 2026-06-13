import React from 'react';

export default function CoverageProgressRing({ coverage = 0 }) {
  const normalizedCoverage = Math.max(0, Math.min(100, Number(coverage)));
  
  // Circle parameters: radius 40, circumference = 2 * PI * r = 251.327
  const radius = 40;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius; // 251.327
  const strokeDashoffset = circumference - (normalizedCoverage / 100) * circumference;

  // Colors based on coverage percentage
  let ringColor = "stroke-rose-500";
  let textColor = "text-rose-600 dark:text-rose-400";
  let bgClass = "bg-rose-50/50 dark:bg-rose-950/10";

  if (normalizedCoverage >= 80) {
    ringColor = "stroke-emerald-500";
    textColor = "text-emerald-600 dark:text-emerald-400";
    bgClass = "bg-emerald-50/50 dark:bg-emerald-950/10";
  } else if (normalizedCoverage >= 50) {
    ringColor = "stroke-blue-500";
    textColor = "text-blue-600 dark:text-blue-400";
    bgClass = "bg-blue-50/50 dark:bg-blue-950/10";
  } else if (normalizedCoverage >= 30) {
    ringColor = "stroke-amber-500";
    textColor = "text-amber-600 dark:text-amber-400";
    bgClass = "bg-amber-50/50 dark:bg-amber-950/10";
  }

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm transition-all duration-300">
      <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4">
        Curriculum Coverage
      </span>

      <div className="relative flex items-center justify-center w-36 h-36">
        {/* SVG Circle Progress Ring */}
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle track */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-100 dark:text-slate-800 transition-colors duration-300"
          />
          {/* Foreground progress circle */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className={`${ringColor} transition-all duration-1000 ease-out`}
          />
        </svg>

        {/* Center Text */}
        <div className="absolute text-center">
          <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">
            {normalizedCoverage}%
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 block uppercase font-bold tracking-wider">
            Verified
          </span>
        </div>
      </div>

      <div className={`mt-3 px-3 py-1 text-[11px] font-medium rounded-md text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800`}>
        AST Signature Matching
      </div>
    </div>
  );
}
