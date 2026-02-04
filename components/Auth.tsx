
import React, { useState } from 'react';
import { authService } from '../services/authService';

interface AuthProps {
  onLoginSuccess: (username: string) => void;
}

const Auth: React.FC<AuthProps> = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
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
      const result = authService.register(username, password);
      if (result.success) {
        setSuccessMsg("Account forged successfully. Please log in.");
        setIsLogin(true);
        setPassword('');
      } else {
        setError(result.message || "Registration failed.");
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-orange-600 rounded flex items-center justify-center font-bold text-2xl mx-auto mb-4">F</div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            {isLogin ? "ACCESS PROTOCOL" : "INITIATE SEQUENCE"}
          </h2>
          <p className="text-slate-500 text-sm mt-2">
            {isLogin ? "Enter credentials to resume execution." : "Create your identity to begin forging."}
          </p>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-3 rounded-lg text-sm mb-4 text-center">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="bg-green-900/20 border border-green-500/50 text-green-200 p-3 rounded-lg text-sm mb-4 text-center">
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
              placeholder="operator_01"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-widest">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-white focus:outline-none focus:border-orange-500 transition-colors"
              placeholder="••••••••"
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-3 px-4 rounded-lg transition-all mt-4"
          >
            {isLogin ? "AUTHENTICATE" : "CREATE ACCOUNT"}
          </button>
        </form>

        <div className="mt-6 text-center border-t border-slate-800 pt-4">
          <p className="text-xs text-slate-500 mb-2">
            {isLogin ? "New to the Forge?" : "Already have credentials?"}
          </p>
          <button 
            onClick={() => { setIsLogin(!isLogin); setError(null); setSuccessMsg(null); }}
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
