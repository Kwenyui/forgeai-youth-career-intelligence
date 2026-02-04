
import React, { useState, useEffect } from 'react';
import { AppState, UserContext, CareerPlan, CVAnalysis, OpportunityAnalysis, UserFeedback } from './types';
import { generateCareerPlan } from './services/geminiService';
import { authService, ADMIN_USER } from './services/authService';
import Welcome from './components/Welcome';
import Onboarding from './components/Onboarding';
import ForgeLoader from './components/ForgeLoader';
import { Dashboard } from './components/Dashboard';
import Auth from './components/Auth';
import AdminDashboard from './components/AdminDashboard';
import About from './components/About';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [state, setState] = useState<AppState>(AppState.AUTH);
  
  // Persistent Data
  const [userContext, setUserContext] = useState<UserContext | null>(null);
  const [plan, setPlan] = useState<CareerPlan | null>(null);
  const [cvAnalysis, setCvAnalysis] = useState<CVAnalysis | null>(null);
  const [oppAnalysis, setOppAnalysis] = useState<OpportunityAnalysis | null>(null);
  const [completedArtifacts, setCompletedArtifacts] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<UserFeedback | null>(null);
  
  const [error, setError] = useState<string | null>(null);

  // Persistence Effect: Save data whenever critical state changes, if a user is logged in
  useEffect(() => {
    // We do not persist Admin state, ABOUT state, or if user is in AUTH/FORGING loops
    if (currentUser && state !== AppState.AUTH && state !== AppState.FORGING && state !== AppState.ADMIN && state !== AppState.ABOUT) {
      authService.saveUserData(currentUser, {
        state,
        context: userContext,
        plan,
        cvAnalysis,
        oppAnalysis,
        completedArtifacts,
        feedback
      });
    }
  }, [currentUser, state, userContext, plan, cvAnalysis, oppAnalysis, completedArtifacts, feedback]);

  const handleLoginSuccess = (username: string) => {
    setCurrentUser(username);
    
    // Check if user is Admin
    if (username === ADMIN_USER) {
        setState(AppState.ADMIN);
        return;
    }

    const userData = authService.loadUserData(username);
    
    // Restore session
    setUserContext(userData.context);
    setPlan(userData.plan);
    setCvAnalysis(userData.cvAnalysis || null);
    setOppAnalysis(userData.oppAnalysis || null);
    setCompletedArtifacts(userData.completedArtifacts || []);
    setFeedback(userData.feedback || null);
    
    // If they were previously in FORGING but didn't finish, reset to ONBOARDING to try again
    if (userData.state === AppState.FORGING) {
       setState(AppState.ONBOARDING);
    } else {
       setState(userData.state);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUserContext(null);
    setPlan(null);
    setCvAnalysis(null);
    setOppAnalysis(null);
    setCompletedArtifacts([]);
    setFeedback(null);
    setState(AppState.AUTH);
  };

  const startOnboarding = () => setState(AppState.ONBOARDING);

  const handleOnboardingComplete = async (context: UserContext) => {
    setUserContext(context);
    setState(AppState.FORGING);
    try {
      const generatedPlan = await generateCareerPlan(context);
      setPlan(generatedPlan);
      setState(AppState.DASHBOARD);
    } catch (err) {
      console.error(err);
      setError("The Forge failed to process your data. This happens when reality hits too hard. Try again.");
      setState(AppState.ONBOARDING);
    }
  };

  const reset = () => {
    // Soft reset inside the session
    setUserContext(null);
    setPlan(null);
    setCvAnalysis(null);
    setOppAnalysis(null);
    setCompletedArtifacts([]);
    setFeedback(null);
    setState(AppState.WELCOME);
  };

  const handleAboutBack = () => {
    if (!currentUser) {
       setState(AppState.AUTH);
       return;
    }
    
    if (currentUser === ADMIN_USER) {
        setState(AppState.ADMIN);
        return;
    }

    // Try to restore previous valid state
    const userData = authService.loadUserData(currentUser);
    
    // If state in storage was overwritten by ABOUT (shouldn't happen due to useEffect guard) or invalid
    if (userData.state === AppState.ABOUT || !userData.state) {
        if (plan) setState(AppState.DASHBOARD);
        else setState(AppState.WELCOME);
    } else {
        setState(userData.state);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col">
      <header className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-orange-600 rounded flex items-center justify-center font-bold text-lg">F</div>
          <h1 className="font-extrabold text-xl tracking-tighter">FORGE<span className="text-orange-500">AI</span></h1>
        </div>
        
        <div className="flex items-center gap-4">
          {currentUser && (
             <div className="text-xs text-slate-500 font-mono hidden md:block">
                OPERATOR: <span className={currentUser === ADMIN_USER ? "text-red-500 font-bold" : "text-orange-500"}>{currentUser}</span>
             </div>
          )}
          
          {state === AppState.DASHBOARD && (
            <button 
              onClick={reset}
              className="text-xs text-slate-400 hover:text-white underline"
            >
              RESTART
            </button>
          )}

          {state !== AppState.AUTH && (
            <button 
              onClick={handleLogout}
              className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-3 py-1.5 rounded border border-slate-700 transition-colors"
            >
              LOGOUT
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 overflow-auto">
        {state === AppState.AUTH && <Auth onLoginSuccess={handleLoginSuccess} />}
        {state === AppState.WELCOME && <Welcome onStart={startOnboarding} />}
        {state === AppState.ONBOARDING && (
          <Onboarding onComplete={handleOnboardingComplete} error={error} />
        )}
        {state === AppState.FORGING && <ForgeLoader />}
        
        {/* User Dashboard */}
        {state === AppState.DASHBOARD && plan && userContext && (
          <Dashboard 
            plan={plan} 
            context={userContext}
            cvAnalysis={cvAnalysis}
            setCvAnalysis={setCvAnalysis}
            oppAnalysis={oppAnalysis}
            setOppAnalysis={setOppAnalysis}
            completedArtifacts={completedArtifacts}
            setCompletedArtifacts={setCompletedArtifacts}
            feedback={feedback}
            setFeedback={setFeedback}
          />
        )}

        {/* Admin Dashboard */}
        {state === AppState.ADMIN && <AdminDashboard />}

        {/* About Page */}
        {state === AppState.ABOUT && <About onBack={handleAboutBack} currentUser={currentUser} />}
      </main>

      <footer className="p-4 text-center text-xs text-slate-500 border-t border-slate-800 flex flex-col md:flex-row justify-center items-center gap-4">
        <span>FORGEAI &copy; {new Date().getFullYear()} | Execution is the only metric that matters.</span>
        {state !== AppState.ABOUT && (
            <button 
                onClick={() => setState(AppState.ABOUT)}
                className="text-slate-600 hover:text-orange-500 underline transition-colors"
            >
                About & FAQ
            </button>
        )}
      </footer>
    </div>
  );
};

export default App;
