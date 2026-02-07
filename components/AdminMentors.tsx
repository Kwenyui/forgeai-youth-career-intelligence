
import React, { useState, useEffect } from 'react';
import { Mentor } from '../types';
import { authService } from '../services/authService';

const AdminMentors: React.FC = () => {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [view, setView] = useState<'Active' | 'Pending'>('Active');
  
  // Review Mode State
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [adminNotes, setAdminNotes] = useState('');

  useEffect(() => {
    refreshList();
  }, []);

  const refreshList = () => {
      setMentors(authService.getMentors(true));
  };

  const handleStatusChange = (id: string, status: 'Approved' | 'Rejected') => {
      // Save notes first if changed
      if (selectedMentor && selectedMentor.id === id && adminNotes !== selectedMentor.adminNotes) {
         authService.updateMentorProfile(id, { adminNotes });
      }
      authService.updateMentorStatus(id, status);
      setSelectedMentor(null);
      refreshList();
  };

  const handleDelete = (id: string) => {
      if (confirm('Are you sure you want to remove this mentor?')) {
          authService.deleteMentor(id);
          setSelectedMentor(null);
          refreshList();
      }
  };

  const openReview = (mentor: Mentor) => {
      setSelectedMentor(mentor);
      setAdminNotes(mentor.adminNotes || '');
  };

  const handleSaveNotes = () => {
      if (selectedMentor) {
          authService.updateMentorProfile(selectedMentor.id, { adminNotes });
          // Update local state to reflect save
          setSelectedMentor({ ...selectedMentor, adminNotes });
          refreshList();
          alert('Internal notes saved.');
      }
  };

  const activeMentors = mentors.filter(m => m.status === 'Approved');
  const pendingMentors = mentors.filter(m => m.status === 'Pending');
  const incompleteMentors = mentors.filter(m => m.status === 'Not Submitted');
  // Combine Pending and Incomplete for the "Pending" view
  const displayedMentors = view === 'Active' 
    ? activeMentors 
    : [...pendingMentors, ...incompleteMentors];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden mt-8 transition-all duration-300">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-950/30">
            <div className="flex items-center gap-4">
                <div>
                    <h3 className="font-bold text-white uppercase tracking-wider text-sm">Mentor Governance</h3>
                    <p className="text-xs text-slate-500">Manage profiles and approvals.</p>
                </div>
                <div className="flex bg-slate-950 rounded-lg p-1 border border-slate-800">
                    <button 
                        onClick={() => { setView('Active'); setSelectedMentor(null); }} 
                        className={`px-3 py-1 text-xs font-bold rounded ${view === 'Active' ? 'bg-slate-800 text-white' : 'text-slate-500'}`}
                    >
                        Active ({activeMentors.length})
                    </button>
                    <button 
                        onClick={() => { setView('Pending'); setSelectedMentor(null); }} 
                        className={`px-3 py-1 text-xs font-bold rounded ${view === 'Pending' ? 'bg-orange-900/40 text-orange-400' : 'text-slate-500'} relative`}
                    >
                        Applications ({pendingMentors.length + incompleteMentors.length})
                        {pendingMentors.length > 0 && <span className="absolute top-0 right-0 w-2 h-2 bg-orange-500 rounded-full animate-pulse"></span>}
                    </button>
                </div>
            </div>
        </div>

        {selectedMentor ? (
            /* DETAILED REVIEW MODE */
            <div className="p-6 bg-slate-950/50 animate-in fade-in slide-in-from-right-4">
                <div className="flex justify-between items-start mb-6">
                    <button onClick={() => setSelectedMentor(null)} className="text-slate-500 hover:text-white text-xs font-bold uppercase flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                        Back to List
                    </button>
                    <div className="flex gap-2">
                         {selectedMentor.status !== 'Approved' && (
                             <button onClick={() => handleStatusChange(selectedMentor.id, 'Approved')} className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded font-bold text-xs uppercase shadow-lg shadow-green-900/20">Approve Application</button>
                         )}
                         {selectedMentor.status !== 'Rejected' && (
                             <button onClick={() => handleStatusChange(selectedMentor.id, 'Rejected')} className="bg-red-900/50 border border-red-500/50 hover:bg-red-900 text-red-200 px-4 py-2 rounded font-bold text-xs uppercase">Reject</button>
                         )}
                         <button onClick={() => handleDelete(selectedMentor.id)} className="text-slate-500 hover:text-red-500 px-4 py-2 rounded font-bold text-xs uppercase">Delete</button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Applicant Profile */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="flex items-start gap-4">
                            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center text-2xl border border-slate-700 overflow-hidden">
                                {selectedMentor.imageUrl ? <img src={selectedMentor.imageUrl} className="w-full h-full object-cover" alt="" /> : "🧑‍💼"}
                            </div>
                            <div>
                                <h2 className="text-2xl font-black text-white">{selectedMentor.name}</h2>
                                <p className="text-orange-400 font-bold">{selectedMentor.role} @ {selectedMentor.company}</p>
                                <p className="text-slate-500 text-xs mt-1">{selectedMentor.experienceYears} Years Experience</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                             <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
                                 <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Expertise Tags</h5>
                                 <div className="flex flex-wrap gap-2">
                                     {selectedMentor.tags.length > 0 ? selectedMentor.tags.map(t => <span key={t} className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded border border-slate-700">{t}</span>) : <span className="text-slate-600 text-xs italic">No tags</span>}
                                 </div>
                             </div>
                             <div className="bg-slate-900 p-4 rounded-lg border border-slate-800">
                                 <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Focus Areas</h5>
                                 <div className="flex flex-wrap gap-2">
                                     {selectedMentor.focusAreas.length > 0 ? selectedMentor.focusAreas.map(t => <span key={t} className="text-xs bg-slate-800 text-orange-300 px-2 py-1 rounded border border-slate-700">{t}</span>) : <span className="text-slate-600 text-xs italic">No focus areas</span>}
                                 </div>
                             </div>
                        </div>

                        <div className="space-y-4">
                            <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
                                <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Public Bio</h5>
                                <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{selectedMentor.bio || 'No bio provided.'}</p>
                            </div>
                            
                            <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
                                <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 text-orange-500">Screening: Motivation Statement</h5>
                                <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{selectedMentor.motivation || 'No motivation statement provided.'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Admin Governance Panel */}
                    <div className="space-y-6">
                        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
                            <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Verification Data</h5>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs text-slate-500 block mb-1">Email</label>
                                    <div className="text-sm text-white font-mono bg-slate-950 p-2 rounded border border-slate-800 break-all">{selectedMentor.email || 'N/A'}</div>
                                </div>
                                <div>
                                    <label className="text-xs text-slate-500 block mb-1">LinkedIn</label>
                                    {selectedMentor.linkedin ? (
                                        <a href={selectedMentor.linkedin} target="_blank" rel="noreferrer" className="text-sm text-blue-400 hover:underline block truncate">{selectedMentor.linkedin}</a>
                                    ) : <span className="text-sm text-slate-600">Not provided</span>}
                                </div>
                                <div>
                                    <label className="text-xs text-slate-500 block mb-1">Portfolio / Website</label>
                                    {selectedMentor.portfolio ? (
                                        <a href={selectedMentor.portfolio} target="_blank" rel="noreferrer" className="text-sm text-blue-400 hover:underline block truncate">{selectedMentor.portfolio}</a>
                                    ) : <span className="text-sm text-slate-600">Not provided</span>}
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
                            <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Internal Admin Notes</h5>
                            <textarea 
                                className="w-full bg-slate-950 border border-slate-700 p-3 rounded text-sm text-slate-300 focus:border-orange-500 outline-none h-32 resize-none"
                                placeholder="Add notes about vetting, interview, or restrictions..."
                                value={adminNotes}
                                onChange={e => setAdminNotes(e.target.value)}
                            />
                            <button 
                                onClick={handleSaveNotes}
                                className="w-full mt-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold py-2 rounded transition-colors"
                            >
                                Save Notes
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        ) : (
            /* LIST VIEW */
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-400">
                    <thead className="bg-slate-950 text-slate-500 font-bold uppercase text-xs">
                        <tr>
                            <th className="p-4">Name / Role</th>
                            <th className="p-4">Company</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Tags</th>
                            <th className="p-4 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {displayedMentors.length === 0 ? (
                            <tr><td colSpan={5} className="p-8 text-center italic text-slate-600">No mentors found in this category.</td></tr>
                        ) : (
                            displayedMentors.map(mentor => (
                                <tr key={mentor.id} className="hover:bg-slate-800/50 transition-colors">
                                    <td className="p-4">
                                        <div className="font-bold text-white">{mentor.name}</div>
                                        <div className="text-xs text-slate-500">{mentor.role}</div>
                                    </td>
                                    <td className="p-4">{mentor.company}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                                            mentor.status === 'Approved' ? 'bg-green-900/30 text-green-400' :
                                            mentor.status === 'Pending' ? 'bg-yellow-900/30 text-yellow-400' :
                                            mentor.status === 'Rejected' ? 'bg-red-900/30 text-red-400' :
                                            'bg-slate-800 text-slate-500'
                                        }`}>
                                            {mentor.status === 'Not Submitted' ? 'Incomplete' : mentor.status}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex gap-1 flex-wrap max-w-[200px]">
                                            {mentor.tags.slice(0, 2).map(t => <span key={t} className="text-[10px] bg-slate-800 px-1.5 rounded">{t}</span>)}
                                            {mentor.tags.length > 2 && <span className="text-[10px] text-slate-500">+{mentor.tags.length - 2}</span>}
                                        </div>
                                    </td>
                                    <td className="p-4 text-right">
                                        <button 
                                            onClick={() => openReview(mentor)}
                                            className="bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded text-xs font-bold uppercase transition-colors"
                                        >
                                            Review
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        )}
    </div>
  );
};

export default AdminMentors;
