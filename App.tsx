import React, { useState } from 'react';
import { Briefcase, Sparkles, GraduationCap, FileText, Search } from 'lucide-react';
import { INITIAL_CODE } from './constants';
import { CodeState } from './types';
import Preview from './components/Preview';
import AiAssistant from './components/AiAssistant';
import CourseFinder from './components/CourseFinder';
import ReportAnalyzer from './components/ReportAnalyzer';

const App: React.FC = () => {
  const [code, setCode] = useState<CodeState>(INITIAL_CODE);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isCourseFinderOpen, setIsCourseFinderOpen] = useState(false);
  const [isReportAnalyzerOpen, setIsReportAnalyzerOpen] = useState(false);

  const handleCodeGenerated = (html: string) => {
    setCode({
        ...code,
        html: html
    });
  };

  const closeAllSidebars = () => {
      setIsAiOpen(false);
      setIsCourseFinderOpen(false);
      setIsReportAnalyzerOpen(false);
  };

  const handleResetToHome = () => {
    setCode(INITIAL_CODE);
    closeAllSidebars();
  };

  const toggleSidebar = (sidebar: 'ai' | 'course' | 'report') => {
      const wasOpen = 
          sidebar === 'ai' ? isAiOpen : 
          sidebar === 'course' ? isCourseFinderOpen : 
          isReportAnalyzerOpen;
      
      closeAllSidebars();
      
      if (!wasOpen) {
          if (sidebar === 'ai') setIsAiOpen(true);
          if (sidebar === 'course') setIsCourseFinderOpen(true);
          if (sidebar === 'report') setIsReportAnalyzerOpen(true);
      }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-editor-bg text-white overflow-hidden">
      {/* Header */}
      <header className="h-14 bg-editor-sidebar border-b border-editor-border flex items-center justify-between px-4 flex-shrink-0 z-20">
        <div 
            className="flex items-center gap-3 cursor-pointer group" 
            onClick={handleResetToHome}
            title="Voltar ao Início"
        >
          <div className="bg-gradient-to-br from-amber-500 to-red-600 p-1.5 rounded-lg group-hover:shadow-lg group-hover:shadow-amber-500/20 transition-all">
            <Briefcase size={20} className="text-white" />
          </div>
          <h1 className="font-sans font-bold text-lg tracking-tight group-hover:text-amber-500 transition-colors">Career Architect</h1>
        </div>
        
        <div className="flex items-center gap-3">
            <button 
                onClick={() => toggleSidebar('course')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm font-medium transition-colors border ${isCourseFinderOpen ? 'border-amber-500/50 text-amber-400 bg-amber-500/10' : 'border-editor-border text-gray-300 hover:text-white hover:bg-white/5'}`}
            >
                <GraduationCap size={16} />
                <span className="hidden sm:inline">Upskill Search</span>
            </button>

            <button 
                onClick={() => toggleSidebar('report')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm font-medium transition-colors border ${isReportAnalyzerOpen ? 'border-red-500/50 text-red-400 bg-red-500/10' : 'border-editor-border text-gray-300 hover:text-white hover:bg-white/5'}`}
            >
                <FileText size={16} />
                <span className="hidden sm:inline">Report Analyzer</span>
            </button>

            <div className="w-px h-6 bg-editor-border mx-1"></div>

          <button 
            onClick={() => toggleSidebar('ai')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm font-medium transition-colors border ${isAiOpen ? 'border-purple-500/50 text-purple-400 bg-purple-500/10' : 'border-editor-border text-gray-300 hover:text-white hover:bg-white/5'}`}
          >
            <Search size={16} />
            <span className="hidden sm:inline">Pesquisa de Carreira</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden relative">
        <section className="w-full h-full bg-white relative z-10">
          <Preview code={code} />
        </section>

        <AiAssistant isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />
        <CourseFinder isOpen={isCourseFinderOpen} onClose={() => setIsCourseFinderOpen(false)} />
        <ReportAnalyzer 
            isOpen={isReportAnalyzerOpen} 
            onClose={() => setIsReportAnalyzerOpen(false)} 
            onCodeGenerated={handleCodeGenerated}
        />
      </main>
    </div>
  );
};

export default App;
