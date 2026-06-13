import React from 'react';

export default function ComplianceScoreMeter({ score = 0, level = "Needs Improvement" }) {
  // Ensure score is clamped between 0 and 100
  const normalizedScore = Math.max(0, Math.min(100, Number(score)));
  
  // Calculate arc stroke offset. Arc length is PI * r = 3.14159 * 50 = 157.08
  const radius = 50;
  const strokeLength = Math.PI * radius; // 157.08
  const strokeDashoffset = strokeLength - (normalizedScore / 100) * strokeLength;

  // Determine colors based on compliance level
  let strokeColor = "stroke-amber-500";
  let textColor = "text-amber-500 dark:text-amber-400";
  let bgColor = "bg-amber-50 dark:bg-amber-950/20";
  let borderColor = "border-amber-100 dark:border-amber-900/30";

  if (level === "Excellent") {
    strokeColor = "stroke-emerald-600 dark:stroke-emerald-500";
    textColor = "text-emerald-600 dark:text-emerald-400";
    bgColor = "bg-emerald-50 dark:bg-emerald-950/20";
    borderColor = "border-emerald-100 dark:border-emerald-900/30";
  } else if (level === "Good") {
    strokeColor = "stroke-blue-600 dark:stroke-blue-500";
    textColor = "text-blue-600 dark:text-blue-400";
    bgColor = "bg-blue-50 dark:bg-blue-950/20";
    borderColor = "border-blue-100 dark:border-blue-900/30";
  } else if (level === "Needs Improvement") {
    strokeColor = "stroke-rose-600 dark:stroke-rose-500";
    textColor = "text-rose-600 dark:text-rose-400";
    bgColor = "bg-rose-50 dark:bg-rose-950/20";
    borderColor = "border-rose-100 dark:border-rose-900/30";
  } else if (level === "Moderate") {
    strokeColor = "stroke-amber-600 dark:stroke-amber-500";
    textColor = "text-amber-600 dark:text-amber-400";
    bgColor = "bg-amber-50 dark:bg-amber-950/20";
    borderColor = "border-amber-100 dark:border-amber-900/30";
  }

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm transition-all duration-300">
      <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
        Compliance Score
      </span>

      <div className="relative flex items-center justify-center w-48 h-28 overflow-hidden">
        {/* SVG Semi-Circle Dial */}
        <svg className="absolute top-0 left-0 w-full h-full transform rotate-180" viewBox="0 0 120 70">
          {/* Base track */}
          <path
            d="M 10 60 A 50 50 0 0 1 110 60"
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            strokeLinecap="round"
            className="text-slate-100 dark:text-slate-800 transition-colors duration-300"
          />
          {/* Active track */}
          <path
            d="M 10 60 A 50 50 0 0 1 110 60"
            fill="none"
            stroke="currentColor"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={strokeLength}
            strokeDashoffset={strokeDashoffset}
            className={`${strokeColor} transition-all duration-1000 ease-out`}
          />
        </svg>

        {/* Dynamic Center Text */}
        <div className="absolute bottom-1 text-center">
          <span className="text-4xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
            {normalizedScore}
          </span>
          <span className="text-sm font-semibold text-slate-400 dark:text-slate-500 block -mt-1">
            out of 100
          </span>
        </div>
      </div>

      {/* Compliance Level Indicator Badge */}
      <div className={`mt-2 px-3 py-1.5 rounded-full border text-xs font-bold tracking-wide uppercase ${bgColor} ${borderColor} ${textColor} transition-all`}>
        {level}
      </div>
    </div>
  );
}
