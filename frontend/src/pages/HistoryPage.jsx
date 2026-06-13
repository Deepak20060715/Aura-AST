import React, { useState } from 'react';
import { Search, Calendar, Award, CheckCircle, AlertTriangle, ChevronRight, Filter, FileCode } from 'lucide-react';
import AuditReportViewer from '../components/AuditReportViewer';

export default function HistoryPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('All');
  
  // Pre-seeded data corresponding exactly to the database seeds in schema.sql
  const [submissions, setSubmissions] = useState([
    {
      id: 4,
      submission_id: 4,
      filename: 'transformer_attention.py',
      student: 'Ben Okafor',
      email: 'ben@aura-ast.dev',
      coverage_percentage: 100.00,
      compliance_score: 100.00,
      compliance_level: 'Excellent',
      date: '2025-01-22 16:05:00',
      audit_summary: 'The submission demonstrates excellent curriculum coverage (100% of required topics detected). All core concepts are addressed and the implementation is fully compliant with the expected curriculum.',
      detected_topics: [
        { topic_name: 'PyTorch', evidence: 'import torch — line 1' },
        { topic_name: 'CNN', evidence: 'class CNNEncoder(nn.Module) — line 45' },
        { topic_name: 'Transformers', evidence: 'from transformers import BertModel — line 5' },
        { topic_name: 'HuggingFace', evidence: 'AutoTokenizer.from_pretrained() — line 60' },
        { topic_name: 'LoRA', evidence: 'from peft import LoraConfig — line 8' },
        { topic_name: 'PEFT', evidence: 'get_peft_model(model, lora_config) — line 72' },
        { topic_name: 'QLoRA', evidence: 'BitsAndBytesConfig(load_in_4bit=True) — line 14' },
        { topic_name: 'Stable Diffusion', evidence: 'StableDiffusionPipeline.from_pretrained() — line 88' },
        { topic_name: 'SDXL', evidence: 'StableDiffusionXLPipeline.from_pretrained() — line 95' },
        { topic_name: 'CUDA', evidence: 'model.to("cuda") — line 30' }
      ],
      recommendations: []
    },
    {
      id: 2,
      submission_id: 2,
      filename: 'stable_diffusion_pipeline.py',
      student: 'Alice Rahman',
      email: 'alice@aura-ast.dev',
      coverage_percentage: 80.00,
      compliance_score: 80.00,
      compliance_level: 'Good',
      date: '2025-01-20 14:35:00',
      audit_summary: 'The submission shows good curriculum coverage (80% of required topics detected). 2 curriculum topics not detected: QLoRA, CUDA.',
      detected_topics: [
        { topic_name: 'PyTorch', evidence: 'import torch — line 1' },
        { topic_name: 'HuggingFace', evidence: 'from diffusers import DiffusionPipeline — line 4' },
        { topic_name: 'Stable Diffusion', evidence: 'StableDiffusionPipeline.from_pretrained() — line 22' },
        { topic_name: 'SDXL', evidence: 'StableDiffusionXLPipeline.from_pretrained() — line 35' },
        { topic_name: 'LoRA', evidence: 'pipe.load_lora_weights() — line 40' },
        { topic_name: 'PEFT', evidence: 'from peft import PeftModel — line 6' },
        { topic_name: 'Transformers', evidence: 'from transformers import CLIPTextModel — line 8' },
        { topic_name: 'QLoRA', evidence: 'BitsAndBytesConfig(load_in_4bit=True) — line 15' }
      ],
      recommendations: [
        'Explore CUDA device mapping (e.g. model.to("cuda")) for performance metrics.',
        'Address secondary quantization standards.'
      ]
    },
    {
      id: 1,
      submission_id: 1,
      filename: 'finetune_lora.py',
      student: 'Alice Rahman',
      email: 'alice@aura-ast.dev',
      coverage_percentage: 40.00,
      compliance_score: 40.00,
      compliance_level: 'Needs Improvement',
      date: '2025-01-15 11:05:00',
      audit_summary: 'The submission has insufficient curriculum coverage (40% of required topics detected). 6 curriculum topics not detected: Transformers, HuggingFace, SDXL, Stable Diffusion, QLoRA, CUDA.',
      detected_topics: [
        { topic_name: 'PyTorch', evidence: 'import torch — line 3' },
        { topic_name: 'LoRA', evidence: 'class LoRALayer(nn.Module) — line 18' },
        { topic_name: 'PEFT', evidence: 'from peft import get_peft_model — line 6' },
        { topic_name: 'HuggingFace', evidence: 'from transformers import AutoModelForCausalLM — line 7' }
      ],
      recommendations: [
        'Implement Transformer-based architectures from scratch or using BertModel.',
        'Explore Hugging Face pipelines for automated generation tasks.',
        'Add LoRA fine-tuning workflows to handle parameters efficiently.',
        'Incorporate stable diffusion pipelines or SDXL signatures.',
        'Explore QLoRA configurations using 4-bit quantization.',
        'Map tensors to CUDA devices.'
      ]
    },
    {
      id: 3,
      submission_id: 3,
      filename: 'cnn_classifier.py',
      student: 'Ben Okafor',
      email: 'ben@aura-ast.dev',
      coverage_percentage: 20.00,
      compliance_score: 20.00,
      compliance_level: 'Needs Improvement',
      date: '2025-01-16 09:50:00',
      audit_summary: 'The submission has insufficient curriculum coverage (20% of required topics detected). 8 curriculum topics not detected: Transformers, HuggingFace, LoRA, PEFT, QLoRA, Stable Diffusion, SDXL, CUDA.',
      detected_topics: [
        { topic_name: 'PyTorch', evidence: 'import torch — line 1' },
        { topic_name: 'CNN', evidence: 'class ConvNet(nn.Module) — line 12' }
      ],
      recommendations: [
        'Implement Transformer-based architectures.',
        'Explore Hugging Face pipelines.',
        'Add LoRA fine-tuning workflows.',
        'Integrate diffusion pipeline signatures.',
        'Explore QLoRA configurations.',
        'Map tensors to CUDA.'
      ]
    }
  ]);

  const [activeReport, setActiveReport] = useState(submissions[0]);

  // Filtering
  const filteredSubmissions = submissions.filter(sub => {
    const matchesSearch = sub.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          sub.student.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesLevel = selectedLevel === 'All' || sub.compliance_level === selectedLevel;

    return matchesSearch && matchesLevel;
  });

  const getLevelStyles = (level) => {
    switch (level) {
      case 'Excellent':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30';
      case 'Good':
        return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-800/30';
      case 'Moderate':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30';
      case 'Needs Improvement':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
      
      {/* Title */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Audit Report Archive
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
          Premium ledger database holding previously generated curriculum verification records.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Column: List with Filters */}
        <div className="space-y-4 lg:col-span-1">
          {/* Controls */}
          <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/60 dark:border-slate-800/60 space-y-3.5 shadow-sm">
            
            {/* Search Box */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search file or student..."
                className="w-full bg-slate-50 dark:bg-slate-950 pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-850 rounded-lg text-xs outline-none focus:border-blue-500 transition-all font-medium text-slate-700 dark:text-slate-200"
              />
            </div>

            {/* Level Filters */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Filter by Compliance
              </label>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {['All', 'Excellent', 'Good', 'Needs Improvement'].map((level) => (
                  <button
                    key={level}
                    onClick={() => setSelectedLevel(level)}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-bold border transition-all ${
                      selectedLevel === level
                        ? 'bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-950'
                        : 'bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Submissions List */}
          <div className="space-y-2 max-h-[550px] overflow-y-auto pr-1">
            {filteredSubmissions.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 text-xs">
                No matching reports found
              </div>
            ) : (
              filteredSubmissions.map((sub) => (
                <div
                  key={sub.id}
                  onClick={() => setActiveReport(sub)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 shadow-sm ${
                    activeReport.id === sub.id
                      ? 'border-blue-500 bg-blue-50/[0.03] dark:border-blue-500 dark:bg-blue-900/10'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800/80 dark:bg-slate-900 dark:hover:border-slate-700/80'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 font-mono truncate max-w-[180px]">
                        {sub.filename}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-medium">
                        Student: {sub.student}
                      </p>
                    </div>
                    
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${getLevelStyles(sub.compliance_level)}`}>
                      {sub.compliance_level}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-150 dark:border-slate-800/50">
                    <span className="flex items-center">
                      <Calendar className="h-3 w-3 mr-1 text-slate-400" />
                      {new Date(sub.date).toLocaleDateString()}
                    </span>
                    <span className="font-bold text-slate-700 dark:text-slate-350">
                      Score: {sub.compliance_score}%
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Full Report Details */}
        <div className="lg:col-span-2">
          {activeReport ? (
            <div className="animate-in fade-in duration-300">
              <AuditReportViewer
                reportData={activeReport}
                submissionId={activeReport.submission_id}
                reportId={activeReport.id}
                filename={activeReport.filename}
                date={new Date(activeReport.date).toLocaleDateString()}
              />
            </div>
          ) : (
            <div className="h-96 flex flex-col items-center justify-center p-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-center">
              <FileCode className="h-10 w-10 text-slate-300 dark:text-slate-700 mb-3" />
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400">Select a report to view details</h4>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
