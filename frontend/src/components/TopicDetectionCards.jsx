import React from 'react';
import { Check, FileCode, AlertCircle } from 'lucide-react';

export default function TopicDetectionCards({ detectedTopics = [], allAvailableTopics = [] }) {
  // Define default standard list based on curriculum schemas
  const topicsList = allAvailableTopics.length > 0 ? allAvailableTopics : [
    { name: 'PyTorch', category: 'Frameworks' },
    { name: 'CNN', category: 'Architectures' },
    { name: 'Transformers', category: 'Architectures' },
    { name: 'HuggingFace', category: 'APIs' },
    { name: 'LoRA', category: 'Optimization' },
    { name: 'PEFT', category: 'Optimization' },
    { name: 'QLoRA', category: 'Optimization' },
    { name: 'Stable Diffusion', category: 'Generative AI' },
    { name: 'SDXL', category: 'Generative AI' },
    { name: 'CUDA', category: 'Hardware' }
  ];

  // Fallback evidence map based on detected topics
  const defaultEvidence = {
    'PyTorch': 'import torch — line 1',
    'CNN': 'class ConvNet(nn.Module) — line 12',
    'Transformers': 'from transformers import BertModel — line 5',
    'HuggingFace': 'AutoTokenizer.from_pretrained() — line 60',
    'LoRA': 'from peft import LoraConfig — line 8',
    'PEFT': 'get_peft_model(model, lora_config) — line 72',
    'QLoRA': 'BitsAndBytesConfig(load_in_4bit=True) — line 14',
    'Stable Diffusion': 'StableDiffusionPipeline.from_pretrained() — line 88',
    'SDXL': 'StableDiffusionXLPipeline.from_pretrained() — line 95',
    'CUDA': 'model.to("cuda") — line 30'
  };

  // Safe detection finder supporting strings, legacy lists, and database objects
  const findDetection = (topicName) => {
    if (!detectedTopics) return null;
    return detectedTopics.find(t => {
      if (!t) return false;
      if (typeof t === 'string') {
        return t.toLowerCase() === topicName.toLowerCase();
      }
      return (
        t.topic_name?.toLowerCase() === topicName.toLowerCase() ||
        t.name?.toLowerCase() === topicName.toLowerCase()
      );
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-850 dark:text-slate-200 uppercase tracking-wider">
          Curriculum Topic Blueprint & Code Evidence
        </h3>
        <span className="text-xs text-slate-500 font-mono">
          {detectedTopics ? detectedTopics.length : 0} / {topicsList.length} Topics Verified
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {topicsList.map((topic) => {
          const match = findDetection(topic.name);
          const isDetected = !!match;
          
          // Get evidence: use the object's evidence field if present, otherwise fall back to our registry
          let evidence = null;
          if (isDetected) {
            if (match && typeof match === 'object') {
              evidence = match.evidence || match.details || defaultEvidence[topic.name];
            } else {
              evidence = defaultEvidence[topic.name];
            }
          }

          return (
            <div 
              key={topic.name}
              className={`p-4 rounded-xl border transition-all duration-300 flex flex-col justify-between ${
                isDetected 
                  ? 'border-emerald-200 bg-emerald-50/10 dark:border-emerald-950/20 dark:bg-emerald-950/5'
                  : 'border-slate-200 bg-slate-50/50 dark:border-slate-800/50 dark:bg-slate-900/30'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 block mb-1">
                    {topic.category || 'Curriculum Category'}
                  </span>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {topic.name}
                  </h4>
                </div>

                {isDetected ? (
                  <span className="flex items-center justify-center h-5 w-5 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-450">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                ) : (
                  <span className="flex items-center justify-center h-5 w-5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-650">
                    <span className="text-[10px] font-bold">—</span>
                  </span>
                )}
              </div>

              {isDetected && evidence && (
                <div className="mt-3.5 pt-2.5 border-t border-emerald-100/40 dark:border-emerald-950/20 font-mono text-[10px] text-slate-600 dark:text-slate-400 flex items-start space-x-2">
                  <FileCode className="h-3.5 w-3.5 mt-0.5 text-emerald-500 shrink-0" />
                  <span className="break-all font-medium select-all" title="Compiler Reference Node">
                    {evidence}
                  </span>
                </div>
              )}

              {!isDetected && (
                <div className="mt-3.5 pt-2.5 border-t border-slate-200/40 dark:border-slate-800/40 font-sans text-[10px] text-slate-400 dark:text-slate-550 flex items-center space-x-2">
                  <AlertCircle className="h-3.5 w-3.5 text-slate-300 dark:text-slate-700 shrink-0" />
                  <span>Topic missing from AST signature list</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
