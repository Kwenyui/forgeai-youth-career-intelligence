
import React, { useState } from 'react';
import { authService } from '../services/authService';
import { Mentor } from '../types';

interface MentorOnboardingProps {
  username: string;
  onComplete: () => void;
}

const MentorOnboarding: React.FC<MentorOnboardingProps> = ({ username, onComplete }) => {
  const [formData, setFormData] = useState<Partial<Mentor>>({
    name: '',
    role: '',
    company: '',
    experienceYears: 0,
    bio: '',
    email: '',
    linkedin: '',
    portfolio: '',
    motivation: '',
    tags: [],
    focusAreas: []
  });

  const [currentTag, setCurrentTag] = useState('');
  const [currentFocus, setCurrentFocus] = useState('');
  const [error, setError] = useState<string | null>(null);

  const addItem = (item: string, list: string[], field: 'tags' | 'focusAreas') => {
    if (item.trim() && !list.includes(item.trim())) {
        setFormData({ ...formData, [field]: [...list, item.trim()] });
    }
  };

  const removeItem = (item: string, list: string[], field: 'tags' | 'focusAreas') => {
      setFormData({ ...formData, [field]: list.filter(i => i !== item) });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!formData.name || !formData.role || !formData.experienceYears) {
        setError("Please fill in all identity fields.");
        return;
    }
    
    if ((formData.bio?.length || 0) < 50) {
        setError("Bio is too short. Please provide at least 50 characters describing your background.");
        return;
    }

    if ((formData.motivation?.length || 0) < 50) {
        setError("Motivation statement is too short. Please explain why you want to mentor in detail (>50 chars).");
        return;
    }

    // Submit Application
    authService.submitMentorApplication(username, {
        name: formData.name,
        role: formData.role,
        company: formData.company || 'Freelance',
        experienceYears: formData.experienceYears,
        bio: formData.bio || '',
        tags: formData.tags || [],
        focusAreas: formData.focusAreas || [],
        isVisible: false,
        email: formData.email,
        linkedin: formData.linkedin,
        portfolio: formData.portfolio,
        motivation: formData.motivation
    } as any);

    onComplete();
  };

  return (
    <div className="max-w-3xl mx-auto p-6 py-12 animate-in fade-in duration-500">
        <div className="mb-8">
            <h1 className="text-3xl font-black text-white uppercase tracking-tight mb-2">Mentor Application</h1>
            <p className="text-slate-400">Join the ForgeAI network. Your expertise can build the next generation of executors.</p>
        </div>

        {error && (
            <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-4 rounded-xl mb-6 flex items-start gap-3">
                <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <span className="text-sm font-bold">{error}</span>
            </div>
        )}

        <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 p-8 rounded-2xl space-y-8 shadow-xl">
            
            {/* 1. Identity */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-2 flex items-center gap-2">
                    <span className="bg-orange-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
                    Professional Identity
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">Full Name <span className="text-red-500">*</span></label>
                        <input className="w-full bg-slate-950 border border-slate-700 p-3 rounded text-white focus:border-orange-500 outline-none transition-colors" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required placeholder="Dr. Jane Doe" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">Current Role <span className="text-red-500">*</span></label>
                        <input className="w-full bg-slate-950 border border-slate-700 p-3 rounded text-white focus:border-orange-500 outline-none transition-colors" value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} required placeholder="Senior Engineer" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">Company / Organization <span className="text-red-500">*</span></label>
                        <input className="w-full bg-slate-950 border border-slate-700 p-3 rounded text-white focus:border-orange-500 outline-none transition-colors" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} required placeholder="Tech Corp" />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">Experience (Years) <span className="text-red-500">*</span></label>
                        <input type="number" className="w-full bg-slate-950 border border-slate-700 p-3 rounded text-white focus:border-orange-500 outline-none transition-colors" value={formData.experienceYears} onChange={e => setFormData({...formData, experienceYears: parseInt(e.target.value)})} required />
                    </div>
                </div>
            </div>

            {/* 2. Expertise */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-2 flex items-center gap-2">
                    <span className="bg-orange-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span>
                    Expertise
                </h3>
                <div>
                     <label className="block text-xs font-bold text-slate-500 mb-2">Industry Tags (Press Enter to add)</label>
                     <div className="flex gap-2 mb-3">
                        <input 
                            value={currentTag} 
                            onChange={e => setCurrentTag(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addItem(currentTag, formData.tags || [], 'tags'), setCurrentTag(''))}
                            className="flex-1 bg-slate-950 border border-slate-700 p-3 rounded text-white focus:border-orange-500 outline-none transition-colors"
                            placeholder="e.g. Software, Finance, Marketing" 
                        />
                        <button type="button" onClick={() => (addItem(currentTag, formData.tags || [], 'tags'), setCurrentTag(''))} className="bg-slate-800 px-4 rounded font-bold text-sm border border-slate-700 hover:bg-slate-700">Add</button>
                     </div>
                     <div className="flex flex-wrap gap-2">
                        {formData.tags?.map(t => (
                            <span key={t} className="bg-blue-900/30 text-blue-400 px-2 py-1 rounded text-xs font-bold flex items-center gap-1">
                                {t} <button type="button" onClick={() => removeItem(t, formData.tags || [], 'tags')} className="hover:text-white">&times;</button>
                            </span>
                        ))}
                     </div>
                </div>

                 <div>
                     <label className="block text-xs font-bold text-slate-500 mb-2">Mentorship Focus Areas (Press Enter to add)</label>
                     <div className="flex gap-2 mb-3">
                        <input 
                            value={currentFocus} 
                            onChange={e => setCurrentFocus(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addItem(currentFocus, formData.focusAreas || [], 'focusAreas'), setCurrentFocus(''))}
                            className="flex-1 bg-slate-950 border border-slate-700 p-3 rounded text-white focus:border-orange-500 outline-none transition-colors"
                            placeholder="e.g. CV Review, Career Strategy, Interview Prep" 
                        />
                        <button type="button" onClick={() => (addItem(currentFocus, formData.focusAreas || [], 'focusAreas'), setCurrentFocus(''))} className="bg-slate-800 px-4 rounded font-bold text-sm border border-slate-700 hover:bg-slate-700">Add</button>
                     </div>
                     <div className="flex flex-wrap gap-2">
                        {formData.focusAreas?.map(t => (
                            <span key={t} className="bg-orange-900/30 text-orange-400 px-2 py-1 rounded text-xs font-bold flex items-center gap-1">
                                {t} <button type="button" onClick={() => removeItem(t, formData.focusAreas || [], 'focusAreas')} className="hover:text-white">&times;</button>
                            </span>
                        ))}
                     </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Bio / Introduction (Min 50 chars) <span className="text-red-500">*</span></label>
                    <textarea 
                        className="w-full bg-slate-950 border border-slate-700 p-3 rounded text-white h-24 focus:border-orange-500 outline-none transition-colors" 
                        value={formData.bio} 
                        onChange={e => setFormData({...formData, bio: e.target.value})} 
                        required 
                        placeholder="Tell mentees about your journey..."
                    />
                    <div className="text-right text-[10px] text-slate-600 mt-1">
                        {formData.bio?.length || 0} chars
                    </div>
                </div>
            </div>

            {/* 3. Screening Info */}
            <div className="space-y-4">
                <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-2 flex items-center gap-2">
                    <span className="bg-orange-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">3</span>
                    Verification & Screening
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">Email (Private) <span className="text-red-500">*</span></label>
                        <input type="email" className="w-full bg-slate-950 border border-slate-700 p-3 rounded text-white focus:border-orange-500 outline-none transition-colors" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">LinkedIn URL</label>
                        <input type="url" className="w-full bg-slate-950 border border-slate-700 p-3 rounded text-white focus:border-orange-500 outline-none transition-colors" value={formData.linkedin} onChange={e => setFormData({...formData, linkedin: e.target.value})} placeholder="https://linkedin.com/in/..." />
                    </div>
                </div>
                <div>
                     <label className="block text-xs font-bold text-slate-500 mb-1">Portfolio / Website (Optional)</label>
                     <input type="url" className="w-full bg-slate-950 border border-slate-700 p-3 rounded text-white focus:border-orange-500 outline-none transition-colors" value={formData.portfolio} onChange={e => setFormData({...formData, portfolio: e.target.value})} placeholder="https://..." />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Motivation Statement (Min 50 chars) <span className="text-red-500">*</span></label>
                    <textarea 
                        className="w-full bg-slate-950 border border-slate-700 p-3 rounded text-white h-24 focus:border-orange-500 outline-none transition-colors" 
                        value={formData.motivation} 
                        onChange={e => setFormData({...formData, motivation: e.target.value})} 
                        required 
                        placeholder="Why do you want to mentor on ForgeAI? This helps us vet for quality."
                    />
                    <div className="text-right text-[10px] text-slate-600 mt-1">
                        {formData.motivation?.length || 0} chars
                    </div>
                </div>
            </div>

            <div className="pt-4 border-t border-slate-800">
                <p className="text-xs text-slate-500 mb-4 text-center">By submitting, you agree that your profile will be reviewed by the ForgeAI governance team before becoming visible.</p>
                <button type="submit" className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-4 rounded-lg uppercase tracking-wider transition-all shadow-lg shadow-orange-900/20">
                    Submit Application for Review
                </button>
            </div>

        </form>
    </div>
  );
};

export default MentorOnboarding;
