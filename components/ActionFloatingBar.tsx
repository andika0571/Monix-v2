import React from 'react';
import { Save, X, AlertCircle, Loader2 } from 'lucide-react';

interface ActionFloatingBarProps {
  isVisible: boolean;
  onSave: () => void;
  onCancel: () => void;
  isSaving?: boolean;
  theme?: 'admin' | 'portal' | 'business';
  message?: string;
}

export const ActionFloatingBar: React.FC<ActionFloatingBarProps> = ({ 
  isVisible, 
  onSave, 
  onCancel, 
  isSaving = false, 
  theme = 'business',
  message = "You have unsaved changes."
}) => {
  if (!isVisible) return null;

  const themeColors = {
    admin: 'bg-indigo-900 border-indigo-700',
    portal: 'bg-slate-900 border-slate-700',
    business: 'bg-emerald-900 border-emerald-700'
  };

  const buttonColors = {
    admin: 'bg-indigo-600 hover:bg-indigo-500',
    portal: 'bg-brand-600 hover:bg-brand-500',
    business: 'bg-emerald-600 hover:bg-emerald-500'
  };

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-3xl px-4 animate-in slide-in-from-bottom-4 duration-300">
      <div className={`flex items-center justify-between p-4 rounded-xl shadow-2xl border ${themeColors[theme]} text-white backdrop-blur-md bg-opacity-95`}>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/10 rounded-full animate-pulse">
            <AlertCircle size={20} className="text-white" />
          </div>
          <div>
            <p className="font-semibold text-sm md:text-base">{message}</p>
            <p className="text-xs text-white/70 hidden md:block">Don't forget to save your updates.</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={onCancel}
            disabled={isSaving}
            className="px-4 py-2 text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition"
          >
            Cancel
          </button>
          <button 
            onClick={onSave}
            disabled={isSaving}
            className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold text-white shadow-lg transition transform hover:-translate-y-0.5 active:translate-y-0 ${buttonColors[theme]}`}
          >
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};