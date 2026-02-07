
import React, { useState, useEffect } from 'react';
import { Mentor, CareerPlan } from '../types';
import { authService } from '../services/authService';

interface MentorsViewProps {
  onBack: () => void;
  userPlan: CareerPlan | null;
}

const MentorsView: React.FC<MentorsViewProps> = ({ onBack, userPlan }) => {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [filterTag, setFilterTag] = useState('All');
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [notifyEmail, setNotifyEmail] = useState('');
  const [isNotified, setIsNotified] = useState(false);

  useEffect(() => {
    setMentors(authService.getMentors(false));
  }, []);

  // Derive relevant tags from User Plan
  const suggestedTags = userPlan ? ['All', ...userPlan.targetSkills.slice(0, 3), userPlan.primaryDirection.title] : ['All'];
  
  // Extract all unique tags from available mentors plus suggested
  const allTags = Array.from(new Set([
      'All',
      ...mentors.flatMap(m => m.tags),
      ...(userPlan ? [userPlan.primaryDirection.title.split(' ')[0]] : [])
  ]));

  const filteredMentors = filterTag === 'All' 
    ? mentors 
    : mentors.filter(m => m.tags.some(t => t.toLowerCase().includes(filterTag.toLowerCase())) || m.role.toLowerCase().includes(filterTag.toLowerCase()));

  const handleNotifySubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setIsNotified(true);
      setTimeout(() => {
          setSelectedMentor(null);
          setIsNotified(false);
          setNotifyEmail('');
      }, 2000);
  };

  return (
    <div className="max-w-6xl mx-auto p-6 animate-in fade-in duration-500 pb-20">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 border-b border-slate-800 pb-6">
        <div>
           <button 
             onClick={onBack}
             className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest mb-4"
           >
             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
             Return to Dashboard
           </button>
           <h1 className="text-3xl font-black text-white uppercase tracking-tight">Mentor Access</h1>
           <p className="text-slate-400 text-sm mt-1 max-w-2xl">
              Connect with vetted industry veterans who have walked the path you are forging.
              <span className="block text-orange-500 font-bold mt-1 text-xs uppercase tracking-wide">
                 ⚠️ Live Booking System Coming Soon
              </span>
           </p>
        </div>
      </div>

      {/* FILTERS */}
      <div className="mb-8 overflow-x-auto pb-2">
         <div className="flex gap-2">
            {allTags.slice(0, 8).map(tag => (
                <button
                   key={tag}
                   onClick={() => setFilterTag(tag)}
                   className={`px-4 py-2 rounded-full text-xs font-bold uppercase whitespace-nowrap transition-all ${
                       filterTag === tag 
                       ? 'bg-orange-600 text-white' 
                       : 'bg-slate-900 border border-slate-800 text-slate-400 hover:border-slate-600'
                   }`}
                >
                   {tag}
                </button>
            ))}
         </div>
      </div>

      {/* MENTOR GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMentors.length > 0 ? (
              filteredMentors.map(mentor => (
                  <div key={mentor.id} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden group hover:border-orange-500/30 transition-all flex flex-col">
                      <div className="p-6 flex-1">
                          <div className="flex justify-between items-start mb-4">
                              <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-xl border border-slate-700">
                                 {mentor.imageUrl ? <img src={mentor.imageUrl} className="w-full h-full rounded-full object-cover" alt="" /> : "🧑‍💼"}
                              </div>
                              <span className="text-[10px] font-bold bg-slate-950 text-slate-400 px-2 py-1 rounded border border-slate-800">
                                 {mentor.experienceYears}+ Yrs Exp
                              </span>
                          </div>
                          
                          <h3 className="text-lg font-bold text-white mb-1">{mentor.name}</h3>
                          <p className="text-sm text-orange-400 font-medium mb-3">{mentor.role} at {mentor.company}</p>
                          
                          <p className="text-sm text-slate-400 leading-relaxed mb-4 line-clamp-3">
                              "{mentor.bio}"
                          </p>

                          <div className="flex flex-wrap gap-1.5 mb-4">
                              {mentor.focusAreas.map(area => (
                                  <span key={area} className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                                      {area}
                                  </span>
                              ))}
                          </div>
                      </div>

                      <div className="p-4 border-t border-slate-800 bg-slate-950/30">
                          <button 
                             onClick={() => setSelectedMentor(mentor)}
                             className="w-full py-2 rounded-lg font-bold text-xs uppercase tracking-wider bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white transition-all flex items-center justify-center gap-2"
                          >
                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                             Notify When Available
                          </button>
                      </div>
                  </div>
              ))
          ) : (
              <div className="col-span-full py-20 text-center">
                  <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-600 text-2xl">
                      🔍
                  </div>
                  <h3 className="text-slate-400 font-bold">No mentors found matching criteria.</h3>
                  <button onClick={() => setFilterTag('All')} className="text-orange-500 text-sm mt-2 hover:underline">Clear Filters</button>
              </div>
          )}
      </div>

      {/* NOTIFY MODAL */}
      {selectedMentor && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
              <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl p-6 shadow-2xl relative">
                  <button 
                    onClick={() => setSelectedMentor(null)}
                    className="absolute top-4 right-4 text-slate-500 hover:text-white"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>

                  {!isNotified ? (
                      <form onSubmit={handleNotifySubmit} className="text-center">
                          <div className="w-16 h-16 bg-orange-600/10 rounded-full flex items-center justify-center mx-auto mb-4 text-orange-500 border border-orange-500/20">
                              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          </div>
                          <h3 className="text-xl font-black text-white mb-2">Booking Unavailable</h3>
                          <p className="text-sm text-slate-400 mb-6">
                              {selectedMentor.name} is currently onboarding. Join the priority waitlist to be notified immediately when their calendar opens.
                          </p>
                          
                          <input 
                             type="email" 
                             required
                             value={notifyEmail}
                             onChange={(e) => setNotifyEmail(e.target.value)}
                             placeholder="Enter your email address"
                             className="w-full bg-slate-950 border border-slate-800 p-3 rounded-lg text-white mb-4 focus:border-orange-500 outline-none"
                          />
                          
                          <button 
                            type="submit"
                            className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-3 rounded-lg transition-all"
                          >
                             JOIN PRIORITY WAITLIST
                          </button>
                      </form>
                  ) : (
                      <div className="text-center py-8">
                          <div className="w-16 h-16 bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4 text-green-500 border border-green-500/20">
                              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                          </div>
                          <h3 className="text-xl font-black text-white mb-2">You're on the list!</h3>
                          <p className="text-sm text-slate-400">We will contact you as soon as {selectedMentor.name} opens slots.</p>
                      </div>
                  )}
              </div>
          </div>
      )}
    </div>
  );
};

export default MentorsView;
