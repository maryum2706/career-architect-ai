import React, { useState, useRef } from 'react';
import { X, FileText, Upload, Loader2, Play, AlignLeft, Swords, Palette } from 'lucide-react';
import { generateCareerReport, generateComparisonReport, ReportStyle } from '../services/geminiService';

interface ReportAnalyzerProps {
  isOpen: boolean;
  onClose: () => void;
  onCodeGenerated: (html: string) => void;
}

type InputMode = 'pdf' | 'text';
type AnalysisType = 'single' | 'compare';

const ReportAnalyzer: React.FC<ReportAnalyzerProps> = ({ isOpen, onClose, onCodeGenerated }) => {
  const [analysisType, setAnalysisType] = useState<AnalysisType>('single');
  const [mode, setMode] = useState<InputMode>('pdf');
  const [reportStyle, setReportStyle] = useState<ReportStyle>('Moderno');
  
  // Single Mode State
  const [file, setFile] = useState<File | null>(null);
  const [textInput, setTextInput] = useState('');
  
  // Compare Mode State
  const [profA, setProfA] = useState('');
  const [profB, setProfB] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type === 'application/pdf') {
        setFile(selectedFile);
        setError(null);
      } else {
        setError('Por favor, carregue um ficheiro PDF válido.');
      }
    }
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        // Remove the data URL prefix
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleAnalyze = async () => {
    if (isLoading) return;
    
    // Validation
    if (analysisType === 'single') {
        if (mode === 'pdf' && !file) return;
        if (mode === 'text' && !textInput.trim()) {
            setError("Por favor, introduza o texto para análise.");
            return;
        }
    } else {
        if (!profA.trim() || !profB.trim()) {
            setError("Por favor, preencha ambas as profissões para comparar.");
            return;
        }
    }

    setIsLoading(true);
    setError(null);

    try {
      let generatedHtml = '';

      if (analysisType === 'single') {
        if (mode === 'pdf' && file) {
            const base64Data = await convertToBase64(file);
            generatedHtml = await generateCareerReport({ type: 'pdf', data: base64Data }, reportStyle);
        } else if (mode === 'text') {
            generatedHtml = await generateCareerReport({ type: 'text', data: textInput }, reportStyle);
        }
      } else {
        // Comparison Mode
        generatedHtml = await generateComparisonReport(profA, profB, reportStyle);
      }
      
      onCodeGenerated(generatedHtml);
      onClose(); 
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Falha ao analisar os dados. Por favor tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="absolute inset-y-0 left-0 w-full sm:w-[500px] bg-editor-sidebar border-r border-editor-border shadow-2xl flex flex-col z-50 transform transition-transform duration-300 ease-in-out">
      {/* Header */}
      <div className="h-14 bg-editor-active flex items-center justify-between px-6 border-b border-editor-border flex-shrink-0">
        <div className="flex items-center gap-3 text-white font-medium">
          <div className="bg-red-600/20 p-2 rounded-lg">
             <FileText size={20} className="text-red-500" />
          </div>
          <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-red-500">Report Analyzer</h2>
              <p className="text-xs text-gray-400">Gerador de Dashboards</p>
          </div>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-full">
          <X size={20} />
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="px-6 pt-6 pb-2">
          <div className="flex bg-editor-inactive p-1 rounded-lg border border-editor-border">
              <button
                  onClick={() => { setAnalysisType('single'); setError(null); }}
                  className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-all ${
                      analysisType === 'single'
                      ? 'bg-red-600 text-white shadow-sm'
                      : 'text-gray-400 hover:text-white'
                  }`}
              >
                  Análise Individual
              </button>
              <button
                  onClick={() => { setAnalysisType('compare'); setError(null); }}
                  className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-all flex items-center justify-center gap-2 ${
                      analysisType === 'compare'
                      ? 'bg-gradient-to-r from-cyan-600 to-purple-600 text-white shadow-sm'
                      : 'text-gray-400 hover:text-white'
                  }`}
              >
                  <Swords size={14} />
                  Comparar
              </button>
          </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 p-6 flex flex-col overflow-y-auto custom-scrollbar">
        
        {analysisType === 'single' ? (
            <>
                {/* Single Mode Tabs */}
                <div className="flex gap-2 mb-6">
                    <button 
                        onClick={() => { setMode('pdf'); setError(null); }}
                        className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg border transition-all flex items-center justify-center gap-2 ${
                            mode === 'pdf' 
                            ? 'bg-red-500/10 border-red-500 text-red-400' 
                            : 'bg-editor-active border-editor-border text-gray-400 hover:text-gray-200'
                        }`}
                    >
                        <Upload size={14} />
                        Upload PDF
                    </button>
                    <button 
                        onClick={() => { setMode('text'); setError(null); }}
                        className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg border transition-all flex items-center justify-center gap-2 ${
                            mode === 'text' 
                            ? 'bg-red-500/10 border-red-500 text-red-400' 
                            : 'bg-editor-active border-editor-border text-gray-400 hover:text-gray-200'
                        }`}
                    >
                        <AlignLeft size={14} />
                        Colar Texto
                    </button>
                </div>

                {/* Single Input Area */}
                <div className="flex-1 flex flex-col space-y-4">
                    {mode === 'pdf' ? (
                        <div 
                            onClick={() => fileInputRef.current?.click()}
                            className={`w-full h-48 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all flex-shrink-0 ${
                                file ? 'border-green-500 bg-green-500/5' : 'border-gray-600 hover:border-gray-400 hover:bg-white/5'
                            }`}
                        >
                            <input 
                                type="file" 
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept="application/pdf"
                                className="hidden"
                            />
                            
                            {file ? (
                                <div className="text-center p-4">
                                    <FileText size={32} className="text-green-500 mx-auto mb-3" />
                                    <p className="text-white text-sm font-medium truncate max-w-[200px]">{file.name}</p>
                                    <p className="text-xs text-green-400 mt-1">Pronto</p>
                                </div>
                            ) : (
                                <div className="text-center p-4">
                                    <Upload size={32} className="text-gray-500 mx-auto mb-3" />
                                    <p className="text-gray-300 text-sm font-medium">Carregar PDF</p>
                                    <p className="text-xs text-gray-500 mt-1">Currículos ou Planos</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <textarea 
                            value={textInput}
                            onChange={(e) => setTextInput(e.target.value)}
                            placeholder="Descreve a profissão ou cola o plano curricular aqui..."
                            className="w-full h-48 bg-[#1e1e1e] border border-editor-border rounded-xl p-4 text-sm text-gray-300 focus:outline-none focus:border-red-500/50 resize-none placeholder-gray-600 leading-relaxed"
                        />
                    )}
                </div>
            </>
        ) : (
            /* Comparison Mode Inputs */
            <div className="flex-1 flex flex-col space-y-6">
                 <div className="p-4 bg-gradient-to-br from-cyan-900/20 to-purple-900/20 rounded-xl border border-white/10">
                    <p className="text-xs text-gray-400 mb-4 text-center">Insere duas profissões para gerar um dashboard de batalha.</p>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-1.5 block">Profissão A</label>
                            <input
                                type="text"
                                value={profA}
                                onChange={(e) => setProfA(e.target.value)}
                                placeholder="Ex: Engenheiro Civil"
                                className="w-full bg-[#1e1e1e] border border-editor-border rounded-lg p-3 text-sm text-white focus:outline-none focus:border-cyan-500 transition-colors"
                            />
                        </div>

                        <div className="flex items-center justify-center">
                            <div className="w-8 h-8 rounded-full bg-editor-inactive flex items-center justify-center border border-editor-border text-gray-500">
                                <span className="text-xs font-bold">VS</span>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-1.5 block">Profissão B</label>
                            <input
                                type="text"
                                value={profB}
                                onChange={(e) => setProfB(e.target.value)}
                                placeholder="Ex: Arquiteto de Software"
                                className="w-full bg-[#1e1e1e] border border-editor-border rounded-lg p-3 text-sm text-white focus:outline-none focus:border-purple-500 transition-colors"
                            />
                        </div>
                    </div>
                 </div>
            </div>
        )}
        
        {/* Visual Style Selector */}
        <div className="mt-6">
             <div className="flex items-center gap-2 mb-3">
                 <Palette size={14} className="text-gray-400" />
                 <span className="text-xs font-bold uppercase text-gray-400 tracking-wider">Estilo Visual</span>
             </div>
             <div className="grid grid-cols-3 gap-2">
                 {(['Moderno', 'Minimalista', 'Corporativo'] as ReportStyle[]).map((style) => (
                     <button
                        key={style}
                        onClick={() => setReportStyle(style)}
                        className={`py-2 px-1 rounded-lg text-[10px] font-medium border transition-all ${
                            reportStyle === style
                            ? 'bg-editor-inactive border-gray-400 text-white'
                            : 'border-editor-border text-gray-500 hover:text-gray-300 hover:border-gray-600'
                        }`}
                     >
                        {style}
                     </button>
                 ))}
             </div>
        </div>

        {error && (
            <div className="mt-4 w-full p-3 bg-red-900/20 border border-red-900 rounded-lg text-red-400 text-sm text-center animate-pulse">
                {error}
            </div>
        )}

        <button
            onClick={handleAnalyze}
            disabled={isLoading}
            className={`w-full py-4 mt-6 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all shadow-lg ${
                isLoading
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
                : analysisType === 'single'
                    ? 'bg-gradient-to-r from-red-600 to-amber-600 text-white hover:shadow-red-500/20 hover:scale-[1.02]'
                    : 'bg-gradient-to-r from-cyan-600 to-purple-600 text-white hover:shadow-purple-500/20 hover:scale-[1.02]'
            }`}
        >
            {isLoading ? (
                <>
                    <Loader2 size={24} className="animate-spin" />
                    <span>A Processar...</span>
                </>
            ) : (
                <>
                    {analysisType === 'single' ? <Play size={24} fill="currentColor" /> : <Swords size={24} />}
                    <span>{analysisType === 'single' ? 'Gerar Dashboard' : 'Iniciar Batalha'}</span>
                </>
            )}
        </button>

      </div>
    </div>
  );
};

export default ReportAnalyzer;