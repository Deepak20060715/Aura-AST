import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Info, FileCode2, ArrowRight, HelpCircle, GitCommit, GitBranch, Database, Shield } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-16">
      
      {/* Page Header */}
      <div className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
          <Info className="h-5 w-5" />
          <span className="text-xs uppercase font-bold tracking-widest font-mono">Academic Specs</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          About Aura-AST Analyzer
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
          A static analysis compliance ledger mapping Python Abstract Syntax Trees to curriculum benchmarks.
        </p>
      </div>

      {/* Grid: Vision & Problem */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-3">
          <h3 className="text-xs uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
            The Problem Statement
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
            Instructors evaluating advanced AI, Machine Learning, and Deep Learning assignments face significant challenges. Manually verifying that students actually implemented neural networks (e.g. customized CNN layers, attention mechanisms, fine-tuning configurations) instead of calling API black boxes takes hours per student and is highly error-prone. Standard plagiarism tools cannot determine curriculum coverage.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
            Project Vision
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
            Aura-AST solves this by automating structural code audits. By looking at compilation tokens and module-level dependency syntax directly via AST nodes, it verifies actual coding signatures. It provides students with instant, actionable feedback loops and gives instructors reliable logs matching ABET accreditation standards.
          </p>
        </div>
      </div>

      {/* AST Analysis Explanation */}
      <div className="p-6 bg-slate-50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/60 rounded-xl space-y-4 shadow-sm">
        <div className="flex items-center space-x-2 text-slate-800 dark:text-slate-200">
          <FileCode2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <h3 className="text-sm font-bold">How Abstract Syntax Tree (AST) Analysis Works</h3>
        </div>
        
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
          Unlike dynamic execution methods which run student code (raising sandboxing, security, and runtime configuration issues), Aura-AST evaluates the file <strong>statically</strong>. The backend utilizes Python's built-in <code>ast</code> compilation module to compile the source code file into a structured tree representation.
        </p>

        {/* Mini visualization */}
        <div className="p-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-lg font-mono text-[11px] text-slate-600 dark:text-slate-400 space-y-2">
          <div className="flex items-center justify-between text-slate-400 font-bold border-b border-slate-100 dark:border-slate-800 pb-1.5 mb-2">
            <span>Student Source Code</span>
            <span>AST Node Mapping</span>
          </div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div className="bg-slate-50 dark:bg-slate-900 p-2 rounded border border-slate-200/50 dark:border-slate-800 w-full md:w-5/12">
              <code>import torch.nn as nn<br/>self.conv = nn.Conv2d(3, 16, 3)</code>
            </div>
            <div className="flex justify-center md:w-2/12">
              <ArrowRight className="h-4 w-4 text-slate-300 dark:text-slate-700" />
            </div>
            <div className="bg-slate-50 dark:bg-slate-900 p-2 rounded border border-slate-200/50 dark:border-slate-800 w-full md:w-5/12">
              <code>Module &rarr; ImportFrom (torch.nn) <br /> ClassDef &rarr; Assign &rarr; Call (Conv2d)</code>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
          The engine navigates the tree to identify specific signatures (e.g. <code>Import</code> elements, <code>Call</code> arguments, and <code>ClassDef</code> bases). If a student imports <code>peft</code> and initializes <code>LoraConfig</code>, the matching node registers verification logs inside the report database schema.
        </p>
      </div>

      {/* System Workflow Timeline */}
      <div className="space-y-6">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
          System Workflow Mechanics
        </h3>

        <div className="relative border-l-2 border-slate-200 dark:border-slate-800 pl-6 space-y-8 text-xs">
          
          {/* Step 1 */}
          <div className="relative">
            <span className="absolute -left-[31px] flex h-4 w-4 items-center justify-center rounded-full bg-slate-900 text-[10px] text-white font-mono font-bold dark:bg-white dark:text-slate-900">
              1
            </span>
            <h4 className="font-bold text-slate-800 dark:text-slate-200">HTTP REST Upload Gate</h4>
            <p className="text-slate-500 dark:text-slate-400 mt-1 leading-relaxed font-medium">
              The student uploads their file through the interface. The frontend invokes a fetch POST command pointing to <code>/backend/api/upload.php</code>. This handles file sanitization and writes the Python script to the secure <code>uploads/</code> directory.
            </p>
          </div>

          {/* Step 2 */}
          <div className="relative">
            <span className="absolute -left-[31px] flex h-4 w-4 items-center justify-center rounded-full bg-slate-900 text-[10px] text-white font-mono font-bold dark:bg-white dark:text-slate-900">
              2
            </span>
            <h4 className="font-bold text-slate-800 dark:text-slate-200">AST Analysis Subprocess</h4>
            <p className="text-slate-500 dark:text-slate-400 mt-1 leading-relaxed font-medium">
              The web server invokes a PHP script executing python executable binaries. This script calls <code>ast_analyzer.py</code>, passing the uploaded file path. The analyzer compiles the AST and exports matched signature records to <code>test-output.json</code>.
            </p>
          </div>

          {/* Step 3 */}
          <div className="relative">
            <span className="absolute -left-[31px] flex h-4 w-4 items-center justify-center rounded-full bg-slate-900 text-[10px] text-white font-mono font-bold dark:bg-white dark:text-slate-900">
              3
            </span>
            <h4 className="font-bold text-slate-800 dark:text-slate-200">Compliance & Score Generation</h4>
            <p className="text-slate-500 dark:text-slate-400 mt-1 leading-relaxed font-medium">
              The compliance engine (<code>compliance_engine.py</code>) maps target signatures to expected blueprints, calculating percentage scores. It passes outputs to <code>audit_report_generator.py</code>, generating the final audit summary report.
            </p>
          </div>

          {/* Step 4 */}
          <div className="relative">
            <span className="absolute -left-[31px] flex h-4 w-4 items-center justify-center rounded-full bg-slate-900 text-[10px] text-white font-mono font-bold dark:bg-white dark:text-slate-900">
              4
            </span>
            <h4 className="font-bold text-slate-800 dark:text-slate-200">Relational Database Integration</h4>
            <p className="text-slate-500 dark:text-slate-400 mt-1 leading-relaxed font-medium">
              The backend inserts the submission details into the MySQL database tables (<code>submissions</code>, <code>audit_reports</code>, <code>detected_topics</code>). The frontend retrieves these tables to showcase previous analysis records.
            </p>
          </div>

        </div>
      </div>
      
    </div>
  );
}
