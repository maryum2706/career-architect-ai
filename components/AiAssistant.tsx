import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, Loader2, Search, User, ExternalLink } from 'lucide-react';
import { ChatMessage } from '../types';
import { careerAssistantChat } from '../services/geminiService';

interface AssistantMessage extends ChatMessage {
  sources?: { title: string; uri: string }[];
}

interface AiAssistantProps {
  isOpen: boolean;
  onClose: () => void;
}

const AiAssistant: React.FC<AiAssistantProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Olá! Sou o teu Agente de Pesquisa de Carreira. Posso ajudar-te a investigar saídas profissionais, percursos académicos ou explicar como tirar o melhor partido do Career Architect. O que gostarias de pesquisar hoje?',
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: AssistantMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await careerAssistantChat(userMessage.text);
      const botMessage: AssistantMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        sources: response.sources,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="absolute inset-y-0 right-0 w-full sm:w-[450px] bg-editor-sidebar border-l border-editor-border shadow-2xl flex flex-col z-50 transform transition-transform duration-300 ease-in-out">
      {/* Header */}
      <div className="h-16 bg-editor-active flex items-center justify-between px-6 border-b border-editor-border">
        <div className="flex items-center gap-3">
          <div className="bg-purple-600/20 p-2 rounded-lg border border-purple-500/30">
            <Search size={20} className="text-purple-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Agente de Pesquisa</h2>
            <p className="text-[10px] text-purple-400 font-mono">CAREER & ACADEMIC AGENT</p>
          </div>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-full">
          <X size={20} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-editor-bg">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center border shadow-sm ${msg.role === 'model' ? 'bg-purple-600/10 border-purple-500/20 text-purple-400' : 'bg-slate-700 border-slate-600 text-slate-300'}`}>
              {msg.role === 'model' ? <Search size={18} /> : <User size={18} />}
            </div>
            <div className={`flex flex-col gap-2 max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`rounded-2xl p-4 text-sm leading-relaxed ${msg.role === 'model' ? 'bg-editor-sidebar border border-editor-border text-gray-200' : 'bg-purple-600 text-white shadow-lg'}`}>
                <div className="whitespace-pre-wrap">{msg.text}</div>
                
                {/* Sources Display */}
                {msg.role === 'model' && msg.sources && msg.sources.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-editor-border/50">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Fontes Verificadas:</p>
                    <div className="flex flex-wrap gap-2">
                      {msg.sources.map((src, i) => (
                        <a 
                          key={i} 
                          href={src.uri} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-[10px] bg-editor-active hover:bg-editor-border px-2 py-1 rounded border border-editor-border flex items-center gap-1 text-purple-400 transition-colors"
                        >
                          <span className="truncate max-w-[120px]">{src.title}</span>
                          <ExternalLink size={10} />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <span className="text-[10px] text-gray-600 font-mono px-1">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-4">
             <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-purple-600/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
               <Loader2 size={18} className="animate-spin" />
             </div>
             <div className="bg-editor-sidebar border border-editor-border rounded-2xl p-4 text-sm text-gray-500 italic">
               A pesquisar mercado e percursos académicos...
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-6 bg-editor-active border-t border-editor-border">
        <div className="flex gap-3 relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ex: Qual o salário de um Analista de Dados em Portugal?"
            className="w-full bg-[#1e1e1e] text-white rounded-xl pl-5 pr-14 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 border border-editor-border placeholder-gray-600 shadow-inner"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-2 bottom-2 w-10 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            <Send size={18} />
          </button>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {[
              'Como funciona o Report Analyzer?', 
              'Saídas profissionais em Engenharia Civil', 
              'Evolução de carreiras em Marketing com IA'
            ].map(suggestion => (
                <button 
                    key={suggestion}
                    onClick={() => setInput(suggestion)}
                    className="flex-shrink-0 text-[10px] px-3 py-1.5 rounded-full bg-editor-inactive text-gray-400 hover:text-white hover:border-purple-500/50 transition-all border border-editor-border whitespace-nowrap"
                >
                    {suggestion}
                </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default AiAssistant;
