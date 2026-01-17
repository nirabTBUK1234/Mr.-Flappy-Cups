
import React, { useState } from 'react';
import { generatePythonCode } from '../utils/pythonTemplate';

export const PythonViewer: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const code = generatePythonCode();

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'coffee_flap.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-[#120e0c] rounded-2xl border border-[#2d241e] overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 bg-[#1e1713] border-b border-[#2d241e]">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
          </div>
          <span className="ml-3 text-sm font-mono text-orange-200/70">coffee_flap.py</span>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-lg bg-[#2d241e] text-xs font-bold text-orange-100 hover:bg-[#3d3129] transition-colors border border-[#3e2723]"
          >
            {copied ? 'Copied!' : 'Copy Code'}
          </button>
          <button 
            onClick={handleDownload}
            className="px-3 py-1.5 rounded-lg bg-orange-600 text-xs font-bold text-white hover:bg-orange-500 transition-all border border-orange-400/20 shadow-lg shadow-orange-900/20"
          >
            Download .py
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-6">
        <pre className="font-mono text-sm leading-relaxed text-orange-100/90 whitespace-pre">
          {code.split('\n').map((line, i) => (
            <div key={i} className="flex group">
              <span className="w-10 text-orange-900 text-right pr-4 select-none group-hover:text-orange-700">{i + 1}</span>
              <span className="flex-1">
                {line.startsWith('#') ? (
                  <span className="text-gray-500 italic">{line}</span>
                ) : line.includes('def ') || line.includes('class ') ? (
                  <span className="text-orange-400 font-bold">{line}</span>
                ) : line.includes('"') || line.includes("'") ? (
                  <span className="text-green-400">{line}</span>
                ) : (
                  line
                )}
              </span>
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
};
