import { useState } from 'react';
import { useAppStore } from '../data/store';
import { getTodayStr } from '../lib/dateUtils';
import { Check, Circle, Scissors, Plus, ShieldCheck, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { v4 as uuidv4 } from 'uuid';

const DEFAULT_HAIRCARE_PRESETS = [
  { name: 'Scalp Massage with Rosemary Oil', description: 'Promotes micro-circulation and follicle stimulation' },
  { name: 'Sulfate-Free Clarifying Wash', description: 'Clears sweat and buildup without stripping natural lipids' },
  { name: 'Strengthening Conditioner / Mask', description: 'Restores protein bonds and moisture balance' },
  { name: 'Cold Water Scalp Rinse', description: 'Seals cuticle layer and boosts natural shine' },
  { name: 'Daily Biotin & Micronutrient Support', description: 'Essential vitamins for keratin infrastructure' }
];

export const Haircare = () => {
  const { tasks, taskCompletions, toggleTaskCompletion, addTask } = useAppStore();
  const today = getTodayStr();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newStepName, setNewStepName] = useState('');

  const haircareTasks = tasks.filter(t => t.name.toLowerCase().includes('hair') || t.category === 'grooming');

  const isTaskCompleted = (taskId: string) => {
    return taskCompletions.some(tc => tc.taskId === taskId && tc.date === today && tc.completed);
  };

  const handleAdoptDefaultRoutine = () => {
    DEFAULT_HAIRCARE_PRESETS.forEach(step => {
      const exists = tasks.some(t => t.name.toLowerCase() === step.name.toLowerCase());
      if (!exists) {
        addTask({
          id: uuidv4(),
          name: step.name,
          category: 'grooming',
          frequency: 'daily'
        });
      }
    });
  };

  const handleAddCustomStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStepName.trim()) return;

    addTask({
      id: uuidv4(),
      name: newStepName.trim(),
      category: 'grooming',
      frequency: 'daily'
    });

    setShowAddModal(false);
    setNewStepName('');
  };

  const displayTasks = haircareTasks;
  const completedCount = displayTasks.filter(t => isTaskCompleted(t.id)).length;
  const progressPercent = displayTasks.length > 0 ? Math.round((completedCount / displayTasks.length) * 100) : 0;

  return (
    <div className="pb-32 animate-fade-in max-w-4xl mx-auto">
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase flex items-center gap-3">
            <Scissors className="w-8 h-8 text-primary" /> HAIRCARE PROTOCOL
          </h1>
          <p className="text-textMuted font-bold tracking-widest text-xs mt-1 uppercase">SCALP HEALTH & FOLLICLE RESILIENCE</p>
        </div>

        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-primary text-black font-black uppercase tracking-widest text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 hover:bg-primary/90 transition-all shadow-md w-fit"
        >
          <Plus className="w-4 h-4" /> Add Protocol Step
        </button>
      </div>

      {/* Routine Progress Card */}
      <div className="bg-surface border border-border p-6 rounded-3xl mb-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white uppercase">Today's Protocol</h2>
            <p className="text-xs text-textMuted font-medium">
              {completedCount} of {displayTasks.length || DEFAULT_HAIRCARE_PRESETS.length} steps completed ({displayTasks.length > 0 ? progressPercent : 0}%)
            </p>
          </div>
        </div>

        <div className="w-full sm:w-48 bg-surfaceHighlight h-2.5 rounded-full overflow-hidden">
          <div 
            className="bg-primary h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="space-y-4">
        {displayTasks.length === 0 ? (
          <div className="text-center py-12 px-6 bg-surface border border-dashed border-border rounded-3xl">
            <Scissors className="w-12 h-12 text-primary mx-auto mb-3 opacity-80" />
            <h3 className="text-xl font-black text-white uppercase mb-2">No Haircare Routine Loaded</h3>
            <p className="text-xs text-textMuted max-w-md mx-auto mb-6">
              Incorporate daily scalp health and follicle protection into your Winter Arc transformation.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button 
                onClick={handleAdoptDefaultRoutine}
                className="bg-primary text-black font-black uppercase tracking-widest text-xs px-6 py-3 rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
              >
                Load Recommended Haircare Routine
              </button>
              <button 
                onClick={() => setShowAddModal(true)}
                className="bg-surfaceHighlight border border-border text-white font-bold uppercase tracking-widest text-xs px-6 py-3 rounded-xl hover:bg-border transition-colors"
              >
                Create Custom Step
              </button>
            </div>
          </div>
        ) : (
          displayTasks.map(task => {
            const completed = isTaskCompleted(task.id);

            return (
              <div 
                key={task.id}
                onClick={() => toggleTaskCompletion(task.id, today)}
                className={cn(
                  "flex items-center p-5 rounded-2xl border transition-all cursor-pointer group shadow-sm",
                  completed 
                    ? "bg-surfaceHighlight/40 border-transparent opacity-80" 
                    : "bg-surface border-border hover:border-primary/50"
                )}
              >
                <button className="mr-4 flex-shrink-0 focus:outline-none">
                  {completed ? (
                    <div className="w-7 h-7 rounded-full bg-primary text-black flex items-center justify-center checkbox-animate shadow-md shadow-primary/20">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                  ) : (
                    <Circle className="w-7 h-7 text-textMuted group-hover:text-primary transition-colors" />
                  )}
                </button>

                <div className="flex-1">
                  <span className={cn(
                    "font-black text-base uppercase tracking-tight transition-colors block",
                    completed ? "text-textMuted line-through" : "text-white"
                  )}>
                    {task.name}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL: ADD STEP */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-surface border border-border p-6 md:p-8 rounded-3xl max-w-md w-full shadow-2xl relative">
            <button 
              onClick={() => setShowAddModal(false)}
              className="absolute top-5 right-5 text-textMuted hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-black text-white uppercase mb-1">Add Haircare Step</h3>
            <p className="text-xs text-textMuted mb-6">Integrate a step into your daily follicle health routine.</p>

            <form onSubmit={handleAddCustomStep} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-textMuted uppercase tracking-wider block mb-1.5">Step / Treatment Name</label>
                <input 
                  type="text" 
                  value={newStepName} 
                  onChange={e => setNewStepName(e.target.value)}
                  placeholder="e.g. Rosemary & Peppermint Scalp Tonic"
                  required
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 bg-surfaceHighlight hover:bg-border text-textMuted text-xs font-bold uppercase tracking-widest rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-primary text-black text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary/90 shadow-lg"
                >
                  Add Step
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
