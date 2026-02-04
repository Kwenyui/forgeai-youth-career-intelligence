
import React, { useState, useEffect, useRef } from 'react';
import { authService, ADMIN_USER } from '../services/authService';

interface AboutProps {
  onBack: () => void;
  currentUser: string | null;
}

const About: React.FC<AboutProps> = ({ onBack, currentUser }) => {
  const [authorPhoto, setAuthorPhoto] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const isAdmin = currentUser === ADMIN_USER;

  useEffect(() => {
    // Load persisted photo on mount
    const savedPhoto = authService.getAuthorPhoto();
    if (savedPhoto) {
      setAuthorPhoto(savedPhoto);
    }
  }, []);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      
      reader.onload = (evt) => {
        const result = evt.target?.result as string;
        setAuthorPhoto(result);
        authService.saveAuthorPhoto(result);
      };
      
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 animate-in fade-in duration-500">
      <button 
        onClick={onBack}
        className="mb-8 flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-sm font-bold uppercase tracking-widest"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        Return
      </button>

      {/* Header */}
      <div className="mb-12 border-b border-slate-800 pb-8">
        <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight text-white">
          ABOUT <span className="text-orange-500">FORGEAI</span>
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl leading-relaxed">
          The autonomous career engine designed to replace generic advice with tactical execution protocols.
        </p>
      </div>

      {/* What is FORGEAI */}
      <div className="mb-16">
        <h3 className="text-2xl font-black text-white mb-6 uppercase tracking-tight">What is FORGEAI?</h3>
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl space-y-6">
            <p className="text-slate-300 leading-relaxed">
                FORGEAI is an autonomous mentorship system built for young people who have the drive but lack the roadmap. In a world saturated with generic "follow your passion" advice, FORGEAI provides something scarcer: <strong>strategy</strong>.
            </p>
            <p className="text-slate-300 leading-relaxed">
                It is specifically designed for youth in resource-constrained environments—students, graduates, and early-career seekers—who face the "experience paradox" (need experience to get a job, need a job to get experience) without access to expensive career counselors or elite networks.
            </p>
        </div>
      </div>

      {/* Vision & Mission */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-8 rounded-2xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <svg className="w-24 h-24 text-blue-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zm0 9l2.5-1.25L12 8.5l-2.5 1.25L12 11zm0 2.5l-5-2.5-5 2.5L12 22l10-8.5-5-2.5-5 2.5z"/></svg>
               </div>
               <h3 className="text-lg font-bold text-blue-400 mb-4 uppercase tracking-widest">Our Vision</h3>
               <p className="text-slate-300 leading-relaxed text-sm">
                   To build a world where career mobility is defined by a person's execution capacity, not their zip code, financial background, or lack of connections. We envision a future where every young person has access to elite-level strategic guidance.
               </p>
          </div>
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-8 rounded-2xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <svg className="w-24 h-24 text-orange-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/></svg>
               </div>
               <h3 className="text-lg font-bold text-orange-400 mb-4 uppercase tracking-widest">Our Mission</h3>
               <p className="text-slate-300 leading-relaxed text-sm">
                   To democratize career strategy by replacing "hope" with "proof of work." FORGEAI empowers youth to become career-ready by providing hyper-personalized, actionable roadmaps that bridge the gap between their current reality and market demands.
               </p>
          </div>
      </div>

      {/* Impact */}
      <div className="mb-16">
         <div className="bg-slate-900 border-l-4 border-purple-600 p-8 rounded-r-2xl">
             <h3 className="text-xl font-bold text-white mb-4 uppercase tracking-tight">Social & Economic Impact</h3>
             <p className="text-slate-300 leading-relaxed">
                 By focusing on "readiness" rather than just "placement," FORGEAI addresses the root cause of youth unemployment: the skills gap and the guidance gap. Our system helps users generate verifiable evidence of their capabilities, enabling them to bypass traditional gatekeepers and prove their value directly to the economy. This fosters self-reliance, economic agency, and sustainable career growth.
             </p>
         </div>
      </div>

      {/* About the Author */}
      <div className="mb-16">
        <h3 className="text-2xl font-black text-white mb-6 uppercase tracking-tight">About the Creator</h3>
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl flex flex-col md:flex-row gap-8 items-start">
             
             {/* Photo Section */}
             <div className="flex-shrink-0 flex flex-col items-center group relative">
                <div className="w-32 h-32 md:w-40 md:h-40 bg-slate-800 rounded-xl overflow-hidden border-2 border-slate-700 relative shadow-lg">
                    {authorPhoto ? (
                       <img 
                          src={authorPhoto} 
                          alt="Kwenyui Ndeih Joseph" 
                          className="w-full h-full object-cover" 
                       />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-950 text-4xl grayscale opacity-50">
                          👨‍💻
                      </div>
                    )}
                    
                    {/* Admin Upload Overlay */}
                    {isAdmin && (
                        <div 
                          onClick={() => fileInputRef.current?.click()}
                          className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-10"
                        >
                           <div className="text-center">
                              <svg className="w-6 h-6 text-orange-500 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                              <span className="text-[10px] font-bold text-white uppercase">Upload Photo</span>
                           </div>
                        </div>
                    )}
                </div>
                
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handlePhotoUpload}
                  className="hidden" 
                  accept="image/png, image/jpeg, image/jpg"
                />

                <p className="text-[10px] text-slate-500 font-mono mt-3 text-center uppercase tracking-wider">
                  Kwenyui Ndeih Joseph<br/>Creator of FORGEAI
                </p>
             </div>

             {/* Narrative Section */}
             <div>
                 <h4 className="text-xl font-bold text-white mb-1">Kwenyui Ndeih Joseph</h4>
                 <p className="text-xs text-orange-500 font-mono mb-6 uppercase tracking-wider">Computer Science Student & Youth Advocate | Cameroon</p>
                 
                 <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
                     <p>
                        Growing up in Cameroon, I experienced the "experience paradox" firsthand. I saw talented peers with immense potential stall in their careers—not for a lack of ability, but for a lack of direction. We didn't need generic motivation; we needed a roadmap. The gap between formal education and market demands felt like a chasm with no bridge.
                     </p>
                     <p>
                        Discovering computer science and technology was my turning point. I realized that the mentorship and strategic guidance usually reserved for the privileged could be democratized through code. I built FORGEAI not as a simple chatbot, but as a dedicated career engine—a tool to replace confusion with a concrete, execution-focused strategy.
                     </p>
                     <p>
                        This platform is a testament to resilience. It is designed for every young person who has been told to "wait their turn." FORGEAI provides the tools to prove your value now, ensuring that your geography or background never limits your potential.
                     </p>
                 </div>
             </div>
        </div>
      </div>

      {/* FAQ */}
      <div>
        <h2 className="text-2xl font-black text-white mb-8 tracking-tight uppercase">Frequently Asked Questions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors">
                <h4 className="font-bold text-slate-200 mb-2">Is my data private?</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                    Yes. FORGEAI follows a strict "Local-First" ethical protocol. Your profile and career roadmap are stored <strong>only on your device</strong> via Local Storage. We do not harvest, sell, or monetize your personal data.
                </p>
            </div>
             <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors">
                <h4 className="font-bold text-slate-200 mb-2">Does this guarantee a job?</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                    No. FORGEAI provides a high-probability <strong>execution strategy</strong>, not a job offer. We provide the map; you must walk the path. Success depends entirely on your discipline, output, and market conditions.
                </p>
            </div>
             <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors">
                <h4 className="font-bold text-slate-200 mb-2">Can the AI make mistakes?</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                    Yes. As an AI system, FORGEAI can occasionally "hallucinate" or reference outdated information. Always verify critical details like application deadlines, visa laws, or tuition costs with official sources.
                </p>
            </div>
             <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors">
                <h4 className="font-bold text-slate-200 mb-2">Why "Execution over Motivation"?</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                    Motivation is temporary; discipline is permanent. We focus on "Proof of Work"—tangible evidence of skills—because that is what employers value most in the modern economy, not just passion.
                </p>
            </div>
             <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors">
                <h4 className="font-bold text-slate-200 mb-2">How do I save my plan?</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                    Your progress is saved automatically to your browser. Note: Because we respect your privacy and don't use cloud databases, clearing your browser cache will delete your plan.
                </p>
            </div>
             <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors">
                <h4 className="font-bold text-slate-200 mb-2">Who is this built for?</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                    It is optimized for ambitious youth (18-25) in resource-constrained environments who need elite-level mentorship but cannot access expensive career counseling or exclusive networks.
                </p>
            </div>
        </div>
      </div>

      <div className="mt-16 pt-8 border-t border-slate-800 text-center text-slate-500 text-xs">
         <p>FORGEAI System v1.3.0 | <span className="text-orange-500">Forge Your Future</span></p>
      </div>
    </div>
  );
};

export default About;
