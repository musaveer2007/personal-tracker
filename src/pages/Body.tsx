import { useState, useEffect } from 'react';
import { useAppStore } from '../data/store';
import { getWeekNumber } from '../lib/dateUtils';
import { getMeasurementThumbnail } from '../lib/thumbnails';
import { Save, ChevronDown } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useUnsavedChanges } from '../hooks/useUnsavedChanges';
import { UnsavedDialog } from '../components/layout/UnsavedDialog';
import type { BodyMeasurement } from '../data/types';

export const Body = () => {
  const { measurements, settings, addMeasurement } = useAppStore();
  const currentWeekNum = getWeekNumber(settings.startDate);
  const maxWeek = Math.max(currentWeekNum, 1);
  const [selectedWeekNum, setSelectedWeekNum] = useState(currentWeekNum);
  
  const weekId = `Week ${selectedWeekNum}`;
  
  const currentMeasurement = measurements.find(m => m.date === weekId) || {
    date: weekId,
    weight: settings.startingWeight || 0,
    chest: 0,
    waist: 0,
    leftArm: 0,
    rightArm: 0,
    thigh: 0,
    shoulders: 0
  } as BodyMeasurement;

  const [localM, setLocalM] = useState<BodyMeasurement>(currentMeasurement);
  const [isDirty, setIsDirty] = useState(false);

  // If the week changes while we're on the page (unlikely but possible), reset
  useEffect(() => {
    if (!isDirty && localM.date !== weekId) {
       const m = measurements.find(m => m.date === weekId) || {
         date: weekId,
         weight: settings.startingWeight || 0,
         chest: 0, waist: 0, leftArm: 0, rightArm: 0, thigh: 0, shoulders: 0
       } as BodyMeasurement;
       setLocalM(m);
    }
  }, [weekId, measurements, isDirty, localM.date, settings.startingWeight]);

  const handleSave = () => {
    addMeasurement(localM);
    setIsDirty(false);
    return true;
  };

  const handleDiscard = () => {
    setLocalM(currentMeasurement);
    setIsDirty(false);
  };

  const { blocker } = useUnsavedChanges(isDirty, handleSave, handleDiscard);

  const handleChange = (field: keyof BodyMeasurement, value: number) => {
    setLocalM((prev: BodyMeasurement) => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  // Sort measurements by week number for chart
  const sortedMeasurements = [...measurements]
    .filter(m => m.date.startsWith('Week '))
    .sort((a, b) => {
      const aNum = parseInt(a.date.replace('Week ', '')) || 0;
      const bNum = parseInt(b.date.replace('Week ', '')) || 0;
      return aNum - bNum;
    });

  const currentWeight = sortedMeasurements.length > 0 ? sortedMeasurements[sortedMeasurements.length - 1].weight : settings.startingWeight;
  const change = currentWeight - settings.startingWeight;

  return (
    <div className="pb-24 animate-fade-in relative">
      <UnsavedDialog blocker={blocker} onSave={handleSave} onDiscard={handleDiscard} />

      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase">BODY</h1>
          <div className="relative inline-block mt-1">
            <select
              value={selectedWeekNum}
              onChange={(e) => {
                if (isDirty) {
                  if (confirm("You have unsaved changes. Discard?")) {
                    setIsDirty(false);
                    setSelectedWeekNum(Number(e.target.value));
                  }
                } else {
                  setSelectedWeekNum(Number(e.target.value));
                }
              }}
              className="appearance-none bg-transparent text-textMuted font-medium tracking-wider text-sm uppercase outline-none cursor-pointer pr-6"
            >
              {Array.from({ length: maxWeek }, (_, i) => i + 1).map(w => (
                <option key={w} value={w} className="bg-slate-900 text-white">WEEK {w}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
        {isDirty && (
          <button onClick={handleSave} className="btn-primary flex items-center space-x-2">
            <Save className="w-4 h-4" />
            <span>Save</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        
        {/* Weight Overview & Chart */}
        <div className="card space-y-6">
          <h2 className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase">WEIGHT TREND</h2>
          
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="apple-glass-tile p-3 rounded-2xl">
              <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase mb-1">Current</p>
              <p className="text-2xl font-black text-white">{currentWeight} <span className="text-xs font-bold text-slate-400">kg</span></p>
            </div>
            <div className="apple-glass-tile p-3 rounded-2xl">
              <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase mb-1">Starting</p>
              <p className="text-xl font-bold text-white">{settings.startingWeight} <span className="text-xs font-bold text-slate-400">kg</span></p>
            </div>
            <div className="apple-glass-tile p-3 rounded-2xl">
              <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase mb-1">Change</p>
              <p className={`text-xl font-bold ${change > 0 ? 'text-rose-400' : change < 0 ? 'text-emerald-400' : 'text-white'}`}>
                {change > 0 ? '+' : ''}{change.toFixed(1)} <span className="text-xs">kg</span>
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            {sortedMeasurements.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sortedMeasurements}>
                  <XAxis 
                    dataKey="date" 
                    stroke="#94a3b8" 
                    fontSize={10} 
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    domain={['dataMin - 2', 'dataMax + 2']} 
                    stroke="#94a3b8" 
                    fontSize={10}
                    axisLine={false}
                    tickLine={false}
                    orientation="right"
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(12, 17, 32, 0.85)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '1rem' }}
                    itemStyle={{ color: '#fbbf24', fontWeight: 'bold' }}
                    labelStyle={{ color: '#94a3b8', marginBottom: '0.25rem' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="weight" 
                    stroke="#f59e0b" 
                    strokeWidth={3}
                    dot={{ fill: '#f59e0b', strokeWidth: 0, r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center apple-glass-tile border-dashed border-white/[0.15] rounded-2xl">
                <p className="text-sm text-slate-400 uppercase font-bold tracking-widest text-center">MORE DATA NEEDED FOR CHART<br/>(Track 2+ Weeks)</p>
              </div>
            )}
          </div>
          
          {change > -0.5 && change < 0.5 && sortedMeasurements.length > 3 && (
            <div className="bg-amber-500/15 border border-amber-400/25 backdrop-blur-xl p-4 rounded-2xl">
              <h3 className="text-xs font-bold text-amber-400 tracking-widest uppercase mb-1">SMART INSIGHT</h3>
              <p className="text-sm text-white/90 font-medium">Your average weight has remained stable over the last few weeks. Consider reviewing your calorie intake if you are trying to change weight.</p>
            </div>
          )}
        </div>

        {/* Measurements Entry */}
        <div className="card space-y-6">
          <h2 className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase">{weekId} MEASUREMENTS (cm)</h2>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between apple-glass-tile rounded-2xl px-4 py-2.5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center flex-shrink-0">
                  <img src={getMeasurementThumbnail('weight')} alt="" className="w-5 h-5 object-contain" />
                </div>
                <label className="text-xs font-bold text-white uppercase tracking-widest">Weight (kg)</label>
              </div>
              <input 
                type="number" step="0.1"
                value={localM.weight || ''}
                onChange={e => handleChange('weight', Number(e.target.value))}
                className="w-24 apple-input p-2 text-right font-bold"
              />
            </div>
            <div className="flex items-center justify-between apple-glass-tile rounded-2xl px-4 py-2.5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center flex-shrink-0">
                  <img src={getMeasurementThumbnail('chest')} alt="" className="w-5 h-5 object-contain" />
                </div>
                <label className="text-xs font-bold text-white uppercase tracking-widest">Chest</label>
              </div>
              <input 
                type="number" step="0.1"
                value={localM.chest || ''}
                onChange={e => handleChange('chest', Number(e.target.value))}
                className="w-24 apple-input p-2 text-right font-bold"
              />
            </div>
            <div className="flex items-center justify-between apple-glass-tile rounded-2xl px-4 py-2.5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center flex-shrink-0">
                  <img src={getMeasurementThumbnail('waist')} alt="" className="w-5 h-5 object-contain" />
                </div>
                <label className="text-xs font-bold text-white uppercase tracking-widest">Waist</label>
              </div>
              <input 
                type="number" step="0.1"
                value={localM.waist || ''}
                onChange={e => handleChange('waist', Number(e.target.value))}
                className="w-24 apple-input p-2 text-right font-bold"
              />
            </div>
            <div className="flex items-center justify-between apple-glass-tile rounded-2xl px-4 py-2.5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center flex-shrink-0">
                  <img src={getMeasurementThumbnail('shoulders')} alt="" className="w-5 h-5 object-contain" />
                </div>
                <label className="text-xs font-bold text-white uppercase tracking-widest">Shoulders</label>
              </div>
              <input 
                type="number" step="0.1"
                value={localM.shoulders || ''}
                onChange={e => handleChange('shoulders', Number(e.target.value))}
                className="w-24 apple-input p-2 text-right font-bold"
              />
            </div>
            <div className="flex items-center justify-between apple-glass-tile rounded-2xl px-4 py-2.5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center flex-shrink-0">
                  <img src={getMeasurementThumbnail('arms')} alt="" className="w-5 h-5 object-contain" />
                </div>
                <label className="text-xs font-bold text-white uppercase tracking-widest">Arms</label>
              </div>
              <div className="flex space-x-2">
                <input 
                  type="number" step="0.1" placeholder="L"
                  value={localM.leftArm || ''}
                  onChange={e => handleChange('leftArm', Number(e.target.value))}
                  className="w-16 apple-input p-2 text-right font-bold"
                />
                <input 
                  type="number" step="0.1" placeholder="R"
                  value={localM.rightArm || ''}
                  onChange={e => handleChange('rightArm', Number(e.target.value))}
                  className="w-16 apple-input p-2 text-right font-bold"
                />
              </div>
            </div>
            <div className="flex items-center justify-between apple-glass-tile rounded-2xl px-4 py-2.5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center flex-shrink-0">
                  <img src={getMeasurementThumbnail('thighs')} alt="" className="w-5 h-5 object-contain" />
                </div>
                <label className="text-xs font-bold text-white uppercase tracking-widest">Thighs</label>
              </div>
              <input 
                type="number" step="0.1"
                value={localM.thigh || ''}
                onChange={e => handleChange('thigh', Number(e.target.value))}
                className="w-24 apple-input p-2 text-right font-bold"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
