
import React from 'react';

interface WelcomeProps {
  onStart: () => void;
}

const Welcome: React.FC<WelcomeProps> = ({ onStart }) => {
  return (
    <div className="max-w-4xl mx-auto px-6 py-20 text-center">
      <div className="inline-block px-3 py-1 rounded-full bg-orange-600/10 border border-orange-500/20 text-orange-500 text-xs font-bold mb-6">
        AUTONOMOUS CAREER EXECUTION
      </div>
      <h2 className="text-5xl md:text-7xl font-black mb-6 tracking-tight">
        STOP PLANNING. <br/>
        <span className="text-orange-500">START FORGING.</span>
      </h2>
      <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
        FORGEAI isn't a motivational coach. It's a system that takes your constraints and skills to build a brutal, realistic 180-day roadmap to your next career.
      </p>
      
      <button 
        onClick={onStart}
        className="bg-orange-600 hover:bg-orange-500 text-white font-bold py-4 px-10 rounded-lg text-lg transition-all transform hover:scale-105 active:scale-95 shadow-xl shadow-orange-900/20"
      >
        ENTER THE FORGE
      </button>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 text-left">
        <div className="p-6 bg-slate-900 rounded-xl border border-slate-800">
          <div className="text-orange-500 font-bold mb-2">01. DEEP REASONING</div>
          <p className="text-sm text-slate-400">Analyzes your specific geography, budget, and local market demand using Gemini 3 Pro.</p>
        </div>
        <div className="p-6 bg-slate-900 rounded-xl border border-slate-800">
          <div className="text-orange-500 font-bold mb-2">02. 180-DAY ROADMAP</div>
          <p className="text-sm text-slate-400">Not vague steps. Weekly tasks with specific deliverables and free resources.</p>
        </div>
        <div className="p-6 bg-slate-900 rounded-xl border border-slate-800">
          <div className="text-orange-500 font-bold mb-2">03. ZERO FLUFF</div>
          <p className="text-sm text-slate-400">A strict mentor approach. We focus on what works in the real world, not what sounds good.</p>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
