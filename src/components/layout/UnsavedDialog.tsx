import type { Blocker } from 'react-router-dom';

interface UnsavedDialogProps {
  blocker: Blocker;
  onSave: () => Promise<boolean> | boolean;
  onDiscard: () => void;
}

export function UnsavedDialog({ blocker, onSave, onDiscard }: UnsavedDialogProps) {
  if (blocker.state !== 'blocked') return null;

  const handleSave = async () => {
    try {
      const success = await onSave();
      if (success !== false) {
        blocker.proceed?.();
      }
    } catch (e) {
      console.error('Save failed', e);
      alert('Couldn\'t save your changes. Please try again.');
    }
  };

  const handleDiscard = () => {
    onDiscard();
    blocker.proceed?.();
  };

  const handleCancel = () => {
    blocker.reset?.();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/55 backdrop-blur-md animate-fade-in">
      <div className="apple-glass-elevated rounded-3xl p-7 max-w-sm w-full animate-slide-up">
        <h2 className="text-xl font-black text-white uppercase tracking-tight mb-2">Unsaved Changes</h2>
        <p className="text-sm text-slate-300 font-medium mb-6">You have unsaved changes. What would you like to do?</p>
        
        <div className="space-y-3">
          <button 
            onClick={handleSave}
            className="w-full btn-primary py-3 flex justify-center items-center font-bold tracking-wider uppercase text-xs"
          >
            Save & Continue
          </button>
          
          <button 
            onClick={handleDiscard}
            className="w-full py-3 bg-rose-500/15 text-rose-300 border border-rose-400/25 rounded-2xl font-bold tracking-wider uppercase text-xs hover:bg-rose-500/25 backdrop-blur-xl transition-all"
          >
            Discard
          </button>
          
          <button 
            onClick={handleCancel}
            className="w-full btn-secondary py-3 font-bold tracking-wider uppercase text-xs"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
