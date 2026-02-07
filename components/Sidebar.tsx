
import React, { useState, useEffect } from 'react';
import { AppState, GamificationProfile } from '../types';
import { authService, ADMIN_USER } from '../services/authService';

interface SidebarProps {
  currentUser: string;
  currentState: AppState;
  onNavigate: (state: AppState) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentUser, currentState, onNavigate, onLogout }) => {
  const [profile, setProfile] = useState<GamificationProfile | null>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    if (currentUser && currentUser !== ADMIN_USER) {
      setProfile(authService.getGamificationProfile(currentUser));
      // Refresh interval to catch updates
      const interval = setInterval(() => {
          setProfile(authService.getGamificationProfile(currentUser));
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [currentUser]);

  const isAdmin = currentUser === ADMIN_USER;
  const isMentor = !isAdmin && authService.getMentorProfile(currentUser) !== undefined;

  const NavItem = ({ state, label, icon }: { state: AppState; label: string; icon: React.ReactNode }) => (
    <button
      onClick={() => { onNavigate(state); setIsMobileOpen(false); }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-sm mb-1 ${
        currentState === state 
        ? 'bg-orange-600 text-white shadow-lg shadow-orange-900/20' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
      }`}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <>
      {/* Mobile Toggle */}
      <button 
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="fixed top-4 left-4 z-50 md:hidden bg-slate-900 p-2 rounded-lg border border-slate-700 text-white"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isMobileOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} /></svg>
      </button>

      {/* Sidebar Container */}
      <div className={`fixed inset-y-0 left-0 w-72 bg-slate-950 border-r border-slate-900 z-40 transform transition-transform duration-300 ease-in-out md:translate-x-0 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col`}>
        
        {/* Logo */}
        <div className="p-6 border-b border-slate-900 flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-600 to-orange-800 rounded-lg flex items-center justify-center font-black text-xl text-white shadow-inner">F</div>
          <div>
            <h1 className="font-extrabold text-xl tracking-tighter text-white leading-none">FORGE<span className="text-orange-500">AI</span></h1>
            <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Career Engine</span>
          </div>
        </div>

        {/* User Profile Snippet */}
        <div className="p-6">
           <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-lg">
                 {isAdmin ? '🛡️' : isMentor ? '🧑‍🏫' : '👷'}
              </div>
              <div className="overflow-hidden">
                 <div className="text-white font-bold text-sm truncate">{currentUser}</div>
                 <div className="text-[10px] text-slate-500 uppercase font-mono">
                    {isAdmin ? 'Administrator' : isMentor ? 'Mentor' : 'Forger'}
                 </div>
              </div>
           </div>
           
           {/* Gamification Status */}
           {profile && !isAdmin && (
             <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-bold">Level {profile.level}</span>
                    <span className="text-orange-500 font-bold">{profile.xp} XP</span>
                </div>
                <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-orange-600 rounded-full transition-all duration-500" 
                        style={{ width: `${Math.min((profile.xp % 100), 100)}%` }} // Simplified progress
                    ></div>
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                    {profile.badges.slice(0, 5).map(b => (
                        <span key={b.id} title={b.name} className="text-lg cursor-help">{b.icon}</span>
                    ))}
                </div>
             </div>
           )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
           {isAdmin ? (
               <NavItem state={AppState.ADMIN} label="Admin Dashboard" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>} />
           ) : isMentor ? (
               <NavItem state={AppState.MENTOR_DASHBOARD} label="Mentor Hub" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>} />
           ) : (
               <>
                 <NavItem state={AppState.DASHBOARD} label="My Roadmap" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>} />
                 <NavItem state={AppState.MENTOR_ONBOARDING} label="Become a Mentor" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>} />
               </>
           )}

           <NavItem state={AppState.MENTORS} label="Find Mentors" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>} />
           <NavItem state={AppState.LEADERBOARD} label="Leaderboard" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>} />
           <NavItem state={AppState.ABOUT} label="About & FAQ" icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-slate-900">
           <button 
             onClick={onLogout}
             className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-red-900/20 hover:text-red-500 text-slate-400 py-3 rounded-xl transition-all font-bold text-sm"
           >
             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
             Log Out
           </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
