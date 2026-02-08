
import React from 'react';

interface WelcomeProps {
  onStart: () => void; // Navigates to Auth/Register
  onViewSample: () => void;
}

const Welcome: React.FC<WelcomeProps> = ({ onStart, onViewSample }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 overflow-x-hidden">
      
      {/* 1. HERO SECTION */}
      <section className="relative px-6 py-20 md:py-32 flex flex-col items-center text-center max-w-7xl mx-auto">
        {/* Background Gradient/Mesh */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-orange-900/10 to-transparent pointer-events-none -z-10 blur-3xl"></div>
        
        <div className="inline-block px-4 py-1.5 rounded-full bg-slate-900 border border-slate-700 text-orange-500 text-xs font-bold mb-8 tracking-widest uppercase shadow-lg animate-in fade-in slide-in-from-top-4 duration-700">
          Powered by Gemini 3 Pro
        </div>
        
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black mb-6 tracking-tight text-white max-w-5xl leading-[1.1] animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
          Forge your career path with <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-600">AI clarity.</span>
        </h1>
        
        <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
          ForgeAI helps young people turn uncertainty into structured career roadmaps, opportunities, and mentorship. No fluff. Just execution.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md mx-auto justify-center animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
          <button 
            onClick={onStart}
            className="bg-orange-600 hover:bg-orange-500 text-white font-bold py-4 px-8 rounded-xl text-lg transition-all transform hover:scale-105 shadow-xl shadow-orange-900/20 flex items-center justify-center gap-2"
          >
            Forge My Path
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
          </button>
          
          <button 
            onClick={onViewSample}
            className="bg-transparent hover:bg-slate-900 text-slate-300 hover:text-white font-bold py-4 px-8 rounded-xl text-lg transition-all border border-slate-700 flex items-center justify-center"
          >
            Explore How It Works
          </button>
        </div>
      </section>

      {/* 2. VALUE PROPOSITION SECTION */}
      <section className="px-6 py-16 bg-slate-900/30 border-y border-slate-800/50">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
           <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 hover:border-orange-500/30 transition-all group">
              <div className="w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center mb-4 text-2xl group-hover:scale-110 transition-transform">🗺️</div>
              <h3 className="text-white font-bold text-lg mb-2">AI Career Roadmaps</h3>
              <p className="text-sm text-slate-400 leading-relaxed">Personalized 180-day execution plans based on your specific goals, constraints, and local skills market.</p>
           </div>
           
           <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 hover:border-orange-500/30 transition-all group">
              <div className="w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center mb-4 text-2xl group-hover:scale-110 transition-transform">🔭</div>
              <h3 className="text-white font-bold text-lg mb-2">Opportunity Intelligence</h3>
              <p className="text-sm text-slate-400 leading-relaxed">Paste any job link. Our AI analyzes your eligibility gaps and tells you exactly how to bridge them.</p>
           </div>

           <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 hover:border-orange-500/30 transition-all group">
              <div className="w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center mb-4 text-2xl group-hover:scale-110 transition-transform">📄</div>
              <h3 className="text-white font-bold text-lg mb-2">CV Optimization</h3>
              <p className="text-sm text-slate-400 leading-relaxed">Don't guess. ForgeAI rewrites your experience to pass ATS filters and highlight Proof of Work.</p>
           </div>

           <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 hover:border-orange-500/30 transition-all group">
              <div className="w-12 h-12 bg-slate-900 rounded-lg flex items-center justify-center mb-4 text-2xl group-hover:scale-110 transition-transform">🧑‍🏫</div>
              <h3 className="text-white font-bold text-lg mb-2">Mentorship Pathways</h3>
              <p className="text-sm text-slate-400 leading-relaxed">Connect with vetted industry veterans. Our screened mentor network provides high-level guidance.</p>
           </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS */}
      <section className="px-6 py-20">
         <div className="max-w-4xl mx-auto text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-4 uppercase tracking-tight">From Uncertainty to Execution</h2>
            <p className="text-slate-400">A simple, autonomous flow designed to get you moving.</p>
         </div>

         <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connector Line (Desktop) */}
            <div className="hidden md:block absolute top-12 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-slate-700 to-transparent -z-10"></div>

            <div className="flex flex-col items-center text-center">
                <div className="w-24 h-24 bg-slate-900 border-4 border-slate-800 rounded-full flex items-center justify-center text-3xl font-black text-slate-500 mb-6 relative z-10">1</div>
                <h3 className="text-xl font-bold text-white mb-2">Discover Yourself</h3>
                <p className="text-sm text-slate-400 max-w-xs">Input your skills, interests, and real-world constraints (budget, device, location).</p>
            </div>

            <div className="flex flex-col items-center text-center">
                <div className="w-24 h-24 bg-orange-900/20 border-4 border-orange-600 rounded-full flex items-center justify-center text-3xl font-black text-orange-500 mb-6 relative z-10 shadow-[0_0_30px_rgba(234,88,12,0.3)]">2</div>
                <h3 className="text-xl font-bold text-white mb-2">Forge Your Roadmap</h3>
                <p className="text-sm text-slate-400 max-w-xs">AI generates a tailored 180-day plan with weekly tasks, projects, and learning resources.</p>
            </div>

            <div className="flex flex-col items-center text-center">
                <div className="w-24 h-24 bg-slate-900 border-4 border-slate-800 rounded-full flex items-center justify-center text-3xl font-black text-slate-500 mb-6 relative z-10">3</div>
                <h3 className="text-xl font-bold text-white mb-2">Grow & Execute</h3>
                <p className="text-sm text-slate-400 max-w-xs">Use the Opportunity Scanner, CV Forge, and Mentorship to land roles and prove value.</p>
            </div>
         </div>
      </section>

      {/* 4. SOCIAL PROOF & TRUST */}
      <section className="px-6 py-16 bg-slate-900 border-y border-slate-800 text-center">
         <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-8">Trusted Infrastructure</p>
         <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-70">
             <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-slate-700 rounded-full"></div>
                <span className="font-bold text-slate-300">Built with Gemini</span>
             </div>
             <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-slate-700 rounded-full"></div>
                <span className="font-bold text-slate-300">Youth-First Design</span>
             </div>
             <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-slate-700 rounded-full"></div>
                <span className="font-bold text-slate-300">Verified Mentors</span>
             </div>
         </div>
      </section>

      {/* 5. FUTURE READY */}
      <section className="px-6 py-20 text-center">
         <div className="max-w-3xl mx-auto bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-8 md:p-12 rounded-3xl relative overflow-hidden">
             <div className="absolute -top-24 -right-24 w-64 h-64 bg-orange-600/10 rounded-full blur-3xl"></div>
             
             <h2 className="text-2xl md:text-3xl font-black text-white mb-4 relative z-10">"ForgeAI is not a one-time tool — it’s a career journey you return to."</h2>
             <p className="text-slate-400 relative z-10">
                Update your skills, recalibrate your roadmap, and unlock new opportunities as you grow.
             </p>
         </div>
      </section>

      {/* 6. FINAL CTA */}
      <section className="px-6 pb-32 text-center">
          <h2 className="text-4xl font-black text-white mb-8 tracking-tight">Start forging your future today.</h2>
          <button 
            onClick={onStart}
            className="bg-white text-slate-950 hover:bg-slate-200 font-black py-4 px-12 rounded-full text-lg transition-all shadow-[0_0_40px_rgba(255,255,255,0.1)] transform hover:-translate-y-1"
          >
            INITIALIZE SEQUENCE
          </button>
      </section>

      <footer className="border-t border-slate-900 py-8 text-center">
          <p className="text-slate-600 text-xs font-mono">FORGEAI © 2026 | Execution Protocol v1.3</p>
      </footer>
    </div>
  );
};

export default Welcome;
