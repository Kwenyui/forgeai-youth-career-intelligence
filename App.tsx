
import React, { useState, useEffect } from 'react';
import { AppState, UserContext, CareerPlan, CVAnalysis, OpportunityAnalysis, UserFeedback, SavedRoadmap, Mentor } from './types';
import { generateCareerPlan } from './services/geminiService';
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
  const [state, setState] = useState<AppState>(AppState.AUTH);
  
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

  // Persistence Effect
  useEffect(() => {
    // Only save USER data. Admin/Mentor data is saved directly in service calls.
    if (currentUser && state !== AppState.AUTH && state !== AppState.FORGING && state !== AppState.ADMIN && state !== AppState.MENTOR_DASHBOARD && state !== AppState.MENTOR_ONBOARDING && state !== AppState.LEADERBOARD) {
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
  }, [currentUser, state, userContext, plan, savedRoadmaps, cvAnalysis, oppAnalysis, completedArtifacts, feedback]);

  const handleLoginSuccess = (username: string) => {
    setCurrentUser(username);
    
    // 1. Check Admin
    if (username === ADMIN_USER) {
        setState(AppState.ADMIN);
        return;
    }

    const userData = authService.loadUserData(username);
    
    // 2. Load User Session
    // Even Mentors have a "user data" entry for session tracking, though minimal
    setUserContext(userData.context);
    setPlan(userData.plan);
    setSavedRoadmaps(userData.savedRoadmaps || []);
    setCvAnalysis(userData.cvAnalysis || null);
    setOppAnalysis(userData.oppAnalysis || null);
    setCompletedArtifacts(userData.completedArtifacts || []);
    setFeedback(userData.feedback || null);

    // 3. Routing based on loaded state or role detection
    // Logic: If user is a mentor in our DB, route to Mentor Dashboard/Onboarding
    const mentorProfile = authService.getMentorProfile(username);
    
    if (mentorProfile) {
        setCurrentMentorProfile(mentorProfile);
        
        // Check screening status
        if (mentorProfile.status === 'Not Submitted') {
             setState(AppState.MENTOR_ONBOARDING);
        } else {
             setState(AppState.MENTOR_DASHBOARD);
        }
    } else if (userData.state === AppState.MENTOR_ONBOARDING) {
        // Registered as mentor but no profile yet (should rarely happen with new authService logic)
        setState(AppState.MENTOR_ONBOARDING);
    } else {
        // Regular User Flow
        if (userData.state === AppState.FORGING) {
           setState(AppState.ONBOARDING);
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
         // Update basic user data state so next login remembers
         const data = authService.loadUserData(currentUser);
         authService.saveUserData(currentUser, { ...data, state: AppState.MENTOR_DASHBOARD });
      }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentMentorProfile(undefined);
    setUserContext(null);
    setPlan(null);
    setSavedRoadmaps([]);
    setState(AppState.AUTH);
  };

  const startOnboarding = () => setState(AppState.ONBOARDING);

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
      
      // Wait for success animation/user to read before switching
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
    setState(AppState.WELCOME);
  };

  const handleAboutBack = () => {
      // Just a stub for the About page back button which might be used inside the component, 
      // but Sidebar handles main navigation now.
      if (plan) setState(AppState.DASHBOARD);
      else setState(AppState.WELCOME);
  };

  const openFeedback = (category: string = 'General') => {
     setFeedbackCategory(category);
     setIsFeedbackOpen(true);
  };

  // RENDER HELPERS
  const isSidebarVisible = state !== AppState.AUTH;
  const isContentPadded = isSidebarVisible; 

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex">
      
      {/* Global Toast Notifications */}
      <ToastContainer />

      {isSidebarVisible && currentUser && (
          <Sidebar 
            currentUser={currentUser} 
            currentState={state} 
            onNavigate={setState} 
            onLogout={handleLogout} 
          />
      )}

      <main className={`flex-1 transition-all duration-300 ${isContentPadded ? 'md:ml-72' : ''} relative`}>
        
        {/* Global Feedback Trigger (Mobile/Floating) */}
        {state !== AppState.AUTH && (
            <button 
                onClick={() => openFeedback('General')}
                className="fixed bottom-4 right-4 z-40 bg-slate-800 hover:bg-slate-700 text-white p-3 rounded-full shadow-lg border border-slate-700 md:hidden"
            >
                💬
            </button>
        )}

        {state === AppState.AUTH && <Auth onLoginSuccess={handleLoginSuccess} />}
        
        {/* MENTEE FLOW */}
        {state === AppState.WELCOME && <Welcome onStart={startOnboarding} />}
        {state === AppState.ONBOARDING && <Onboarding onComplete={handleOnboardingComplete} error={error} />}
        {state === AppState.FORGING && <ForgeLoader isComplete={isForgeComplete} />}
        
        {state === AppState.DASHBOARD && plan && userContext && currentUser && (
          <Dashboard 
            currentUser={currentUser} // Pass currentUser for Gamification calls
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
        )}
        {state === AppState.MENTORS && (
            <MentorsView onBack={() => setState(AppState.DASHBOARD)} userPlan={plan} />
        )}

        {/* GAMIFICATION */}
        {state === AppState.LEADERBOARD && currentUser && (
            <GamificationHub currentUser={currentUser} />
        )}

        {/* MENTOR FLOW */}
        {state === AppState.MENTOR_ONBOARDING && currentUser && (
            <MentorOnboarding username={currentUser} onComplete={handleMentorOnboardingComplete} />
        )}
        {state === AppState.MENTOR_DASHBOARD && currentMentorProfile && (
            <MentorDashboard mentor={currentMentorProfile} onUpdate={handleMentorUpdate} />
        )}

        {/* ADMIN FLOW */}
        {state === AppState.ADMIN && <AdminDashboard />}
        
        {/* SHARED */}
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
