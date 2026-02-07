
import React, { useState, useEffect } from 'react';
import { GamificationProfile, Challenge, LeaderboardEntry } from '../types';
import { authService, ADMIN_USER } from '../services/authService';

interface GamificationHubProps {
  currentUser: string;
}

const GamificationHub: React.FC<GamificationHubProps> = ({ currentUser }) => {
  const [profile, setProfile] = useState<GamificationProfile | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (currentUser !== ADMIN_USER) {
      setProfile(authService.getGamificationProfile(currentUser));
      setChallenges(authService.getChallenges(currentUser));
    }
    setLeaderboard(authService.getLeaderboard());
  }, [currentUser, refreshKey]);

  const handleChallengeAction = (challenge: Challenge) => {
      if (challenge.type === 'quiz') return; // Handled by option selection
      
      if (challenge.id === 'c_feedback') {
          // Feedback is handled globally via modal, but we show instruction here
          alert("Click the 'Feedback' button in the dashboard to complete this.");
      }
  };

  const handleQuizAnswer = (challengeId: string, answer: string, correctAnswer?: string) => {
      if (answer === correctAnswer) {
          const success = authService.completeChallenge(currentUser, challengeId);
          if (success) {
              setRefreshKey(k => k + 1); // Trigger UI refresh
              alert("Correct! +10 XP");
          }
      } else {
          alert("Incorrect. Try again.");
      }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 animate-in fade-in duration-500 pb-20">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 border-b border-slate-800 pb-6">
        <div>
           <h1 className="text-3xl font-black text-white uppercase tracking-tight">Leaderboard & Status</h1>
           <p className="text-slate-400 text-sm mt-1">Track your execution velocity against the network.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT: LEADERBOARD */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
             <div className="p-6 border-b border-slate-800 bg-slate-950/50">
                 <h3 className="font-bold text-white uppercase tracking-wider text-sm flex items-center gap-2">
                    <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                    Top Forgers
                 </h3>
             </div>
             
             <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-400">
                    <thead className="bg-slate-950 text-slate-500 font-bold uppercase text-xs">
                        <tr>
                            <th className="p-4 w-16 text-center">Rank</th>
                            <th className="p-4">User</th>
                            <th className="p-4 text-center">Level</th>
                            <th className="p-4 text-center">Badges</th>
                            <th className="p-4 text-right">Total XP</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {leaderboard.slice(0, 10).map((entry) => (
                            <tr key={entry.username} className={`hover:bg-slate-800/30 ${entry.username === currentUser ? 'bg-orange-900/10' : ''}`}>
                                <td className="p-4 text-center">
                                    {entry.rank === 1 && '🥇'}
                                    {entry.rank === 2 && '🥈'}
                                    {entry.rank === 3 && '🥉'}
                                    {entry.rank > 3 && <span className="font-mono font-bold text-slate-600">#{entry.rank}</span>}
                                </td>
                                <td className="p-4">
                                    <div className={`font-bold ${entry.username === currentUser ? 'text-orange-400' : 'text-white'}`}>
                                        {entry.username} {entry.username === currentUser && '(You)'}
                                    </div>
                                </td>
                                <td className="p-4 text-center">
                                    <span className="bg-slate-800 text-slate-300 px-2 py-1 rounded text-xs font-bold">Lvl {entry.level}</span>
                                </td>
                                <td className="p-4 text-center font-mono">{entry.badgesCount}</td>
                                <td className="p-4 text-right font-mono font-bold text-orange-500">{entry.xp}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
             </div>
          </div>

          {/* RIGHT: PROFILE & CHALLENGES */}
          <div className="space-y-6">
              
              {/* Profile Card */}
              {profile && (
                  <div className="bg-gradient-to-br from-orange-900/40 to-slate-900 border border-orange-500/20 p-6 rounded-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-4 opacity-10">
                          <svg className="w-32 h-32 text-orange-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                      </div>
                      
                      <div className="relative z-10">
                          <div className="flex justify-between items-end mb-2">
                              <div>
                                  <div className="text-[10px] font-bold text-orange-400 uppercase tracking-widest mb-1">Current Status</div>
                                  <div className="text-4xl font-black text-white">Level {profile.level}</div>
                              </div>
                              <div className="text-right">
                                  <div className="text-2xl font-black text-white">{profile.xp} <span className="text-sm text-slate-400 font-normal">XP</span></div>
                              </div>
                          </div>
                          
                          <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden mb-6 border border-slate-800">
                             <div 
                                className="h-full bg-orange-500 rounded-full" 
                                style={{ width: `${Math.min((profile.xp % 100), 100)}%` }} // Simplified visual logic
                             ></div>
                          </div>

                          <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800">
                              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Earned Badges</h4>
                              {profile.badges.length > 0 ? (
                                  <div className="flex flex-wrap gap-2">
                                      {profile.badges.map(b => (
                                          <div key={b.id} className="group relative cursor-help">
                                              <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center text-xl border border-slate-700 hover:border-orange-500 transition-colors">
                                                  {b.icon}
                                              </div>
                                              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-32 bg-black text-white text-[10px] p-2 rounded shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 text-center">
                                                  <div className="font-bold text-orange-400 mb-1">{b.name}</div>
                                                  {b.description}
                                              </div>
                                          </div>
                                      ))}
                                  </div>
                              ) : (
                                  <p className="text-xs text-slate-500 italic">No badges earned yet. Start forging.</p>
                              )}
                          </div>
                      </div>
                  </div>
              )}

              {/* Challenges */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                  <h3 className="font-bold text-white uppercase tracking-wider text-sm mb-4 flex items-center gap-2">
                      <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                      Daily Challenges
                  </h3>
                  
                  <div className="space-y-3">
                      {challenges.map(challenge => (
                          <div key={challenge.id} className={`p-4 rounded-xl border transition-all ${challenge.isCompleted ? 'bg-green-900/10 border-green-900/30 opacity-60' : 'bg-slate-950 border-slate-800'}`}>
                              <div className="flex justify-between items-start mb-2">
                                  <h4 className="text-sm font-bold text-slate-200">{challenge.title}</h4>
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${challenge.isCompleted ? 'bg-green-500 text-white' : 'bg-orange-600/20 text-orange-400'}`}>
                                      {challenge.isCompleted ? 'DONE' : `+${challenge.xpReward} XP`}
                                  </span>
                              </div>
                              <p className="text-xs text-slate-500 mb-3">{challenge.description}</p>
                              
                              {!challenge.isCompleted && challenge.type === 'quiz' && (
                                  <div className="grid grid-cols-2 gap-2">
                                      {challenge.options?.map(opt => (
                                          <button 
                                            key={opt}
                                            onClick={() => handleQuizAnswer(challenge.id, opt, challenge.correctAnswer)}
                                            className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] py-2 rounded border border-slate-700 font-bold transition-colors"
                                          >
                                              {opt}
                                          </button>
                                      ))}
                                  </div>
                              )}

                              {!challenge.isCompleted && challenge.type === 'action' && (
                                  <button 
                                      onClick={() => handleChallengeAction(challenge)}
                                      className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] py-2 rounded border border-slate-700 font-bold uppercase transition-colors"
                                  >
                                      Go to Action
                                  </button>
                              )}
                          </div>
                      ))}
                  </div>
              </div>

          </div>
      </div>
    </div>
  );
};

export default GamificationHub;
