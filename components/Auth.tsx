
import React, { useState } from 'react';
import { authService, UserRole } from '../services/authService';

interface AuthProps {
  onLoginSuccess: (username: string) => void;
  onBack?: () => void;
}

type AuthView = 'ROLE_SELECT' | 'FORM';

const Auth: React.FC<AuthProps> = ({ onLoginSuccess, onBack }) => {
  const [view, setView] = useState<AuthView>('ROLE_SELECT');
  const [role, setRole] = useState<UserRole>('USER');
  const [isLogin, setIsLogin] = useState(true);
  
  // Form State
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const selectRole = (selected: UserRole) => {
      setRole(selected);
      setView('FORM');
      setError(null);
      setSuccessMsg(null);
  };

  const handleBackToRoles = () => {
      setView('ROLE_SELECT');
      setError(null);
      setSuccessMsg(null);
      setPassword('');
      setConfirmPassword('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!username || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (isLogin) {
      // LOGIN FLOW
      const result = authService.login(username, password);
      if (result.success) {
        onLoginSuccess(username);
      } else {
        setError(result.message || "Invalid credentials. Please try again.");
      }
    } else {
      // REGISTER FLOW
      if (!fullName) {
          setError("Full Name is required for registration.");
          return;
      }
      if (password !== confirmPassword) {
          setError("Passwords do not match.");
          return;
      }
      if (password.length < 6) {
          setError("Password must be at least 6 characters.");
          return;
      }

      const result = authService.register(username, password, role, fullName);
      if (result.success) {
        setSuccessMsg(role === 'MENTOR' 
          ? "Credentials created. Log in to complete mentor screening." 
          : "Account successfully forged. Please log in.");
        setIsLogin(true);
        setPassword('');
        setConfirmPassword('');
      } else {
        setError(result.message || "Registration failed. Username may be taken.");
      }
    }
  };

  const isMentor = role === 'MENTOR';

  // --- VIEW 1: ROLE SELECTION ---
  if (view === 'ROLE_SELECT') {
      return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 animate-in fade-in duration-500">
            {onBack && (
                <button 
                    onClick={onBack}
                    className="absolute top-6 left-6 text-slate-500 hover:text-white flex items-center gap-2 text-sm font-bold uppercase tracking-widest transition-colors"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                    Home
                </button>
            )}

            <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-4">Choose Your Path</h2>
                <p className="text-slate-400 text-lg max-w-xl mx-auto">
                    Are you here to forge a career or guide the next generation?
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
                {/* USER CARD */}
                <button 
                    onClick={() => selectRole('USER')}
                    className="group bg-slate-900 border border-slate-800 hover:border-orange-500 p-8 rounded-2xl text-left transition-all duration-300 hover:shadow-2xl hover:shadow-orange-900/20 hover:-translate-y-1 relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-orange-600/10 rounded-full blur-3xl group-hover:bg-orange-600/20 transition-all"></div>
                    <div className="w-16 h-16 bg-slate-800 rounded-xl flex items-center justify-center text-4xl mb-6 group-hover:scale-110 transition-transform duration-300 shadow-inner">
                        🚀
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-orange-500 transition-colors">Continue as User</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Access AI career roadmaps, CV optimization, and opportunity analysis. Forge your path to execution.
                    </p>
                </button>

                {/* MENTOR CARD */}
                <button 
                    onClick={() => selectRole('MENTOR')}
                    className="group bg-slate-900 border border-slate-800 hover:border-blue-500 p-8 rounded-2xl text-left transition-all duration-300 hover:shadow-2xl hover:shadow-blue-900/20 hover:-translate-y-1 relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl group-hover:bg-blue-600/20 transition-all"></div>
                    <div className="w-16 h-16 bg-slate-800 rounded-xl flex items-center justify-center text-4xl mb-6 group-hover:scale-110 transition-transform duration-300 shadow-inner">
                        🧑‍🏫
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">Continue as Mentor</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Share your expertise. Apply to join our vetted network and help young talent navigate the industry.
                    </p>
                </button>
            </div>
        </div>
      );
  }

  // --- VIEW 2: AUTH FORM ---
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <button 
        onClick={handleBackToRoles}
        className="absolute top-6 left-6 text-slate-500 hover:text-white flex items-center gap-2 text-sm font-bold uppercase tracking-widest transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        Back
      </button>

      <div className={`w-full max-w-md border p-8 rounded-2xl shadow-2xl transition-all duration-500 relative bg-slate-900 ${isMentor ? 'border-blue-900/30' : 'border-slate-800'}`}>
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-2xl mx-auto mb-4 shadow-lg ${isMentor ? 'bg-blue-900/20 text-blue-500' : 'bg-orange-900/20 text-orange-500'}`}>
             {isMentor ? 'M' : 'F'}
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h2>
          <p className="text-slate-500 text-sm mt-2">
            {isLogin 
              ? "Secure login. Resume your journey." 
              : (isMentor ? "Apply to become a mentor." : "Start forging your future.")}
          </p>
        </div>

        {/* Notifications */}
        {error && (
          <div className="bg-red-900/20 border border-red-500/30 text-red-200 p-3 rounded-lg text-sm mb-6 text-center animate-in shake">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="bg-green-900/20 border border-green-500/30 text-green-200 p-3 rounded-lg text-sm mb-6 text-center animate-in fade-in">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Full Name (Signup Only) */}
          {!isLogin && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-widest">Full Name <span className="text-red-500">*</span></label>
                <input 
                  type="text" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 p-3 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-600"
                  placeholder="e.g. Alex Carter"
                />
              </div>
          )}

          {/* Email/Username */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-widest">Email / Username <span className="text-red-500">*</span></label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 p-3 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-600"
              placeholder={isMentor ? "mentor@example.com" : "user@example.com"}
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-widest">Password <span className="text-red-500">*</span></label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 p-3 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors pr-10 placeholder-slate-600"
                placeholder="••••••••"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors p-1"
                tabIndex={-1}
              >
                {showPassword ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password (Signup Only) */}
          {!isLogin && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-widest">Confirm Password <span className="text-red-500">*</span></label>
                <input 
                  type="password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 p-3 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors placeholder-slate-600"
                  placeholder="••••••••"
                />
              </div>
          )}

          <button 
            type="submit"
            className={`w-full font-bold py-3.5 px-4 rounded-lg transition-all mt-6 uppercase tracking-wide shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 ${
                isMentor 
                ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/20' 
                : 'bg-orange-600 hover:bg-orange-500 text-white shadow-orange-900/20'
            }`}
          >
            {isLogin ? "Authenticate" : (isMentor ? "Create Mentor Account" : "Forge Account")}
          </button>
        </form>

        <div className="mt-8 text-center border-t border-slate-800 pt-6">
          <p className="text-xs text-slate-500 mb-3">
            {isLogin ? "Need an account?" : "Already have credentials?"}
          </p>
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(null); setSuccessMsg(null); setShowPassword(false); setConfirmPassword(''); }}
            className="text-sm font-bold text-slate-300 hover:text-white underline transition-colors"
          >
            {isLogin ? `Join as ${isMentor ? 'Mentor' : 'User'}` : "Login"}
          </button>
        </div>
        
        {/* Security Note */}
        <div className="mt-6 flex justify-center items-center gap-2 text-[10px] text-slate-600">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
            <span>End-to-end data protection active.</span>
        </div>
      </div>
    </div>
  );
};

export default Auth;
