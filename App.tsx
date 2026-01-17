
import React, { useState } from 'react';
import { GameSimulator } from './components/GameSimulator';
import { PythonViewer } from './components/PythonViewer';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'simulate' | 'code'>('simulate');

  return (
    <div className="h-screen w-screen flex flex-col bg-[#1a1512] text-[#f3f4f6]">
      {/* Navigation Header */}
      <header className="h-16 flex items-center justify-between px-8 bg-[#241a14] border-b border-[#2d241e] z-10 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-700 rounded-xl flex items-center justify-center shadow-inner border border-orange-500/20">
            <span className="text-2xl">☕</span>
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-orange-50">COFFEE FLAP</h1>
            <p className="text-[10px] uppercase tracking-widest text-orange-300/50 font-bold leading-none">Python Studio v1.0</p>
          </div>
        </div>

        <nav className="flex bg-[#1a1310] p-1 rounded-xl border border-[#3e2723]">
          <button 
            onClick={() => setActiveTab('simulate')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'simulate' ? 'bg-orange-700 text-white shadow-lg' : 'text-orange-200/50 hover:text-orange-200'
            }`}
          >
            Play Simulator
          </button>
          <button 
            onClick={() => setActiveTab('code')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
              activeTab === 'code' ? 'bg-orange-700 text-white shadow-lg' : 'text-orange-200/50 hover:text-orange-200'
            }`}
          >
            Python Code
          </button>
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <div className="flex flex-col items-end">
             <span className="text-[10px] text-orange-300/40 font-mono">20 BEANS = 1 CUP</span>
             <span className="text-[10px] text-orange-300/40 font-mono">10 CUPS = WIN</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Main Content Area */}
        <div className="flex-1 overflow-hidden p-6 flex flex-col">
          {activeTab === 'simulate' ? (
            <div className="h-full flex items-center justify-center">
              <GameSimulator />
            </div>
          ) : (
            <PythonViewer />
          )}
        </div>

        {/* Sidebar for Instructions and Information */}
        <aside className="w-72 border-l border-[#2d241e] bg-[#1a1310] flex flex-col p-6 space-y-6">
          <div className="p-4 rounded-xl bg-[#281f19] border border-[#3e2723] shadow-lg shadow-black/20">
             <h4 className="text-xs font-bold text-orange-400 mb-3 uppercase tracking-widest">How to run</h4>
             <p className="text-xs text-orange-100/60 leading-relaxed mb-4">
               1. Switch to the <span className="text-orange-300 font-semibold">"Python Code"</span> tab.<br/><br/>
               2. Click <span className="text-orange-300 font-semibold">"Download .py"</span> to save the game script.<br/><br/>
               3. Open your terminal or command prompt.<br/><br/>
               4. Execute the command:<br/>
               <code className="block mt-2 bg-black/50 p-3 rounded-lg text-[10px] text-green-400 font-mono border border-green-900/30">python coffee_flap.py</code>
             </p>
             <div className="flex items-center gap-2 text-[10px] text-orange-300/30 border-t border-[#3e2723] pt-3">
                <span className="w-2 h-2 rounded-full bg-green-800"></span>
                Uses Standard Tkinter Library
             </div>
          </div>

          <div className="p-4 rounded-xl border border-dashed border-[#3e2723] bg-[#221a15]/30">
             <h4 className="text-[10px] font-bold text-orange-300/60 mb-4 uppercase tracking-widest text-center">Development Log</h4>
             <ul className="text-[10px] text-orange-100/40 space-y-3">
               <li className="flex gap-2">
                 <span className="text-orange-500/50">✓</span>
                 <span>Mug-Bird Hybrid Avatar</span>
               </li>
               <li className="flex gap-2">
                 <span className="text-orange-500/50">✓</span>
                 <span>Coffee Bean Collection Logic</span>
               </li>
               <li className="flex gap-2">
                 <span className="text-orange-500/50">✓</span>
                 <span>Cup Filling Win Condition</span>
               </li>
               <li className="flex gap-2">
                 <span className="text-orange-500/50">✓</span>
                 <span>Pure Python Tkinter Export</span>
               </li>
             </ul>
          </div>
        </aside>
      </main>

      {/* Subtle Background Decorative Elements */}
      <div className="fixed -bottom-40 -left-40 w-96 h-96 bg-orange-900/10 blur-[100px] pointer-events-none rounded-full"></div>
      <div className="fixed top-20 -right-40 w-96 h-96 bg-amber-900/10 blur-[100px] pointer-events-none rounded-full"></div>
    </div>
  );
};

export default App;
