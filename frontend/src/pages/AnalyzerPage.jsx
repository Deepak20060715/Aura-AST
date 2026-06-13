import React, { useState, useRef } from 'react';
import { UploadCloud, FileCode, Trash2, AlertCircle, Play, Sparkles, Loader2 } from 'lucide-react';
import AnalysisTimeline from '../components/AnalysisTimeline';

export default function AnalyzerPage({ onAnalysisComplete }) {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [status, setStatus] = useState('idle'); // idle, uploading, analyzing, success, error
  const [errorMessage, setErrorMessage] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const [timelineSteps, setTimelineSteps] = useState([
    { id: 'upload', label: 'File Ingestion & Storage Hook', status: 'idle', description: 'Transmitting source script to staging space' },
    { id: 'ast', label: 'AST Syntax Compiling', status: 'idle', description: 'Generating abstract syntax token nodes' },
    { id: 'compliance', label: 'Curriculum Signature Matching', status: 'idle', description: 'Comparing tokens against target framework schemas' },
    { id: 'report', label: 'Audit Synthesis & Ledger Log', status: 'idle', description: 'Recording report logs in database schema' }
  ]);

  const fileInputRef = useRef(null);

  const updateTimelineStep = (id, newStatus) => {
    setTimelineSteps(prev => 
      prev.map(step => step.id === id ? { ...step, status: newStatus } : step)
    );
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    setErrorMessage('');
    if (!selectedFile.name.endsWith('.py')) {
      setErrorMessage('Verification restricted to Python (.py) source scripts only.');
      setFile(null);
      return;
    }
    setFile(selectedFile);
  };

  const removeFile = () => {
    setFile(null);
    setUploadProgress(0);
    setStatus('idle');
    setErrorMessage('');
    setTimelineSteps(prev => prev.map(s => ({ ...s, status: 'idle' })));
  };

  const runAnalysis = async () => {
    if (!file) return;

    setStatus('uploading');
    setUploadProgress(10);
    updateTimelineStep('upload', 'processing');

    // Simple simulated upload interval for premium UI progression
    const uploadInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(uploadInterval);
          return 90;
        }
        return prev + 20;
      });
    }, 150);

    try {
      // 1. UPLOAD FILE TO STAGING
      const formData = new FormData();
      formData.append('code_file', file);

      const uploadResponse = await fetch('/backend/api/upload.php', {
        method: 'POST',
        body: formData
      });

      if (!uploadResponse.ok) {
        throw new Error(`Upload server responded with code ${uploadResponse.status}`);
      }

      const uploadResult = await uploadResponse.json();
      
      clearInterval(uploadInterval);
      setUploadProgress(100);

      if (uploadResult.status === 'error') {
        throw new Error(uploadResult.message || 'File upload staging failed.');
      }

      updateTimelineStep('upload', 'completed');
      
      // Add a slight delay for smooth visual transition
      await new Promise(r => setTimeout(r, 600));
      
      // 2. TRIGGER AST AUDIT
      setStatus('analyzing');
      updateTimelineStep('ast', 'processing');
      await new Promise(r => setTimeout(r, 800)); // Parsing delay
      
      updateTimelineStep('ast', 'completed');
      updateTimelineStep('compliance', 'processing');
      await new Promise(r => setTimeout(r, 900)); // Match delay

      // Append uploadResult.file name and timestamp to bust browser HTTP cache
      const analyzeResponse = await fetch(`/backend/api/analyze_submission.php?file=${encodeURIComponent(uploadResult.file)}&t=${Date.now()}`);

      if (!analyzeResponse.ok) {
        throw new Error(`AST Analyzer responded with status code ${analyzeResponse.status}`);
      }

      const auditResult = await analyzeResponse.json();

      if (auditResult.status === 'error') {
        throw new Error(auditResult.message || 'AST verification process crashed.');
      }

      updateTimelineStep('compliance', 'completed');
      updateTimelineStep('report', 'processing');
      await new Promise(r => setTimeout(r, 800)); // Write delay

      updateTimelineStep('report', 'completed');
      await new Promise(r => setTimeout(r, 500));

      setStatus('success');
      
      // Structure full response data including mock-mapping file detail
      const fullReport = {
        ...auditResult,
        filename: file.name,
        date: new Date().toISOString()
      };
      
      onAnalysisComplete(fullReport);

    } catch (err) {
      clearInterval(uploadInterval);
      setErrorMessage(err.message || 'System verification failed.');
      setStatus('error');
      
      // Mark active steps as error
      setTimelineSteps(prev => 
        prev.map(s => s.status === 'processing' ? { ...s, status: 'error' } : s)
      );
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 space-y-8">
      {/* Title */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Verify Student Code
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
          Upload a Python (.py) source script to evaluate abstract syntax tree structures.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        
        {/* Upload Zone & controls */}
        <div className="md:col-span-2 space-y-4">
          
          {status === 'idle' || status === 'error' ? (
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
              className={`p-10 border-2 border-dashed rounded-2xl text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center min-h-64 ${
                dragActive
                  ? 'border-blue-500 bg-blue-50/20 dark:bg-blue-900/10'
                  : 'border-slate-200 hover:border-slate-300 bg-white dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".py"
                onChange={handleFileChange}
                className="hidden"
              />
              
              <div className="h-12 w-12 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-400 dark:text-slate-500 flex items-center justify-center mb-4 border border-slate-100 dark:border-slate-900 shadow-sm">
                <UploadCloud className="h-6 w-6" />
              </div>

              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">
                Drag and drop your Python file here
              </h3>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 leading-relaxed max-w-xs font-medium">
                Verify curriculum compliance matching. Only `.py` syntax scripts are processed.
              </p>
              
              <button 
                type="button"
                className="mt-5 px-3 py-1.5 bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-[10px] font-bold rounded-lg hover:opacity-90 transition-all shadow-sm"
              >
                Choose File
              </button>
            </div>
          ) : (
            /* Selected File / Processing Panel */
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="h-9 w-9 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-100 dark:border-blue-900/30">
                    <FileCode className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold font-mono text-slate-800 dark:text-slate-100 truncate max-w-[200px]">
                      {file.name}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-medium">
                      {(file.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                </div>

                {status === 'uploading' && (
                  <button
                    disabled
                    className="p-2 rounded-lg text-slate-350 dark:text-slate-650 cursor-not-allowed"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                
                {(status === 'analyzing' || status === 'success') && (
                  <span className="flex items-center space-x-1 text-[10px] font-bold text-blue-600 dark:text-blue-400 font-mono bg-blue-50 dark:bg-blue-950/30 px-2 py-0.5 rounded border border-blue-100 dark:border-blue-900/30">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>Analyzing</span>
                  </span>
                )}
              </div>

              {/* Upload Progress Indicator */}
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-mono font-semibold text-slate-500">
                  <span>Transfer Progress</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-950 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="bg-blue-600 h-1.5 rounded-full transition-all duration-300 ease-out" 
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>

              {/* Reset Control */}
              {status === 'success' || status === 'error' ? (
                <button
                  onClick={removeFile}
                  className="w-full py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-900 text-xs font-bold text-slate-600 dark:text-slate-400 rounded-lg border border-slate-200 dark:border-slate-800 transition-all flex items-center justify-center space-x-2"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove File & Restart</span>
                </button>
              ) : null}
            </div>
          )}

          {/* Action Trigger */}
          {file && status === 'idle' && (
            <button
              onClick={runAnalysis}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl text-xs transition-all shadow-md shadow-blue-500/10 flex items-center justify-center space-x-2 active:scale-98"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Verify Curriculum Coverage</span>
            </button>
          )}

          {/* Error Board */}
          {errorMessage && (
            <div className="p-4 bg-rose-50 border border-rose-200/60 rounded-xl text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-400 text-xs flex items-start space-x-2.5 animate-in fade-in slide-in-from-top-1">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-500" />
              <div>
                <p className="font-bold">Execution Interrupted</p>
                <p className="mt-0.5 text-[11px] leading-relaxed font-medium">{errorMessage}</p>
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Execution Timeline */}
        <div className="md:col-span-1">
          <AnalysisTimeline steps={timelineSteps} />
        </div>

      </div>

    </div>
  );
}
