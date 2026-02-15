import React, { useState } from 'react';
import { X, Search, GraduationCap, ExternalLink, Loader2, Clock, BarChart, CheckCircle2 } from 'lucide-react';
import { findCertifications, CourseRecommendation } from '../services/geminiService';

interface CourseFinderProps {
  isOpen: boolean;
  onClose: () => void;
}

const CourseFinder: React.FC<CourseFinderProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ courses: CourseRecommendation[]; chunks: any[] } | null>(null);

  const handleSearch = async () => {
    if (!query.trim() || isLoading) return;

    setIsLoading(true);
    setResult(null);

    try {
      const data = await findCertifications(query);
      setResult(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="absolute inset-y-0 left-0 w-full sm:w-[600px] bg-editor-sidebar border-r border-editor-border shadow-2xl flex flex-col z-50 transform transition-transform duration-300 ease-in-out">
      {/* Header */}
      <div className="h-16 bg-editor-active flex items-center justify-between px-6 border-b border-editor-border flex-shrink-0">
        <div className="flex items-center gap-3 text-white font-medium">
          <div className="bg-amber-600/20 p-2.5 rounded-xl border border-amber-600/30">
             <GraduationCap size={22} className="text-amber-500" />
          </div>
          <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Upskill Search</h2>
              <p className="text-xs text-amber-500/80 font-mono tracking-wide">COURSERA, MIT, GOOGLE...</p>
          </div>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-full">
          <X size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
        
        {/* Search Input */}
        <div className="space-y-3 sticky top-0 bg-editor-sidebar z-10 pb-4 border-b border-editor-border/50">
            <label className="text-sm text-gray-300 font-medium ml-1">Current Field / Degree</label>
            <div className="relative group">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="e.g. Economics, Marketing, Civil Engineering..."
                    className="w-full bg-[#1e1e1e] text-white rounded-xl pl-5 pr-14 py-4 text-base focus:outline-none focus:ring-2 focus:ring-amber-500/50 border border-editor-border group-hover:border-amber-500/30 transition-all shadow-inner placeholder-gray-600"
                />
                <button
                    onClick={handleSearch}
                    disabled={isLoading || !query.trim()}
                    className="absolute right-2 top-2 bottom-2 w-10 bg-amber-600 hover:bg-amber-500 text-white rounded-lg transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-amber-500/20"
                >
                    {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
                </button>
            </div>
        </div>

        {/* Results */}
        {result && (
            <div className="animate-fade-in space-y-8">
                
                {/* Course Grid */}
                <div>
                    <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                        <span className="w-1 h-1 bg-amber-500 rounded-full"></span>
                        Top Free Recommendations
                    </h3>
                    
                    {result.courses.length === 0 ? (
                        <div className="text-gray-500 text-center italic py-4">No specific courses found. Try a different term.</div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4">
                            {result.courses.map((course, idx) => (
                                <div key={idx} className="bg-[#1e1e1e] border border-editor-border hover:border-amber-500/40 rounded-xl p-5 shadow-lg transition-all hover:translate-y-[-2px] group relative overflow-hidden">
                                    {/* Decoration */}
                                    <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-amber-500/10 to-transparent rounded-bl-3xl"></div>
                                    
                                    <div className="flex justify-between items-start mb-3 relative z-10">
                                        <div className="bg-amber-950/40 border border-amber-900/50 text-amber-500 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">
                                            {course.provider}
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-green-400 font-mono bg-green-950/30 px-2 py-1 rounded border border-green-900/30">
                                            <CheckCircle2 size={12} />
                                            FREE
                                        </div>
                                    </div>
                                    
                                    <h4 className="text-lg font-bold text-gray-100 mb-2 leading-tight group-hover:text-amber-400 transition-colors">
                                        {course.title}
                                    </h4>
                                    
                                    <p className="text-sm text-gray-400 mb-4 line-clamp-2 leading-relaxed">
                                        {course.description}
                                    </p>
                                    
                                    <div className="flex items-center gap-4 text-xs text-gray-500 font-medium border-t border-editor-border pt-4 mt-auto">
                                        <div className="flex items-center gap-1.5">
                                            <BarChart size={14} className="text-blue-400" />
                                            <span>{course.difficulty}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Clock size={14} className="text-purple-400" />
                                            <span>{course.duration}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Grounding Sources (Google Search Results) */}
                {result.chunks && result.chunks.length > 0 && (
                    <div className="bg-[#1e1e1e] rounded-xl p-5 border border-editor-border">
                        <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                             <span className="w-1 h-1 bg-blue-500 rounded-full"></span>
                             Verified Sources
                        </h3>
                        <div className="grid gap-2">
                            {result.chunks.map((chunk, idx) => {
                                if (chunk.web?.uri && chunk.web?.title) {
                                    return (
                                        <a 
                                            key={idx} 
                                            href={chunk.web.uri} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="flex items-center justify-between p-3 rounded-lg bg-editor-inactive hover:bg-editor-border transition-all group border border-transparent hover:border-blue-500/20"
                                        >
                                            <span className="text-sm text-blue-400 group-hover:text-blue-300 truncate font-medium pr-4">{chunk.web.title}</span>
                                            <ExternalLink size={14} className="text-gray-500 group-hover:text-gray-300 flex-shrink-0" />
                                        </a>
                                    );
                                }
                                return null;
                            })}
                        </div>
                    </div>
                )}
            </div>
        )}

        {!result && !isLoading && (
            <div className="text-center py-24 opacity-40">
                <div className="w-20 h-20 bg-editor-inactive rounded-full flex items-center justify-center mx-auto mb-6">
                    <GraduationCap size={40} className="text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-300">Discover Your Path</h3>
                <p className="text-sm text-gray-500 max-w-xs mx-auto mt-2">
                    Enter your current degree to find high-value, free certifications from top institutions.
                </p>
            </div>
        )}
      </div>
    </div>
  );
};

export default CourseFinder;