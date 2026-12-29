import { supabase } from './supabase';
import { useRootStore } from '../data/store';

export type LeaderboardScope = 'GLOBAL' | 'FRIENDS';
export type LeaderboardPeriod = 'THIS_WEEK' | 'THIS_MONTH' | 'ALL_TIME';

export interface LeaderboardEntry {
  profile_id: string;
  score: number;
  rank: number;
  league: string;
  username: string;
  display_name: string;
  avatar_url?: string;
}

export const leaderboardService = {
  async getLeaderboard(scope: LeaderboardScope, period: LeaderboardPeriod): Promise<LeaderboardEntry[]> {
    let startDate: string | null = null;
    let endDate: string | null = null;

    if (period === 'THIS_WEEK') {
      const now = new Date();
      const day = now.getDay() || 7;
      if (day !== 1) {
        now.setHours(-24 * (day - 1));
      }
      startDate = now.toISOString().split('T')[0];
    } else if (period === 'THIS_MONTH') {
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      startDate = firstDay.toISOString().split('T')[0];
    }

    try {
      const { data, error } = await supabase.rpc('get_leaderboard', {
        p_scope: scope,
        p_start_date: startDate,
        p_end_date: endDate
      });

      if (!error && data && data.length > 0) {
        return data as LeaderboardEntry[];
      }
    } catch {
      // Fall through to local fallback
    }

    // Local fallback with only the active user
    const rootState = useRootStore.getState();
    const currentId = rootState.currentProfileId || 'musaveer';
    const profile = rootState.profiles[currentId];
    const currentGrit = rootState.gritBalances[currentId]?.totalXP || 0;
    const league = currentGrit > 4000 ? 'Diamond' : currentGrit > 2500 ? 'Platinum' : currentGrit > 1200 ? 'Gold' : currentGrit > 600 ? 'Silver' : 'Bronze';

    return [
      {
        profile_id: currentId,
        username: profile?.username || currentId,
        display_name: profile?.displayName || 'Musaveer',
        avatar_url: profile?.avatarUrl,
        score: currentGrit,
        rank: 1,
        league,
      },
    ];
  }
};
