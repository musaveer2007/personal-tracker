import { useState } from 'react';
import { useAppStore } from '../data/store';
import { getPersonalTrackerStats, calculateDayStatus } from '../lib/dateUtils';
import { getExerciseThumbnail } from '../lib/thumbnails';
import { cn } from '../lib/utils';
import { addDays, parseISO, format, startOfDay } from 'date-fns';
import { Check, X, Lock, Circle, Minus } from 'lucide-react';

export const CalendarView = () => {
  const { settings, taskCompletions, tasks, workouts, nutrition, sleep } = useAppStore();
  const stats = getPersonalTrackerStats(settings.startDate);
  const startDate = startOfDay(parseISO(settings.startDate));
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const getBodyweightStats = (date: string) => {
    let pushups = 0;
    let pullups = 0;
    let squats = 0;

    const dayWorkouts = workouts.filter(w => w.date === date);
    dayWorkouts.forEach(w => {
      if (w.bodyweightExercises) {
        w.bodyweightExercises.forEach(bwe => {
          const completedReps = bwe.sets.reduce((total, set) => set.completed ? total + set.reps : total, 0);
          if (bwe.name === 'Pushups') pushups += completedReps;
          if (bwe.name === 'Pullups') pullups += completedReps;
          if (bwe.name === 'Squats') squats += completedReps;
        });
      }
    });

    return { pushups, pullups, squats };
  };

  const totalCalendarDays = Math.max(35, stats.currentDay + 7);
  const days = Array.from({ length: totalCalendarDays }, (_, i) => {
    const date = addDays(startDate, i);
    const dateStr = format(date, 'yyyy-MM-dd');
    
    const { status, completedCount, totalCount } = calculateDayStatus(dateStr, tasks, taskCompletions);

    return {
      day: i + 1,
      date: dateStr,
      dateDisplay: format(date, 'EEE MMM d'),
      status,
      completedCount,
      totalCount
    };
  });

  return (
    <div className="pb-24 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-3xl font-black tracking-tight text-white uppercase">CALENDAR</h1>
        <p className="text-primary font-bold tracking-widest text-sm mt-1 uppercase">DAY {stats.currentDay}</p>
      </div>

      <div className="card mb-8">
        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 gap-3">
          {days.map(d => (
            <div 
              key={d.day}
              title={`${d.dateDisplay} - ${d.completedCount}/${d.totalCount} Tasks`}
              onClick={() => setSelectedDate(d.date)}
              className={cn(
                "cursor-pointer aspect-[3/4] rounded-2xl flex flex-col items-center justify-center p-2 text-xs font-bold transition-all duration-200 border backdrop-blur-xl group relative overflow-hidden hover:-translate-y-0.5 hover:shadow-lg",
                d.status === 'completed' && "bg-emerald-500/20 text-emerald-300 border-emerald-400/40 hover:bg-emerald-500/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]",
                d.status === 'partial' && "bg-orange-500/15 text-orange-300 border-orange-400/40 hover:bg-orange-500/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]",
                d.status === 'failed' && "bg-rose-500/15 text-rose-300 border-rose-400/30 hover:bg-rose-500/25",
                d.status === 'pending' && "bg-white/[0.12] text-white border-amber-400/50 ring-1 ring-amber-400/30 hover:border-amber-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_10px_24px_rgba(245,158,11,0.15)]",
                d.status === 'future' && "bg-white/[0.03] text-slate-400 border-white/[0.06] opacity-55 hover:opacity-80"
              )}
            >
              <div className="absolute top-1.5 right-1.5">
                {d.status === 'completed' && <Check className="w-4 h-4 text-emerald-400 drop-shadow-md" strokeWidth={3} />}
                {d.status === 'partial' && <Minus className="w-4 h-4 text-orange-400" strokeWidth={3} />}
                {d.status === 'failed' && <X className="w-4 h-4 text-rose-400" strokeWidth={3} />}
                {d.status === 'pending' && <Circle className="w-3 h-3 text-amber-400 animate-pulse" strokeWidth={3} />}
                {d.status === 'future' && <Lock className="w-3 h-3 text-slate-400" />}
              </div>

              <span className="opacity-70 text-[10px] tracking-widest uppercase truncate w-full text-center mt-2">{format(parseISO(d.date), 'MMM d')}</span>
              <span className="text-xl font-black mt-1">{d.day}</span>

              {/* Progress bar line for partial / pending */}
              {(d.status === 'pending' || d.status === 'failed') && d.totalCount > 0 && d.completedCount > 0 && (
                <div className="absolute bottom-0 left-0 h-1 bg-amber-400" style={{ width: `${(d.completedCount / d.totalCount) * 100}%` }}></div>
              )}
            </div>
          ))}
        </div>
        
        <div className="mt-8 flex flex-wrap gap-3 justify-center text-[11px] font-bold tracking-widest text-slate-300 uppercase">
          <div className="apple-pill px-3.5 py-1.5 flex items-center space-x-2">
            <Check className="w-3.5 h-3.5 text-emerald-400" strokeWidth={3} />
            <span>Completed</span>
          </div>
          <div className="apple-pill px-3.5 py-1.5 flex items-center space-x-2">
            <Minus className="w-3.5 h-3.5 text-orange-400" strokeWidth={3} />
            <span>Partial</span>
          </div>
          <div className="apple-pill px-3.5 py-1.5 flex items-center space-x-2">
            <X className="w-3.5 h-3.5 text-rose-400" strokeWidth={3} />
            <span>Missed</span>
          </div>
          <div className="apple-pill px-3.5 py-1.5 flex items-center space-x-2">
            <Circle className="w-3.5 h-3.5 text-amber-400" strokeWidth={3} />
            <span>Pending</span>
          </div>
          <div className="apple-pill px-3.5 py-1.5 flex items-center space-x-2">
            <Lock className="w-3.5 h-3.5 text-slate-400" />
            <span>Future</span>
          </div>
        </div>
      </div>

      {selectedDate && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/55 backdrop-blur-md animate-fade-in" onClick={() => setSelectedDate(null)}>
          <div className="apple-glass-elevated rounded-3xl p-6 max-w-md w-full animate-slide-up max-h-[90vh] overflow-y-auto custom-scrollbar" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-white uppercase tracking-wider">{format(parseISO(selectedDate), 'dd/MM/yyyy')}</h2>
              <button onClick={() => setSelectedDate(null)} className="text-slate-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 apple-glass-tile rounded-2xl">
                <div className="flex items-center space-x-3">
                  <img src="/images/3d/weights.png" alt="" className="w-6 h-6 object-contain" />
                  <span className="font-bold tracking-widest uppercase text-sm">Workouts</span>
                </div>
                <span className="font-black text-white">
                  {workouts.filter(w => w.date === selectedDate).length} session(s)
                </span>
              </div>

              {(() => {
                const bwStats = getBodyweightStats(selectedDate);
                if (bwStats.pushups > 0 || bwStats.pullups > 0 || bwStats.squats > 0) {
                  return (
                    <div className="p-4 apple-glass-tile rounded-2xl space-y-2">
                      <div className="flex items-center space-x-3 mb-3">
                        <img src="/images/3d/biceps.png" alt="" className="w-6 h-6 object-contain" />
                        <span className="font-bold tracking-widest uppercase text-sm">Bodyweight Basics</span>
                      </div>
                      {bwStats.pushups > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-400 uppercase tracking-wider font-bold">Pushups</span>
                          <span className="text-white font-black">{bwStats.pushups} reps</span>
                        </div>
                      )}
                      {bwStats.pullups > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-400 uppercase tracking-wider font-bold">Pullups</span>
                          <span className="text-white font-black">{bwStats.pullups} reps</span>
                        </div>
                      )}
                      {bwStats.squats > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-400 uppercase tracking-wider font-bold">Squats</span>
                          <span className="text-white font-black">{bwStats.squats} reps</span>
                        </div>
                      )}
                    </div>
                  );
                }
                return null;
              })()}

              {(() => {
                const dayWorkouts = workouts.filter(w => w.date === selectedDate);
                const allExercises = dayWorkouts.flatMap(w => w.exercises).filter(ex => ex && ex.name.trim() !== '');
                
                if (allExercises.length > 0) {
                  const exercisesWithCompletedSets = allExercises.filter(ex => ex.sets.some(s => s.completed));
                  
                  if (exercisesWithCompletedSets.length > 0) {
                    return (
                      <div className="p-4 apple-glass-tile rounded-2xl space-y-2">
                        <div className="flex items-center space-x-3 mb-3">
                          <img src="/images/3d/weights.png" alt="" className="w-6 h-6 object-contain" />
                          <span className="font-bold tracking-widest uppercase text-sm">Weight Training</span>
                        </div>
                        {exercisesWithCompletedSets.map((ex, idx) => {
                          const completedSets = ex.sets.filter(s => s.completed);
                          const bestSet = completedSets.reduce((best, current) => current.weight > best.weight ? current : best, completedSets[0]);
                          return (
                            <div key={`${ex.id}-${idx}`} className="flex justify-between text-sm items-center border-b border-white/[0.08] pb-2 last:border-0 last:pb-0">
                              <span className="text-slate-300 uppercase tracking-wider font-bold inline-flex items-center gap-2">
                                <img src={getExerciseThumbnail(ex.name)} alt="" className="w-4 h-4 object-contain" />
                                {ex.name}
                              </span>
                              <span className="text-white font-black text-right">
                                {completedSets.length} sets 
                                <span className="text-slate-400 text-[10px] ml-2 font-bold tracking-widest">BEST: {bestSet.weight}kg × {bestSet.reps}</span>
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  }
                }
                return null;
              })()}

              <div className="flex items-center justify-between p-4 apple-glass-tile rounded-2xl">
                <div className="flex items-center space-x-3">
                  <img src="/images/3d/fire.png" alt="" className="w-6 h-6 object-contain" />
                  <span className="font-bold tracking-widest uppercase text-sm">Calories</span>
                </div>
                <span className="font-black text-white">
                  {nutrition[selectedDate]?.calories || 0} kcal
                </span>
              </div>

              <div className="flex items-center justify-between p-4 apple-glass-tile rounded-2xl">
                <div className="flex items-center space-x-3">
                  <img src="/images/3d/chicken.png" alt="" className="w-6 h-6 object-contain" />
                  <span className="font-bold tracking-widest uppercase text-sm">Protein</span>
                </div>
                <span className="font-black text-white">
                  {nutrition[selectedDate]?.protein || 0}g
                </span>
              </div>

              <div className="flex items-center justify-between p-4 apple-glass-tile rounded-2xl">
                <div className="flex items-center space-x-3">
                  <img src="/images/3d/bed.png" alt="" className="w-6 h-6 object-contain" />
                  <span className="font-bold tracking-widest uppercase text-sm">Sleep</span>
                </div>
                <span className="font-black text-white">
                  {sleep[selectedDate]?.hours ? Number(sleep[selectedDate].hours).toFixed(1) : 0} hrs
                </span>
              </div>

              <div className="flex items-center justify-between p-4 apple-glass-tile rounded-2xl">
                <div className="flex items-center space-x-3">
                  <img src="/images/3d/droplet.png" alt="" className="w-6 h-6 object-contain" />
                  <span className="font-bold tracking-widest uppercase text-sm">Water</span>
                </div>
                <span className="font-black text-white">
                  {nutrition[selectedDate]?.water || 0} ml
                </span>
              </div>
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
};
