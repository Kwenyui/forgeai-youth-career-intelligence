
import React, { useState } from 'react';
import { CareerPlan, UserContext, RoadmapPhase, OpportunityAnalysis, CVAnalysis, UserFeedback } from '../types';
import { analyzeOpportunity, optimizeCV } from '../services/geminiService';

interface DashboardProps {
  plan: CareerPlan;
  context: UserContext;
  // Persisted Props
  cvAnalysis: CVAnalysis | null;
  setCvAnalysis: (data: CVAnalysis | null) => void;
  oppAnalysis: OpportunityAnalysis | null;
  setOppAnalysis: (data: OpportunityAnalysis | null) => void;
  completedArtifacts: string[];
  setCompletedArtifacts: (data: string[]) => void;
  feedback: UserFeedback | null;
  setFeedback: (data: UserFeedback) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  plan, 
  context,
  cvAnalysis,
  setCvAnalysis,
  oppAnalysis,
  setOppAnalysis,
  completedArtifacts,
  setCompletedArtifacts,
  feedback,
  setFeedback
}) => {
  const [activePhase, setActivePhase] = useState<'30' | '90' | '180'>('30');
  const [focusMode, setFocusMode] = useState(false); // Module D Adaptation
  
  // Phase 6 State (Module E Enhancement) - Local UI State
  const [oppInputMode, setOppInputMode] = useState<'paste' | 'manual'>('paste');
  const [oppText, setOppText] = useState('');
  const [manualOppForm, setManualOppForm] = useState({
    type: '',
    eligibility: '',
    deadline: '',
    location: ''
  });
  const [loadingOpp, setLoadingOpp] = useState(false);

  // Phase 7 State (Module F Enhancement) - Local UI State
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
      // Construct structured text from manual form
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
        // Clear text if file selected to avoid ambiguity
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
    } catch (e) {
      console.error(e);
    }
    setLoadingCV(false);
  };

  const toggleArtifact = (name: string) => {
    if (completedArtifacts.includes(name)) {
      setCompletedArtifacts(completedArtifacts.filter(a => a !== name));
    } else {
      setCompletedArtifacts([...completedArtifacts, name]);
    }
  };

  const handleCalibration = () => {
    // Save to Persistent App State
    setFeedback({
      ...feedbackForm,
      timestamp: Date.now()
    });
    
    // Logic: Use feedback to adjust future guidance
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
    
    // If focus mode enabled, default to 30 day view
    if (enableFocus) {
      setActivePhase('30');
    }
  };

  const isFeedbackComplete = feedbackForm.helpful && feedbackForm.confusing && feedbackForm.confidence && feedbackForm.pace;
  const isManualFormValid = manualOppForm.type && manualOppForm.eligibility;

  const currentPhase = getActivePhaseData();

  const completedCount = completedArtifacts.length;
  const totalArtifacts = plan.executionArtifacts.length;
  const progressPercentage = Math.round((completedCount / totalArtifacts) * 100);

  const evidenceArtifacts = plan.executionArtifacts.filter(a => a.type === 'Evidence');
  const learningArtifacts = plan.executionArtifacts.filter(a => a.type === 'Learning');

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-8 animate-in fade-in duration-700 pb-20">
      
      {/* MODULE B: NEXT BEST ACTION (High Priority) */}
      <div className="bg-gradient-to-r from-orange-600 to-orange-800 rounded-2xl p-1 shadow-2xl">
        <div className="bg-slate-950 rounded-xl p-6 md:p-8 relative overflow-hidden">
           <div className="absolute top-0 right-0 p-3 opacity-20">
              <div className="text-[120px] leading-none font-black text-orange-500 -mt-8 -mr-8">!</div>
           </div>
           <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                 <span className="bg-orange-600 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest animate-pulse">Next Best Action</span>
                 <span className="text-slate-400 text-xs font-mono">Due in {plan.nextBestAction.deadlineDays} Days</span>
              </div>
              
              <h2 className="text-3xl font-black text-white mb-2 tracking-tight">{plan.nextBestAction.actionTitle}</h2>
              <p className="text-slate-300 text-lg mb-6 max-w-2xl">{plan.nextBestAction.description}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-slate-900/50 p-4 rounded-lg border border-white/10 backdrop-blur-sm">
                    <h4 className="text-[10px] font-bold text-orange-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span> Why It Matters
                    </h4>
                    <p className="text-sm text-slate-200 leading-relaxed font-medium">{plan.nextBestAction.rationale}</p>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-lg border border-white/10 backdrop-blur-sm">
                    <h4 className="text-[10px] font-bold text-green-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span> Definition of Done
                    </h4>
                    <p className="text-sm text-slate-200 leading-relaxed font-medium">{plan.nextBestAction.definitionOfDone}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                 <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">Effort: <span className="text-white">{plan.nextBestAction.effortLevel}</span></div>
                 <button className="bg-white text-orange-900 font-bold text-sm px-6 py-2 rounded-full hover:bg-slate-200 transition-colors shadow-lg">
                   MARK COMPLETE
                 </button>
              </div>
           </div>
        </div>
      </div>

      {/* PHASE 2 & 6: Strategic Overview (Hidden in Focus Mode) */}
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

      {/* PHASE 3: Reality Check & Critique (Hidden in Focus Mode) */}
      {!focusMode && (
        <div className="bg-red-950/20 border border-red-900/30 rounded-2xl p-6 md:p-8">
          <div className="flex items-center gap-3 mb-6">
             <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white font-bold">!</div>
             <h3 className="text-xl font-black text-white tracking-tight uppercase">Phase 3: Reality Check</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-6">
                   <div>
                      <h4 className="text-xs font-bold text-red-500 uppercase tracking-widest mb-2">Mentor Critique</h4>
                      <p className="text-lg text-red-200/90 italic font-medium leading-relaxed">"{plan.realityCheck.critique}"</p>
                   </div>
                   <div className="bg-red-950/40 border-l-2 border-red-500 p-4">
                      <h4 className="text-[10px] font-bold text-red-400 uppercase tracking-widest mb-2">Likely Failure Point</h4>
                      <p className="text-sm text-red-100 font-bold">
                          {plan.realityCheck.likelyToFail}
                      </p>
                   </div>
              </div>
              <div className="bg-red-950/40 p-5 rounded-xl border border-red-900/30">
                  <h4 className="text-xs font-bold text-red-400 uppercase tracking-widest mb-3">Identified Risks</h4>
                  <ul className="space-y-2">
                      {plan.realityCheck.riskAnalysis.map((risk, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-red-200">
                              <span className="mt-1.5 w-1.5 h-1.5 bg-red-500 rounded-full flex-shrink-0"></span>
                              {risk}
                          </li>
                      ))}
                  </ul>
              </div>
          </div>
        </div>
      )}

      {/* MODULE G: WASTED TIME PREVENTION (New Section) */}
      {!focusMode && plan.wastedTimePrevention && (
        <div className="bg-amber-950/20 border border-amber-900/30 rounded-2xl p-6 md:p-8">
          <div className="flex items-center gap-3 mb-6">
             <div className="w-8 h-8 rounded-full bg-amber-600 flex items-center justify-center text-white font-bold">?</div>
             <div>
                <h3 className="text-xl font-black text-white tracking-tight uppercase">Module G: Wasted Time Protocol</h3>
                <p className="text-xs text-amber-500/80 font-mono uppercase tracking-wider">Efficiency guardrails active</p>
             </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plan.wastedTimePrevention.map((item, idx) => (
              <div key={idx} className="bg-slate-900/50 border border-slate-800 p-5 rounded-xl flex flex-col relative overflow-hidden group hover:border-amber-500/30 transition-all">
                 <div className="absolute top-0 right-0 p-3 opacity-10 font-black text-4xl text-amber-500 pointer-events-none">
                   0{idx + 1}
                 </div>
                 
                 <div className="mb-4">
                   <h4 className="text-[10px] font-bold text-red-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                     <span className="w-2 h-2 rounded-full bg-red-500"></span> Avoid This
                   </h4>
                   <p className="text-lg font-bold text-slate-200 line-through decoration-red-500/50 decoration-2">{item.actionToAvoid}</p>
                 </div>
                 
                 <div className="mb-4 flex-1">
                    <p className="text-xs text-slate-400 leading-relaxed italic border-l-2 border-slate-700 pl-3">
                      "{item.whyItIsWasteful}"
                    </p>
                 </div>

                 <div className="pt-4 border-t border-slate-800 mt-auto">
                    <h4 className="text-[10px] font-bold text-green-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-green-500"></span> Do This Instead
                    </h4>
                    <p className="text-sm font-bold text-white">{item.betterAlternative}</p>
                 </div>
              </div>
            ))}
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
            <div key={week.weekNumber} className="bg-slate-900 border border-slate-800 p-6 rounded-xl hover:border-orange-500/50 transition-all group relative overflow-hidden flex flex-col">
              <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                <span className="text-4xl font-black italic">{week.weekNumber}</span>
              </div>
              <div className="flex justify-between items-start mb-4">
                <span className="mono text-orange-500 font-bold text-sm tracking-widest">WEEK {week.weekNumber}</span>
                <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-400 font-bold">{week.estimatedHours} HRS</span>
              </div>
              <h4 className="font-bold text-lg mb-2 text-slate-100 group-hover:text-orange-400 transition-colors uppercase tracking-tight">{week.taskTitle}</h4>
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

      {/* MODULE C: PROOF OF WORK TRACKER */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
            <h3 className="text-xl font-black flex items-center gap-2 uppercase tracking-tight text-white">
              <span className="text-orange-500">PHASE 7:</span> Proof of Work Tracker
            </h3>
            <div className="w-full md:w-64">
               <div className="flex justify-between text-[10px] uppercase font-bold text-slate-500 mb-1">
                 <span>Progress</span>
                 <span>{progressPercentage}%</span>
               </div>
               <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                 <div className="bg-orange-600 h-full transition-all duration-500" style={{ width: `${progressPercentage}%` }}></div>
               </div>
            </div>
          </div>
          
          {/* EVIDENCE SECTION - High Priority */}
          <div className="mb-8">
            <h4 className="text-sm font-bold text-purple-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              High-Value Evidence (Show to Employers)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {evidenceArtifacts.map((art, i) => {
                  const isCompleted = completedArtifacts.includes(art.name);
                  return (
                    <div key={i} 
                        onClick={() => toggleArtifact(art.name)}
                        className={`cursor-pointer p-5 rounded-xl border transition-all relative overflow-hidden group ${
                          isCompleted ? 'bg-purple-900/10 border-purple-500/50' : 'bg-slate-950 border-slate-800 hover:border-purple-500/30'
                        }`}>
                        
                        <div className="flex items-start gap-3 mb-2">
                            <div className={`w-5 h-5 rounded mt-0.5 flex-shrink-0 flex items-center justify-center border transition-colors ${
                                isCompleted ? 'bg-purple-500 border-purple-500 text-white' : 'bg-slate-900 border-slate-700'
                            }`}>
                              {isCompleted && <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                            </div>
                            <div className="flex-1">
                               <h4 className={`font-bold transition-colors mb-1 ${isCompleted ? 'text-purple-200' : 'text-white'}`}>{art.name}</h4>
                               <p className={`text-xs ${isCompleted ? 'text-purple-200/60' : 'text-slate-400'}`}>{art.description}</p>
                            </div>
                        </div>

                        <div className="ml-8 mt-3 space-y-2">
                           <div className="flex flex-wrap gap-2">
                              {art.platform && (
                                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 flex items-center gap-1">
                                  <svg className="w-3 h-3 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                                  {art.platform}
                                </span>
                              )}
                              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                                {art.validationMethod}
                              </span>
                           </div>

                           {art.skillProved && (
                            <div className="text-[10px] text-slate-500 bg-slate-900/50 p-2 rounded border border-slate-800/50">
                                <span className="font-bold text-slate-400 uppercase mr-1">Proves Skill:</span>
                                <span className="text-slate-300">{art.skillProved}</span>
                            </div>
                           )}
                        </div>
                    </div>
                  );
              })}
            </div>
          </div>

          {/* LEARNING SECTION - Lower Priority */}
          <div>
            <h4 className="text-sm font-bold text-blue-400 uppercase tracking-widest mb-4 flex items-center gap-2">
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
               Supporting Knowledge
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {learningArtifacts.map((art, i) => {
                  const isCompleted = completedArtifacts.includes(art.name);
                  return (
                    <div key={i} 
                        onClick={() => toggleArtifact(art.name)}
                        className={`cursor-pointer p-4 rounded-xl border transition-all relative overflow-hidden flex items-start gap-3 ${
                          isCompleted ? 'bg-blue-900/10 border-blue-500/50' : 'bg-slate-950 border-slate-800 hover:border-blue-500/30'
                        }`}>
                        
                        <div className={`w-4 h-4 rounded mt-0.5 flex-shrink-0 flex items-center justify-center border transition-colors ${
                            isCompleted ? 'bg-blue-500 border-blue-500 text-white' : 'bg-slate-900 border-slate-700'
                        }`}>
                           {isCompleted && <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                        </div>
                        <div>
                           <h4 className={`text-sm font-bold transition-colors ${isCompleted ? 'text-blue-200' : 'text-slate-300'}`}>{art.name}</h4>
                           <p className="text-[10px] text-slate-500 mt-1">{art.description}</p>
                        </div>
                    </div>
                  );
              })}
            </div>
          </div>

      </div>

      {/* PHASE 5: Mentor Council (Hidden in Focus Mode) */}
      {!focusMode && (
         <div className="space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
             <h3 className="text-2xl font-black tracking-tight flex items-center gap-2">
                 PHASE 5: THE COUNCIL OF MENTORS
             </h3>
             <p className="text-slate-500 text-sm hidden md:block">Diverse perspectives to harden your plan.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plan.mentorGuidance.map((mentor, i) => (
                  <div key={i} className="bg-slate-900 border border-slate-800 p-6 rounded-xl relative hover:border-slate-600 transition-colors">
                      <div className="absolute top-0 right-0 bg-slate-800 text-[10px] font-bold px-3 py-1 rounded-bl-xl text-slate-400 uppercase tracking-widest">
                          {mentor.persona}
                      </div>
                      <div className="mt-4 mb-4">
                          <p className="text-sm text-slate-300 italic">"{mentor.reaction}"</p>
                      </div>
                      <div className="space-y-3 pt-4 border-t border-slate-800">
                          <div>
                              <span className="text-[10px] text-green-500 font-bold uppercase tracking-wider block mb-1">Improvement</span>
                              <p className="text-xs text-slate-400">{mentor.improvement}</p>
                          </div>
                          <div>
                              <span className="text-[10px] text-orange-500 font-bold uppercase tracking-wider block mb-1">Warning</span>
                              <p className="text-xs text-slate-400">{mentor.warning}</p>
                          </div>
                      </div>
                  </div>
              ))}
          </div>
        </div>
      )}

      {/* PHASE 4 & Resources */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         {/* Phase 4: Failure Sim */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 flex flex-col">
            <h3 className="text-xl font-black mb-6 flex items-center gap-2 uppercase tracking-tight text-white">
                <span className="text-red-500">PHASE 4:</span> Failure Simulation
            </h3>
            <div className="bg-slate-950 border border-slate-800 p-6 rounded-xl mb-4 flex-1">
                <div className="flex justify-between items-start mb-4">
                     <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Scenario: Month 3 Failure</h4>
                     <span className="text-[10px] bg-red-900/30 text-red-400 px-2 py-1 rounded font-bold uppercase">Critical</span>
                </div>
                <p className="text-lg font-bold text-white mb-2">{plan.failureSimulation.scenario}</p>
                <p className="text-sm text-slate-400 mb-4 italic">Root Cause: {plan.failureSimulation.rootCause}</p>
                
                <div className="w-full h-px bg-slate-800 my-4"></div>
                
                <h5 className="text-xs font-bold text-green-500 uppercase tracking-widest mb-2">Recovery Protocol</h5>
                <p className="text-sm text-slate-300 leading-relaxed">{plan.failureSimulation.adaptationStrategy}</p>
            </div>
        </div>

         {/* Resources */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-black flex items-center gap-2 uppercase tracking-tight text-white">
              Tactical Resources
            </h3>
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Budget: {context.budget}</span>
          </div>
          <div className="space-y-3">
            {plan.learningResources.map((res, i) => (
              <a 
                key={i} 
                href={res.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 bg-slate-950 rounded-lg border border-slate-800 hover:border-slate-600 transition-all group"
              >
                <div>
                  <h4 className="font-bold text-slate-200 text-sm group-hover:text-orange-400 transition-colors">{res.title}</h4>
                  <div className="flex gap-2 mt-1">
                    <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 rounded font-bold uppercase">{res.type}</span>
                  </div>
                </div>
                <span className="text-[10px] bg-orange-600/10 text-orange-400 px-2 py-1 rounded font-bold uppercase">{res.cost}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

       {/* ACTIVE FORGE TOOLS */}
       <div className="border-t-2 border-slate-800 pt-12 mt-12">
        <h2 className="text-3xl font-black text-center mb-8 uppercase tracking-tighter">Active Forge Tools</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* PHASE 6: OPPORTUNITY ANALYZER */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col">
             <div className="mb-4">
                <h3 className="text-xl font-black text-white flex items-center gap-2">
                   <span className="text-blue-500">PHASE 6:</span> Opportunity Analyzer
                </h3>
                <p className="text-xs text-slate-500">Check if a job or program fits your plan.</p>
             </div>
             
             {!oppAnalysis ? (
               <div className="flex-1 flex flex-col">
                  {/* Module E: Link/Text vs Manual Toggle */}
                  <div className="flex bg-slate-950 rounded-lg p-1 mb-4 border border-slate-800">
                    <button 
                      onClick={() => setOppInputMode('paste')}
                      className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${oppInputMode === 'paste' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      PASTE DETAILS / LINK
                    </button>
                    <button 
                       onClick={() => setOppInputMode('manual')}
                       className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${oppInputMode === 'manual' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                      GUIDED MANUAL ENTRY
                    </button>
                  </div>

                  {oppInputMode === 'paste' ? (
                     <div className="flex-1 flex flex-col">
                        <textarea 
                          value={oppText}
                          onChange={(e) => setOppText(e.target.value)}
                          placeholder="Paste a link or raw text here..."
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-4 text-sm text-slate-300 focus:outline-none focus:border-blue-500 transition-colors h-48 mb-4 resize-none"
                        />
                        <p className="text-[10px] text-slate-500 mb-2 italic text-center">
                          * If you paste a link, I will identify what info is missing and ask you for it.
                        </p>
                     </div>
                  ) : (
                    <div className="flex-1 flex flex-col space-y-3 mb-4">
                       <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Opportunity Type</label>
                          <input 
                            type="text" 
                            placeholder="e.g. Internship, Full-time Job, Course"
                            value={manualOppForm.type}
                            onChange={e => setManualOppForm({...manualOppForm, type: e.target.value})}
                            className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-sm text-slate-300 focus:border-blue-500 outline-none"
                          />
                       </div>
                       <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Eligibility / Requirements</label>
                          <textarea 
                            placeholder="What do they ask for? (Degrees, skills, age, etc.)"
                            value={manualOppForm.eligibility}
                            onChange={e => setManualOppForm({...manualOppForm, eligibility: e.target.value})}
                            className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-sm text-slate-300 focus:border-blue-500 outline-none h-24 resize-none"
                          />
                       </div>
                       <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Deadline</label>
                            <input 
                              type="text" 
                              placeholder="e.g. Dec 31st"
                              value={manualOppForm.deadline}
                              onChange={e => setManualOppForm({...manualOppForm, deadline: e.target.value})}
                              className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-sm text-slate-300 focus:border-blue-500 outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Location / Audience</label>
                            <input 
                              type="text" 
                              placeholder="e.g. Remote, Local, Students"
                              value={manualOppForm.location}
                              onChange={e => setManualOppForm({...manualOppForm, location: e.target.value})}
                              className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-sm text-slate-300 focus:border-blue-500 outline-none"
                            />
                          </div>
                       </div>
                       <button
                         onClick={handleOppAnalysis}
                         disabled={loadingOpp || !isManualFormValid}
                         className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                       >
                         {loadingOpp ? 'ANALYZING FIT...' : 'RUN COMPATIBILITY CHECK'}
                       </button>
                    </div>
                  )}

                  {oppInputMode === 'paste' && (
                    <button 
                      onClick={handleOppAnalysis}
                      disabled={loadingOpp || !oppText.trim()}
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-auto"
                    >
                      {loadingOpp ? 'ANALYZING...' : 'ANALYZE OPPORTUNITY'}
                    </button>
                  )}
               </div>
             ) : (
                <div className="flex-1 flex flex-col animate-in fade-in slide-in-from-bottom-4">
                   <div className={`p-4 rounded-lg mb-4 border ${
                      oppAnalysis.classification === 'APPLY NOW' ? 'bg-green-900/20 border-green-500/50' :
                      oppAnalysis.classification === 'NOT SUITABLE' ? 'bg-red-900/20 border-red-500/50' :
                      'bg-yellow-900/20 border-yellow-500/50'
                   }`}>
                      <div className="text-[10px] font-bold uppercase tracking-widest mb-1 opacity-70">Verdict</div>
                      <div className={`text-2xl font-black ${
                          oppAnalysis.classification === 'APPLY NOW' ? 'text-green-500' :
                          oppAnalysis.classification === 'NOT SUITABLE' ? 'text-red-500' :
                          'text-yellow-500'
                      }`}>
                          {oppAnalysis.classification}
                      </div>
                   </div>
                   
                   <div className="flex-1 overflow-auto space-y-4 pr-2">
                      <div>
                         <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Reasoning</h4>
                         <p className="text-sm text-slate-200">{oppAnalysis.reasoning}</p>
                      </div>

                      {oppAnalysis.missingInfo && oppAnalysis.missingInfo.length > 0 && (
                          <div className="bg-blue-900/20 p-3 rounded border border-blue-500/30">
                              <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-1">Missing Intel</h4>
                              <ul className="list-disc list-inside text-xs text-blue-200">
                                  {oppAnalysis.missingInfo.map((q, i) => <li key={i}>{q}</li>)}
                              </ul>
                          </div>
                      )}

                      {oppAnalysis.gapAnalysis && oppAnalysis.gapAnalysis.length > 0 && (
                          <div>
                              <h4 className="text-xs font-bold text-red-400 uppercase tracking-widest mb-1">Skill Gaps</h4>
                              <ul className="list-disc list-inside text-xs text-slate-400">
                                  {oppAnalysis.gapAnalysis.map((g, i) => <li key={i}>{g}</li>)}
                              </ul>
                          </div>
                      )}
                      
                      {oppAnalysis.futureEligibility && (
                         <div>
                            <h4 className="text-xs font-bold text-green-400 uppercase tracking-widest mb-1">Bridge Strategy</h4>
                            <p className="text-xs text-slate-300">{oppAnalysis.futureEligibility}</p>
                         </div>
                      )}
                   </div>

                   <button 
                     onClick={() => setOppAnalysis(null)}
                     className="mt-4 w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-lg transition-all"
                   >
                     RESET ANALYZER
                   </button>
                </div>
             )}
          </div>

          {/* PHASE 7: CV FORGE (Module F) */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col">
             <div className="mb-4">
                <h3 className="text-xl font-black text-white flex items-center gap-2">
                   <span className="text-purple-500">PHASE 7:</span> CV Forge
                </h3>
                <p className="text-xs text-slate-500">Optimize your resume for ATS and Readiness.</p>
             </div>

             {!cvAnalysis ? (
                <div className="flex-1 flex flex-col">
                   <div className="flex bg-slate-950 rounded-lg p-1 mb-4 border border-slate-800">
                      <button 
                        onClick={() => setCvInputMethod('paste')}
                        className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${cvInputMethod === 'paste' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                      >
                        PASTE TEXT
                      </button>
                      <button 
                        onClick={() => setCvInputMethod('upload')}
                        className={`flex-1 py-2 text-xs font-bold rounded-md transition-all ${cvInputMethod === 'upload' ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                      >
                        UPLOAD PDF/IMG
                      </button>
                   </div>

                   {cvInputMethod === 'paste' ? (
                      <textarea 
                        value={cvText}
                        onChange={(e) => setCvText(e.target.value)}
                        placeholder="Paste your current CV/Resume text here..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-4 text-sm text-slate-300 focus:outline-none focus:border-purple-500 transition-colors h-48 mb-4 resize-none"
                      />
                   ) : (
                      <div className="flex-1 border-2 border-dashed border-slate-800 rounded-lg flex flex-col items-center justify-center mb-4 hover:border-purple-500/50 transition-colors bg-slate-950/50">
                          <input 
                            type="file" 
                            accept="application/pdf,image/*"
                            onChange={handleFileChange}
                            className="hidden" 
                            id="cv-upload"
                          />
                          <label htmlFor="cv-upload" className="cursor-pointer text-center p-6 w-full h-full flex flex-col items-center justify-center">
                              {cvFile ? (
                                <>
                                  <div className="text-purple-500 font-bold mb-1">{cvFile.name}</div>
                                  <div className="text-xs text-slate-500">Ready to analyze</div>
                                </>
                              ) : (
                                <>
                                  <svg className="w-8 h-8 text-slate-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                                  <span className="text-sm text-slate-400 font-bold">Click to Upload</span>
                                  <span className="text-[10px] text-slate-600 mt-1">PDF or Image (Gemini Vision)</span>
                                </>
                              )}
                          </label>
                      </div>
                   )}

                   <button 
                      onClick={handleCVOptimize}
                      disabled={loadingCV || (!cvText.trim() && !cvFile)}
                      className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-auto"
                   >
                      {loadingCV ? 'OPTIMIZING...' : 'FORGE CV'}
                   </button>
                </div>
             ) : (
                <div className="flex-1 flex flex-col animate-in fade-in slide-in-from-bottom-4 overflow-auto">
                   <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-slate-950 p-3 rounded border border-slate-800 text-center">
                          <div className="text-[10px] text-slate-500 uppercase font-bold">Readiness</div>
                          <div className={`text-2xl font-black ${
                              cvAnalysis.readiness_assessment.readiness_score > 75 ? 'text-green-500' : 
                              cvAnalysis.readiness_assessment.readiness_score > 50 ? 'text-yellow-500' : 'text-red-500'
                          }`}>
                              {cvAnalysis.readiness_assessment.readiness_score}%
                          </div>
                      </div>
                      <div className="bg-slate-950 p-3 rounded border border-slate-800 text-center">
                          <div className="text-[10px] text-slate-500 uppercase font-bold">ATS Score</div>
                          <div className={`text-2xl font-black ${
                              cvAnalysis.ats_score > 75 ? 'text-green-500' : 
                              cvAnalysis.ats_score > 50 ? 'text-yellow-500' : 'text-red-500'
                          }`}>
                              {cvAnalysis.ats_score}
                          </div>
                      </div>
                   </div>

                   <div className="space-y-4 pr-2">
                       <div className="bg-purple-900/10 p-3 rounded border border-purple-500/30">
                           <h4 className="text-xs font-bold text-purple-400 uppercase tracking-widest mb-1">Optimized Summary</h4>
                           <p className="text-xs text-purple-100 italic">"{cvAnalysis.optimizedSummary}"</p>
                       </div>

                       <div>
                           <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Bullet Improvements</h4>
                           <div className="space-y-2">
                               {cvAnalysis.bulletPoints.slice(0, 2).map((bp, i) => (
                                   <div key={i} className="text-xs border-l-2 border-purple-500 pl-2">
                                       <div className="text-slate-500 line-through text-[10px] mb-0.5">{bp.original.substring(0, 50)}...</div>
                                       <div className="text-slate-200 font-medium">{bp.optimized}</div>
                                   </div>
                               ))}
                           </div>
                       </div>
                       
                       {cvAnalysis.readiness_assessment.top_3_improvements.length > 0 && (
                          <div>
                              <h4 className="text-xs font-bold text-yellow-400 uppercase tracking-widest mb-1">To Increase Readiness</h4>
                              <ul className="list-disc list-inside text-xs text-slate-400">
                                  {cvAnalysis.readiness_assessment.top_3_improvements.map((imp, i) => <li key={i}>{imp}</li>)}
                              </ul>
                          </div>
                       )}
                   </div>

                   <button 
                     onClick={() => setCvAnalysis(null)}
                     className="mt-4 w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-lg transition-all"
                   >
                     UPLOAD NEW VERSION
                   </button>
                </div>
             )}
          </div>
        </div>
      </div>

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

       <div className="text-center mt-20 opacity-30">
          <div className="w-16 h-1 bg-slate-700 mx-auto rounded-full mb-4"></div>
          <p className="text-[10px] font-mono text-slate-500 uppercase tracking-[0.2em]">Forge Protocol Active</p>
       </div>
    </div>
  );
};
