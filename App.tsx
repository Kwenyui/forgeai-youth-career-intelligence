
import React, { useState, useEffect } from 'react';
import { AppState, UserContext, CareerPlan, CVAnalysis, OpportunityAnalysis, UserFeedback, SavedRoadmap, Mentor } from './types';
import { generateCareerPlan, getSampleData } from './services/geminiService';
import { authService, ADMIN_USER } from './services/authService';
import Welcome from './components/Welcome';
import Onboarding from './components/Onboarding';
import ForgeLoader from './components/ForgeLoader';
import { Dashboard } from './components/Dashboard';
import Auth from './components/Auth';
import AdminDashboard from './components/AdminDashboard';
import About from './components/About';
import FeedbackModal from './components/FeedbackModal';
import MentorsView from './components/MentorsView';
import MentorOnboarding from './components/MentorOnboarding';
import MentorDashboard from './components/MentorDashboard';
import Sidebar from './components/Sidebar';
import GamificationHub from './components/GamificationHub';
import ToastContainer from './components/ToastContainer';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [currentMentorProfile, setCurrentMentorProfile] = useState<Mentor | undefined>(undefined);
  const [state, setState] = useState<AppState>(AppState.WELCOME); // Default to Landing Page
  const [isSessionLoading, setIsSessionLoading] = useState(true);
  
  // Persistent Data
  const [userContext, setUserContext] = useState<UserContext | null>(null);
  const [plan, setPlan] = useState<CareerPlan | null>(null);
  const [savedRoadmaps, setSavedRoadmaps] = useState<SavedRoadmap[]>([]); 
  
  const [cvAnalysis, setCvAnalysis] = useState<CVAnalysis | null>(null);
  const [oppAnalysis, setOppAnalysis] = useState<OpportunityAnalysis | null>(null);
  const [completedArtifacts, setCompletedArtifacts] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<UserFeedback | null>(null);
  
  const [error, setError] = useState<string | null>(null);
  
  // Loading State
  const [isForgeComplete, setIsForgeComplete] = useState(false);

  // Feedback Modal State
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [feedbackCategory, setFeedbackCategory] = useState('General');

  // SESSION CHECK ON MOUNT
  useEffect(() => {
      const activeUser = authService.getCurrentSession();
      if (activeUser) {
          // Check if it's Admin or User and hydrate
          handleLoginSuccess(activeUser);
      } else {
          // If no session, ensure we are on Welcome/Sample/Auth
          if (state !== AppState.SAMPLE && state !== AppState.AUTH) {
              setState(AppState.WELCOME);
          }
      }
      // Small delay to ensure hydration before rendering content that might flicker
      setTimeout(() => setIsSessionLoading(false), 100);
  }, []);

  // Persistence Effect
  useEffect(() => {
    // PREVENT SAVING EMPTY STATE DURING LOADING OR SAMPLE VIEW
    if (isSessionLoading) return;
    if (state === AppState.SAMPLE) return;
    if (state === AppState.WELCOME) return; // Don't save Landing Page state for users

    // Only save USER data if we have a user and valid context (or we are in a state that implies valid context)
    // Admin/Mentor data is saved directly in service calls.
    if (currentUser && currentUser !== ADMIN_USER && state !== AppState.AUTH && state !== AppState.FORGING && state !== AppState.ADMIN && state !== AppState.MENTOR_DASHBOARD && state !== AppState.MENTOR_ONBOARDING && state !== AppState.LEADERBOARD) {
      authService.saveUserData(currentUser, {
        state,
        context: userContext,
        plan,
        savedRoadmaps,
        cvAnalysis,
        oppAnalysis,
        completedArtifacts,
        feedback
      });
    }
  }, [currentUser, state, userContext, plan, savedRoadmaps, cvAnalysis, oppAnalysis, completedArtifacts, feedback, isSessionLoading]);

  const handleLoginSuccess = (username: string) => {
    setCurrentUser(username);
    
    // 1. Check Admin
    if (username === ADMIN_USER) {
        setState(AppState.ADMIN);
        return;
    }

    const userData = authService.loadUserData(username);
    
    // 2. Load User Session
    setUserContext(userData.context);
    setPlan(userData.plan);
    setSavedRoadmaps(userData.savedRoadmaps || []);
    setCvAnalysis(userData.cvAnalysis || null);
    setOppAnalysis(userData.oppAnalysis || null);
    setCompletedArtifacts(userData.completedArtifacts || []);
    setFeedback(userData.feedback || null);

    // 3. Routing based on loaded state or role detection
    const mentorProfile = authService.getMentorProfile(username);
    
    if (mentorProfile) {
        setCurrentMentorProfile(mentorProfile);
        if (mentorProfile.status === 'Not Submitted') {
             setState(AppState.MENTOR_ONBOARDING);
        } else {
             setState(AppState.MENTOR_DASHBOARD);
        }
    } else if (userData.state === AppState.MENTOR_ONBOARDING) {
        setState(AppState.MENTOR_ONBOARDING);
    } else {
        // Regular User Flow
        if (userData.state === AppState.FORGING) {
           setState(AppState.ONBOARDING); // Reset if they got stuck forging
        } else if (userData.state === AppState.WELCOME) {
           // If saved state was Welcome, but they are logged in, move them forward
           if (userData.plan) setState(AppState.DASHBOARD);
           else setState(AppState.ONBOARDING);
        } else {
           setState(userData.state);
        }
    }
  };

  const handleMentorUpdate = () => {
      if (currentUser) {
          const updated = authService.getMentorProfile(currentUser);
          setCurrentMentorProfile(updated);
      }
  };

  const handleMentorOnboardingComplete = () => {
      if (currentUser) {
         handleMentorUpdate();
         setState(AppState.MENTOR_DASHBOARD);
         const data = authService.loadUserData(currentUser);
         authService.saveUserData(currentUser, { ...data, state: AppState.MENTOR_DASHBOARD });
      }
  };

  const handleLogout = () => {
    authService.endSession();
    setCurrentUser(null);
    setCurrentMentorProfile(undefined);
    setUserContext(null);
    setPlan(null);
    setSavedRoadmaps([]);
    setState(AppState.WELCOME); // Go back to Landing Page
  };

  const startOnboarding = () => setState(AppState.ONBOARDING);

  // New: Handle Sample View
  const handleViewSample = () => {
      const { samplePlan, sampleContext } = getSampleData();
      setPlan(samplePlan);
      setUserContext(sampleContext);
      setSavedRoadmaps([{
          id: 'sample',
          title: samplePlan.primaryDirection.title,
          createdAt: Date.now(),
          plan: samplePlan,
          context: sampleContext,
          isSelected: true
      }]);
      setState(AppState.SAMPLE);
  };

  const exitSample = () => {
      setPlan(null);
      setUserContext(null);
      setSavedRoadmaps([]);
      setState(AppState.WELCOME);
  };

  const handleOnboardingComplete = async (context: UserContext) => {
    setUserContext(context);
    setState(AppState.FORGING);
    setIsForgeComplete(false); // Reset loading state
    
    try {
      const generatedPlan = await generateCareerPlan(context);
      
      if (currentUser) {
         authService.addRoadmap(currentUser, generatedPlan, context);
         const updatedData = authService.loadUserData(currentUser);
         setSavedRoadmaps(updatedData.savedRoadmaps);
      }

      setPlan(generatedPlan);
      
      // Trigger Success UI
      setIsForgeComplete(true);
      
      setTimeout(() => {
          setState(AppState.DASHBOARD);
          setIsForgeComplete(false); // Reset for next time
      }, 3500);

    } catch (err) {
      console.error(err);
      setError("The Forge failed to process your data. This happens when reality hits too hard. Try again.");
      setState(AppState.ONBOARDING);
    }
  };
  
  const handleSwitchPlan = (roadmapId: string) => {
      if (state === AppState.SAMPLE) return;
      const target = savedRoadmaps.find(r => r.id === roadmapId);
      if (target) {
          setPlan(target.plan);
          setUserContext(target.context);
          setSavedRoadmaps(prev => prev.map(r => ({
              ...r,
              isSelected: r.id === roadmapId
          })));
      }
  };

  const reset = () => {
    setUserContext(null);
    setPlan(null);
    setState(AppState.ONBOARDING); // Go to new plan creation instead of welcome
  };

  const handleAboutBack = () => {
      if (plan) setState(AppState.DASHBOARD);
      else setState(AppState.WELCOME);
  };

  const openFeedback = (category: string = 'General') => {
     setFeedbackCategory(category);
     setIsFeedbackOpen(true);
  };

  // RENDER HELPERS
  const isSidebarVisible = state !== AppState.AUTH && state !== AppState.WELCOME && state !== AppState.SAMPLE && !isSessionLoading;
  const isContentPadded = isSidebarVisible; 

  if (isSessionLoading) {
      return (
          <div className="min-h-screen bg-slate-950 flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          </div>
      );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex">
      
      <ToastContainer />

      {isSidebarVisible && currentUser && (
          <Sidebar 
            currentUser={currentUser} 
            currentState={state} 
            onNavigate={setState} 
            onLogout={handleLogout} 
          />
      )}

      {state === AppState.SAMPLE && (
          <div className="fixed top-0 left-0 right-0 z-[60] bg-orange-600 text-white p-2 text-center text-sm font-bold shadow-xl flex justify-between items-center px-6">
              <span>PREVIEW MODE: Viewing Sample Journey</span>
              <button 
                onClick={exitSample}
                className="bg-white text-orange-600 px-3 py-1 rounded hover:bg-slate-100 transition-colors uppercase text-xs"
              >
                 Exit Preview
              </button>
          </div>
      )}

      <main className={`flex-1 transition-all duration-300 ${isContentPadded ? 'md:ml-72' : ''} relative`}>
        
        {state !== AppState.AUTH && state !== AppState.WELCOME && state !== AppState.SAMPLE && (
            <button 
                onClick={() => openFeedback('General')}
                className="fixed bottom-4 right-4 z-40 bg-slate-800 hover:bg-slate-700 text-white p-3 rounded-full shadow-lg border border-slate-700 md:hidden"
            >
                💬
            </button>
        )}

        {state === AppState.AUTH && <Auth onLoginSuccess={handleLoginSuccess} onBack={() => setState(AppState.WELCOME)} />}
        
        {state === AppState.WELCOME && <Welcome onStart={() => setState(AppState.AUTH)} onViewSample={handleViewSample} />}
        {state === AppState.ONBOARDING && <Onboarding onComplete={handleOnboardingComplete} error={error} />}
        {state === AppState.FORGING && <ForgeLoader isComplete={isForgeComplete} />}
        
        {(state === AppState.DASHBOARD || state === AppState.SAMPLE) && plan && userContext && (
          <div className={state === AppState.SAMPLE ? "pt-12" : ""}>
             <Dashboard 
                currentUser={currentUser || 'Guest'} 
                plan={plan} 
                context={userContext}
                savedRoadmaps={savedRoadmaps} 
                onSwitchPlan={handleSwitchPlan}
                cvAnalysis={cvAnalysis}
                setCvAnalysis={setCvAnalysis}
                oppAnalysis={oppAnalysis}
                setOppAnalysis={setOppAnalysis}
                completedArtifacts={completedArtifacts}
                setCompletedArtifacts={setCompletedArtifacts}
                feedback={feedback}
                setFeedback={setFeedback}
                triggerFeedback={openFeedback}
                onOpenMentors={() => setState(AppState.MENTORS)}
                onReset={reset}
              />
          </div>
        )}

        {state === AppState.MENTORS && (
            <MentorsView onBack={() => setState(AppState.DASHBOARD)} userPlan={plan} />
        )}

        {state === AppState.LEADERBOARD && currentUser && (
            <GamificationHub currentUser={currentUser} />
        )}

        {state === AppState.MENTOR_ONBOARDING && currentUser && (
            <MentorOnboarding username={currentUser} onComplete={handleMentorOnboardingComplete} />
        )}
        {state === AppState.MENTOR_DASHBOARD && currentMentorProfile && (
            <MentorDashboard mentor={currentMentorProfile} onUpdate={handleMentorUpdate} />
        )}

        {state === AppState.ADMIN && <AdminDashboard />}
        
        {state === AppState.ABOUT && <About onBack={handleAboutBack} currentUser={currentUser} />}
        
        <FeedbackModal 
           isOpen={isFeedbackOpen} 
           onClose={() => setIsFeedbackOpen(false)} 
           currentUser={currentUser}
           defaultCategory={feedbackCategory}
        />
      </main>
    </div>
  );
};

export default App;
