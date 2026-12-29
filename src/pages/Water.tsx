import { useAppStore } from '../data/store';
import { getTodayStr } from '../lib/dateUtils';
import { RotateCcw } from 'lucide-react';
import { useState, useEffect } from 'react';

export const Water = () => {
  const { settings, nutrition, updateNutrition } = useAppStore();
  const today = getTodayStr();

  const currentNutrition = nutrition[today] || {
    date: today,
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    water: 0
  };

  const [localWater, setLocalWater] = useState(currentNutrition.water);
  const [history, setHistory] = useState<number[]>([]);

  useEffect(() => {
    setLocalWater(currentNutrition.water);
  }, [today, nutrition]);

  const addWater = (amount: number) => {
    const newWater = localWater + amount;
    setLocalWater(newWater);
    setHistory([...history, localWater]);
    updateNutrition(today, { ...currentNutrition, water: newWater });
  };

  const undo = () => {
    if (history.length > 0) {
      const prevWater = history[history.length - 1];
      setLocalWater(prevWater);
      setHistory(history.slice(0, -1));
      updateNutrition(today, { ...currentNutrition, water: prevWater });
    }
  };

  const percentage = Math.min(100, Math.round((localWater / settings.targetWater) * 100)) || 0;
  const remaining = Math.max(0, settings.targetWater - localWater);

  return (
    <div className="pb-24 animate-fade-in">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase">HYDRATION</h1>
          <p className="text-slate-400 font-medium tracking-wider text-sm mt-1 uppercase">TRACK YOUR WATER INTAKE</p>
        </div>
        <span className="apple-pill px-4 py-2 text-xs font-bold text-sky-300 uppercase tracking-wider tabular-nums">
          {remaining === 0 ? 'Target Reached' : `${remaining} ml remaining`}
        </span>
      </div>
      
      <div className="card flex flex-col items-center justify-center p-10 md:p-12 mb-8 relative overflow-hidden">
        <div className="pointer-events-none absolute w-72 h-72 rounded-full bg-sky-500/15 blur-3xl" />
        <div className="relative w-64 h-64 mb-10 z-10">
          <svg className="w-full h-full transform -rotate-90 drop-shadow-[0_0_22px_rgba(56,189,248,0.4)]">
            <defs>
              <linearGradient id="waterRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7dd3fc" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#2563eb" />
              </linearGradient>
            </defs>
            <circle cx="128" cy="128" r="114" stroke="rgba(255,255,255,0.08)" strokeWidth="14" fill="transparent" />
            <circle 
              cx="128" cy="128" r="114" stroke="url(#waterRingGradient)" strokeWidth="14" strokeLinecap="round" fill="transparent" 
              strokeDasharray={2 * Math.PI * 114}
              strokeDashoffset={2 * Math.PI * 114 * (1 - percentage / 100)}
              className="transition-all duration-1000 ease-out" 
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <img src="/images/3d/droplet.png" alt="" className="w-8 h-8 object-contain mb-1 drop-shadow-[0_4px_10px_rgba(56,189,248,0.45)]" />
            <span className="text-5xl font-black text-white tabular-nums tracking-tight">{localWater}</span>
            <span className="text-xs font-bold text-slate-400 tracking-widest uppercase mt-1">/ {settings.targetWater} ML</span>
            <span className="text-[11px] font-black text-sky-400 uppercase tracking-widest mt-1.5">{percentage}%</span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-4 mb-6 z-10">
          <button onClick={() => addWater(250)} className="btn-secondary rounded-full flex items-center space-x-2.5 px-6 py-3 group">
            <img src="/images/3d/water_cup.png" alt="" className="w-6 h-6 object-contain transition-transform group-hover:scale-110" />
            <span className="text-base">+250 ml</span>
          </button>
          <button onClick={() => addWater(500)} className="btn-secondary rounded-full flex items-center space-x-2.5 px-6 py-3 group">
            <img src="/images/3d/tumbler.png" alt="" className="w-6 h-6 object-contain transition-transform group-hover:scale-110" />
            <span className="text-base">+500 ml</span>
          </button>
          <button onClick={() => addWater(750)} className="btn-secondary rounded-full flex items-center space-x-2.5 px-6 py-3 group">
            <img src="/images/3d/droplet.png" alt="" className="w-6 h-6 object-contain transition-transform group-hover:scale-110" />
            <span className="text-base">+750 ml</span>
          </button>
        </div>
        
        {history.length > 0 && (
          <button onClick={undo} className="text-slate-400 hover:text-white transition-colors flex items-center text-xs font-bold uppercase tracking-widest z-10">
            <RotateCcw className="w-4 h-4 mr-2" /> UNDO LAST ENTRY
          </button>
        )}
      </div>
    </div>
  );
};
