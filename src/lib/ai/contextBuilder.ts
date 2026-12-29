import { useRootStore } from '../../data/store';
import { calculateStreak } from '../dateUtils';
import { isSupabaseConfigured, supabase } from '../supabase';

export type AIContextCategory = 'TRAINING' | 'NUTRITION' | 'RECOVERY' | 'PROGRESS' | 'GAMIFICATION' | 'SOCIAL';

export interface AIFitnessContext {
  identity: {
    username: string;
    goal: string;
  };
  training?: any;
  nutrition?: any;
  recovery?: any;
  gamification?: any;
  social?: any;
}

/**
 * contextBuilder gathers only the required fitness data.
 * It strictly filters out contexts not requested by the specific AI feature.
 */
export const buildFitnessContext = async (
  profileId: string, 
  categories: AIContextCategory[]
): Promise<AIFitnessContext> => {
  const root = useRootStore.getState();
  const profile = root.profiles[profileId] || root.profiles['musaveer'] || {
    tasks: [],
    taskCompletions: [],
    workouts: [],
    runs: [],
    nutrition: {},
    measurements: [],
    sleep: {},
    journal: {},
    settings: { targetProtein: 140 }
  };
  
  const context: AIFitnessContext = {
    identity: {
      username: profileId,
      goal: profile.fitnessGoal || (profile.settings as any)?.fitnessGoal || 'Build Muscle & 100-Day Discipline'
    }
  };

  if (categories.includes('GAMIFICATION')) {
    const grit = root.gritBalances[profileId] || root.gritBalances['musaveer'] || { totalXP: 0, currentLevel: 1 };
    context.gamification = {
      level: grit.currentLevel,
      totalGrit: grit.totalXP,
      streak: calculateStreak(profile.tasks || [], profile.taskCompletions || [])
    };
  }

  if (categories.includes('TRAINING')) {
    const recentWorkouts = (profile.taskCompletions || [])
      .filter((tc: any) => tc.completed)
      .slice(0, 7)
      .map((tc: any) => {
         const t = (profile.tasks || []).find((x: any) => x.id === tc.taskId);
         return { date: tc.date, title: t?.name, category: t?.category };
      });
    context.training = { recentWorkouts, totalLoggedWorkouts: (profile.workouts || []).length };
  }

  if (categories.includes('NUTRITION')) {
    const nutritionTasks = (profile.tasks || []).filter((t: any) => t.category === 'nutrition');
    context.nutrition = {
      targets: nutritionTasks.map((t: any) => t.name),
      todayNutrition: profile.nutrition || {}
    };
  }

  if (categories.includes('RECOVERY')) {
    const recoveryTasks = (profile.tasks || []).filter((t: any) => t.category === 'recovery');
    context.recovery = {
      targets: recoveryTasks.map((t: any) => t.name),
      recentSleep: profile.sleep || {}
    };
  }

  if (categories.includes('SOCIAL')) {
    let xp = root.gritBalances[profileId]?.totalXP || 0;
    if (isSupabaseConfigured) {
      try {
        const { data } = await supabase
          .from('grit_balances')
          .select('total_xp')
          .eq('profile_id', profileId)
          .single();
        if (data?.total_xp) xp = data.total_xp;
      } catch {
        // Use local
      }
    }
    context.social = {
      currentGritBalance: xp
    };
  }

  return context;
};
