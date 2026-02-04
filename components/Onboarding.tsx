
import React, { useState } from 'react';
import { UserContext } from '../types';

interface OnboardingProps {
  onComplete: (context: UserContext) => void;
  error: string | null;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete, error }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<UserContext>({
    fullName: '',
    age: 20,
    location: '',
    educationLevel: '',
    educationField: '',
    skills: [],
    careerInterests: [],
    budget: 'Zero',
    timeAvailability: 'Full-time',
    internetAccess: 'Stable',
    deviceAccess: 'Smartphone',
    shortTermGoal: '',
    longTermGoal: '',
    biggestObstacle: ''
  });

  const [currentSkill, setCurrentSkill] = useState('');
  const [currentInterest, setCurrentInterest] = useState('');

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const addItem = (
    item: string, 
    list: string[], 
    setList: (l: string[]) => void, 
    clearInput: () => void
  ) => {
    if (item.trim() && !list.includes(item.trim())) {
      setList([...list, item.trim()]);
      clearInput();
    }
  };

  const removeItem = (item: string, list: string[], setList: (l: string[]) => void) => {
    setList(list.filter(s => s !== item));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete(formData);
  };

  const isStep1Valid = formData.fullName && formData.location && formData.age > 0 && formData.educationLevel && formData.educationField;
  const isStep2Valid = formData.skills.length > 0 && formData.careerInterests.length > 0;
  const isStep3Valid = formData.budget && formData.timeAvailability && formData.internetAccess && formData.deviceAccess;
  const isStep4Valid = formData.shortTermGoal && formData.longTermGoal && formData.biggestObstacle;

  return (
    <div className="max-w-2xl mx-auto p-6 py-12">
      <div className="mb-10 flex justify-between items-center">
        <h3 className="text-xl font-bold text-slate-400">Step {step}/4</h3>
        <div className="flex gap-2">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className={`h-1 w-12 rounded-full transition-colors duration-500 ${s <= step ? 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.5)]' : 'bg-slate-800'}`}></div>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-900/30 border border-red-500 text-red-200 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      <div className="space-y-8 min-h-[400px]">
        {/* STEP 1: BASICS */}
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h4 className="text-xl font-medium text-slate-300">Profile & Education</h4>
            <p className="text-slate-500 text-sm -mt-4">Let's establish your baseline.</p>
            
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">Full Name</label>
              <input 
                autoFocus
                type="text" 
                value={formData.fullName} 
                onChange={e => setFormData({...formData, fullName: e.target.value})}
                className="w-full bg-slate-900 border border-slate-700 p-4 rounded-lg focus:outline-none focus:border-orange-500 transition-colors text-slate-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">Age</label>
                <input 
                  type="number" 
                  value={formData.age} 
                  onChange={e => setFormData({...formData, age: parseInt(e.target.value) || 0})}
                  className="w-full bg-slate-900 border border-slate-700 p-4 rounded-lg focus:outline-none focus:border-orange-500 transition-colors text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">Location</label>
                <input 
                  type="text" 
                  value={formData.location} 
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  placeholder="City, Country"
                  className="w-full bg-slate-900 border border-slate-700 p-4 rounded-lg focus:outline-none focus:border-orange-500 transition-colors text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">Education Level</label>
                <select 
                  value={formData.educationLevel} 
                  onChange={e => setFormData({...formData, educationLevel: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700 p-4 rounded-lg focus:outline-none focus:border-orange-500 transition-colors text-slate-100"
                >
                  <option value="">Select...</option>
                  <option value="None">None</option>
                  <option value="High School">High School</option>
                  <option value="Vocational">Vocational</option>
                  <option value="Undergraduate">Undergraduate</option>
                  <option value="Postgraduate">Postgraduate</option>
                  <option value="Self-Taught">Self-Taught</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">Field of Study</label>
                <input 
                  type="text" 
                  value={formData.educationField} 
                  onChange={e => setFormData({...formData, educationField: e.target.value})}
                  placeholder="e.g. Science, Arts, None"
                  className="w-full bg-slate-900 border border-slate-700 p-4 rounded-lg focus:outline-none focus:border-orange-500 transition-colors text-slate-100"
                />
              </div>
            </div>

            <button 
              type="button" 
              onClick={nextStep} 
              disabled={!isStep1Valid}
              className="w-full bg-orange-600 hover:bg-orange-500 text-white p-4 rounded-lg font-bold disabled:opacity-30 transition-all"
            >
              NEXT: CAPABILITIES
            </button>
          </div>
        )}

        {/* STEP 2: CAPABILITIES */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h4 className="text-xl font-medium text-slate-300">Capabilities & Interests</h4>
            <p className="text-slate-500 text-sm -mt-4">What tools do you have, and where do you want to apply them?</p>
            
            {/* SKILLS */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">Inventory (Skills)</label>
              <div className="flex gap-2 mb-3">
                <input 
                  type="text" 
                  value={currentSkill}
                  onChange={e => setCurrentSkill(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addItem(currentSkill, formData.skills, (l) => setFormData({...formData, skills: l}), () => setCurrentSkill('')))}
                  placeholder="e.g. Python, Sales, Writing"
                  className="flex-1 bg-slate-900 border border-slate-700 p-4 rounded-lg focus:outline-none focus:border-orange-500 text-slate-100"
                />
                <button 
                  type="button"
                  onClick={() => addItem(currentSkill, formData.skills, (l) => setFormData({...formData, skills: l}), () => setCurrentSkill(''))}
                  className="bg-slate-800 px-6 rounded-lg font-bold hover:bg-slate-700 border border-slate-700"
                >
                  ADD
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mb-6">
                {formData.skills.map(skill => (
                  <span key={skill} className="bg-orange-600/20 text-orange-400 border border-orange-600/30 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                    {skill}
                    <button type="button" onClick={() => removeItem(skill, formData.skills, (l) => setFormData({...formData, skills: l}))} className="hover:text-white font-bold">&times;</button>
                  </span>
                ))}
              </div>
            </div>

            {/* INTERESTS */}
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">Career Interests</label>
              <div className="flex gap-2 mb-3">
                <input 
                  type="text" 
                  value={currentInterest}
                  onChange={e => setCurrentInterest(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addItem(currentInterest, formData.careerInterests, (l) => setFormData({...formData, careerInterests: l}), () => setCurrentInterest('')))}
                  placeholder="e.g. Tech, Agriculture, Finance"
                  className="flex-1 bg-slate-900 border border-slate-700 p-4 rounded-lg focus:outline-none focus:border-orange-500 text-slate-100"
                />
                <button 
                  type="button"
                  onClick={() => addItem(currentInterest, formData.careerInterests, (l) => setFormData({...formData, careerInterests: l}), () => setCurrentInterest(''))}
                  className="bg-slate-800 px-6 rounded-lg font-bold hover:bg-slate-700 border border-slate-700"
                >
                  ADD
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.careerInterests.map(interest => (
                  <span key={interest} className="bg-blue-600/20 text-blue-400 border border-blue-600/30 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                    {interest}
                    <button type="button" onClick={() => removeItem(interest, formData.careerInterests, (l) => setFormData({...formData, careerInterests: l}))} className="hover:text-white font-bold">&times;</button>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button type="button" onClick={prevStep} className="flex-1 bg-slate-800 p-4 rounded-lg font-bold border border-slate-700">BACK</button>
              <button 
                type="button" 
                onClick={nextStep} 
                disabled={!isStep2Valid}
                className="flex-[2] bg-orange-600 p-4 rounded-lg font-bold disabled:opacity-30 transition-all"
              >
                NEXT: CONSTRAINTS
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: CONSTRAINTS */}
        {step === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h4 className="text-xl font-medium text-slate-300">Access & Constraints</h4>
            <p className="text-slate-500 text-sm -mt-4">Be brutally honest. We plan for reality.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {/* Internet */}
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">Internet Access</label>
                <select
                   value={formData.internetAccess}
                   onChange={e => setFormData({...formData, internetAccess: e.target.value})}
                   className="w-full bg-slate-900 border border-slate-700 p-4 rounded-lg focus:outline-none focus:border-orange-500 transition-colors text-slate-100"
                >
                   <option value="Stable & Fast">Stable & Fast</option>
                   <option value="Unstable/Slow">Unstable/Slow</option>
                   <option value="Data Limited">Data Limited (Expensive)</option>
                   <option value="None/Rare">None/Rare</option>
                </select>
              </div>

               {/* Device */}
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">Primary Device</label>
                <select
                   value={formData.deviceAccess}
                   onChange={e => setFormData({...formData, deviceAccess: e.target.value})}
                   className="w-full bg-slate-900 border border-slate-700 p-4 rounded-lg focus:outline-none focus:border-orange-500 transition-colors text-slate-100"
                >
                   <option value="Laptop/PC">Laptop/PC</option>
                   <option value="Smartphone">Smartphone Only</option>
                   <option value="Shared Computer">Shared Computer</option>
                   <option value="None">None</option>
                </select>
              </div>

              {/* Budget */}
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">Budget Constraint</label>
                <div className="grid grid-cols-1 gap-2">
                  {['Zero', 'Low', 'Moderate'].map(b => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setFormData({...formData, budget: b})}
                      className={`p-3 rounded-lg border text-left transition-all text-sm font-bold ${formData.budget === b ? 'bg-orange-600 border-orange-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time */}
              <div>
                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">Time Constraint</label>
                <div className="grid grid-cols-1 gap-2">
                  {['Part-time', 'Full-time', 'Weekends only'].map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setFormData({...formData, timeAvailability: t})}
                      className={`p-3 rounded-lg border text-left transition-all text-sm font-bold ${formData.timeAvailability === t ? 'bg-orange-600 border-orange-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button type="button" onClick={prevStep} className="flex-1 bg-slate-800 p-4 rounded-lg font-bold border border-slate-700">BACK</button>
              <button 
                type="button" 
                onClick={nextStep} 
                disabled={!isStep3Valid}
                className="flex-[2] bg-orange-600 p-4 rounded-lg font-bold disabled:opacity-30 transition-all"
              >
                NEXT: TARGETS
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: GOALS */}
        {step === 4 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h4 className="text-xl font-medium text-slate-300">Target & Obstacles</h4>
            <p className="text-slate-500 text-sm -mt-4">Define the mission.</p>
            
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">Short-term Goal (6-12 Months)</label>
              <input 
                type="text" 
                value={formData.shortTermGoal} 
                onChange={e => setFormData({...formData, shortTermGoal: e.target.value})}
                placeholder="e.g. Land first freelance client, Save $500..."
                className="w-full bg-slate-900 border border-slate-700 p-4 rounded-lg focus:outline-none focus:border-orange-500 transition-colors text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">Long-term Vision (3-5 Years)</label>
              <textarea 
                value={formData.longTermGoal} 
                onChange={e => setFormData({...formData, longTermGoal: e.target.value})}
                placeholder="e.g. Own a graphic design agency..."
                className="w-full bg-slate-900 border border-slate-700 p-4 rounded-lg focus:outline-none focus:border-orange-500 transition-colors h-24 text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-red-500 mb-2 uppercase tracking-widest">Biggest Obstacle / Fear</label>
              <textarea 
                value={formData.biggestObstacle} 
                onChange={e => setFormData({...formData, biggestObstacle: e.target.value})}
                placeholder="e.g. Imposter syndrome, Lack of equipment, Family pressure..."
                className="w-full bg-slate-900 border border-slate-700 p-4 rounded-lg focus:outline-none focus:border-red-500 transition-colors h-24 text-slate-100"
              />
            </div>

            <div className="flex gap-4">
              <button type="button" onClick={prevStep} className="flex-1 bg-slate-800 p-4 rounded-lg font-bold border border-slate-700">BACK</button>
              <button 
                type="submit" 
                onClick={handleSubmit}
                disabled={!isStep4Valid}
                className="flex-[2] bg-orange-600 p-4 rounded-lg font-bold disabled:opacity-30 transition-all shadow-lg shadow-orange-900/20"
              >
                FORGE MY ROADMAP
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
