import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import LandingPage from './pages/LandingPage';
import AnalyzerPage from './pages/AnalyzerPage';
import ReportPage from './pages/ReportPage';
import HistoryPage from './pages/HistoryPage';
import AboutPage from './pages/AboutPage';
import ErrorBoundary from './components/ErrorBoundary';

export default function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [latestReport, setLatestReport] = useState(null);
  
  // Theme state synced with localStorage, default to Light mode
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });

  // Apply dark class to document element on changes
  useEffect(() => {
    const root = window.document.documentElement;
    const body = window.document.body;
    if (theme === 'dark') {
      root.classList.add('dark');
      body.classList.add('dark');
    } else {
      root.classList.remove('dark');
      body.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Render the requested page layout
  const renderPageContent = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage setCurrentPage={setCurrentPage} />;
      case 'analyzer':
        return (
          <AnalyzerPage 
            onAnalysisComplete={(report) => {
              setLatestReport(report);
              setCurrentPage('report');
            }} 
          />
        );
      case 'report':
        return (
          <ReportPage 
            key={latestReport?.report_id || latestReport?.submission_id || 'latest'}
            reportData={latestReport} 
            onBack={() => {
              setLatestReport(null);
              setCurrentPage('analyzer');
            }} 
          />
        );
      case 'history':
        return <HistoryPage />;
      case 'about':
        return <AboutPage />;
      default:
        return <LandingPage setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#FCFCFC] text-slate-900 dark:bg-[#0A0D14] dark:text-slate-100 transition-colors duration-300">
      
      {/* Navigation Header */}
      <Header 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        theme={theme} 
        setTheme={setTheme} 
      />

      {/* Main page view containers */}
      <main className="flex-grow py-6 print:py-0">
        <ErrorBoundary onReset={() => setCurrentPage('landing')}>
          {renderPageContent()}
        </ErrorBoundary>
      </main>

      {/* Academic citation Footer */}
      <Footer className="print:hidden" />

      
    </div>
  );
}
