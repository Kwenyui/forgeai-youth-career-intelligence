
import React, { useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { UserFeedback, AppRating, ActivityLog } from '../types';
import AdminMentors from './AdminMentors';

interface UserSummary {
  username: string;
  fullName: string;
  hasPlan: boolean;
  planTitle: string;
  roadmapCount: number;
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
  // Gamification
  level: number;
  xp: number;
  badges: number;
}

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [ratings, setRatings] = useState<AppRating[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [ratingFilter, setRatingFilter] = useState<number | 'All'>('All');

  const fetchData = () => {
    // Explicit casting because we know authService return structure updated
    const adminData = authService.getAdminData() as any;
    setUsers(adminData.users);
    setActivityLogs(adminData.activityLog);
    setRatings(authService.getAllAppRatings());
  };

  useEffect(() => {
    fetchData();
    // Simulate real-time monitoring by polling every 5s
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  // Metrics Calculation
  const totalUsers = users.length;
  const now = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;
  
  const activeUsers = users.filter(u => u.lastActive > 0 && (now - u.lastActive) < oneDayMs).length;
  const newUsers24h = users.filter(u => u.registeredAt > 0 && (now - u.registeredAt) < oneDayMs).length;
  
  // Returning Users
  const returningUsers24h = users.filter(u => 
    u.lastActive > 0 && 
    (now - u.lastActive) < oneDayMs && 
    (now - u.registeredAt) > oneDayMs
  ).length;

  const averageAppRating = ratings.length > 0 
    ? (ratings.reduce((acc, curr) => acc + curr.rating, 0) / ratings.length).toFixed(1) 
    : '0.0';

  const recentLogs = activityLogs.sort((a,b) => b.timestamp - a.timestamp).slice(0, 50);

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
             <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Total Users</span>
                <span className="font-mono text-white font-bold">{totalUsers}</span>
             </div>
             <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">New (24h)</span>
                <span className="font-mono text-green-400 font-bold">+{newUsers24h}</span>
             </div>
             <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Returning</span>
                <span className="font-mono text-blue-400 font-bold">{returningUsers24h}</span>
             </div>
          </div>
       </div>

       {/* LIVE ACTIVITY FEED & STATS */}
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
           <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col max-h-96">
               <div className="p-4 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center">
                   <h3 className="font-bold text-white uppercase tracking-wider text-xs">Live Activity Feed</h3>
                   <div className="flex items-center gap-1.5">
                       <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                       <span className="text-[10px] text-red-500 font-bold uppercase">Live</span>
                   </div>
               </div>
               <div className="flex-1 overflow-y-auto p-4 space-y-2">
                   {recentLogs.length === 0 ? (
                       <div className="text-center text-slate-600 text-xs italic py-8">No system activity recorded yet.</div>
                   ) : (
                       recentLogs.map(log => (
                           <div key={log.id} className="flex gap-3 text-xs border-b border-slate-800/50 pb-2 last:border-0 last:pb-0">
                               <div className="font-mono text-slate-500 min-w-[60px]">
                                   {new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                               </div>
                               <div>
                                   <span className={`font-bold mr-2 ${
                                       log.action === 'REGISTER' ? 'text-green-400' :
                                       log.action === 'FORGE_PLAN' ? 'text-orange-400' :
                                       log.action === 'LOGIN' ? 'text-blue-400' : 
                                       log.action === 'EARN_XP' ? 'text-yellow-400' : 'text-slate-300'
                                   }`}>
                                       [{log.action}]
                                   </span>
                                   <span className="text-slate-300 font-bold mr-1">{log.username}</span>
                                   <span className="text-slate-500">{log.details}</span>
                               </div>
                           </div>
                       ))
                   )}
               </div>
           </div>

           <div className="space-y-4">
               <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                   <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Active (24h)</div>
                   <div className="text-3xl font-black text-orange-500">{activeUsers}</div>
               </div>
               <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl">
                   <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">User Satisfaction</div>
                   <div className="text-3xl font-black text-yellow-500 flex items-center gap-1">
                       {averageAppRating} <span className="text-sm text-slate-500 font-normal">/ 5.0</span>
                   </div>
                   <div className="text-xs text-slate-500 mt-2">{ratings.length} ratings submitted</div>
               </div>
           </div>
       </div>

       {/* MENTOR MANAGEMENT */}
       <AdminMentors />

       {/* USER DATA TABLE */}
       <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden mt-8">
          <div className="p-6 border-b border-slate-800 flex justify-between items-center">
             <h3 className="font-bold text-slate-200 uppercase tracking-wider text-sm">Registered Agents ({users.length})</h3>
             <button 
               onClick={fetchData}
               className="text-xs font-bold text-slate-500 hover:text-white uppercase"
             >
               Refresh
             </button>
          </div>
          
          <div className="overflow-x-auto">
             <table className="w-full text-left text-sm text-slate-400">
                <thead className="bg-slate-950 text-slate-500 font-bold uppercase text-xs">
                   <tr>
                      <th className="p-4">User</th>
                      <th className="p-4">Location</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-center">Rank</th>
                      <th className="p-4 text-center">XP</th>
                      <th className="p-4">Readiness</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                   {users.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center italic text-slate-600">No agents registered in the system.</td>
                      </tr>
                   ) : (
                      users.map((u) => (
                         <tr key={u.username} className="hover:bg-slate-800/50 transition-colors">
                            <td className="p-4">
                                <div className="font-bold text-white">{u.username}</div>
                                <div className="text-xs text-slate-500">{u.fullName !== 'N/A' ? u.fullName : ''}</div>
                            </td>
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
                            <td className="p-4 font-mono text-center">
                                <span className="bg-slate-800 px-2 py-1 rounded text-orange-400 font-bold">Lvl {u.level}</span>
                            </td>
                            <td className="p-4 font-mono text-center text-white">{u.xp}</td>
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
