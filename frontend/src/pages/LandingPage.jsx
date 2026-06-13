import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileCode, Terminal, Layers, ShieldCheck, FileText, 
  ArrowRight, ArrowRightLeft, BookOpen, Compass, Info, CheckCircle 
} from 'lucide-react';
import AnimatedHero from '../components/AnimatedHero';

export default function LandingPage({ setCurrentPage }) {
  const [activeArchStep, setActiveArchStep] = useState(0);

  const stats = [
    { value: '20+', label: 'Curriculum Topics', description: 'Pre-mapped patterns covering neural layers, transformers, optimization models, and APIs.' },
    { value: 'AST', label: 'Pattern Matching', description: 'Statically traverses python tokens to compile exact implementation proof ledger.' },
    { value: 'Real-Time', label: 'Code Verification', description: 'Translates syntax and crosscheck blueprints under 3 seconds per file.' },
    { value: 'Audit', label: 'Report Generation', description: 'Saves reports in SQL database and provides print-ready academic ledger summaries.' }
  ];

  const archSteps = [
    {
      id: 0,
      title: 'Student Code',
      icon: FileCode,
      desc: 'The student uploads a Python script (.py). No sandbox compilation is required as parsing occurs statically, eliminating code-injection vulnerability.',
      details: 'Input format: UTF-8 Python source file. Max file size: 5MB.'
    },
    {
      id: 1,
      title: 'AST Parser',
      icon: Terminal,
      desc: "Python's compiler-level AST module processes code strings into a logical tree. Traces nested function imports, declarations, and call expressions.",
      details: 'Identifies Import, ImportFrom, Call, ClassDef, and Attribute nodes.'
    },
    {
      id: 2,
      title: 'Topic Detection',
      icon: Layers,
      desc: 'The analyzer searches signature leaves for registered framework keywords (e.g. Conv2d, LoraConfig, bitandbytes, DiffusionPipeline).',
      details: 'Validates presence against 10 critical deep learning modules.'
    },
    {
      id: 3,
      title: 'Compliance Engine',
      icon: ShieldCheck,
      desc: 'Compares detected signature arrays with targets defined in the curriculum blueprint, mapping exact score calculations (0-100%).',
      details: 'Assigns Excellent, Good, Moderate, or Needs Improvement ratings.'
    },
    {
      id: 4,
      title: 'Audit Report',
      icon: FileText,
      desc: 'Compiles the final analysis summary, listing line numbers as evidence alongside directives to resolve missing curriculum targets.',
      details: 'Saves output in relational database and prints out PDF summaries.'
    }
  ];

  const techStack = [
    { tier: 'Frontend layer', environment: 'Vite + React.js', components: 'Framer Motion, Tailwind CSS, Lucide Icons', function: 'Client interface dashboard, upload staging portals, and audit report viewers.' },
    { tier: 'Backend Gateway', environment: 'PHP 8 (Apache)', components: 'PDO database interface, JSON REST APIs', function: 'Stores user accounts, manages upload paths, and queries history logs.' },
    { tier: 'Python Analyzer', environment: 'Python 3.14 AST Engine', components: 'ast, json, argparse libraries', function: 'Statically parses scripts, maps tokens, and compiles report objects.' },
    { tier: 'Database Store', environment: 'MySQL 8', components: 'Relational compliance tables', function: 'Maintains records for submissions, detected evidence, and generated reports.' }
  ];

  // Scroll handler for exploring architecture
  const handleExploreArchitecture = () => {
    document.getElementById('architecture')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-28 pb-24">
      {/* 1. HERO SECTION */}
      <AnimatedHero 
        onAnalyzeClick={() => setCurrentPage('analyzer')} 
        onExploreArchitectureClick={handleExploreArchitecture}
      />

      {/* 2. STATISTICS SECTION */}
      <section className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-px bg-slate-200 dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm">
          {stats.map((stat, idx) => (
            <div 
              key={idx} 
              className="p-8 bg-white dark:bg-slate-900/95 space-y-3 transition-colors duration-300"
            >
              <span className="text-4xl font-black text-blue-600 dark:text-blue-400 font-mono tracking-tight block">
                {stat.value}
              </span>
              <div>
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 tracking-wide uppercase">
                  {stat.label}
                </h3>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1.5 leading-relaxed font-medium">
                  {stat.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. ARCHITECTURE VISUALIZATION SECTION (INTERACTIVE STAGES) */}
      <section id="architecture" className="mx-auto max-w-6xl px-6 scroll-mt-24 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest font-mono">
            Pipeline Visualizer
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Architecture & Pipeline Flow
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed max-w-lg mx-auto font-medium">
            Aura-AST processes submissions using a 5-stage verification funnel. Select any node to trace code variables and compiler mappings.
          </p>
        </div>

        {/* Nodes flow connector */}
        <div className="flex flex-col space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-900/30">
            {archSteps.map((step, idx) => {
              const StepIcon = step.icon;
              const isActive = activeArchStep === idx;
              
              return (
                <React.Fragment key={step.id}>
                  <button
                    onClick={() => setActiveArchStep(idx)}
                    className={`flex-grow flex flex-col items-center p-4 rounded-xl border text-center transition-all cursor-pointer relative ${
                      isActive 
                        ? 'border-blue-500 bg-blue-50/20 dark:bg-blue-900/20 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className={`h-10 w-10 rounded-lg flex items-center justify-center mb-2.5 transition-colors ${
                      isActive ? 'bg-blue-600 text-white' : 'bg-slate-50 dark:bg-slate-950 text-slate-400 dark:text-slate-500 border border-slate-100 dark:border-slate-900'
                    }`}>
                      <StepIcon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 font-mono tracking-wide">
                      {step.title}
                    </span>
                    
                    {isActive && (
                      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-blue-500 rounded-full" />
                    )}
                  </button>

                  {idx < archSteps.length - 1 && (
                    <div className="hidden md:flex items-center text-slate-350 dark:text-slate-650">
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Node detail display card */}
          <div className="min-h-[140px] p-6 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-xl shadow-sm space-y-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeArchStep}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-4"
              >
                <div className="md:col-span-2 space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400" />
                    <h3 className="text-xs font-bold text-slate-950 dark:text-white uppercase tracking-wider font-mono">
                      Stage {activeArchStep + 1}: {archSteps[activeArchStep].title}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
                    {archSteps[activeArchStep].desc}
                  </p>
                </div>
                
                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200/50 dark:border-slate-800/60 font-mono text-[10px] text-slate-450 dark:text-slate-500 self-center">
                  <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Citations & Specs:</span>
                  {archSteps[activeArchStep].details}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 4. TECHNOLOGY STACK SECTION (ACADEMIC DETAILS TABLE) */}
      <section className="mx-auto max-w-6xl px-6 space-y-6">
        <div className="space-y-1.5">
          <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest font-mono">
            Platform Specifications
          </span>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            System Infrastructure & Engineering Tiers
          </h2>
        </div>

        <div className="border border-slate-200/80 dark:border-slate-850 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full border-collapse text-left text-xs bg-white dark:bg-slate-900">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-950/40 text-slate-400 uppercase tracking-wider font-mono text-[10px]">
                <th className="p-4 font-bold">Tier</th>
                <th className="p-4 font-bold">Environment</th>
                <th className="p-4 font-bold">Tools / Dependencies</th>
                <th className="p-4 font-bold">Primary Function</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 dark:divide-slate-800/60">
              {techStack.map((tech, idx) => (
                <tr key={idx} className="hover:bg-slate-50/30 dark:hover:bg-slate-950/20 transition-colors">
                  <td className="p-4 font-bold text-slate-800 dark:text-slate-250 font-mono text-[11px] whitespace-nowrap">
                    {tech.tier}
                  </td>
                  <td className="p-4 font-medium text-slate-700 dark:text-slate-300">
                    {tech.environment}
                  </td>
                  <td className="p-4 font-mono text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {tech.components}
                  </td>
                  <td className="p-4 text-slate-500 dark:text-slate-400 font-medium">
                    {tech.function}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. CALL TO ACTION SECTION */}
      <section className="mx-auto max-w-4xl px-6 text-center">
        <div className="p-10 border border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900 rounded-2xl shadow-sm space-y-6 flex flex-col items-center">
          <h3 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Analyze Student AI Code Now
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md leading-relaxed font-medium">
            Verify PyTorch models, convolution parameters, and quantization frameworks instantly. Complies with university privacy guidelines.
          </p>
          <button
            onClick={() => setCurrentPage('analyzer')}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg text-xs font-bold transition-all shadow-md active:scale-98 cursor-pointer"
          >
            <span>Launch Code Verification</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
}
