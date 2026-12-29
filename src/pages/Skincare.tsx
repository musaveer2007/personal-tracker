import { useState } from 'react';
import { useAppStore } from '../data/store';
import { getTodayStr } from '../lib/dateUtils';
import { getSkincareThumbnail } from '../lib/thumbnails';
import { Check, Circle, Sparkles, Plus, Sun, Moon, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { v4 as uuidv4 } from 'uuid';

interface RoutinePreset {
  id: string;
  name: string;
  category: 'Morning' | 'Evening';
  description: string;
}

const DEFAULT_STEPS: RoutinePreset[] = [
  { id: 'sc-1', name: 'Gentle Hydrating Cleanser', category: 'Morning', description: 'Remove overnight sebum without stripping skin barrier' },
  { id: 'sc-2', name: 'Vitamin C / Antioxidant Serum', category: 'Morning', description: 'Brightens skin & protects against oxidative stress' },
  { id: 'sc-3', name: 'Lightweight Moisturizer', category: 'Morning', description: 'Lock in hydration for the entire training day' },
  { id: 'sc-4', name: 'Broad Spectrum SPF 50+', category: 'Morning', description: 'Mandatory UV shield against photo-aging' },
  { id: 'sc-5', name: 'Deep Evening Cleanse', category: 'Evening', description: 'Cleanse away sweat, sunscreen, and daily pollutants' },
  { id: 'sc-6', name: 'Active Treatment (Retinol / BHA)', category: 'Evening', description: 'Accelerate skin cell turnover and collagen production' },
  { id: 'sc-7', name: 'Ceramide Barrier Night Cream', category: 'Evening', description: 'Overnight cellular repair and barrier reinforcement' }
];

export const Skincare = () => {
  const { tasks, taskCompletions, toggleTaskCompletion, addTask } = useAppStore();
  const today = getTodayStr();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newStepName, setNewStepName] = useState('');
  const [newStepCategory, setNewStepCategory] = useState<'Morning' | 'Evening'>('Morning');
  const [routineFilter, setRoutineFilter] = useState<'All' | 'Morning' | 'Evening'>('All');

  // Combine tasks from store with default presets
  const skincareTasks = tasks.filter(t => t.name.toLowerCase().includes('skin') || t.category === 'grooming');

  const isTaskCompleted = (taskId: string) => {
    return taskCompletions.some(tc => tc.taskId === taskId && tc.date === today && tc.completed);
  };

  // Check if store already has default routine, if not offer one-click adoption
  const handleAdoptDefaultRoutine = () => {
    DEFAULT_STEPS.forEach(step => {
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
      name: `${newStepName.trim()} (${newStepCategory})`,
      category: 'grooming',
      frequency: 'daily'
    });

    setShowAddModal(false);
    setNewStepName('');
  };

  const displayTasks = skincareTasks.length > 0 ? skincareTasks : [];
  const isEveningTask = (name: string) =>
    name.toLowerCase().includes('night') || name.toLowerCase().includes('evening') || name.toLowerCase().includes('retinol');

  const filteredTasks = displayTasks.filter((t) => {
    if (routineFilter === 'All') return true;
    const evening = isEveningTask(t.name);
    return routineFilter === 'Evening' ? evening : !evening;
  });

  const completedCount = displayTasks.filter(t => isTaskCompleted(t.id)).length;
  const progressPercent = displayTasks.length > 0 ? Math.round((completedCount / displayTasks.length) * 100) : 0;

  return (
    <div className="pb-32 animate-fade-in max-w-4xl mx-auto">
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-primary" /> SKINCARE OS
          </h1>
          <p className="text-textMuted font-bold tracking-widest text-xs mt-1 uppercase">MORNING & EVENING DERMATOLOGY PROTOCOL</p>
        </div>

        <button 
          onClick={() => setShowAddModal(true)}
          className="btn-primary text-xs uppercase tracking-widest flex items-center gap-2 w-fit"
        >
          <Plus className="w-4 h-4" /> Add Routine Step
        </button>
      </div>

      {/* Routine Progress Card */}
      <div className="card mb-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-400/15 border border-amber-400/25 flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
            <img src="/images/3d/lotion.png" alt="" className="w-9 h-9 object-contain drop-shadow-[0_3px_8px_rgba(0,0,0,0.4)]" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white uppercase">Today's Protocol</h2>
            <p className="text-xs text-slate-400 font-medium">
              {completedCount} of {displayTasks.length || DEFAULT_STEPS.length} steps completed ({displayTasks.length > 0 ? progressPercent : 0}%)
            </p>
          </div>
        </div>

        <div className="w-full sm:w-48 bg-white/[0.07] h-2.5 rounded-full overflow-hidden border border-white/[0.08]">
          <div 
            className="bg-gradient-to-r from-amber-300 to-amber-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="space-y-4">
        {displayTasks.length > 0 && (
          <div className="inline-flex p-1 rounded-2xl apple-glass-tile gap-1 mb-2">
            {(['All', 'Morning', 'Evening'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRoutineFilter(tab)}
                className={cn(
                  "px-4 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all",
                  routineFilter === tab
                    ? "bg-white/[0.14] text-amber-300 border border-white/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                    : "text-slate-400 hover:text-white"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        )}

        {displayTasks.length === 0 ? (
          <div className="text-center py-12 px-6 apple-glass border-dashed border-white/[0.16] rounded-3xl">
            <Sparkles className="w-12 h-12 text-amber-400 mx-auto mb-3 opacity-80" />
            <h3 className="text-xl font-black text-white uppercase mb-2">No Active Routine Loaded</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto mb-6">
              Start with the optimal 7-step Winter Arc dermatology protocol designed for active athletes.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button 
                onClick={handleAdoptDefaultRoutine}
                className="btn-primary uppercase tracking-widest text-xs px-6 py-3"
              >
                Load Recommended 7-Step Routine
              </button>
              <button 
                onClick={() => setShowAddModal(true)}
                className="btn-secondary uppercase tracking-widest text-xs px-6 py-3"
              >
                Create Custom Step
              </button>
            </div>
          </div>
        ) : (
          filteredTasks.map(task => {
            const completed = isTaskCompleted(task.id);
            const isEvening = isEveningTask(task.name);

            return (
              <div 
                key={task.id}
                onClick={() => toggleTaskCompletion(task.id, today)}
                className={cn(
                  "flex items-center p-5 rounded-2xl border backdrop-blur-xl transition-all cursor-pointer group",
                  completed 
                    ? "bg-white/[0.025] border-white/[0.05] opacity-75" 
                    : "apple-glass-tile hover:bg-white/[0.08] hover:border-white/[0.2]"
                )}
              >
                <button className="mr-3.5 flex-shrink-0 focus:outline-none">
                  {completed ? (
                    <div className="w-7 h-7 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 text-black flex items-center justify-center checkbox-animate shadow-[0_0_12px_rgba(245,158,11,0.45)]">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                  ) : (
                    <Circle className="w-7 h-7 text-slate-400 group-hover:text-amber-400 transition-colors" />
                  )}
                </button>

                <div className="w-11 h-11 rounded-2xl bg-white/[0.06] border border-white/[0.12] flex items-center justify-center mr-3.5 flex-shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
                  <img
                    src={getSkincareThumbnail(task.name)}
                    alt=""
                    loading="lazy"
                    className="w-7 h-7 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)] transition-transform duration-200 group-hover:scale-110"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {isEvening ? (
                      <span className="flex items-center gap-1 text-[10px] font-black text-indigo-300 bg-indigo-500/15 border border-indigo-400/25 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                        <Moon className="w-3 h-3" /> Evening
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] font-black text-amber-300 bg-amber-500/15 border border-amber-400/25 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                        <Sun className="w-3 h-3" /> Morning
                      </span>
                    )}
                  </div>
                  <span className={cn(
                    "font-black text-base uppercase tracking-tight transition-colors block",
                    completed ? "text-slate-400 line-through" : "text-white"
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
        <div className="fixed inset-0 bg-black/55 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="apple-glass-elevated p-6 md:p-8 rounded-3xl max-w-md w-full relative">
            <button 
              onClick={() => setShowAddModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-black text-white uppercase mb-1">Add Skincare Routine Step</h3>
            <p className="text-xs text-slate-400 mb-6">Integrate a step into your daily dermatology checklist.</p>

            <form onSubmit={handleAddCustomStep} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">Step / Product Name</label>
                <input 
                  type="text" 
                  value={newStepName} 
                  onChange={e => setNewStepName(e.target.value)}
                  placeholder="e.g. Salicylic Acid Exfoliant"
                  required
                  className="w-full apple-input px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1.5">Routine Time</label>
                <select 
                  value={newStepCategory} 
                  onChange={e => setNewStepCategory(e.target.value as any)}
                  className="w-full apple-input px-4 py-3 text-sm"
                >
                  <option value="Morning" className="bg-slate-900">Morning Protocol</option>
                  <option value="Evening" className="bg-slate-900">Evening Protocol</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 btn-secondary py-3 text-xs font-bold uppercase tracking-widest"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 btn-primary py-3 text-xs font-black uppercase tracking-widest"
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
