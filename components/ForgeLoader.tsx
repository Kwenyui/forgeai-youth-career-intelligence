
import React, { useState, useEffect } from 'react';

interface ForgeLoaderProps {
  isComplete: boolean;
}

const ForgeLoader: React.FC<ForgeLoaderProps> = ({ isComplete }) => {
  const [progress, setProgress] = useState(0);
  const [currentMessage, setCurrentMessage] = useState("Initializing system...");
  
  const messages = [
    "Analyzing your interests...",
    "Calibrating constraints...",
    "Mapping skill pathways...",
    "Matching opportunities...",
    "Simulating market risks...",
    "Structuring 180-day roadmap..."
  ];

  // Progress Simulation
  useEffect(() => {
    if (isComplete) {
      setProgress(100);
      return;
    }

    const interval = setInterval(() => {
      setProgress(prev => {
        // Stall at 90% until isComplete is true
        if (prev >= 90) return 90; 
        return prev + (Math.random() * 1.5); 
      });
    }, 150);

    return () => clearInterval(interval);
  }, [isComplete]);

  // Message Cycling
  useEffect(() => {
    if (isComplete) return;
    
    // Switch message roughly every 2 seconds
    const msgInterval = setInterval(() => {
       const msgIndex = Math.floor((Date.now() / 2000) % messages.length);
       setCurrentMessage(messages[msgIndex]);
    }, 2000);
    setCurrentMessage(messages[0]);
    
    return () => clearInterval(msgInterval);
  }, [isComplete]);

  // Determine active step based on progress
  const step = progress < 33 ? 1 : progress < 66 ? 2 : 3;

  if (isComplete) {
    return (
      <div className="flex flex-col items-center justify-center h-full max-w-xl mx-auto p-8 text-center animate-in zoom-in duration-500">
         <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mb-8 shadow-[0_0_50px_rgba(16,185,129,0.5)]">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
         </div>
         <h2 className="text-3xl md:text-5xl font-black text-white mb-4 tracking-tight leading-tight">
            🔥 Forging Complete
         </h2>
         <p className="text-lg text-slate-300 max-w-md mx-auto">
            Your custom career roadmap is ready. Let's execute.
         </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full max-w-3xl mx-auto p-8 text-center animate-in fade-in duration-700">
      
      {/* Steps Indicator */}
      <div className="w-full mb-16 relative">
          <div className="absolute top-4 left-0 right-0 h-0.5 bg-slate-800 -z-10"></div>
          {/* Progress Line */}
          <div 
            className="absolute top-4 left-0 h-0.5 bg-orange-500 -z-10 transition-all duration-300 ease-out" 
            style={{ width: `${progress}%` }}
          ></div>

          <div className="flex justify-between w-full">
             {[1, 2, 3].map((s) => (
                <div key={s} className="flex flex-col items-center gap-3">
                   <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-500 shadow-xl ${step >= s ? 'bg-orange-600 border-orange-500 text-white scale-110' : 'bg-slate-950 border-slate-700 text-slate-600'}`}>
                      {step > s ? '✓' : s}
                   </div>
                   <span className={`text-[10px] font-bold uppercase tracking-widest transition-colors duration-500 ${step >= s ? 'text-white' : 'text-slate-600'}`}>
                      {s === 1 ? 'Goals' : s === 2 ? 'Analysis' : 'Forging'}
                   </span>
                </div>
             ))}
          </div>
      </div>

      {/* Main Loader */}
      <div className="relative mb-10">
        <div className="w-40 h-40 border-4 border-slate-800 border-t-orange-500 rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <div className="text-3xl font-black text-white font-mono">{Math.floor(progress)}%</div>
        </div>
      </div>
      
      {/* Status Text */}
      <div className="h-16 flex items-center justify-center mb-8">
         <p className="text-xl md:text-2xl text-slate-200 font-medium animate-pulse tracking-tight">
            {currentMessage}
         </p>
      </div>
      
      <div className="bg-slate-900/50 px-6 py-3 rounded-full border border-slate-800/50 text-[10px] text-slate-500 font-mono uppercase tracking-widest flex items-center gap-2">
         <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>
         AI Reasoning Engine Active
      </div>
    </div>
  );
};

export default ForgeLoader;
