import { useEffect, useState, useMemo } from 'react';
import { useAuthStore } from '../lib/auth';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { ACHIEVEMENTS, getLocalUnlockedAchievements } from '../lib/achievements';
import type { Category } from '../lib/achievements';
import { Trophy, CheckCircle, Lock, Award } from 'lucide-react';
import { cn } from '../lib/utils';
import { useRootStore } from '../data/store';
import { calculateStreak } from '../lib/dateUtils';

export const Achievements = () => {
  const { user } = useAuthStore();
  const currentProfileId = useRootStore(state => state.currentProfileId);
  const profiles = useRootStore(state => state.profiles);
  const gritBalances = useRootStore(state => state.gritBalances);
  const targetId = user?.id || currentProfileId || 'musaveer';
  
  const [unlockedCodes, setUnlockedCodes] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');

  useEffect(() => {
    if (!targetId) return;

    const fetchAchievements = async () => {
      const unlocked = new Set<string>();

      // 1. Try Supabase when configured
      if (isSupabaseConfigured) {
        try {
          const { data } = await supabase
            .from('user_achievements')
            .select('achievement_code')
            .eq('profile_id', targetId);
          
          if (data && data.length > 0) {
            data.forEach(d => unlocked.add(d.achievement_code));
          }
        } catch {
          // Fall through
        }
      } else {
        getLocalUnlockedAchievements(targetId).forEach(code => unlocked.add(code));
      }

      // 2. Local state evaluation
      const profile = profiles[targetId] || profiles['musaveer'];
      if (profile) {
        const grit = gritBalances[targetId] || { totalXP: 0 };
        const streak = calculateStreak(profile.tasks || [], profile.taskCompletions || []);
        const workoutsCount = (profile.workouts || []).filter(w => w.completed || (w.exercises && w.exercises.length > 0)).length;
        const runsCount = (profile.runs || []).length;
        const journalsCount = Object.keys(profile.journal || {}).length;
        const waterCount = Object.values(profile.nutrition || {}).filter(n => n.water >= (profile.settings?.targetWater || 3000)).length;
        const proteinCount = Object.values(profile.nutrition || {}).filter(n => n.protein >= (profile.settings?.targetProtein || 140)).length;
        const sleepCount = Object.values(profile.sleep || {}).filter(s => s.hours >= 7).length;

        if (workoutsCount >= 1) unlocked.add('FIRST_WORKOUT');
        if (workoutsCount >= 10) unlocked.add('WORKOUT_10');
        if (workoutsCount >= 25) unlocked.add('WORKOUT_25');
        if (workoutsCount >= 50) unlocked.add('WORKOUT_50');
        if (workoutsCount >= 100) unlocked.add('WORKOUT_100');

        if (runsCount >= 1) unlocked.add('FIRST_RUN');
        if (journalsCount >= 1) unlocked.add('FIRST_JOURNAL');

        if (streak >= 3) unlocked.add('THREE_DAY_GRIT');
        if (streak >= 7) unlocked.add('SEVEN_DAY_GRIT');
        if (streak >= 14) unlocked.add('FOURTEEN_DAY_GRIT');
        if (streak >= 30) unlocked.add('THIRTY_DAY_GRIT');

        if (grit.totalXP >= 500) unlocked.add('GRIT_500');
        if (grit.totalXP >= 1000) unlocked.add('GRIT_1000');
        if (grit.totalXP >= 2500) unlocked.add('GRIT_2500');
        if (grit.totalXP >= 5000) unlocked.add('GRIT_5000');

        if (proteinCount >= 1) unlocked.add('PROTEIN_FIRST');
        if (proteinCount >= 7) unlocked.add('PROTEIN_7');
        if (waterCount >= 1) unlocked.add('WATER_FIRST');
        if (waterCount >= 7) unlocked.add('WATER_7');
        if (sleepCount >= 1) unlocked.add('SLEEP_FIRST');
        if (sleepCount >= 7) unlocked.add('SLEEP_7');
      }

      setUnlockedCodes(unlocked);
      setIsLoading(false);
    };

    fetchAchievements();
  }, [targetId, profiles, gritBalances]);

  const allAchievements = Object.values(ACHIEVEMENTS);
  const categories = ['All', ...Array.from(new Set(allAchievements.map(a => a.category)))];

  const filteredAchievements = useMemo(() => {
    if (activeCategory === 'All') return allAchievements;
    return allAchievements.filter(a => a.category === activeCategory);
  }, [activeCategory, allAchievements]);

  const unlockedCount = allAchievements.filter(a => unlockedCodes.has(a.code)).length;
  const progressPercent = Math.round((unlockedCount / allAchievements.length) * 100);

  const getRarityBadge = (rarity: string) => {
    switch (rarity) {
      case 'LEGENDARY': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'EPIC': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'RARE': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'UNCOMMON': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      default: return 'bg-surfaceHighlight text-textMuted border-border';
    }
  };

  if (isLoading) {
    return (
      <div className="pb-32 px-4 pt-12 animate-pulse text-center text-textMuted font-bold uppercase tracking-widest max-w-4xl mx-auto">
        Loading Achievements...
      </div>
    );
  }

  return (
    <div className="pb-32 animate-fade-in relative min-h-screen max-w-4xl mx-auto">
      <div className="mb-6 px-4 pt-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase flex items-center gap-3">
            <Trophy className="w-8 h-8 text-primary" /> ACHIEVEMENTS
          </h1>
          <p className="text-textMuted font-bold tracking-widest text-xs mt-1 uppercase">UNCOMPROMISING MILESTONES</p>
        </div>

        {/* Unlocked Progress Header */}
        <div className="bg-surface border border-border px-4 py-2.5 rounded-2xl flex items-center gap-4 w-fit">
          <div>
            <div className="text-[10px] font-bold text-textMuted uppercase tracking-widest mb-1">UNLOCKED</div>
            <div className="text-lg font-black text-white">{unlockedCount} / {allAchievements.length} ({progressPercent}%)</div>
          </div>
          <div className="w-20 h-2 bg-surfaceHighlight rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="px-4 mb-8">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat as any)}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-bold tracking-widest uppercase whitespace-nowrap border transition-all",
                activeCategory === cat 
                  ? "border-primary text-black bg-primary font-black shadow-md shadow-primary/10" 
                  : "border-border text-textMuted bg-surface hover:text-white hover:border-border/80"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="px-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredAchievements.map((item) => {
          const isUnlocked = unlockedCodes.has(item.code);

          return (
            <div 
              key={item.code}
              className={cn(
                "border rounded-2xl p-5 flex items-start gap-4 transition-all",
                isUnlocked 
                  ? "bg-surface border-border shadow-md" 
                  : "bg-surface/30 border-border/40 opacity-55"
              )}
            >
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 border",
                isUnlocked 
                  ? "bg-primary/20 text-primary border-primary/30" 
                  : "bg-surfaceHighlight text-textMuted border-border"
              )}>
                {isUnlocked ? <Award className="w-6 h-6" /> : <Lock className="w-5 h-5 text-textMuted" />}
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h3 className={cn("text-base font-black uppercase tracking-tight", isUnlocked ? "text-white" : "text-textMuted")}>
                    {item.name}
                  </h3>
                  <span className={cn("text-[9px] font-black px-2 py-0.5 rounded-full border uppercase tracking-widest", getRarityBadge(item.rarity))}>
                    {item.rarity}
                  </span>
                </div>

                <p className="text-xs text-textMuted font-medium mb-3">{item.description}</p>

                <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-widest uppercase">
                  {isUnlocked ? (
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> UNLOCKED
                    </span>
                  ) : (
                    <span className="text-textMuted flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" /> IN PROGRESS
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
