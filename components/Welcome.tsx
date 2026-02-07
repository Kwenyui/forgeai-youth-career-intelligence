
import React from 'react';

interface WelcomeProps {
  onStart: () => void;
}

const Welcome: React.FC<WelcomeProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[85vh] px-6 text-center animate-in fade-in duration-700 pt-12 md:pt-0">
      <div className="inline-block px-4 py-1.5 rounded-full bg-orange-600/10 border border-orange-500/20 text-orange-500 text-xs font-bold mb-8 tracking-widest uppercase">
        Powered by Gemini 3 Pro
      </div>
      
      <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tight text-white max-w-5xl leading-tight">
        Forge your career path with <br className="hidden md:block" />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-500">AI clarity.</span>
      </h1>
      
      <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
        ForgeAI helps young people turn uncertainty into structured career roadmaps, opportunities, and mentorship — powered by Gemini.
      </p>
      
      <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md mx-auto justify-center mb-24">
        <button 
          onClick={onStart}
          className="bg-orange-600 hover:bg-orange-500 text-white font-bold py-4 px-8 rounded-xl text-lg transition-all transform hover:scale-105 shadow-xl shadow-orange-900/20 flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          Forge My Path
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
        </button>
        
        <button 
          onClick={() => alert("Sample journey preview is currently being forged.")}
          className="bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white font-bold py-4 px-8 rounded-xl text-lg transition-all border border-slate-800 flex items-center justify-center w-full sm:w-auto"
        >
          View Sample Journey
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left max-w-6xl mx-auto w-full">
        <div className="p-6 bg-slate-900/50 rounded-2xl border border-slate-800 backdrop-blur-sm hover:border-orange-500/30 transition-colors">
          <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center mb-4 text-2xl shadow-inner">🧠</div>
          <div className="text-white font-bold mb-2 text-lg">Deep Reasoning</div>
          <p className="text-sm text-slate-400 leading-relaxed">Analyzes your specific geography, budget, and local market demand using advanced AI reasoning.</p>
        </div>
        <div className="p-6 bg-slate-900/50 rounded-2xl border border-slate-800 backdrop-blur-sm hover:border-orange-500/30 transition-colors">
          <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center mb-4 text-2xl shadow-inner">🗺️</div>
          <div className="text-white font-bold mb-2 text-lg">180-Day Roadmap</div>
          <p className="text-sm text-slate-400 leading-relaxed">Not vague steps. We generate weekly tasks with specific deliverables and free resources.</p>
        </div>
        <div className="p-6 bg-slate-900/50 rounded-2xl border border-slate-800 backdrop-blur-sm hover:border-orange-500/30 transition-colors">
          <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center mb-4 text-2xl shadow-inner">⚡</div>
          <div className="text-white font-bold mb-2 text-lg">Zero Fluff</div>
          <p className="text-sm text-slate-400 leading-relaxed">A strict mentor approach. We focus on "Proof of Work" and execution over generic motivation.</p>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
