import { useState, useEffect } from 'react';
import { useAppStore } from '../data/store';
import { getTodayStr } from '../lib/dateUtils';
import { Save, Battery, Clock } from 'lucide-react';
import { cn } from '../lib/utils';
import type { SleepEntry } from '../data/types';
import { useUnsavedChanges } from '../hooks/useUnsavedChanges';
import { UnsavedDialog } from '../components/layout/UnsavedDialog';

const formatDuration = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${h}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
};

export const Recovery = () => {
  const { sleep, settings, updateSleep } = useAppStore();
  const today = getTodayStr();

  // Find active sleep session first
  const sleepEntries = Object.values(sleep);
  const activeSession = sleepEntries.find(s => s.status === 'SLEEPING' || s.status === 'READY_TO_BED');

  const currentSleep = activeSession || sleep[today] || {
    date: today,
    hours: 0,
    quality: 'average',
    energy: 3,
    mood: 'average',
    status: 'NOT_STARTED'
  } as SleepEntry;

  const [localSleep, setLocalSleep] = useState<SleepEntry>(currentSleep);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    // Live clock
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSave = () => {
    updateSleep(localSleep.date, localSleep);
    setIsDirty(false);
    return true;
  };

  const handleDiscard = () => {
    setLocalSleep(currentSleep);
    setIsDirty(false);
  };

  const { blocker } = useUnsavedChanges(isDirty, handleSave, handleDiscard);

  const startSleepSession = () => {
    const timestamp = new Date().toISOString();
    const newSleep: SleepEntry = {
      ...localSleep,
      status: 'SLEEPING',
      bedtimeTimestamp: timestamp
    };
    setLocalSleep(newSleep);
    // Auto-save immediately to persist session
    updateSleep(newSleep.date, newSleep);
    setIsDirty(false);
  };

  const wakeUp = () => {
    if (!localSleep.bedtimeTimestamp) {
      alert("Start a sleep session first.");
      return;
    }
    const wakeTimestamp = new Date().toISOString();
    const bedTime = new Date(localSleep.bedtimeTimestamp).getTime();
    const wakeTime = new Date(wakeTimestamp).getTime();
    
    // In milliseconds, then to seconds
    let durationSeconds = (wakeTime - bedTime) / 1000;
    if (durationSeconds < 0) durationSeconds = 0; // fallback if somehow negative
    const durationHours = Number((durationSeconds / 3600).toFixed(1));

    const newSleep: SleepEntry = {
      ...localSleep,
      status: 'COMPLETED',
      wakeTimestamp,
      durationSeconds,
      hours: durationHours
    };
    setLocalSleep(newSleep);
    updateSleep(newSleep.date, newSleep);
    setIsDirty(false); // Saved
  };

  const resetSleep = () => {
    const newSleep: SleepEntry = {
      ...localSleep,
      status: 'NOT_STARTED',
      bedtimeTimestamp: undefined,
      wakeTimestamp: undefined,
      durationSeconds: undefined,
      hours: 0,
      energy: 3,
      mood: 'average'
    };
    setLocalSleep(newSleep);
    updateSleep(newSleep.date, newSleep);
    setIsDirty(false);
  };

  const handleChange = (field: keyof SleepEntry, value: any) => {
    setLocalSleep(prev => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  // Calculate stats
  const completedEntries = sleepEntries.filter(s => s.status === 'COMPLETED' || (!s.status && s.hours > 0));
  const avgSleep = completedEntries.length > 0 
    ? completedEntries.reduce((acc, curr) => acc + curr.hours, 0) / completedEntries.length 
    : 0;
  
  const bestSleep = completedEntries.length > 0 ? Math.max(...completedEntries.map(s => s.hours)) : 0;
  const shortestSleep = completedEntries.length > 0 ? Math.min(...completedEntries.map(s => s.hours)) : 0;

  // Real-time elapsed calculation
  let elapsedSeconds = 0;
  if (localSleep.status === 'SLEEPING' && localSleep.bedtimeTimestamp) {
    elapsedSeconds = Math.max(0, (currentTime.getTime() - new Date(localSleep.bedtimeTimestamp).getTime()) / 1000);
  }

  return (
    <div className="pb-24 animate-fade-in relative">
      <UnsavedDialog blocker={blocker} onSave={handleSave} onDiscard={handleDiscard} />

      {/* Removed the confirm dialog for ready to bed */}

      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase">RECOVERY</h1>
          <p className="text-textMuted font-medium tracking-wider text-sm mt-1 uppercase">REST AND REBUILD</p>
        </div>
        {isDirty && (
          <button onClick={handleSave} className="btn-primary flex items-center space-x-2">
            <Save className="w-4 h-4" />
            <span>Save</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        
        {/* Entry Form / Session Tracker */}
        <div className="card space-y-6">
          <h2 className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase">TODAY'S RECOVERY</h2>
          
          {localSleep.status === 'NOT_STARTED' || !localSleep.status ? (
            <div className="space-y-4 text-center py-6">
               <div className="w-20 h-20 apple-glass-tile rounded-full flex items-center justify-center mx-auto mb-4">
                 <img src="/images/3d/sleeping.png" alt="" className="w-12 h-12 object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)]" />
               </div>
               <h3 className="text-2xl font-black text-white">READY TO BED</h3>
               <p className="text-slate-400 font-medium text-sm mb-6">Record your exact sleep duration.</p>
               <div className="flex items-center justify-between apple-glass-tile rounded-2xl p-4">
                 <span className="text-lg font-black tracking-widest uppercase text-white">READY TO BED</span>
                 <div 
                   onClick={startSleepSession}
                   className="w-16 h-8 bg-white/[0.08] rounded-full p-1 cursor-pointer transition-colors border border-white/[0.14]"
                 >
                   <div className="w-6 h-6 bg-slate-300 rounded-full transition-transform shadow"></div>
                 </div>
               </div>
            </div>
          ) : localSleep.status === 'SLEEPING' ? (
             <div className="space-y-6 text-center py-6 relative">
               <button 
                 onClick={resetSleep}
                 className="absolute top-0 right-0 text-xs font-bold text-slate-300 hover:text-amber-400 uppercase tracking-widest apple-glass-tile px-3 py-1.5 rounded-full transition-colors"
               >
                 REDO
               </button>
               <div className="w-20 h-20 bg-amber-400/20 border border-amber-400/40 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse shadow-[0_0_24px_rgba(245,158,11,0.3)]">
                 <img src="/images/3d/bed.png" alt="" className="w-12 h-12 object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)]" />
               </div>
               <h3 className="text-2xl font-black text-amber-400 uppercase">SLEEP SESSION ACTIVE</h3>
               
               <div className="grid grid-cols-2 gap-4 my-6">
                  <div className="apple-glass-tile rounded-2xl p-4">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Bedtime</p>
                    <p className="text-lg font-bold text-white">
                      {localSleep.bedtimeTimestamp ? new Date(localSleep.bedtimeTimestamp).toLocaleTimeString() : '--'}
                    </p>
                  </div>
                  <div className="apple-glass-tile rounded-2xl p-4">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Current time</p>
                    <p className="text-lg font-bold text-white">
                      {currentTime.toLocaleTimeString()}
                    </p>
                  </div>
               </div>

               <div className="mb-6">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">LIVE ELAPSED TIME</p>
                  <p className="text-4xl font-black text-white tabular-nums">{formatDuration(elapsedSeconds)}</p>
               </div>

               <div className="flex items-center justify-between bg-amber-400/15 border border-amber-400/40 rounded-2xl p-4 backdrop-blur-xl">
                 <span className="text-lg font-black tracking-widest uppercase text-amber-300">I'M AWAKE</span>
                 <div 
                   onClick={wakeUp}
                   className="w-16 h-8 bg-amber-400 rounded-full p-1 cursor-pointer transition-colors shadow-[0_0_12px_rgba(245,158,11,0.5)]"
                 >
                   <div className="w-6 h-6 bg-black rounded-full transition-transform translate-x-8"></div>
                 </div>
               </div>
            </div>
          ) : (
             <div className="space-y-6 py-2">
               <div className="flex items-center justify-between mb-6">
                 <h3 className="text-xl font-black text-white uppercase text-center flex-1">SLEEP COMPLETED</h3>
                 <button 
                   onClick={resetSleep}
                   className="text-xs font-bold text-slate-300 hover:text-amber-400 uppercase tracking-widest apple-glass-tile px-3 py-1.5 rounded-full transition-colors"
                 >
                   REDO
                 </button>
               </div>
               <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="apple-glass-tile rounded-2xl p-4 text-center">
                    <img src="/images/3d/moon.png" alt="" className="w-6 h-6 object-contain mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Bedtime</p>
                    <p className="text-md font-bold text-white">
                      {localSleep.bedtimeTimestamp ? new Date(localSleep.bedtimeTimestamp).toLocaleTimeString() : '--'}
                    </p>
                  </div>
                  <div className="apple-glass-tile rounded-2xl p-4 text-center">
                    <img src="/images/3d/sun.png" alt="" className="w-6 h-6 object-contain mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Wake time</p>
                    <p className="text-md font-bold text-white">
                      {localSleep.wakeTimestamp ? new Date(localSleep.wakeTimestamp).toLocaleTimeString() : '--'}
                    </p>
                  </div>
               </div>
               
               <div className="apple-glass-tile rounded-2xl p-4 text-center mb-6">
                 <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Sleep</p>
                 <p className="text-3xl font-black text-amber-400 tabular-nums">
                    {localSleep.durationSeconds ? formatDuration(localSleep.durationSeconds) : '--'}
                 </p>
               </div>

               <div className="space-y-4">
                  <div className="flex items-center justify-between p-3.5 apple-glass-tile rounded-2xl">
                    <div className="flex items-center space-x-3">
                      <Battery className="w-5 h-5 text-slate-400" />
                      <label className="text-xs font-bold text-white uppercase tracking-widest">Energy (1-5)</label>
                    </div>
                    <div className="flex space-x-2">
                      {[1, 2, 3, 4, 5].map(val => (
                        <button 
                          key={val}
                          onClick={() => handleChange('energy', val)}
                          className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all",
                            localSleep.energy === val ? "bg-amber-400 text-black shadow-[0_0_12px_rgba(245,158,11,0.4)]" : "bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]"
                          )}
                        >
                          {val}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 apple-glass-tile rounded-2xl space-y-3">
                    <div className="flex items-center space-x-2.5">
                      <img src={`/images/3d/mood_${localSleep.mood || 'average'}.png`} alt="" className="w-5 h-5 object-contain" />
                      <label className="text-xs font-bold text-white uppercase tracking-widest">Mood</label>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(['excellent', 'good', 'average', 'tired', 'difficult'] as const).map((moodOpt) => (
                        <button
                          key={moodOpt}
                          type="button"
                          onClick={() => handleChange('mood', moodOpt)}
                          className={cn(
                            "px-3 py-1.5 rounded-full text-xs font-bold capitalize transition-all border inline-flex items-center gap-1.5",
                            (localSleep.mood || 'average') === moodOpt
                              ? "bg-amber-400 text-black border-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.4)]"
                              : "bg-white/[0.06] text-slate-300 border-white/[0.1] hover:bg-white/[0.12]"
                          )}
                        >
                          <img src={`/images/3d/mood_${moodOpt}.png`} alt="" className="w-4 h-4 object-contain" />
                          <span>{moodOpt}</span>
                        </button>
                      ))}
                    </div>
                  </div>
               </div>
            </div>
          )}
        </div>

        {/* Statistics & History */}
        <div className="space-y-6">
          <div className="card space-y-4">
            <h2 className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase mb-2">RECOVERY STATISTICS</h2>
            {completedEntries.length === 0 ? (
              <p className="text-sm text-slate-400 italic py-4">No sleep data available yet.</p>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div className="apple-glass-tile p-4 rounded-2xl">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Average Sleep</p>
                  <p className="text-xl font-bold text-white">{avgSleep.toFixed(1)}h</p>
                </div>
                <div className="apple-glass-tile p-4 rounded-2xl">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Best Sleep</p>
                  <p className="text-xl font-bold text-emerald-400">{bestSleep.toFixed(1)}h</p>
                </div>
                <div className="apple-glass-tile p-4 rounded-2xl">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Shortest Sleep</p>
                  <p className="text-xl font-bold text-rose-400">{shortestSleep.toFixed(1)}h</p>
                </div>
                <div className="apple-glass-tile p-4 rounded-2xl">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Target</p>
                  <p className="text-xl font-bold text-white">{settings.targetSleepMin}-{settings.targetSleepMax}h</p>
                </div>
              </div>
            )}
          </div>

          <div className="card space-y-4">
            <h2 className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase mb-2">SLEEP HISTORY</h2>
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {completedEntries.length === 0 ? (
                <p className="text-sm text-slate-400 italic py-4">No sleep history yet.</p>
              ) : (
                completedEntries.slice().reverse().map(entry => (
                  <div key={entry.date} className="apple-glass-tile p-3.5 rounded-2xl flex items-center justify-between group hover:border-white/20 transition-colors cursor-pointer">
                    <div>
                      <p className="text-xs font-bold text-amber-400 tracking-widest uppercase mb-1">
                        {new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                      <p className="text-sm font-medium text-white flex items-center">
                        <Clock className="w-3 h-3 mr-1 text-slate-400" />
                        {entry.bedtimeTimestamp ? new Date(entry.bedtimeTimestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : entry.bedtime || '--'} 
                        <span className="mx-2 text-slate-400">→</span> 
                        {entry.wakeTimestamp ? new Date(entry.wakeTimestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : entry.wakeTime || '--'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-black text-white">
                        {entry.durationSeconds ? formatDuration(entry.durationSeconds) : `${Number(entry.hours).toFixed(1)}h`}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
