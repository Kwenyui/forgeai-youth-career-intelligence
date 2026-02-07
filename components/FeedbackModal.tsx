
import React, { useState } from 'react';
import { AppRating } from '../types';
import { authService } from '../services/authService';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: string | null;
  defaultCategory?: string;
}

const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose, currentUser, defaultCategory = 'General' }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [category, setCategory] = useState(defaultCategory);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;

    const newRating: AppRating = {
      id: Date.now().toString(),
      username: isAnonymous ? 'Anonymous' : (currentUser || 'Guest'),
      rating,
      comment,
      category: category as any,
      timestamp: Date.now()
    };

    authService.submitAppRating(newRating);
    setSubmitted(true);
    
    // Close after delay
    setTimeout(() => {
        setSubmitted(false);
        setRating(0);
        setComment('');
        onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl p-6 shadow-2xl relative"
        onClick={e => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>

        {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="text-center">
                    <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2">Rate Your Experience</h3>
                    <p className="text-xs text-slate-400">Your intelligence helps us improve the Forge.</p>
                </div>

                {/* Star Rating */}
                <div className="flex justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className="focus:outline-none transition-transform hover:scale-110"
                        >
                            <svg 
                                className={`w-8 h-8 ${rating >= star ? 'text-orange-500 fill-orange-500' : 'text-slate-700'}`} 
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth="1"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                            </svg>
                        </button>
                    ))}
                </div>

                {/* Category */}
                <div>
                   <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Topic</label>
                   <select 
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-slate-300 focus:border-orange-500 outline-none"
                   >
                       <option value="General">General Feedback</option>
                       <option value="Career Plan">Career Plan Quality</option>
                       <option value="CV Forge">CV Forge Tool</option>
                       <option value="Opportunity Analyzer">Opportunity Analyzer</option>
                       <option value="Mentorship">Mentorship & Guidance</option>
                   </select>
                </div>

                {/* Comment */}
                <div>
                   <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Feedback (Optional)</label>
                   <textarea 
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="What works? What broke? What's missing?"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-slate-300 focus:border-orange-500 outline-none h-24 resize-none"
                   />
                </div>

                {/* Anonymous Toggle */}
                <div className="flex items-center gap-3 bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <input 
                      type="checkbox" 
                      id="anon"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-orange-600 focus:ring-orange-500"
                    />
                    <label htmlFor="anon" className="text-sm text-slate-400 cursor-pointer select-none">
                        Submit Anonymously
                    </label>
                </div>

                <button 
                  type="submit"
                  disabled={rating === 0}
                  className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-orange-900/20"
                >
                  TRANSMIT FEEDBACK
                </button>
            </form>
        ) : (
            <div className="text-center py-12">
                <div className="w-16 h-16 bg-green-900/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-500/50">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                </div>
                <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2">Received</h3>
                <p className="text-sm text-slate-400">Thank you for improving the system.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default FeedbackModal;
