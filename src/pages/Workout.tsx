import { useState, useEffect } from 'react';
import { useAppStore } from '../data/store';
import { getTodayStr } from '../lib/dateUtils';
import { getExerciseThumbnail } from '../lib/thumbnails';
import type { Workout as WorkoutType, WorkoutExercise } from '../data/types';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Check, Save } from 'lucide-react';
import { cn } from '../lib/utils';
import { useUnsavedChanges } from '../hooks/useUnsavedChanges';
import { UnsavedDialog } from '../components/layout/UnsavedDialog';

const WORKOUT_SCHEDULE: Record<number, string> = {
  1: 'Chest + Shoulders + Triceps',
  2: 'Back + Biceps',
  3: 'Legs',
  4: 'Run + Mobility',
  5: 'Upper Body Aesthetic',
  6: 'Lower Body + Athletic',
  0: 'Recovery',
};

export const Workout = () => {
  const { workouts, saveWorkout } = useAppStore();
  const today = getTodayStr();
  const dayOfWeek = new Date().getDay();
  const expectedWorkoutName = WORKOUT_SCHEDULE[dayOfWeek];

  const getPreviousPerformance = (exerciseName: string) => {
    if (!exerciseName) return null;
    const pastWorkouts = workouts.filter(w => w.date !== today);
    for (let i = pastWorkouts.length - 1; i >= 0; i--) {
      const ex = pastWorkouts[i].exercises.find(e => e.name.toLowerCase() === exerciseName.toLowerCase());
      if (ex && ex.sets.some(s => s.completed)) {
        const bestSet = ex.sets.reduce((best, current) => {
          if (!current.completed) return best;
          return (current.weight > best.weight) ? current : best;
        }, { weight: 0, reps: 0 });
        if (bestSet.weight > 0) return bestSet;
      }
    }
    return null;
  };



  const [currentWorkout, setCurrentWorkout] = useState<WorkoutType | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [originalWorkout, setOriginalWorkout] = useState<WorkoutType | null>(null);

  useEffect(() => {
    const existing = workouts.find(w => w.date === today);
    let initial = existing ? { ...existing } : {
      id: uuidv4(),
      date: today,
      name: expectedWorkoutName,
      exercises: [],
      bodyweightExercises: [
        { id: uuidv4(), name: 'Pushups' as const, sets: [] },
        { id: uuidv4(), name: 'Pullups' as const, sets: [] },
        { id: uuidv4(), name: 'Squats' as const, sets: [] }
      ],
      completed: false,
    };
    if (existing && !existing.bodyweightExercises) {
      initial.bodyweightExercises = [
        { id: uuidv4(), name: 'Pushups' as const, sets: [] },
        { id: uuidv4(), name: 'Pullups' as const, sets: [] },
        { id: uuidv4(), name: 'Squats' as const, sets: [] }
      ];
    }
    if (!isDirty && (!currentWorkout || currentWorkout.date !== today)) {
       setCurrentWorkout(initial);
       setOriginalWorkout(initial);
    }
  }, [workouts, today, expectedWorkoutName, isDirty, currentWorkout]);

  const handleSave = () => {
    if (currentWorkout) {
      saveWorkout(currentWorkout);
      setOriginalWorkout(currentWorkout);
      setIsDirty(false);
      return true;
    }
    return false;
  };

  const handleDiscard = () => {
    setCurrentWorkout(originalWorkout);
    setIsDirty(false);
  };

  const { blocker } = useUnsavedChanges(isDirty, handleSave, handleDiscard);

  const addExercise = () => {
    if (!currentWorkout) return;
    const newExercise: WorkoutExercise = {
      id: uuidv4(),
      name: '',
      targetSets: 4,
      targetReps: '8-12',
      sets: Array(4).fill(null).map(() => ({ id: uuidv4(), weight: 0, reps: 0, completed: false }))
    };
    const updated = { ...currentWorkout, exercises: [...currentWorkout.exercises, newExercise] };
    setCurrentWorkout(updated);
    setIsDirty(true);
  };

  const updateExercise = (exerciseId: string, field: string, value: any) => {
    if (!currentWorkout) return;
    const updated = {
      ...currentWorkout,
      exercises: currentWorkout.exercises.map(ex => 
        ex.id === exerciseId ? { ...ex, [field]: value } : ex
      )
    };
    setCurrentWorkout(updated);
    setIsDirty(true);
  };

  const updateSet = (exerciseId: string, setId: string, field: string, value: any) => {
    if (!currentWorkout) return;
    const updated = {
      ...currentWorkout,
      exercises: currentWorkout.exercises.map(ex => {
        if (ex.id === exerciseId) {
          return {
            ...ex,
            sets: ex.sets.map(s => s.id === setId ? { ...s, [field]: value } : s)
          };
        }
        return ex;
      })
    };
    setCurrentWorkout(updated);
    setIsDirty(true);
  };

  const addBodyweightSet = (exerciseId: string) => {
    if (!currentWorkout || !currentWorkout.bodyweightExercises) return;
    const updated = {
      ...currentWorkout,
      bodyweightExercises: currentWorkout.bodyweightExercises.map(ex => 
        ex.id === exerciseId ? { ...ex, sets: [...ex.sets, { id: uuidv4(), reps: 0, completed: false }] } : ex
      )
    };
    setCurrentWorkout(updated);
    setIsDirty(true);
  };

  const updateBodyweightSet = (exerciseId: string, setId: string, field: string, value: any) => {
    if (!currentWorkout || !currentWorkout.bodyweightExercises) return;
    const updated = {
      ...currentWorkout,
      bodyweightExercises: currentWorkout.bodyweightExercises.map(ex => {
        if (ex.id === exerciseId) {
          return {
            ...ex,
            sets: ex.sets.map(s => s.id === setId ? { ...s, [field]: value } : s)
          };
        }
        return ex;
      })
    };
    setCurrentWorkout(updated);
    setIsDirty(true);
  };

  if (!currentWorkout) return null;

  const completedSetsTotal = currentWorkout
    ? currentWorkout.exercises.reduce((acc, ex) => acc + ex.sets.filter(s => s.completed).length, 0) +
      (currentWorkout.bodyweightExercises?.reduce((acc, ex) => acc + ex.sets.filter(s => s.completed).length, 0) || 0)
    : 0;

  return (
    <div className="pb-24 animate-fade-in relative">
      <UnsavedDialog blocker={blocker} onSave={handleSave} onDiscard={handleDiscard} />

      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase">WORKOUT</h1>
          <p className="text-amber-400 font-bold tracking-widest text-xs mt-1 uppercase">{currentWorkout.name}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="apple-pill px-4 py-2 text-xs font-bold text-slate-200 uppercase tracking-wider tabular-nums">
            {completedSetsTotal} sets logged
          </span>
          {isDirty && (
            <button onClick={handleSave} className="btn-primary flex items-center space-x-2">
              <Save className="w-4 h-4" />
              <span>Save</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-8">
        {currentWorkout.bodyweightExercises && currentWorkout.bodyweightExercises.length > 0 && (
          <div className="card border-amber-400/20">
            <h2 className="text-xl font-black text-white uppercase mb-6 tracking-wider flex items-center">
              <span className="w-2 h-6 bg-gradient-to-b from-amber-300 to-amber-500 rounded-full mr-3 shadow-[0_0_10px_rgba(245,158,11,0.5)]"></span>
              Bodyweight Basics
            </h2>
            
            <div className="space-y-6">
              {currentWorkout.bodyweightExercises.map((bwEx) => (
                <div key={bwEx.id} className="border-t border-white/[0.08] pt-4 first:border-0 first:pt-0">
                  <div className="flex justify-between items-center mb-4 gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center flex-shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
                        <img
                          src={getExerciseThumbnail(bwEx.name)}
                          alt=""
                          className="w-7 h-7 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)]"
                        />
                      </div>
                      <h3 className="text-lg font-bold text-white uppercase">{bwEx.name}</h3>
                    </div>
                    <button onClick={() => addBodyweightSet(bwEx.id)} className="text-amber-400 hover:text-amber-300 transition-colors flex items-center text-xs font-bold uppercase tracking-widest bg-white/[0.06] border border-white/[0.1] px-3 py-1.5 rounded-full">
                      <Plus className="w-3.5 h-3.5 mr-1" /> Add Set
                    </button>
                  </div>
                  
                  {bwEx.sets.length > 0 ? (
                    <div className="space-y-2.5">
                      <div className="flex text-[11px] font-bold tracking-widest text-slate-400 uppercase mb-2 px-2">
                        <span className="w-12 text-center">Set</span>
                        <span className="flex-1 text-center">Reps</span>
                        <span className="w-12 text-center">Done</span>
                      </div>
                      
                      {bwEx.sets.map((set, sIdx) => (
                        <div
                          key={set.id}
                          className={cn(
                            "flex items-center space-x-4 p-2.5 rounded-2xl border backdrop-blur-xl transition-all",
                            set.completed
                              ? "bg-emerald-500/[0.08] border-emerald-400/25"
                              : "apple-glass-tile hover:border-white/20"
                          )}
                        >
                          <span className="w-12 text-center font-bold text-slate-400">{sIdx + 1}</span>
                          <div className="flex-1">
                            <input 
                              type="number" 
                              value={set.reps || ''} 
                              onChange={(e) => updateBodyweightSet(bwEx.id, set.id, 'reps', Number(e.target.value))}
                              className="w-full apple-input p-2 text-center font-bold"
                              placeholder="Reps"
                            />
                          </div>
                          <button 
                            onClick={() => updateBodyweightSet(bwEx.id, set.id, 'completed', !set.completed)}
                            className="w-12 h-10 flex items-center justify-center rounded-xl hover:bg-white/[0.08] transition-colors"
                          >
                            <div className={cn(
                              "w-6 h-6 rounded-lg flex items-center justify-center transition-all",
                              set.completed ? "bg-gradient-to-b from-amber-300 to-amber-500 text-black checkbox-animate shadow-[0_0_12px_rgba(245,158,11,0.45)]" : "bg-white/[0.06] border border-white/[0.15] text-transparent"
                            )}>
                              <Check className="w-4 h-4" strokeWidth={3} />
                            </div>
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400 italic px-2">No sets added yet.</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {currentWorkout.exercises.map((exercise) => (
          <div key={exercise.id} className="card">
            <div className="flex items-center mb-4 gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/[0.06] border border-white/[0.12] flex items-center justify-center flex-shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
                <img
                  src={getExerciseThumbnail(exercise.name)}
                  alt=""
                  className="w-7 h-7 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)]"
                />
              </div>
              <input 
                type="text" 
                placeholder="Exercise Name (e.g. Bench Press)" 
                value={exercise.name}
                onChange={(e) => updateExercise(exercise.id, 'name', e.target.value)}
                className="bg-transparent border-b border-white/[0.14] p-2 text-xl font-bold flex-1 min-w-0 text-white focus:outline-none focus:border-amber-400 placeholder-slate-400/70"
              />
              <input 
                type="text" 
                placeholder="Reps (e.g. 6-8)" 
                value={exercise.targetReps}
                onChange={(e) => updateExercise(exercise.id, 'targetReps', e.target.value)}
                className="bg-transparent border-b border-white/[0.14] p-2 w-24 text-center font-bold focus:outline-none focus:border-amber-400 text-slate-300"
              />
            </div>

            {exercise.name && getPreviousPerformance(exercise.name) && (
              <div className="mb-4 px-3 flex items-center justify-between apple-glass-tile p-2.5 rounded-xl">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Previous Best</span>
                <span className="text-sm font-black text-amber-400">
                  {getPreviousPerformance(exercise.name)?.weight} kg × {getPreviousPerformance(exercise.name)?.reps}
                </span>
              </div>
            )}
            
            <div className="space-y-2.5">
              <div className="flex text-[11px] font-bold tracking-widest text-slate-400 uppercase mb-2 px-2">
                <span className="w-12 text-center">Set</span>
                <span className="flex-1 text-center">Weight (kg)</span>
                <span className="flex-1 text-center">Reps</span>
                <span className="w-12 text-center">Done</span>
              </div>
              
              {exercise.sets.map((set, sIdx) => (
                <div
                  key={set.id}
                  className={cn(
                    "flex items-center space-x-4 p-2.5 rounded-2xl border backdrop-blur-xl transition-all",
                    set.completed
                      ? "bg-emerald-500/[0.08] border-emerald-400/25"
                      : "apple-glass-tile hover:border-white/20"
                  )}
                >
                  <span className="w-12 text-center font-bold text-slate-400">{sIdx + 1}</span>
                  <div className="flex-1">
                    <input 
                      type="number" 
                      value={set.weight || ''} 
                      onChange={(e) => updateSet(exercise.id, set.id, 'weight', Number(e.target.value))}
                      className="w-full apple-input p-2 text-center font-bold"
                    />
                  </div>
                  <div className="flex-1">
                    <input 
                      type="number" 
                      value={set.reps || ''} 
                      onChange={(e) => updateSet(exercise.id, set.id, 'reps', Number(e.target.value))}
                      className="w-full apple-input p-2 text-center font-bold"
                    />
                  </div>
                  <button 
                    onClick={() => updateSet(exercise.id, set.id, 'completed', !set.completed)}
                    className="w-12 h-10 flex items-center justify-center rounded-xl hover:bg-white/[0.08] transition-colors"
                  >
                    <div className={cn(
                      "w-6 h-6 rounded-lg flex items-center justify-center transition-all",
                      set.completed ? "bg-gradient-to-b from-amber-300 to-amber-500 text-black checkbox-animate shadow-[0_0_12px_rgba(245,158,11,0.45)]" : "bg-white/[0.06] border border-white/[0.15] text-transparent"
                    )}>
                      <Check className="w-4 h-4" strokeWidth={3} />
                    </div>
                  </button>
                </div>
              ))}
            </div>
            
          </div>
        ))}

        {currentWorkout.exercises.length === 0 && (
          <div className="text-center py-12 apple-glass-tile border-dashed border-white/[0.16] rounded-3xl">
            <h2 className="text-xl font-bold text-slate-300 uppercase mb-2">YOUR SESSION STARTS HERE.</h2>
            <p className="text-sm text-slate-400 mb-2">Add your first exercise to begin.</p>
          </div>
        )}
        
        <button onClick={addExercise} className="w-full btn-secondary flex items-center justify-center space-x-2 py-4 border-dashed border-2 border-white/[0.18] hover:border-amber-400/50 rounded-3xl">
          <Plus className="w-5 h-5" />
          <span>ADD EXERCISE</span>
        </button>
      </div>
    </div>
  );
};
