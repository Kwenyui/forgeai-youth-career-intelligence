
import React, { useState, useEffect } from 'react';

export interface ToastEvent {
  id: string;
  title: string;
  message: string;
  type: 'xp' | 'badge' | 'info' | 'success';
}

const ToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<ToastEvent[]>([]);

  useEffect(() => {
    const handleEvent = (e: Event) => {
      const customEvent = e as CustomEvent<Omit<ToastEvent, 'id'>>;
      const newToast = {
        id: Date.now().toString() + Math.random(),
        ...customEvent.detail
      };
      
      setToasts(prev => [newToast, ...prev]);

      // Auto dismiss
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== newToast.id));
      }, 5000);
    };

    window.addEventListener('forge-toast', handleEvent);
    return () => window.removeEventListener('forge-toast', handleEvent);
  }, []);

  return (
    <div className="fixed top-24 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      {toasts.map(toast => (
        <div 
          key={toast.id}
          className={`pointer-events-auto min-w-[300px] max-w-sm rounded-xl shadow-2xl p-4 border animate-in slide-in-from-right fade-in duration-300 ${
             toast.type === 'xp' ? 'bg-orange-900/90 border-orange-500 text-white' :
             toast.type === 'badge' ? 'bg-purple-900/90 border-purple-500 text-white' :
             toast.type === 'success' ? 'bg-green-900/90 border-green-500 text-white' :
             'bg-slate-900/90 border-slate-700 text-slate-200'
          } backdrop-blur-md`}
        >
          <div className="flex items-start gap-3">
             <div className={`text-2xl ${toast.type === 'xp' ? 'animate-bounce' : ''}`}>
                {toast.type === 'xp' && '⚡'}
                {toast.type === 'badge' && '🏅'}
                {toast.type === 'success' && '✅'}
                {toast.type === 'info' && 'ℹ️'}
             </div>
             <div>
                <h4 className="font-black uppercase tracking-tight text-sm">{toast.title}</h4>
                <p className="text-xs opacity-90 leading-snug">{toast.message}</p>
             </div>
             <button 
               onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
               className="ml-auto text-white/50 hover:text-white"
             >
                &times;
             </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
