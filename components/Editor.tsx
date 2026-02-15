import React from 'react';
import { EditorTab } from '../types';

interface EditorProps {
  code: string;
  language: EditorTab;
  onChange: (value: string) => void;
  isActive: boolean;
}

const Editor: React.FC<EditorProps> = ({ code, language, onChange, isActive }) => {
  if (!isActive) return null;

  return (
    <div className="h-full w-full relative group">
      <textarea
        value={code}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-full bg-editor-bg text-editor-fg font-mono text-sm p-4 resize-none outline-none border-none leading-relaxed"
        spellCheck="false"
        placeholder={`Enter your ${language} code here...`}
      />
      <div className="absolute bottom-4 right-4 bg-editor-inactive px-2 py-1 rounded text-xs text-gray-400 opacity-50 group-hover:opacity-100 transition-opacity pointer-events-none">
        {language}
      </div>
    </div>
  );
};

export default Editor;