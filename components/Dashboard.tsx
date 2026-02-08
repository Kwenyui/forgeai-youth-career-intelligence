
import React, { useState, useEffect } from 'react';
import { CareerPlan, UserContext, RoadmapPhase, OpportunityAnalysis, CVAnalysis, UserFeedback, SavedRoadmap, GamificationProfile, Challenge } from '../types';
import { analyzeOpportunity, optimizeCV } from '../services/geminiService';
import { authService } from '../services/authService';
import MiniChallengeQuiz from './MiniChallengeQuiz';

interface DashboardProps {
  currentUser: string;
  plan: CareerPlan;
  context: UserContext;
  savedRoadmaps: SavedRoadmap[]; // History
  onSwitchPlan: (id: string) => void;
  // Persisted Props
  cvAnalysis: CVAnalysis | null;
  setCvAnalysis: (data: CVAnalysis | null) => void;
  oppAnalysis: OpportunityAnalysis | null;
  setOppAnalysis: (data: OpportunityAnalysis | null) => void;
  completedArtifacts: string[];
  setCompletedArtifacts: (data: string[]) => void;
  feedback: UserFeedback | null;
  setFeedback: (data: UserFeedback) => void;
  triggerFeedback: (category: string) => void;
  onOpenMentors: () => void;
  onReset: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  currentUser,
  plan, 
  context,
  savedRoadmaps,
  onSwitchPlan,
  cvAnalysis,
  setCvAnalysis,
  oppAnalysis,
  setOppAnalysis,
  completedArtifacts,
  setCompletedArtifacts,
  feedback,
  setFeedback,
  triggerFeedback,
  onOpenMentors,
  onReset
}) => {
  const [activePhase, setActivePhase] = useState<'30' | '90' | '180'>('30');
  const [focusMode, setFocusMode] = useState(false); 
  const [isRoadmapListOpen, setIsRoadmapListOpen] = useState(false); 
  
  // Phase 6 State
  const [oppInputMode, setOppInputMode] = useState<'paste' | 'manual'>('paste');
  const [oppText, setOppText] = useState('');
  const [manualOppForm, setManualOppForm] = useState({
    type: '',
    eligibility: '',
    deadline: '',
    location: ''
  });
  const [loadingOpp, setLoadingOpp] = useState(false);

  // Phase 7 State
  const [cvInputMethod, setCvInputMethod] = useState<'paste' | 'upload'>('paste');
  const [cvText, setCvText] = useState('');
  const [cvFile, setCvFile] = useState<{ name: string; type: string; data: string } | null>(null);
  const [loadingCV, setLoadingCV] = useState(false);

  // Module D State
  const [feedbackForm, setFeedbackForm] = useState({
    helpful: '',
    confusing: '',
    confidence: '',
    pace: ''
  });
  const [calibrationMessage, setCalibrationMessage] = useState('');
  
  // Gamification State
  const [gameProfile, setGameProfile] = useState<GamificationProfile | null>(null);
  const [activeChallenges, setActiveChallenges] = useState<Challenge[]>([]);
  const [isQuizOpen, setIsQuizOpen] = useState(false);

  useEffect(() => {
     // Initial load
     refreshGamification();
     // Setup listener for toasts (which imply state change)
     const handleToast = () => refreshGamification();
     window.addEventListener('forge-toast', handleToast);
     return () => window.removeEventListener('forge-toast', handleToast);
  }, [currentUser]);

  const refreshGamification = () => {
      setGameProfile(authService.getGamificationProfile(currentUser));
      // Filter out completed challenges and the special quiz challenge from the standard "quick challenge" list
      setActiveChallenges(authService.getChallenges(currentUser).filter(c => !c.isCompleted && c.id !== 'quiz_skills_1').slice(0, 2));
  };

  const isQuizCompleted = gameProfile?.completedChallenges.includes('quiz_skills_1');

  const getActivePhaseData = (): RoadmapPhase => {
    switch (activePhase) {
      case '30': return plan.roadmap.thirtyDay;
      case '90': return plan.roadmap.ninetyDay;
      case '180': return plan.roadmap.sixMonth;
      default: return plan.roadmap.thirtyDay;
    }
  };

  const handleOppAnalysis = async () => {
    let finalInput = '';

    if (oppInputMode === 'paste') {
      if (!oppText.trim()) return;
      finalInput = oppText;
    } else {
      if (!manualOppForm.type.trim() || !manualOppForm.eligibility.trim()) return;
      finalInput = `
        MANUAL OPPORTUNITY ENTRY:
        Type: ${manualOppForm.type}
        Location/Target: ${manualOppForm.location}
        Deadline: ${manualOppForm.deadline}
        Eligibility/Requirements: ${manualOppForm.eligibility}
      `;
    }

    setLoadingOpp(true);
    try {
      const res = await analyzeOpportunity(context, plan, finalInput);
      setOppAnalysis(res);
      
      // Award XP
      authService.awardXP(currentUser, 5, 'Analyzed Opportunity');
      authService.unlockBadge(currentUser, 'b_scout');

    } catch (e) {
      console.error(e);
    }
    setLoadingOpp(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64String = (event.target?.result as string).split(',')[1];
        setCvFile({
            name: file.name,
            type: file.type,
            data: base64String
        });
        setCvText(''); 
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCVOptimize = async () => {
    if (!cvText.trim() && !cvFile) return;
    setLoadingCV(true);
    try {
      const input = (cvInputMethod === 'upload' && cvFile) 
        ? { mimeType: cvFile.type, data: cvFile.data }
        : cvText;
        
      const res = await optimizeCV(context, plan, input);
      setCvAnalysis(res);
      
      // Award XP
      authService.awardXP(currentUser, 5, 'Optimized CV');
      authService.unlockBadge(currentUser, 'b_optimizer');

    } catch (e) {
      console.error(e);
    }
    setLoadingCV(false);
  };

  const toggleArtifact = (name: string) => {
    const isNowComplete = !completedArtifacts.includes(name);
    
    if (isNowComplete) {
      setCompletedArtifacts([...completedArtifacts, name]);
      // Small XP for progress
      authService.awardXP(currentUser, 1, `Completed task: ${name.substring(0, 15)}...`);
      
      // Check for badge
      if (completedArtifacts.length + 1 >= 5) {
          authService.unlockBadge(currentUser, 'b_executor');
      }
    } else {
      setCompletedArtifacts(completedArtifacts.filter(a => a !== name));
    }
  };

  const handleCalibration = () => {
    setFeedback({
      ...feedbackForm,
      timestamp: Date.now()
    });
    
    // XP Award handled by global rating, but we can award small XP here too for internal calibration
    authService.awardXP(currentUser, 2, 'Protocol Calibration');
    
    let message = "Calibration Complete. Maintaining current velocity.";
    let enableFocus = false;

    if (feedbackForm.pace === 'Too Fast' || feedbackForm.confusing === 'Unrealistic' || feedbackForm.confusing === 'Too Technical') {
      enableFocus = true;
      message = "Calibration Complete. Protocol adjusted: Enabling FOCUS MODE to reduce cognitive load and prioritize immediate execution.";
    } else if (feedbackForm.confidence === 'Less Confident') {
       enableFocus = true;
       message = "Calibration Complete. Confidence drop detected. Enabling FOCUS MODE to isolate small wins.";
    } else if (feedbackForm.pace === 'Too Slow') {
      message = "Calibration Complete. System notes capacity for higher velocity. Proceed to next milestones immediately.";
    }

    setFocusMode(enableFocus);
    setCalibrationMessage(message);
    
    if (enableFocus) {
      setActivePhase('30');
    }
  };
  
  const handleQuickChallenge = (id: string, option: string, correct?: string) => {
      if (option === correct) {
          authService.completeChallenge(currentUser, id);
          refreshGamification();
      } else {
          alert('Incorrect. Try again.');
      }
  };

  const isFeedbackComplete = feedbackForm.helpful && feedbackForm.confusing && feedbackForm.confidence && feedbackForm.pace;
  const currentPhase = getActivePhaseData();

  // Snapshot Metrics
  const xpLevel = gameProfile?.level || 1;
  const levelTitle = xpLevel === 1 ? 'Novice' : xpLevel === 2 ? 'Builder' : xpLevel === 3 ? 'Explorer' : 'Pioneer';

  return (
    <div className="relative">
      
      {/* MINI QUIZ MODAL */}
      {isQuizOpen && (
          <MiniChallengeQuiz 
            currentUser={currentUser} 
            onClose={() => setIsQuizOpen(false)} 
            onComplete={() => {
                refreshGamification();
                setIsQuizOpen(false); // Close modal on complete
            }}
          />
      )}

      {/* ROADMAP DRAWER (Managed) */}
      <div className={`fixed inset-y-0 left-0 md:left-72 w-80 bg-slate-950 border-r border-slate-800 z-50 transform transition-transform duration-300 ease-in-out shadow-2xl overflow-y-auto ${isRoadmapListOpen ? 'translate-x-0' : '-translate-x-full'}`}>
         <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-black text-white uppercase tracking-tight">My Forged Paths</h3>
                <button onClick={() => setIsRoadmapListOpen(false)} className="text-slate-500 hover:text-white">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>
            
            {/* CREATE NEW OPTION */}
            <button 
                onClick={() => {
                    setIsRoadmapListOpen(false);
                    onReset();
                }}
                className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all mb-6 shadow-lg shadow-orange-900/20 group"
            >
                <div className="bg-white/20 rounded-full p-1 group-hover:scale-110 transition-transform">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
                </div>
                CREATE NEW ROADMAP
            </button>

            <div className="space-y-3">
               <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">History ({savedRoadmaps.length})</h4>
               {savedRoadmaps.map((map) => (
                   <div 
                      key={map.id} 
                      onClick={() => {
                          onSwitchPlan(map.id);
                          setIsRoadmapListOpen(false);
                      }}
                      className={`p-4 rounded-xl border cursor-pointer transition-all group ${
                          map.isSelected 
                          ? 'bg-slate-900 border-orange-500 shadow-md shadow-orange-900/10' 
                          : 'bg-slate-900/50 border-slate-800 hover:border-slate-600 hover:bg-slate-900'
                      }`}
                   >
                       <div className="flex justify-between items-start mb-2">
                           <span className="text-[10px] text-slate-500 font-mono">{new Date(map.createdAt).toLocaleDateString()}</span>
                           {map.isSelected && <span className="text-[10px] bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded font-bold uppercase border border-orange-500/20">Active</span>}
                       </div>
                       <h4 className={`font-bold text-sm mb-1 ${map.isSelected ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>{map.title}</h4>
                       <p className="text-[10px] text-slate-500 line-clamp-2">{map.context.shortTermGoal}</p>
                   </div>
               ))}
            </div>
         </div>
      </div>

    <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-8 animate-in fade-in duration-700 pb-20">
      
      {/* HEADER ACTIONS */}
      <div className="flex justify-between items-center mb-4">
          <button 
              onClick={() => setIsRoadmapListOpen(true)}
              className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-2 rounded-lg border border-slate-700 transition-colors flex items-center gap-2 shadow-lg hover:shadow-orange-900/10"
            >
              <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
              MY ROADMAPS
          </button>
          
          <button 
             onClick={onOpenMentors}
             className="bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-all"
          >
             <span>🧑‍🏫</span>
             Find a Human Mentor
          </button>
      </div>

      {/* JOURNEY SNAPSHOT (New) */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
         <div className="flex items-center gap-2 mb-4">
            <h2 className="text-xl font-black text-white uppercase tracking-tight">Journey Snapshot</h2>
            <div className="h-px bg-slate-800 flex-1"></div>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest hidden md:block">Your career journey evolves every time you forge.</p>
         </div>

         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 flex flex-col justify-between hover:border-orange-500/30 transition-colors">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Roadmaps Forged</span>
                <div className="text-3xl font-black text-white mt-2">{savedRoadmaps.length}</div>
            </div>
            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 flex flex-col justify-between hover:border-orange-500/30 transition-colors">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Skills Identified</span>
                <div className="text-3xl font-black text-white mt-2">{context.skills.length}</div>
            </div>
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-col justify-between hover:border-orange-500/30 transition-colors relative overflow-hidden">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest relative z-10">Opportunities Matched</span>
                <div className="text-3xl font-black text-white mt-2 relative z-10">{savedRoadmaps.length}</div>
                <div className="absolute -bottom-4 -right-4 text-slate-800/50 text-6xl">🎯</div>
            </div>
            <div className="bg-gradient-to-br from-orange-900/40 to-slate-900 p-4 rounded-xl border border-orange-500/20 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-20">
                     <svg className="w-12 h-12 text-orange-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                </div>
                <span className="text-[10px] font-bold text-orange-400 uppercase tracking-widest relative z-10">Current XP Level</span>
                <div className="mt-2 relative z-10">
                    <div className="text-2xl font-black text-white">{levelTitle}</div>
                    <div className="text-[10px] text-slate-400 font-mono">Lvl {xpLevel}</div>
                </div>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* MODULE B: NEXT BEST ACTION (High Priority) */}
        <div className="lg:col-span-2 bg-gradient-to-r from-orange-600 to-orange-800 rounded-2xl p-1 shadow-2xl">
            <div className="bg-slate-950 rounded-xl p-6 md:p-8 relative overflow-hidden h-full flex flex-col justify-center">
            <div className="absolute top-0 right-0 p-3 opacity-20">
                <div className="text-[120px] leading-none font-black text-orange-500 -mt-8 -mr-8">!</div>
            </div>
            <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                    <span className="bg-orange-600 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest animate-pulse">Next Best Action</span>
                    <span className="text-slate-400 text-xs font-mono">Due in {plan.nextBestAction.deadlineDays} Days</span>
                </div>
                
                <h2 className="text-2xl md:text-3xl font-black text-white mb-2 tracking-tight">{plan.nextBestAction.actionTitle}</h2>
                <p className="text-slate-300 text-lg mb-6 max-w-2xl">{plan.nextBestAction.description}</p>
                
                <div className="flex items-center gap-4">
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Effort: <span className="text-white">{plan.nextBestAction.effortLevel}</span></div>
                    <button 
                        onClick={() => {
                            authService.awardXP(currentUser, 20, 'Completed Next Best Action');
                        }}
                        className="bg-white text-orange-900 font-bold text-sm px-6 py-2 rounded-full hover:bg-slate-200 transition-colors shadow-lg cursor-pointer"
                    >
                    MARK COMPLETE
                    </button>
                </div>
            </div>
            </div>
        </div>
        
        {/* GAMIFICATION WIDGET */}
        {gameProfile && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
                <div>
                   <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-2">
                       <h3 className="font-bold text-white uppercase tracking-wider text-xs">Mission Status</h3>
                       <span className="text-orange-500 font-black text-xl">Lvl {gameProfile.level}</span>
                   </div>
                   
                   <div className="flex justify-between text-[10px] text-slate-500 uppercase font-bold mb-1">
                      <span>Progress</span>
                      <span>{gameProfile.xp % 100} / 100 XP</span>
                   </div>
                   <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden mb-6">
                        <div 
                            className="h-full bg-orange-600 rounded-full transition-all duration-700" 
                            style={{ width: `${Math.min((gameProfile.xp % 100), 100)}%` }}
                        ></div>
                   </div>

                   {/* ACTIVE MINI CHALLENGE (NEW DESIGN) */}
                   <div className="mb-6">
                        <h4 className="font-bold text-white text-xs mb-3 uppercase flex items-center gap-2">
                            Mini-Challenges 🎯
                        </h4>
                       {!isQuizCompleted ? (
                           <div 
                                onClick={() => setIsQuizOpen(true)}
                                className="group relative bg-gradient-to-br from-indigo-900 to-slate-900 p-1 rounded-xl cursor-pointer hover:shadow-lg hover:shadow-indigo-900/20 transition-all duration-300"
                            >
                                <div className="absolute inset-0 bg-indigo-500/20 blur-xl opacity-0 group-hover:opacity-50 transition-opacity"></div>
                                <div className="bg-slate-950/80 backdrop-blur-sm p-4 rounded-lg relative z-10 border border-indigo-500/30 group-hover:border-indigo-400">
                                   <div className="flex justify-between items-start mb-2">
                                       <span className="bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">Quiz #1</span>
                                       <div className="flex items-center gap-1 text-yellow-400 font-bold text-xs">
                                           <span>⚡ +10 XP</span>
                                       </div>
                                   </div>
                                   <h4 className="font-bold text-white text-sm mb-1 group-hover:text-indigo-300 transition-colors">Career Skills Quick Quiz</h4>
                                   <div className="flex items-center gap-3 text-[10px] text-slate-400">
                                        <span className="flex items-center gap-1">
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                            2 Mins
                                        </span>
                                        <span>•</span>
                                        <span>5 Questions</span>
                                   </div>
                                   
                                   <div className="mt-3 flex items-center text-xs font-bold text-indigo-400 group-hover:translate-x-1 transition-transform">
                                       Start Challenge <span className="ml-1">&rarr;</span>
                                   </div>
                               </div>
                           </div>
                       ) : (
                           <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 opacity-70 flex items-center gap-4">
                               <div className="w-10 h-10 bg-green-900/20 rounded-full flex items-center justify-center text-green-500 border border-green-500/20">
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                               </div>
                               <div>
                                   <div className="text-sm font-bold text-slate-300">Quiz Completed</div>
                                   <div className="text-[10px] text-slate-500">Come back next week for more.</div>
                               </div>
                           </div>
                       )}
                   </div>

                   <h4 className="font-bold text-slate-400 text-xs mb-2 uppercase">Quick Challenge</h4>
                   {activeChallenges.length > 0 ? (
                       <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                           <p className="text-xs text-slate-300 mb-3 font-medium">{activeChallenges[0].title}</p>
                           {activeChallenges[0].type === 'quiz' ? (
                               <div className="grid grid-cols-2 gap-2">
                                   {activeChallenges[0].options?.map(opt => (
                                       <button 
                                         key={opt}
                                         onClick={() => handleQuickChallenge(activeChallenges[0].id, opt, activeChallenges[0].correctAnswer)}
                                         className="bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-300 py-1.5 rounded border border-slate-700 transition-colors"
                                       >
                                           {opt}
                                       </button>
                                   ))}
                               </div>
                           ) : (
                               <button className="w-full bg-slate-800 text-[10px] text-slate-400 py-1.5 rounded border border-slate-700 opacity-50 cursor-not-allowed">Action Required</button>
                           )}
                       </div>
                   ) : (
                       <p className="text-xs text-green-500 italic">All daily challenges complete!</p>
                   )}
                </div>
                <div className="pt-4 mt-2 border-t border-slate-800">
                    <p className="text-[10px] text-slate-500 text-center">Earn badges to boost rank.</p>
                </div>
            </div>
        )}
      </div>

      {/* PHASE 2 & 6: Strategic Overview */}
      {!focusMode && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
               <span className="text-9xl font-black text-white">02</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 mb-4 relative z-10">
              <span className="bg-orange-600 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest text-white">Primary Direction</span>
              <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest ${plan.primaryDirection.demandLevel === 'High' ? 'bg-green-600/20 text-green-500' : 'bg-yellow-600/20 text-yellow-500'}`}>
                Market: {plan.primaryDirection.demandLevel}
              </span>
              <span className="text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest bg-slate-800 text-slate-400">
                 Fit: {plan.opportunityFit.industryViability}
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-black mb-4 tracking-tight text-white relative z-10">{plan.primaryDirection.title}</h2>
            <p className="text-slate-300 leading-relaxed mb-6 border-l-2 border-orange-600 pl-4 relative z-10">
              {plan.primaryDirection.rationale}
            </p>
            
            <div className="mb-6 relative z-10">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Target Skills Acquisition</h4>
              <div className="flex flex-wrap gap-2">
                {plan.targetSkills.map((skill, idx) => (
                  <span key={idx} className="bg-slate-800 text-orange-400 text-xs px-2 py-1 rounded border border-slate-700">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
               <div className="bg-slate-950/50 p-4 rounded-lg border border-slate-800/50">
                 <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Competitive Edge</h4>
                 <p className="text-sm text-slate-200">{plan.opportunityFit.keyCompetitiveness}</p>
               </div>
               <div className="bg-slate-950/50 p-4 rounded-lg border border-slate-800/50">
                 <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Fallback Vector</h4>
                 <p className="text-sm text-slate-200">
                   <span className="text-orange-500 font-bold mr-1">{plan.fallbackOption.title}:</span>
                   {plan.fallbackOption.rationale}
                 </p>
               </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-900 to-slate-900 border border-slate-800 p-1 rounded-2xl shadow-xl flex flex-col">
              <div className="bg-slate-950 p-6 rounded-t-xl border-b border-slate-800">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Target Context</h3>
                  <div className="text-2xl font-black text-white">{context.fullName}</div>
                  <div className="text-orange-500 text-xs font-mono">{context.location}</div>
              </div>
              <div className="p-6 space-y-4 flex-1">
                  <div>
                     <div className="text-[10px] uppercase font-bold text-slate-500 mb-1">Financial Constraint</div>
                     <div className="text-lg font-bold text-white">{context.budget}</div>
                  </div>
                  <div>
                     <div className="text-[10px] uppercase font-bold text-slate-500 mb-1">Time Bandwidth</div>
                     <div className="text-lg font-bold text-white">{context.timeAvailability}</div>
                  </div>
                   <div>
                     <div className="text-[10px] uppercase font-bold text-slate-500 mb-1">North Star</div>
                     <div className="text-sm font-medium text-slate-300 line-clamp-3">{context.longTermGoal}</div>
                  </div>
              </div>
          </div>
        </div>
      )}

      {/* PHASE 2 (Detailed): Roadmap */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-800 pb-4 gap-4">
          <div>
            <h3 className="text-2xl font-black tracking-tight flex items-center gap-2">
                PHASE 2: EXECUTION MAP
            </h3>
            <p className="text-slate-500 text-sm">Step-by-step tactical implementation.</p>
          </div>
          <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800 self-start md:self-auto">
            {/* Focus Mode limits tabs */}
            {(focusMode ? ['30'] as const : ['30', '90', '180'] as const).map(p => (
              <button
                key={p}
                onClick={() => setActivePhase(p)}
                className={`px-4 md:px-6 py-2 rounded-md font-bold text-xs md:text-sm transition-all ${activePhase === p ? 'bg-orange-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
              >
                {p} DAYS
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {currentPhase.weeklyMilestones.map((week) => (
            <div 
                key={week.weekNumber} 
                onClick={() => toggleArtifact(week.taskTitle)}
                className={`bg-slate-900 border p-6 rounded-xl transition-all group relative overflow-hidden flex flex-col cursor-pointer ${
                    completedArtifacts.includes(week.taskTitle) ? 'border-green-500/50 bg-green-900/10' : 'border-slate-800 hover:border-orange-500/50'
                }`}
            >
              <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                <span className="text-4xl font-black italic">{week.weekNumber}</span>
              </div>
              <div className="flex justify-between items-start mb-4">
                <span className="mono text-orange-500 font-bold text-sm tracking-widest">WEEK {week.weekNumber}</span>
                <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-400 font-bold">{week.estimatedHours} HRS</span>
              </div>
              <h4 className={`font-bold text-lg mb-2 transition-colors uppercase tracking-tight ${completedArtifacts.includes(week.taskTitle) ? 'text-green-400' : 'text-slate-100 group-hover:text-orange-400'}`}>
                  {week.taskTitle}
              </h4>
              <p className="text-xs text-slate-400 mb-6 leading-relaxed flex-1">
                {week.description}
              </p>
              <div className="mt-auto pt-4 border-t border-slate-800">
                <p className="text-[10px] font-bold text-slate-500 uppercase mb-1 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  Proof of Work
                </p>
                <p className="text-xs font-mono text-orange-300 font-bold">{week.deliverable}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

       {/* MODULE E: OPPORTUNITY ANALYZER */}
       {!focusMode && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mt-8">
             <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-blue-900/30 rounded flex items-center justify-center text-blue-500">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>
                <div>
                   <h3 className="text-lg font-black text-white uppercase tracking-tight">Opportunity Scouter</h3>
                   <p className="text-xs text-slate-500">Paste a job description or URL to check your eligibility.</p>
                </div>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* INPUT */}
                <div className="space-y-4">
                   <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 w-fit mb-2">
                       <button 
                           onClick={() => setOppInputMode('paste')} 
                           className={`px-3 py-1 text-xs font-bold rounded ${oppInputMode === 'paste' ? 'bg-slate-800 text-white' : 'text-slate-500'}`}
                       >
                           Paste Text
                       </button>
                       <button 
                           onClick={() => setOppInputMode('manual')} 
                           className={`px-3 py-1 text-xs font-bold rounded ${oppInputMode === 'manual' ? 'bg-slate-800 text-white' : 'text-slate-500'}`}
                       >
                           Manual Entry
                       </button>
                   </div>
                   
                   {oppInputMode === 'paste' ? (
                       <textarea
                          className="w-full h-40 bg-slate-950 border border-slate-700 rounded-xl p-4 text-sm text-slate-300 focus:border-blue-500 outline-none resize-none"
                          placeholder="Paste job description, requirements, or scholarship details here..."
                          value={oppText}
                          onChange={(e) => setOppText(e.target.value)}
                       />
                   ) : (
                       <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800">
                           <input 
                              placeholder="Role Type (e.g. Intern, Junior Dev)" 
                              className="w-full bg-slate-900 border border-slate-700 p-2 rounded text-sm text-white"
                              value={manualOppForm.type}
                              onChange={e => setManualOppForm({...manualOppForm, type: e.target.value})}
                           />
                           <input 
                              placeholder="Location" 
                              className="w-full bg-slate-900 border border-slate-700 p-2 rounded text-sm text-white"
                              value={manualOppForm.location}
                              onChange={e => setManualOppForm({...manualOppForm, location: e.target.value})}
                           />
                           <textarea 
                              placeholder="Key Requirements / Eligibility" 
                              className="w-full bg-slate-900 border border-slate-700 p-2 rounded text-sm text-white h-20 resize-none"
                              value={manualOppForm.eligibility}
                              onChange={e => setManualOppForm({...manualOppForm, eligibility: e.target.value})}
                           />
                       </div>
                   )}
                   
                   <button
                      onClick={handleOppAnalysis}
                      disabled={loadingOpp || (oppInputMode === 'paste' ? !oppText.trim() : !manualOppForm.type)}
                      className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-lg text-sm w-full transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                   >
                      {loadingOpp ? (
                         <>
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                            Analyzing eligibility...
                         </>
                      ) : (
                         'CHECK ELIGIBILITY'
                      )}
                   </button>
                </div>

                {/* OUTPUT */}
                <div className="bg-slate-950 rounded-xl border border-slate-800 p-6 flex flex-col justify-center min-h-[240px]">
                   {!oppAnalysis && !loadingOpp && (
                      <div className="text-center text-slate-600">
                         <p className="text-sm">Awaiting input data.</p>
                      </div>
                   )}

                   {loadingOpp && (
                      <div className="text-center space-y-3">
                         <div className="w-12 h-12 border-4 border-blue-900 border-t-blue-500 rounded-full animate-spin mx-auto"></div>
                         <p className="text-blue-400 text-xs font-mono animate-pulse">Analyzing eligibility...</p>
                      </div>
                   )}

                   {oppAnalysis && !loadingOpp && (
                      <div className="animate-in fade-in slide-in-from-bottom-2">
                         <div className="flex items-center gap-3 mb-4">
                            <span className={`px-3 py-1 rounded text-xs font-black uppercase tracking-wider ${
                                oppAnalysis.classification === 'APPLY NOW' ? 'bg-green-500 text-white' :
                                oppAnalysis.classification === 'PREPARE THEN APPLY' ? 'bg-yellow-500 text-black' :
                                'bg-red-500 text-white'
                            }`}>
                               {oppAnalysis.classification === 'APPLY NOW' ? 'Eligible' :
                                oppAnalysis.classification === 'PREPARE THEN APPLY' ? 'Partially Eligible' :
                                'Not Eligible'}
                            </span>
                         </div>
                         
                         <h4 className="text-white font-bold text-sm mb-2">Analysis</h4>
                         <p className="text-slate-300 text-sm leading-relaxed mb-4">
                            {oppAnalysis.reasoning}
                         </p>

                         {(oppAnalysis.gapAnalysis.length > 0 || oppAnalysis.missingInfo) && (
                            <div className="bg-slate-900 p-3 rounded border border-slate-800">
                               <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                                  {oppAnalysis.classification === 'APPLY NOW' ? 'Success Factors' : 'Critical Gaps'}
                               </h5>
                               <ul className="space-y-1">
                                  {oppAnalysis.gapAnalysis.map((gap, i) => (
                                     <li key={i} className="text-xs text-slate-400 flex items-start gap-2">
                                        <span className="text-red-500 mt-0.5">&bull;</span> {gap}
                                     </li>
                                  ))}
                                  {oppAnalysis.missingInfo?.map((info, i) => (
                                     <li key={`m-${i}`} className="text-xs text-yellow-500 flex items-start gap-2">
                                        <span className="mt-0.5">?</span> {info}
                                     </li>
                                  ))}
                                </ul>
                            </div>
                         )}
                      </div>
                   )}
                </div>
             </div>
          </div>
       )}

       {/* MODULE D: DEEP CALIBRATION */}
       {!focusMode && !feedback && (
         <div className="mt-12 bg-slate-900 border border-slate-800 p-8 rounded-2xl">
            <h3 className="text-xl font-black text-white mb-2 uppercase tracking-tight">System Calibration</h3>
            <p className="text-slate-500 text-sm mb-6">Help the Forge adapt to your psychological state.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2">Helpfulness</label>
                  <select 
                    className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-sm text-slate-300"
                    onChange={e => setFeedbackForm({...feedbackForm, helpful: e.target.value})}
                  >
                    <option value="">Select...</option>
                    <option value="High">Game Changing</option>
                    <option value="Moderate">Useful</option>
                    <option value="Low">Generic</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2">Clarity</label>
                  <select 
                    className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-sm text-slate-300"
                    onChange={e => setFeedbackForm({...feedbackForm, confusing: e.target.value})}
                  >
                    <option value="">Select...</option>
                    <option value="Clear">Crystal Clear</option>
                    <option value="Too Technical">Too Technical</option>
                    <option value="Unrealistic">Unrealistic</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2">Confidence</label>
                  <select 
                    className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-sm text-slate-300"
                    onChange={e => setFeedbackForm({...feedbackForm, confidence: e.target.value})}
                  >
                    <option value="">Select...</option>
                    <option value="More Confident">Rising</option>
                    <option value="Same">Stable</option>
                    <option value="Less Confident">Falling</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-2">Pace</label>
                  <select 
                    className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-sm text-slate-300"
                    onChange={e => setFeedbackForm({...feedbackForm, pace: e.target.value})}
                  >
                    <option value="">Select...</option>
                    <option value="Too Fast">Too Fast</option>
                    <option value="Good">Optimal</option>
                    <option value="Too Slow">Too Slow</option>
                  </select>
                </div>
            </div>
            
            <button 
              onClick={handleCalibration}
              disabled={!isFeedbackComplete}
              className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50"
            >
              RE-CALIBRATE PROTOCOL
            </button>
         </div>
       )}
       
       {calibrationMessage && (
         <div className="mt-8 bg-green-900/20 border border-green-500/30 p-4 rounded-xl text-center animate-in fade-in">
            <p className="text-green-400 font-mono text-sm">{calibrationMessage}</p>
         </div>
       )}
    </div>
    </div>
  );
};
