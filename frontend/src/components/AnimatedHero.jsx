import React from 'react';
import { motion } from 'framer-motion';
import { Terminal, Shield, ArrowRight } from 'lucide-react';

export default function AnimatedHero({ onAnalyzeClick, onExploreArchitectureClick }) {
  // Animation container variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.05
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1] // Apple/Linear smooth ease-out curve
      }
    }
  };

  return (
    <div className="relative overflow-hidden pt-28 pb-16 px-6 grid-bg">
      {/* Background radial soft light gradient */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[450px] pointer-events-none bg-[radial-gradient(ellipse_at_top,rgba(0,82,204,0.04),transparent_60%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.02),transparent_60%)] z-0" />

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative mx-auto max-w-4xl text-center z-10 flex flex-col items-center"
      >
        {/* Soft Badge */}
        <motion.div 
          variants={itemVariants}
          className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border border-slate-200 bg-white/90 dark:border-slate-800 dark:bg-slate-900/90 shadow-sm mb-8 text-xs font-semibold text-slate-500 dark:text-slate-400"
        >
          <Shield className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          <span>Static AST Compliance Auditor</span>
        </motion.div>

        {/* Brand name */}
        <motion.h1 
          variants={itemVariants}
          className="text-sm font-bold tracking-[0.25em] text-blue-600 dark:text-blue-400 uppercase font-mono"
        >
          AURA-AST
        </motion.h1>

        {/* Hero title sentences */}
        <motion.h2 
          variants={itemVariants}
          className="mt-4 text-4xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white max-w-3xl leading-[1.1]"
        >
          Verify Curriculum Compliance.
          <span className="block mt-1.5 text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500 dark:from-blue-400 dark:to-indigo-400">
            Audit AI Implementations.
          </span>
        </motion.h2>

        {/* Detailed description */}
        <motion.p 
          variants={itemVariants}
          className="mt-6 text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed font-medium"
        >
          Static AST Analysis for Academic Code Review. Extract deep learning components, match signatures, and generate curriculum coverage audits in real time.
        </motion.p>

        {/* Action Buttons */}
        <motion.div 
          variants={itemVariants}
          className="mt-10 flex items-center justify-center gap-4 w-full sm:w-auto"
        >
          <button
            onClick={onAnalyzeClick}
            className="flex items-center justify-center space-x-2 bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 px-6 py-3.5 rounded-lg text-xs font-bold transition-all shadow-md active:scale-98 cursor-pointer"
          >
            <Terminal className="h-4 w-4" />
            <span>Analyze Submission</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          
          <button
            onClick={onExploreArchitectureClick}
            className="flex items-center justify-center bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-350 dark:hover:bg-slate-850 px-6 py-3.5 rounded-lg text-xs font-bold transition-all shadow-sm active:scale-98 cursor-pointer"
          >
            Explore Architecture
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
