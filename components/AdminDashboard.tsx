
import React, { useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { UserFeedback } from '../types';

interface UserSummary {
  username: string;
  hasPlan: boolean;
  planTitle: string;
  location: string;
  lastState: string;
  registeredAt: number;
  lastActive: number;
  readinessScore: number;
  skillGaps: string[];
  // Feature Analytics
  hasCV: boolean;
  hasOppAnalysis: boolean;
  artifactsCount: number;
  feedback: UserFeedback | null;
}

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<UserSummary[]>([]);

  useEffect(() => {
    setUsers(authService.getAdminData() as UserSummary[]);
  }, []);

  // Metrics Calculation
  const totalUsers = users.length;
  const now = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;

  const activeUsers = users.filter(u => u.lastActive > 0 && (now - u.lastActive) < oneDayMs).length;
  const newUsers = users.filter(u => u.registeredAt > 0 && (now - u.registeredAt) < oneDayMs).length;
  
  const usersWithScores = users.filter(u => u.readinessScore > 0);
  const avgReadiness = usersWithScores.length > 0
    ? Math.round(usersWithScores.reduce((acc, curr) => acc + curr.readinessScore, 0) / usersWithScores.length)
    : 0;

  // ANALYTICS CALCULATION
  
  // 1. Career Path Distribution
  const pathDistribution = users.reduce((acc, user) => {
    const title = user.planTitle === 'N/A' ? 'No Plan Forged' : user.planTitle;
    acc[title] = (acc[title] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const sortedPaths = Object.entries(pathDistribution).sort(([,a], [,b]) => b - a).slice(0, 5);

  // 2. Readiness Ranges
  const readinessRanges = {
    'Critical (0-25)': users.filter(u => u.readinessScore > 0 && u.readinessScore <= 25).length,
    'Low (26-50)': users.filter(u => u.readinessScore > 25 && u.readinessScore <= 50).length,
    'Moderate (51-75)': users.filter(u => u.readinessScore > 50 && u.readinessScore <= 75).length,
    'High (76-100)': users.filter(u => u.readinessScore > 75).length,
  };

  // 3. Top Skill Gaps
  const gapFrequency = users.flatMap(u => u.skillGaps).reduce((acc, gap) => {
     // Simple normalization
     const normalized = gap.toLowerCase().trim();
     acc[normalized] = (acc[normalized] || 0) + 1;
     return acc;
  }, {} as Record<string, number>);

  const topGaps = Object.entries(gapFrequency)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5);

  // 4. Feature Usage Analysis
  const usersWithPlan = users.filter(u => u.hasPlan).length;
  const featureUsage = {
    aiMentor: usersWithPlan, // Plan generation implies mentor usage
    cvOptimization: users.filter(u => u.hasCV).length,
    oppEligibility: users.filter(u => u.hasOppAnalysis).length,
    roadmapExecution: users.filter(u => u.artifactsCount > 0).length
  };

  // 5. Sentiment Analysis (Aggregated Feedback)
  const feedbackData = users.filter(u => u.feedback !== null).map(u => u.feedback!);
  
  const aggregateFeedback = (key: keyof UserFeedback) => {
    return feedbackData.reduce((acc, curr) => {
       const val = curr[key] as string;
       acc[val] = (acc[val] || 0) + 1;
       return acc;
    }, {} as Record<string, number>);
  };

  const sentiment = {
    helpfulness: aggregateFeedback('helpful'),
    clarity: aggregateFeedback('confusing'),
    confidence: aggregateFeedback('confidence'),
    pace: aggregateFeedback('pace')
  };

  return (
    <div className="max-w-6xl mx-auto p-6 animate-in fade-in duration-700 pb-20">
       <div className="bg-red-950/20 border border-red-900/50 rounded-2xl p-8 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
              <div className="flex items-center gap-4 mb-4">
                 <div className="w-12 h-12 bg-red-600 rounded flex items-center justify-center font-bold text-2xl text-white">A</div>
                 <div>
                    <h2 className="text-3xl font-black text-white tracking-tight">MASTER CONTROL</h2>
                    <p className="text-red-400 font-mono text-sm uppercase">Restricted Access Level 5</p>
                 </div>
              </div>
              <p className="text-slate-400 max-w-2xl">
                System overview of all forged career paths. Monitoring execution status across the network.
              </p>
          </div>
          
          <div className="bg-red-950/40 border border-red-500/20 p-4 rounded-xl flex flex-col gap-2 min-w-[200px] w-full md:w-auto">
             <h4 className="text-[10px] font-bold text-red-400 uppercase tracking-widest border-b border-red-500/20 pb-2 mb-1">System Status</h4>
             <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Active AI Core</span>
                <span className="font-mono text-white font-bold">Gemini 3.0</span>
             </div>
             <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">App Version</span>
                <span className="font-mono text-white font-bold">v1.3.0</span>
             </div>
             <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Last Update</span>
                <span className="font-mono text-white font-bold">
                    {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
             </div>
          </div>
       </div>

       {/* Metrics Grid */}
       <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
             <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Total Users</div>
             <div className="text-3xl font-black text-white">{totalUsers}</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
             <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Active (24h)</div>
             <div className="text-3xl font-black text-orange-500">{activeUsers}</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
             <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">New Registrations</div>
             <div className="text-3xl font-black text-blue-500">{newUsers}</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
             <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Avg Readiness</div>
             <div className="text-3xl font-black text-green-500">{avgReadiness}%</div>
          </div>
       </div>

       {/* ANALYTICS INTELLIGENCE SECTION */}
       <h3 className="text-xl font-black text-white uppercase tracking-tight mb-4 flex items-center gap-2">
           Analytics Intelligence
           <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700 font-mono">LIVE DATA</span>
       </h3>
       
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          
          {/* 1. Career Path Distribution */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Top Career Vectors</h4>
              <div className="space-y-4">
                  {sortedPaths.length > 0 ? sortedPaths.map(([path, count], i) => {
                      const percentage = Math.round((count / totalUsers) * 100);
                      return (
                        <div key={i}>
                            <div className="flex justify-between text-xs mb-1">
                                <span className="font-bold text-slate-300 truncate w-3/4">{path}</span>
                                <span className="text-slate-500">{count} ({percentage}%)</span>
                            </div>
                            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-orange-600 h-full" style={{ width: `${percentage}%` }}></div>
                            </div>
                        </div>
                      );
                  }) : (
                      <div className="text-center text-slate-600 text-xs italic py-4">No data available</div>
                  )}
              </div>
          </div>

          {/* 2. Readiness & Activity */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Readiness Distribution</h4>
              <div className="flex items-end justify-between h-32 gap-2 mb-4 px-4">
                  {Object.entries(readinessRanges).map(([label, count], i) => {
                      const max = Math.max(...Object.values(readinessRanges), 1);
                      const height = max > 0 ? (count / max) * 100 : 0;
                      const color = i === 0 ? 'bg-red-600' : i === 1 ? 'bg-orange-500' : i === 2 ? 'bg-yellow-500' : 'bg-green-500';
                      return (
                          <div key={i} className="flex flex-col items-center justify-end w-full h-full group">
                              <div className={`w-full rounded-t ${color} opacity-80 group-hover:opacity-100 transition-all`} style={{ height: `${height}%` }}></div>
                              <div className="text-[9px] text-slate-500 font-bold uppercase mt-2 text-center leading-tight">{label.split(' ')[0]}</div>
                          </div>
                      )
                  })}
              </div>
              <div className="pt-4 border-t border-slate-800">
                  <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-400">System Usage</span>
                      <span className="text-xs font-bold text-blue-500">{Math.round((activeUsers / (totalUsers || 1)) * 100)}% Active</span>
                  </div>
              </div>
          </div>

          {/* 3. Skill Gaps */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
              <h4 className="text-xs font-bold text-red-400 uppercase tracking-widest mb-4">Common Deficiencies</h4>
              <ul className="space-y-3">
                  {topGaps.length > 0 ? topGaps.map(([gap, count], i) => (
                      <li key={i} className="flex items-center justify-between p-2 bg-slate-950 rounded border border-slate-800">
                          <span className="text-xs text-slate-300 font-medium capitalize truncate max-w-[70%]">{gap}</span>
                          <span className="text-[10px] font-bold bg-red-900/30 text-red-400 px-2 py-0.5 rounded">
                              {count} Users
                          </span>
                      </li>
                  )) : (
                     <div className="text-center text-slate-600 text-xs italic py-4">No gap data analyzed</div>
                  )}
              </ul>
          </div>
       </div>

       {/* FEATURE ADOPTION & SENTIMENT */}
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          
          {/* Feature Adoption */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
            <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-4">Feature Adoption Intelligence</h4>
            <div className="space-y-4">
               {[
                 { label: 'AI Strategy Mentor', val: featureUsage.aiMentor, total: totalUsers },
                 { label: 'CV Forge', val: featureUsage.cvOptimization, total: totalUsers },
                 { label: 'Opportunity Analyzer', val: featureUsage.oppEligibility, total: totalUsers },
                 { label: 'Execution Roadmap', val: featureUsage.roadmapExecution, total: usersWithPlan } // Out of users with plan
               ].map((item, i) => {
                 const pct = item.total > 0 ? Math.round((item.val / item.total) * 100) : 0;
                 return (
                   <div key={i} className="flex flex-col">
                      <div className="flex justify-between mb-1">
                         <span className="text-xs font-bold text-slate-300">{item.label}</span>
                         <span className="text-xs text-slate-500">{pct}% ({item.val})</span>
                      </div>
                      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                         <div className="bg-blue-600 h-full rounded-full" style={{width: `${pct}%`}}></div>
                      </div>
                   </div>
                 );
               })}
            </div>
          </div>

          {/* User Sentiment */}
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
             <h4 className="text-xs font-bold text-purple-400 uppercase tracking-widest mb-4">User Sentiment (Calibration Data)</h4>
             {feedbackData.length === 0 ? (
               <div className="text-center text-slate-600 text-xs italic py-4">No feedback data collected yet.</div>
             ) : (
               <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                     <div className="text-[10px] text-slate-500 uppercase font-bold mb-2">Helpfulness</div>
                     {Object.entries(sentiment.helpfulness).map(([key, count]) => (
                        <div key={key} className="flex justify-between text-xs mb-1">
                           <span className="text-slate-300">{key}</span>
                           <span className="text-purple-400 font-bold">{count}</span>
                        </div>
                     ))}
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                     <div className="text-[10px] text-slate-500 uppercase font-bold mb-2">Confidence Impact</div>
                     {Object.entries(sentiment.confidence).map(([key, count]) => (
                        <div key={key} className="flex justify-between text-xs mb-1">
                           <span className="text-slate-300">{key}</span>
                           <span className="text-purple-400 font-bold">{count}</span>
                        </div>
                     ))}
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                     <div className="text-[10px] text-slate-500 uppercase font-bold mb-2">System Pace</div>
                     {Object.entries(sentiment.pace).map(([key, count]) => (
                        <div key={key} className="flex justify-between text-xs mb-1">
                           <span className="text-slate-300">{key}</span>
                           <span className="text-purple-400 font-bold">{count}</span>
                        </div>
                     ))}
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                     <div className="text-[10px] text-slate-500 uppercase font-bold mb-2">Clarity</div>
                     {Object.entries(sentiment.clarity).map(([key, count]) => (
                        <div key={key} className="flex justify-between text-xs mb-1">
                           <span className="text-slate-300">{key}</span>
                           <span className="text-purple-400 font-bold">{count}</span>
                        </div>
                     ))}
                  </div>
               </div>
             )}
          </div>
       </div>

       {/* DATA TABLE */}
       <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-slate-800 flex justify-between items-center">
             <h3 className="font-bold text-slate-200 uppercase tracking-wider text-sm">Active Agents ({users.length})</h3>
             <button 
               onClick={() => setUsers(authService.getAdminData() as UserSummary[])}
               className="text-xs font-bold text-slate-500 hover:text-white uppercase"
             >
               Refresh Data
             </button>
          </div>
          
          <div className="overflow-x-auto">
             <table className="w-full text-left text-sm text-slate-400">
                <thead className="bg-slate-950 text-slate-500 font-bold uppercase text-xs">
                   <tr>
                      <th className="p-4">Identifier</th>
                      <th className="p-4">Location</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Target Vector</th>
                      <th className="p-4">Readiness</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                   {users.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center italic text-slate-600">No agents registered in the system.</td>
                      </tr>
                   ) : (
                      users.map((u) => (
                         <tr key={u.username} className="hover:bg-slate-800/50 transition-colors">
                            <td className="p-4 font-mono text-white font-bold">{u.username}</td>
                            <td className="p-4">{u.location}</td>
                            <td className="p-4">
                               <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                                  u.lastState === 'DASHBOARD' ? 'bg-green-900/30 text-green-400' :
                                  u.lastState === 'FORGING' ? 'bg-orange-900/30 text-orange-400' :
                                  'bg-slate-800 text-slate-500'
                               }`}>
                                  {u.lastState}
                               </span>
                            </td>
                            <td className="p-4 text-slate-300">{u.planTitle}</td>
                            <td className="p-4">
                               {u.readinessScore > 0 ? (
                                  <span className={`${
                                     u.readinessScore > 75 ? 'text-green-500' :
                                     u.readinessScore > 50 ? 'text-yellow-500' : 'text-red-500'
                                  } font-bold`}>{u.readinessScore}%</span>
                               ) : (
                                  <span className="text-slate-600">-</span>
                               )}
                            </td>
                         </tr>
                      ))
                   )}
                </tbody>
             </table>
          </div>
       </div>
    </div>
  );
};

export default AdminDashboard;
