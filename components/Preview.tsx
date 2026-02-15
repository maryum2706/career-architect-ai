import React, { useEffect, useRef } from 'react';
import { CodeState } from '../types';
import { RefreshCw, Download } from 'lucide-react';

interface PreviewProps {
  code: CodeState;
}

const Preview: React.FC<PreviewProps> = ({ code }) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Check if the HTML input is a full document (starts with doctype or html tag)
  const isFullDocument = React.useMemo(() => {
    const trimmed = code.html.trim().toLowerCase();
    return trimmed.startsWith('<!doctype html') || trimmed.startsWith('<html');
  }, [code.html]);

  const srcDoc = isFullDocument 
    ? code.html 
    : `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <style>
          ${code.css}
        </style>
      </head>
      <body>
        ${code.html}
        <script>
          try {
            ${code.js}
          } catch (err) {
            console.error(err);
          }
        </script>
      </body>
    </html>
  `;

  const handleRefresh = () => {
    if (iframeRef.current) {
      // Force reload by resetting srcdoc
      const currentDoc = iframeRef.current.srcdoc;
      iframeRef.current.srcdoc = '';
      setTimeout(() => {
        if (iframeRef.current) iframeRef.current.srcdoc = currentDoc;
      }, 10);
    }
  };

  const handleExportPDF = () => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
        iframeRef.current.contentWindow.focus();
        iframeRef.current.contentWindow.print();
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
        if(iframeRef.current) {
            iframeRef.current.srcdoc = srcDoc;
        }
    }, 500);
    return () => clearTimeout(timer);
  }, [srcDoc]);

  return (
    <div className="w-full h-full bg-white relative flex flex-col">
       <div className="bg-gray-100 border-b border-gray-200 px-4 py-2 flex items-center justify-between h-10">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Live Preview</span>
          
          <div className="flex items-center gap-2">
            <button 
                onClick={handleExportPDF}
                className="flex items-center gap-1.5 text-gray-500 hover:text-blue-600 transition-colors px-2 py-1 rounded hover:bg-blue-50"
                title="Exportar Relatório (PDF)"
            >
                <Download size={14} />
                <span className="text-xs font-medium">Exportar PDF</span>
            </button>

            <div className="w-px h-4 bg-gray-300 mx-1"></div>

            <button 
                onClick={handleRefresh}
                className="text-gray-500 hover:text-gray-800 transition-colors p-1 rounded hover:bg-gray-200"
                title="Reload Preview"
            >
                <RefreshCw size={14} />
            </button>
          </div>
       </div>
       <div className="flex-1 relative">
         <iframe
            ref={iframeRef}
            title="Live Preview"
            srcDoc={srcDoc}
            className="w-full h-full border-none"
            sandbox="allow-scripts allow-modals allow-forms allow-popups allow-same-origin"
          />
       </div>
    </div>
  );
};

export default Preview;