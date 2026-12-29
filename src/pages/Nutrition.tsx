import { useState, useEffect } from 'react';
import { useAppStore } from '../data/store';
import { getTodayStr } from '../lib/dateUtils';
import { Save, Plus, Search } from 'lucide-react';
import { cn } from '../lib/utils';
import { useUnsavedChanges } from '../hooks/useUnsavedChanges';
import { UnsavedDialog } from '../components/layout/UnsavedDialog';

const FOOD_DATABASE = [
  { name: 'Egg (1 large)', calories: 72, protein: 6, carbs: 0.6, fat: 4.8, image: '/images/3d/egg.png' },
  { name: 'Chicken Breast (100g)', calories: 165, protein: 31, carbs: 0, fat: 3.6, image: '/images/3d/chicken.png' },
  { name: 'White Rice (100g cooked)', calories: 130, protein: 2.7, carbs: 28, fat: 0.3, image: '/images/3d/rice.png' },
  { name: 'Whole Milk (100ml)', calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3, image: '/images/3d/milk.png' },
  { name: 'Curd/Yogurt (100g)', calories: 98, protein: 11, carbs: 3.4, fat: 4.3, image: '/images/3d/yogurt.png' },
  { name: 'Paneer (100g)', calories: 265, protein: 18, carbs: 1.2, fat: 20, image: '/images/3d/cheese.png' },
  { name: 'Oats (100g)', calories: 389, protein: 16.9, carbs: 66.3, fat: 6.9, image: '/images/3d/oats.png' },
  { name: 'Banana (1 medium)', calories: 105, protein: 1.3, carbs: 27, fat: 0.3, image: '/images/3d/banana.png' },
  { name: 'Peanuts (100g)', calories: 567, protein: 25.8, carbs: 16.1, fat: 49.2, image: '/images/3d/peanuts.png' },
  { name: 'Chana (100g boiled)', calories: 164, protein: 8.9, carbs: 27.4, fat: 2.6, image: '/images/3d/falafel.png' },
  { name: '2 Chapathis', calories: 200, protein: 6, carbs: 40, fat: 2, image: '/images/3d/flatbread.png' },
  { name: '100g Masoor Dal', calories: 116, protein: 9, carbs: 20, fat: 0.4, image: '/images/3d/dal.png' },
  { name: '100g Oats + 50g Muesli + 150ml Milk', calories: 660, protein: 26, carbs: 103, fat: 15, image: '/images/3d/oats.png' },
  { name: '20 Soya Chunks', calories: 70, protein: 10, carbs: 7, fat: 0.1, image: '/images/3d/beans.png' },
  { name: '1 Dosa', calories: 170, protein: 4, carbs: 29, fat: 4, image: '/images/3d/dosa.png' },
  { name: '1 Idly', calories: 60, protein: 2, carbs: 12, fat: 0.5, image: '/images/3d/idly.png' },
  { name: '1 Egg White', calories: 17, protein: 3.6, carbs: 0.2, fat: 0.1, image: '/images/3d/egg.png' },
  { name: 'Nutrition in One Spoon (1 Tbsp / 16g)', calories: 95, protein: 3.8, carbs: 3.5, fat: 8, image: '/images/3d/spoon.png' },
];

export const Nutrition = () => {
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

  const [localNut, setLocalNut] = useState(currentNutrition);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isDirty, setIsDirty] = useState(false);

  const handleSave = () => {
    updateNutrition(today, localNut);
    setIsDirty(false);
    return true;
  };

  const handleDiscard = () => {
    setLocalNut(currentNutrition);
    setIsDirty(false);
  };

  const { blocker } = useUnsavedChanges(isDirty, handleSave, handleDiscard);

  useEffect(() => {
    setLocalNut(currentNutrition);
    setIsDirty(false);
  }, [today, nutrition]);

  const addFood = (food: typeof FOOD_DATABASE[0]) => {
    const updated = {
      ...localNut,
      calories: localNut.calories + food.calories,
      protein: localNut.protein + food.protein,
      carbs: localNut.carbs + food.carbs,
      fat: localNut.fat + food.fat
    };
    setLocalNut(updated);
    setIsDirty(true);
  };

  const macros = [
    { label: 'Calories', current: localNut.calories, target: settings.targetCalories, unit: 'kcal', color: 'bg-gradient-to-r from-amber-300 to-amber-500', image: '/images/3d/fire.png' },
    { label: 'Protein', current: localNut.protein, target: settings.targetProtein, unit: 'g', color: 'bg-gradient-to-r from-sky-400 to-blue-500', image: '/images/3d/chicken.png' },
    { label: 'Carbs', current: localNut.carbs, target: settings.targetCarbs, unit: 'g', color: 'bg-gradient-to-r from-emerald-400 to-teal-500', image: '/images/3d/rice.png' },
    { label: 'Fat', current: localNut.fat, target: settings.targetFat, unit: 'g', color: 'bg-gradient-to-r from-rose-400 to-pink-500', image: '/images/3d/peanuts.png' },
  ];

  return (
    <div className="pb-24 animate-fade-in relative">
      <UnsavedDialog blocker={blocker} onSave={handleSave} onDiscard={handleDiscard} />
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase">NUTRITION</h1>
          <p className="text-primary font-bold tracking-widest text-sm mt-1 uppercase">FUEL THE MACHINE</p>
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Macros */}
        <div className="card space-y-6 md:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase">MACROS</h2>
            <span className="apple-pill px-3.5 py-1 text-[11px] font-bold text-amber-300 uppercase tracking-wider tabular-nums">
              {Math.max(0, settings.targetCalories - localNut.calories)} kcal left
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {macros.map(m => {
              const percentage = Math.min(100, Math.round((m.current / m.target) * 100)) || 0;
              const field = m.label.toLowerCase() as keyof typeof localNut;
              
              return (
                <div key={m.label} className="apple-glass-tile p-4 rounded-2xl">
                  <div className="flex justify-between items-center mb-2.5 gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center flex-shrink-0">
                        <img src={m.image} alt="" className="w-5 h-5 object-contain" />
                      </div>
                      <span className="text-sm font-bold tracking-widest text-white uppercase">{m.label}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input 
                        type="number"
                        value={localNut[field] || ''}
                        onChange={(e) => {
                          setLocalNut({ ...localNut, [field]: Number(e.target.value) });
                          setIsDirty(true);
                        }}
                        className="w-16 bg-transparent border-b border-white/[0.15] text-right font-bold text-white focus:outline-none focus:border-amber-400"
                        placeholder="0"
                      />
                      <span className="text-xs font-bold text-slate-400 uppercase w-16">/ {m.target} {m.unit}</span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full bg-white/[0.06] rounded-full overflow-hidden border border-white/[0.06]">
                    <div 
                      className={cn("h-full rounded-full transition-all duration-500", m.color)}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Food Library */}
        <div className="card space-y-4 md:col-span-2">
          <div className="flex flex-wrap gap-3 justify-between items-center">
            <h2 className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase">FOOD LIBRARY</h2>
            <div className="relative w-52">
              <input 
                type="text" 
                placeholder="Search food..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full apple-input p-2 pl-9 text-sm"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
            {FOOD_DATABASE.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase())).map(food => (
              <button 
                key={food.name}
                onClick={() => addFood(food)}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl apple-glass-tile hover:bg-white/[0.09] hover:border-white/20 transition-all group text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center flex-shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                    <img
                      src={food.image}
                      alt=""
                      loading="lazy"
                      className="w-8 h-8 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)] transition-transform duration-200 group-hover:scale-110"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-white text-sm truncate">{food.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">
                      {food.calories}kcal • P:{food.protein}g • C:{food.carbs}g • F:{food.fat}g
                    </p>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-white/[0.08] border border-white/[0.12] flex items-center justify-center flex-shrink-0 group-hover:bg-amber-400 group-hover:text-black transition-all">
                  <Plus className="w-4 h-4" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
