import React from 'react';
import { AlertOctagon, RefreshCw, Home, ShieldAlert } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an unhandled exception:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    } else {
      window.location.href = '/';
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center p-8 text-center max-w-xl mx-auto space-y-6">
          <div className="h-16 w-16 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 flex items-center justify-center text-rose-600 dark:text-rose-400 shadow-sm animate-bounce">
            <ShieldAlert className="h-8 w-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              An unexpected UI error occurred.
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              The AST validation dashboard caught an internal rendering exception. This might be due to parsed file metadata mismatch or local system issues.
            </p>
            {this.state.error && (
              <div className="mt-3 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 font-mono text-[10px] text-left text-slate-600 dark:text-slate-400 max-h-36 overflow-auto">
                <span className="font-bold text-rose-600 dark:text-rose-400">Error:</span> {this.state.error.toString()}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <button
              onClick={this.handleReload}
              className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 px-5 py-2.5 rounded-lg text-xs font-bold transition-all shadow-sm shadow-slate-950/10 active:scale-98"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh Page</span>
            </button>
            <button
              onClick={this.handleGoHome}
              className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-350 dark:hover:bg-slate-850 px-5 py-2.5 rounded-lg text-xs font-bold transition-all shadow-sm active:scale-98"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Return Home</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
