
import React, { useState } from 'react';
import { authService } from '../services/authService';

interface MiniChallengeQuizProps {
  currentUser: string;
  onClose: () => void;
  onComplete: () => void;
}

interface Question {
  id: number;
  text: string;
  options: { id: string; text: string }[];
  correctId: string;
}

const QUESTIONS: Question[] = [
  {
    id: 1,
    text: "Which skill is most in-demand for software developers in 2026?",
    options: [
      { id: 'a', text: 'Culinary Arts' },
      { id: 'b', text: 'Cloud Computing & AI' },
      { id: 'c', text: 'Advanced Gardening' },
      { id: 'd', text: 'Interpretive Dance' }
    ],
    correctId: 'b'
  },
  {
    id: 2,
    text: "What is the first step in creating a personalized career roadmap?",
    options: [
      { id: 'a', text: 'Guessing your skills randomly' },
      { id: 'b', text: 'Identifying interests and constraints' },
      { id: 'c', text: 'Copying an influencer\'s path' },
      { id: 'd', text: 'Waiting for a lucky break' }
    ],
    correctId: 'b'
  },
  {
    id: 3,
    text: "In recruitment, ATS stands for?",
    options: [
      { id: 'a', text: 'Automated Tracking System' },
      { id: 'b', text: 'Applicant Tracking System' },
      { id: 'c', text: 'Applied Technology Skills' },
      { id: 'd', text: 'Automatic Talent Search' }
    ],
    correctId: 'b'
  },
  {
    id: 4,
    text: "What is the primary benefit of professional networking?",
    options: [
      { id: 'a', text: 'Getting more social media likes' },
      { id: 'b', text: 'Access to hidden opportunities' },
      { id: 'c', text: 'Free food at conferences' },
      { id: 'd', text: 'Collecting colorful business cards' }
    ],
    correctId: 'b'
  },
  {
    id: 5,
    text: "Which action instantly improves a CV's effectiveness?",
    options: [
      { id: 'a', text: 'Adding a list of random hobbies' },
      { id: 'b', text: 'Tailoring skills to the job description' },
      { id: 'c', text: 'Using 4 different fancy fonts' },
      { id: 'd', text: 'Including high school grades from 10 years ago' }
    ],
    correctId: 'b'
  }
];

const MiniChallengeQuiz: React.FC<MiniChallengeQuizProps> = ({ currentUser, onClose, onComplete }) => {
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const handleOptionSelect = (qId: number, optId: string) => {
    setAnswers(prev => ({ ...prev, [qId]: optId }));
  };

  const handleNext = () => {
    if (currentQuestionIdx < QUESTIONS.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
    } else {
      submitQuiz();
    }
  };

  const submitQuiz = () => {
    let calculatedScore = 0;
    QUESTIONS.forEach(q => {
      if (answers[q.id] === q.correctId) {
        calculatedScore += 2;
      }
    });
    setScore(calculatedScore);
    setIsSubmitted(true);

    // Award XP (2 pts per correct answer)
    if (calculatedScore > 0) {
        authService.awardXP(currentUser, calculatedScore, `Skill Quiz Score: ${calculatedScore}/10`);
    }
    
    // Mark complete
    authService.completeChallenge(currentUser, 'quiz_skills_1');
  };

  const currentQ = QUESTIONS[currentQuestionIdx];
  const progress = ((currentQuestionIdx + 1) / QUESTIONS.length) * 100;
  const correctCount = score / 2;

  if (isSubmitted) {
      return (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-300">
              <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl p-8 shadow-2xl text-center relative overflow-hidden ring-1 ring-white/10">
                  {/* Background Accents */}
                  <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-orange-500 via-red-500 to-purple-600"></div>
                  <div className="absolute -top-20 -right-20 w-40 h-40 bg-orange-600/20 rounded-full blur-3xl"></div>
                  
                  <div className="relative z-10">
                    <div className="w-24 h-24 bg-gradient-to-br from-slate-800 to-slate-900 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-slate-800 shadow-xl">
                        <span className="text-5xl animate-bounce">
                            {score === 10 ? '🏆' : score >= 6 ? '👏' : '📚'}
                        </span>
                    </div>
                    
                    <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-2">Challenge Complete</h2>
                    <p className="text-slate-400 mb-8 text-sm">
                        You've earned new execution intelligence.
                    </p>
                    
                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div className="bg-slate-950/50 rounded-2xl p-4 border border-slate-800 flex flex-col items-center">
                            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Score</span>
                            <span className="text-2xl font-black text-white">{score}<span className="text-slate-600 text-lg">/10</span></span>
                        </div>
                        <div className="bg-slate-950/50 rounded-2xl p-4 border border-slate-800 flex flex-col items-center">
                            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">XP Gained</span>
                            <span className="text-2xl font-black text-orange-500">+{score} XP</span>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <button 
                            onClick={onComplete}
                            className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-4 rounded-xl uppercase tracking-wide transition-all shadow-lg shadow-orange-900/20 flex items-center justify-center gap-2"
                        >
                            Return to Dashboard
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                        </button>
                    </div>
                  </div>
              </div>
          </div>
      );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ring-1 ring-white/10 relative">
        
        {/* Decorative Blur */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2"></div>

        {/* Header */}
        <div className="bg-slate-950/80 backdrop-blur-sm p-6 border-b border-slate-800 flex justify-between items-center relative z-10">
             <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-orange-600/10 rounded-lg flex items-center justify-center text-orange-500 font-bold border border-orange-500/20">
                    Q{currentQuestionIdx + 1}
                </div>
                <div>
                    <h3 className="font-bold text-white uppercase tracking-tight text-sm">Skills Assessment</h3>
                    <p className="text-[10px] text-slate-500 font-mono tracking-widest">MINI-CHALLENGE #1</p>
                </div>
             </div>
             <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors bg-slate-900 p-2 rounded-full hover:bg-slate-800">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
             </button>
        </div>

        {/* Progress Bar */}
        <div className="h-1 bg-slate-800 w-full relative">
            <div 
                className="h-full bg-gradient-to-r from-orange-600 to-yellow-500 transition-all duration-500 ease-out shadow-[0_0_10px_rgba(249,115,22,0.5)]" 
                style={{ width: `${progress}%` }}
            ></div>
        </div>

        {/* Content */}
        <div className="p-6 md:p-10 flex-1 overflow-y-auto relative z-10">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-8 leading-tight">
                {currentQ.text}
            </h2>

            <div className="grid grid-cols-1 gap-4">
                {currentQ.options.map(opt => {
                    const isSelected = answers[currentQ.id] === opt.id;
                    return (
                        <button
                            key={opt.id}
                            onClick={() => handleOptionSelect(currentQ.id, opt.id)}
                            className={`group w-full text-left p-5 rounded-2xl border-2 transition-all duration-200 flex items-center gap-5 relative overflow-hidden ${
                                isSelected
                                ? 'bg-orange-900/20 border-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.15)]' 
                                : 'bg-slate-800/50 border-transparent hover:bg-slate-800 hover:border-slate-600'
                            }`}
                        >
                            <div className={`w-8 h-8 rounded-full border-2 flex-shrink-0 flex items-center justify-center text-xs font-bold transition-all ${
                                 isSelected 
                                 ? 'border-orange-500 bg-orange-500 text-white' 
                                 : 'border-slate-600 text-slate-500 group-hover:border-slate-400 group-hover:text-slate-300'
                            }`}>
                                {opt.id.toUpperCase()}
                            </div>
                            <span className={`text-base font-medium transition-colors ${isSelected ? 'text-white' : 'text-slate-300 group-hover:text-white'}`}>
                                {opt.text}
                            </span>
                            
                            {/* Selected Checkmark */}
                            {isSelected && (
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-orange-500 animate-in zoom-in spin-in-180 duration-300">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-800 bg-slate-950/80 backdrop-blur-sm flex justify-between items-center relative z-10">
            <div className="hidden md:block text-xs text-slate-500 font-medium">
                {QUESTIONS.length - currentQuestionIdx - 1} questions remaining
            </div>
            <button 
                onClick={handleNext}
                disabled={!answers[currentQ.id]}
                className="w-full md:w-auto bg-white text-slate-900 hover:bg-slate-200 px-8 py-3.5 rounded-xl font-bold text-sm uppercase tracking-wide transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-lg flex items-center justify-center gap-2 ml-auto"
            >
                {currentQuestionIdx === QUESTIONS.length - 1 ? 'Submit Results' : 'Next Question'}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </button>
        </div>
      </div>
    </div>
  );
};

export default MiniChallengeQuiz;
