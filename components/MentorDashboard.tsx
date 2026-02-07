
import React, { useState } from 'react';
import { Mentor } from '../types';
import { authService } from '../services/authService';

interface MentorDashboardProps {
  mentor: Mentor;
  onUpdate: () => void; // Trigger refresh in App
}

const MentorDashboard: React.FC<MentorDashboardProps> = ({ mentor, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Mentor>>(mentor);

  const handleSave = (e: React.FormEvent) => {
      e.preventDefault();
      authService.updateMentorProfile(mentor.id, editForm);
      setIsEditing(false);
      onUpdate();
  };

  const toggleVisibility = () => {
      authService.updateMentorProfile(mentor.id, { isVisible: !mentor.isVisible });
      onUpdate();
  };

  if (mentor.status === 'Pending' || mentor.status === 'Rejected') {
      return (
          <div className="max-w-4xl mx-auto p-6 py-20 text-center animate-in zoom-in-95 duration-500">
              <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl border-4 ${mentor.status === 'Pending' ? 'bg-yellow-900/20 border-yellow-600 text-yellow-500' : 'bg-red-900/20 border-red-600 text-red-500'}`}>
                  {mentor.status === 'Pending' ? '⏳' : '🛑'}
              </div>
              <h1 className="text-3xl font-black text-white uppercase tracking-tight mb-4">
                  Application {mentor.status}
              </h1>
              <p className="text-slate-400 max-w-lg mx-auto leading-relaxed">
                  {mentor.status === 'Pending' 
                    ? "Your mentor profile is currently under review by our governance team. We verify all mentors to ensure high-quality guidance for our users. You will receive an email once your status changes."
                    : "Unfortunately, your application to become a mentor has not been approved at this time. This may be due to a lack of verifiable experience or misalignment with our current focus areas."}
              </p>
          </div>
      );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8 animate-in fade-in duration-500 pb-20">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-6 gap-4">
            <div>
                <div className="flex items-center gap-3 mb-1">
                   <h1 className="text-3xl font-black text-white uppercase tracking-tight">Mentor Command Center</h1>
                   <span className="bg-green-600/20 text-green-500 border border-green-600/30 px-2 py-0.5 rounded text-xs font-bold uppercase">Verified</span>
                </div>
                <p className="text-slate-400 text-sm">Manage your public profile and availability.</p>
            </div>
            
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-lg border border-slate-800">
                    <span className={`w-2 h-2 rounded-full ${mentor.isVisible ? 'bg-green-500 animate-pulse' : 'bg-slate-600'}`}></span>
                    <span className="text-xs font-bold text-slate-300 uppercase mr-2">{mentor.isVisible ? 'Publicly Visible' : 'Hidden'}</span>
                    <button 
                       onClick={toggleVisibility}
                       className="text-xs bg-slate-800 hover:bg-slate-700 text-white px-3 py-1 rounded transition-colors"
                    >
                        {mentor.isVisible ? 'Hide Profile' : 'Go Live'}
                    </button>
                </div>
            </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Booking Requests</h4>
                <div className="text-3xl font-black text-white">0</div>
                <p className="text-xs text-orange-500 mt-2">Bookings currently disabled system-wide.</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Profile Views</h4>
                <div className="text-3xl font-black text-white">--</div>
                <p className="text-xs text-slate-500 mt-2">Analytics coming soon.</p>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl">
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Reputation Score</h4>
                <div className="text-3xl font-black text-white">5.0</div>
                <p className="text-xs text-slate-500 mt-2">Based on initial vetting.</p>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* LEFT COL: Profile Editor */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                    <h3 className="font-bold text-white uppercase tracking-wider text-sm">Public Profile</h3>
                    <button 
                    onClick={() => setIsEditing(!isEditing)}
                    className="text-blue-400 hover:text-white text-xs font-bold uppercase"
                    >
                    {isEditing ? 'Cancel Editing' : 'Edit Profile'}
                    </button>
                </div>

                {isEditing ? (
                    <form onSubmit={handleSave} className="p-6 space-y-6 bg-slate-950/50">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">Name</label>
                                <input className="w-full bg-slate-900 border border-slate-700 p-2 rounded text-white" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">Role</label>
                                <input className="w-full bg-slate-900 border border-slate-700 p-2 rounded text-white" value={editForm.role} onChange={e => setEditForm({...editForm, role: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">Company</label>
                                <input className="w-full bg-slate-900 border border-slate-700 p-2 rounded text-white" value={editForm.company} onChange={e => setEditForm({...editForm, company: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 mb-1">Experience (Years)</label>
                                <input type="number" className="w-full bg-slate-900 border border-slate-700 p-2 rounded text-white" value={editForm.experienceYears} onChange={e => setEditForm({...editForm, experienceYears: parseInt(e.target.value)})} />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1">Bio</label>
                            <textarea className="w-full bg-slate-900 border border-slate-700 p-2 rounded text-white h-24" value={editForm.bio} onChange={e => setEditForm({...editForm, bio: e.target.value})} />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1">Portfolio URL</label>
                            <input className="w-full bg-slate-900 border border-slate-700 p-2 rounded text-white" value={editForm.portfolio} onChange={e => setEditForm({...editForm, portfolio: e.target.value})} placeholder="https://..." />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1">Tags (Comma separated)</label>
                            <input className="w-full bg-slate-900 border border-slate-700 p-2 rounded text-white" value={editForm.tags?.join(', ')} onChange={e => setEditForm({...editForm, tags: e.target.value.split(',').map(s=>s.trim())})} />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1">Focus Areas (Comma separated)</label>
                            <input className="w-full bg-slate-900 border border-slate-700 p-2 rounded text-white" value={editForm.focusAreas?.join(', ')} onChange={e => setEditForm({...editForm, focusAreas: e.target.value.split(',').map(s=>s.trim())})} />
                        </div>
                        <button type="submit" className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded font-bold text-sm">Save Changes</button>
                    </form>
                ) : (
                    <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="col-span-1 flex flex-col items-center text-center">
                            <div className="w-32 h-32 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-4xl mb-4 overflow-hidden">
                                {mentor.imageUrl ? <img src={mentor.imageUrl} className="w-full h-full object-cover" alt="" /> : "🧑‍💼"}
                            </div>
                            <h2 className="text-xl font-bold text-white">{mentor.name}</h2>
                            <p className="text-orange-400 text-sm">{mentor.role}</p>
                            <p className="text-slate-500 text-xs uppercase tracking-wide mt-1">{mentor.company}</p>
                            
                            {mentor.portfolio && (
                                <a href={mentor.portfolio} target="_blank" rel="noopener noreferrer" className="mt-4 text-xs font-bold text-blue-400 hover:text-white flex items-center gap-1">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                                    View Portfolio
                                </a>
                            )}
                        </div>
                        <div className="col-span-2 space-y-4">
                            <div>
                                <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">About</h5>
                                <p className="text-slate-300 text-sm leading-relaxed">"{mentor.bio}"</p>
                            </div>
                            <div>
                                <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Expertise</h5>
                                <div className="flex flex-wrap gap-2">
                                    {mentor.tags.map(t => <span key={t} className="text-xs bg-slate-800 text-blue-300 px-2 py-1 rounded">{t}</span>)}
                                </div>
                            </div>
                            <div>
                                <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Mentorship Focus</h5>
                                <div className="flex flex-wrap gap-2">
                                    {mentor.focusAreas.map(t => <span key={t} className="text-xs bg-slate-800 text-orange-300 px-2 py-1 rounded">{t}</span>)}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* RIGHT COL: Settings & Future Features */}
            <div className="space-y-6">
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden p-6 relative">
                    <div className="absolute top-2 right-2 px-2 py-1 bg-yellow-900/40 border border-yellow-600/30 text-yellow-500 text-[10px] font-bold uppercase rounded">Coming Soon</div>
                    <h3 className="font-bold text-white uppercase tracking-wider text-sm mb-4">Availability & Pricing</h3>
                    <div className="space-y-4 opacity-50 pointer-events-none grayscale">
                         <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1">Hourly Rate (USD)</label>
                            <input className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-slate-400" value="$50.00" readOnly />
                         </div>
                         <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1">Availability Window</label>
                            <select className="w-full bg-slate-950 border border-slate-800 p-2 rounded text-slate-400">
                                <option>Weekends Only</option>
                                <option>Weekdays (Evening)</option>
                            </select>
                         </div>
                         <button className="w-full bg-slate-800 text-slate-400 py-2 rounded text-xs font-bold">Update Settings</button>
                    </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden p-6">
                     <h3 className="font-bold text-white uppercase tracking-wider text-sm mb-2">Account Status</h3>
                     <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                        <span>Profile Visibility</span>
                        <span className={mentor.isVisible ? 'text-green-500 font-bold' : 'text-slate-500'}>{mentor.isVisible ? 'Active' : 'Hidden'}</span>
                     </div>
                     <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Governance Check</span>
                        <span className="text-green-500 font-bold">Passed</span>
                     </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default MentorDashboard;
