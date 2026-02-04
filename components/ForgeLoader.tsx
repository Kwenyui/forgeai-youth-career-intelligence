
import React, { useState, useEffect } from 'react';

const ForgeLoader: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);
  const messages = [
    "PHASE 1: Analyzing user profile and constraints...",
    "PHASE 2: Drafting initial execution vectors...",
    "PHASE 3: Running brutal reality-check critique...",
    "PHASE 4: Simulating failure scenarios & adaptations...",
    "PHASE 5: Calibrating mentor persona parameters...",
    "PHASE 6: Calculating industry opportunity fit...",
    "PHASE 7: Generating proof-of-work artifacts...",
    "FINALIZING: Forging complete career roadmap..."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full max-w-xl mx-auto p-8 text-center">
      <div className="relative mb-12">
        <div className="w-24 h-24 border-4 border-slate-800 border-t-orange-600 rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 bg-orange-600/20 rounded-full animate-pulse"></div>
        </div>
      </div>
      
      <h2 className="text-2xl font-black mb-4 tracking-tight mono">FORGING PLAN...</h2>
      
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl w-full shadow-2xl">
        <p className="text-orange-500 font-mono text-sm mb-2">&gt; SYSTEM PROCESS</p>
        <p className="text-slate-100 font-mono text-lg animate-pulse transition-all duration-300">
          {messages[messageIndex]}
        </p>
      </div>
      
      <p className="mt-12 text-slate-500 italic text-sm">
        "Failure is data. We are simulating it now so you avoid it later."
      </p>
    </div>
  );
};

export default ForgeLoader;
