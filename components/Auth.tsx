
import React, { useState } from 'react';
import { authService, UserRole } from '../services/authService';

interface AuthProps {
  onLoginSuccess: (username: string) => void;
}

const Auth: React.FC<AuthProps> = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<UserRole>('USER'); // Default to Mentee
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!username || !password) {
      setError("Please fill in all fields.");
      return;
    }

    if (isLogin) {
      // LOGIN FLOW
      const result = authService.login(username, password);
      if (result.success) {
        onLoginSuccess(username);
      } else {
        setError(result.message || "Login failed.");
      }
    } else {
      // REGISTER FLOW
      const result = authService.register(username, password, role);
      if (result.success) {
        setSuccessMsg(role === 'MENTOR' 
          ? "Mentor credentials established. Log in to begin screening application." 
          : "Account forged successfully. Please log in.");
        setIsLogin(true);
        setPassword('');
      } else {
        setError(result.message || "Registration failed.");
      }
    }
  };

  const isMentor = role === 'MENTOR';

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 animate-in fade-in duration-500">
      <div className={`w-full max-w-md border p-8 rounded-2xl shadow-2xl transition-colors duration-500 ${isMentor && !isLogin ? 'bg-slate-900 border-orange-900/50' : 'bg-slate-900 border-slate-800'}`}>
        <div className="text-center mb-8">
          <div className={`w-12 h-12 rounded flex items-center justify-center font-bold text-2xl mx-auto mb-4 transition-colors duration-500 ${isMentor && !isLogin ? 'bg-orange-900 text-orange-500' : 'bg-orange-600 text-white'}`}>
             F
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            {isLogin ? "ACCESS PROTOCOL" : (isMentor ? "MENTOR ONBOARDING" : "INITIATE SEQUENCE")}
          </h2>
          <p className="text-slate-500 text-sm mt-2">
            {isLogin ? "Enter credentials to resume." : (isMentor ? "Apply to join the ForgeAI Expert Network." : "Create your identity to start forging.")}
          </p>
        </div>

        {/* ROLE TABS (Only visible on Registration) */}
        {!isLogin && (
            <div className="flex p-1 bg-slate-950 rounded-lg mb-6 border border-slate-800 relative overflow-hidden">
                <button 
                  type="button"
                  onClick={() => setRole('USER')}
                  className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider rounded transition-all relative z-10 ${role === 'USER' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                >
                   Mentee
                </button>
                <button 
                  type="button"
                  onClick={() => setRole('MENTOR')}
                  className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider rounded transition-all relative z-10 ${role === 'MENTOR' ? 'bg-orange-900/20 text-orange-400 shadow-sm border border-orange-500/20' : 'text-slate-500 hover:text-slate-300'}`}
                >
                   Mentor
                </button>
            </div>
        )}

        {error && (
          <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-3 rounded-lg text-sm mb-4 text-center animate-in slide-in-from-top-2">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="bg-green-900/20 border border-green-500/50 text-green-200 p-3 rounded-lg text-sm mb-4 text-center animate-in slide-in-from-top-2">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-widest">Username / Email</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors"
              placeholder={role === 'MENTOR' ? "e.g. mentor.expert" : "e.g. operator_01"}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-widest">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors pr-10"
                placeholder="••••••••"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                tabIndex={-1}
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                )}
              </button>
            </div>
          </div>

          <button 
            type="submit"
            className={`w-full font-bold py-3 px-4 rounded-lg transition-all mt-4 uppercase tracking-wide shadow-lg ${
                isMentor && !isLogin 
                ? 'bg-orange-700 hover:bg-orange-600 text-white shadow-orange-900/20' 
                : 'bg-orange-600 hover:bg-orange-500 text-white shadow-orange-900/20'
            }`}
          >
            {isLogin ? "AUTHENTICATE" : (role === 'MENTOR' ? "SUBMIT APPLICATION" : "CREATE ACCOUNT")}
          </button>
        </form>

        <div className="mt-6 text-center border-t border-slate-800 pt-4">
          <p className="text-xs text-slate-500 mb-2">
            {isLogin ? "New to the Forge?" : "Already have credentials?"}
          </p>
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(null); setSuccessMsg(null); setShowPassword(false); }}
            className="text-sm font-bold text-slate-300 hover:text-white underline"
          >
            {isLogin ? "Establish New Identity" : "Login to Existing Account"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Auth;
