import { useState, useEffect } from 'react';
import { useAppStore } from '../data/store';
import { getTodayStr } from '../lib/dateUtils';
import { getRunTypeThumbnail } from '../lib/thumbnails';
import type { Run } from '../data/types';
import { v4 as uuidv4 } from 'uuid';
import { Save, Clock, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useUnsavedChanges } from '../hooks/useUnsavedChanges';
import { UnsavedDialog } from '../components/layout/UnsavedDialog';

export const Running = () => {
  const { runs, saveRun } = useAppStore();
  const today = getTodayStr();

  const existingRun = runs.find(r => r.date === today);

  const [currentRun, setCurrentRun] = useState<Run>({
    id: uuidv4(),
    date: today,
    distance: 0,
    time: 0,
    pace: '',
    calories: 0,
    type: 'Base Run'
  });

  const [isDirty, setIsDirty] = useState(false);

  const handleSave = () => {
    saveRun(currentRun);
    setIsDirty(false);
    return true;
  };

  const handleDiscard = () => {
    if (existingRun) {
      setCurrentRun(existingRun);
    } else {
      setCurrentRun({
        id: uuidv4(),
        date: today,
        distance: 0,
        time: 0,
        pace: '',
        calories: 0,
        type: 'Base Run'
      });
    }
    setIsDirty(false);
  };

  const { blocker } = useUnsavedChanges(isDirty, handleSave, handleDiscard);

  useEffect(() => {
    if (existingRun) {
      setCurrentRun(existingRun);
      setIsDirty(false);
    }
  }, [existingRun]);



  const calculatePace = (dist: number, time: number) => {
    if (!dist || !time) return '';
    const paceMin = time / dist;
    const mins = Math.floor(paceMin);
    const secs = Math.round((paceMin - mins) * 60);
    return `${mins}:${secs.toString().padStart(2, '0')}/km`;
  };

  const handleChange = (field: keyof Run, value: any) => {
    const updated = { ...currentRun, [field]: value };
    if (field === 'distance' || field === 'time') {
      updated.pace = calculatePace(Number(updated.distance), Number(updated.time));
    }
    setCurrentRun(updated);
    setIsDirty(true);
  };

  const historyRuns = [...runs].sort((a, b) => b.date.localeCompare(a.date)).filter(r => r.date !== today);

  return (
    <div className="pb-24 animate-fade-in relative">
      <UnsavedDialog blocker={blocker} onSave={handleSave} onDiscard={handleDiscard} />
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase">RUNNING</h1>
          <p className="text-primary font-bold tracking-widest text-sm mt-1 uppercase">CONDITIONING</p>
        </div>
        <button 
          onClick={handleSave} 
          disabled={!isDirty}
          className={`flex items-center space-x-2 ${isDirty ? 'btn-primary' : 'apple-glass-tile text-slate-400 px-5 py-2.5 rounded-2xl font-bold opacity-50 cursor-not-allowed'}`}
        >
          <Save className="w-4 h-4" />
          <span>{isDirty ? 'Save' : 'Saved'}</span>
        </button>
      </div>

      <div className="card mb-8 border-amber-400/20">
        <h2 className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase mb-6">TODAY'S SESSION</h2>
        
        <div className="grid grid-cols-2 gap-4 md:gap-6 mb-6">
          <div className="apple-glass-tile p-4 rounded-2xl">
            <div className="flex items-center space-x-2 mb-2 text-slate-400">
              <img src="/images/3d/shoe.png" alt="" className="w-5 h-5 object-contain" />
              <span className="text-xs font-bold tracking-widest uppercase">Distance</span>
            </div>
            <div className="flex items-end space-x-2">
              <input 
                type="number" 
                step="0.01"
                value={currentRun.distance || ''}
                onChange={(e) => handleChange('distance', Number(e.target.value))}
                className="bg-transparent text-3xl font-black text-white w-24 focus:outline-none focus:border-b focus:border-amber-400"
                placeholder="0.00"
              />
              <span className="text-sm font-bold text-slate-400 pb-1">km</span>
            </div>
          </div>

          <div className="apple-glass-tile p-4 rounded-2xl">
            <div className="flex items-center space-x-2 mb-2 text-slate-400">
              <Clock className="w-4 h-4 text-sky-400" />
              <span className="text-xs font-bold tracking-widest uppercase">Time</span>
            </div>
            <div className="flex items-end space-x-2">
              <input 
                type="number" 
                value={currentRun.time || ''}
                onChange={(e) => handleChange('time', Number(e.target.value))}
                className="bg-transparent text-3xl font-black text-white w-24 focus:outline-none focus:border-b focus:border-amber-400"
                placeholder="0"
              />
              <span className="text-sm font-bold text-slate-400 pb-1">min</span>
            </div>
          </div>

          <div className="apple-glass-tile p-4 rounded-2xl">
            <div className="flex items-center space-x-2 mb-2 text-slate-400">
              <img src="/images/3d/runner.png" alt="" className="w-5 h-5 object-contain" />
              <span className="text-xs font-bold tracking-widest uppercase">Pace</span>
            </div>
            <div className="text-2xl font-bold text-white h-9 flex items-center">
              {currentRun.pace || '--:--/km'}
            </div>
          </div>

          <div className="apple-glass-tile p-4 rounded-2xl">
            <div className="flex items-center space-x-2 mb-2 text-slate-400">
              <img src="/images/3d/fire.png" alt="" className="w-5 h-5 object-contain" />
              <span className="text-xs font-bold tracking-widest uppercase">Calories</span>
            </div>
            <div className="flex items-end space-x-2">
              <input 
                type="number" 
                value={currentRun.calories || ''}
                onChange={(e) => handleChange('calories', Number(e.target.value))}
                className="bg-transparent text-2xl font-bold text-white w-20 focus:outline-none focus:border-b focus:border-amber-400"
                placeholder="0"
              />
              <span className="text-sm font-bold text-slate-400 pb-1">kcal</span>
            </div>
          </div>
        </div>

        <div>
          <label className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase block mb-3">Run Type</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1.5 rounded-2xl apple-glass-tile">
            {['Base Run', 'Intervals', 'Long Run', 'Recovery Run'].map((runType) => (
              <button
                key={runType}
                type="button"
                onClick={() => handleChange('type', runType)}
                className={
                  currentRun.type === runType
                    ? 'py-2.5 px-3 rounded-xl text-xs font-bold uppercase tracking-wider bg-white/[0.14] text-amber-300 border border-white/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-all flex items-center justify-center gap-2'
                    : 'py-2.5 px-3 rounded-xl text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-white hover:bg-white/[0.05] transition-all flex items-center justify-center gap-2'
                }
              >
                <img src={getRunTypeThumbnail(runType)} alt="" className="w-5 h-5 object-contain flex-shrink-0" />
                <span>{runType}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      
      {runs.length > 1 && (
        <div className="card space-y-6 mb-8">
          <h2 className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-400" /> PERFORMANCE TRENDS
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-48 w-full apple-glass-tile p-4 rounded-2xl">
              <h3 className="text-xs font-bold text-slate-400 tracking-widest uppercase mb-4">Distance (km)</h3>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[...runs].sort((a,b) => a.date.localeCompare(b.date))}>
                  <XAxis dataKey="date" hide />
                  <YAxis hide />
                  <Tooltip 
                    cursor={{ fill: 'rgba(245, 158, 11, 0.1)' }}
                    contentStyle={{ backgroundColor: 'rgba(12, 17, 32, 0.85)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '1rem' }}
                    labelFormatter={(val) => new Date(val as string).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  />
                  <Bar dataKey="distance" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="h-48 w-full apple-glass-tile p-4 rounded-2xl">
              <h3 className="text-xs font-bold text-slate-400 tracking-widest uppercase mb-4">Pace (min/km)</h3>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={[...runs].sort((a,b) => a.date.localeCompare(b.date)).map(r => ({ ...r, numPace: (r.time / r.distance) || 0 }))}>
                  <XAxis dataKey="date" hide />
                  <YAxis reversed hide />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(12, 17, 32, 0.85)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '1rem' }}
                    labelFormatter={(val) => new Date(val as string).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  />
                  <Line type="monotone" dataKey="numPace" stroke="#38bdf8" strokeWidth={3} dot={{ r: 4, fill: '#38bdf8', strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      <div>
        <h2 className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase mb-4">HISTORY</h2>
        <div className="space-y-3">
          {historyRuns.length === 0 ? (
            <div className="text-center py-8 apple-glass-tile border-dashed border-white/[0.15] rounded-3xl">
              <p className="text-sm font-bold text-slate-400 uppercase">NO RUNS YET.</p>
            </div>
          ) : (
            historyRuns.map(run => (
              <div key={run.id} className="apple-glass-tile p-4 rounded-2xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center flex-shrink-0">
                    <img src={getRunTypeThumbnail(run.type)} alt="" className="w-6 h-6 object-contain" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-400 uppercase mb-1">{new Date(run.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {run.type}</div>
                    <div className="text-lg font-bold text-white">{run.distance} km in {run.time} min</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-amber-400">{run.pace}</div>
                  <div className="text-xs text-slate-400">{run.calories} kcal</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
