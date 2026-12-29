import { supabase } from './supabase';

export interface Challenge {
  id: string;
  name: string;
  slug: string;
  description: string;
  type: string;
  status: string;
  visibility: string;
  start_date: string;
  end_date: string;
  rules: any;
  max_participants?: number;
  participants_count?: number;
}

export interface ChallengeParticipant {
  id: string;
  challenge_id: string;
  profile_id: string;
  status: string;
  joined_at: string;
}

export interface Squad {
  id: string;
  name: string;
  description: string;
  members_count: number;
  max_members: number;
  streak: number;
  leader: string;
  members: string[];
}

export interface Battle {
  id: string;
  title: string;
  challenger: { name: string; score: number };
  opponent: { name: string; score: number };
  daysLeft: number;
  metric: string;
  status: 'ACTIVE' | 'PENDING' | 'COMPLETED';
}

const DEFAULT_CHALLENGES: Challenge[] = [
  {
    id: 'c-1',
    name: 'WINTER ARC 100',
    slug: 'winter-arc-100',
    description: 'The ultimate 100-day discipline crucible. Workout daily, hit your macros, sleep by 10:30 PM, and record every metric without excuses.',
    type: 'DISCIPLINE',
    status: 'ACTIVE',
    visibility: 'PUBLIC',
    start_date: '2026-09-01',
    end_date: '2026-12-09',
    rules: { duration: 100, targetWorkouts: 85, minProteinGrams: 140 },
    participants_count: 0
  },
  {
    id: 'c-2',
    name: 'IRON HYPERTROPHY 30',
    slug: 'iron-november',
    description: '30 days of uncompromising resistance training with progressive overload. Track every set and rep across chest, back, and legs.',
    type: 'STRENGTH',
    status: 'ACTIVE',
    visibility: 'PUBLIC',
    start_date: '2026-10-01',
    end_date: '2026-10-31',
    rules: { duration: 30, targetWorkouts: 24 },
    participants_count: 0
  },
  {
    id: 'c-3',
    name: '5K SUB-25 ACCELERATOR',
    slug: '5k-speed-accelerator',
    description: 'Build aerobic capacity and threshold speed with 3 weekly dedicated runs. Designed to take your 5K under 25 minutes.',
    type: 'RUNNING',
    status: 'ACTIVE',
    visibility: 'PUBLIC',
    start_date: '2026-10-15',
    end_date: '2026-11-15',
    rules: { duration: 30, minRunsPerWeek: 3 },
    participants_count: 0
  },
  {
    id: 'c-4',
    name: '7-DAY DOPAMINE RESET',
    slug: '7-day-dopamine-reset',
    description: 'A 7-day hard reset. Zero refined sugar, mandatory 10 PM lights-out, morning hydration, and daily written reflection.',
    type: 'RECOVERY',
    status: 'ACTIVE',
    visibility: 'PUBLIC',
    start_date: '2026-10-20',
    end_date: '2026-10-27',
    rules: { duration: 7, bedtime: '10:00 PM' },
    participants_count: 0
  }
];

export const challengeService = {
  getStoredJoinedIds(profileId: string): string[] {
    try {
      const stored = localStorage.getItem(`winter_arc_joined_${profileId}`);
      if (stored) return JSON.parse(stored);
    } catch {
      // Ignore
    }
    return [];
  },

  setStoredJoinedIds(profileId: string, ids: string[]) {
    try {
      localStorage.setItem(`winter_arc_joined_${profileId}`, JSON.stringify(ids));
    } catch {
      // Ignore
    }
  },

  async getPublicChallenges(): Promise<Challenge[]> {
    try {
      const { data, error } = await supabase
        .from('challenges')
        .select('*, participants_count:challenge_participants(count)')
        .eq('visibility', 'PUBLIC')
        .neq('status', 'DRAFT')
        .order('start_date', { ascending: false });

      if (!error && data && data.length > 0) {
        return data.map(c => ({
          ...c,
          participants_count: c.participants_count?.[0]?.count || 0
        })) as Challenge[];
      }
    } catch {
      // Fallback
    }

    return [...DEFAULT_CHALLENGES];
  },

  async getMyChallenges(profileId: string): Promise<Challenge[]> {
    const id = profileId || 'musaveer';
    try {
      const { data: participants, error: pError } = await supabase
        .from('challenge_participants')
        .select('challenge_id')
        .eq('profile_id', id)
        .eq('status', 'ACTIVE');
        
      if (!pError && participants && participants.length > 0) {
        const challengeIds = participants.map(p => p.challenge_id);
        const { data } = await supabase
          .from('challenges')
          .select('*, participants_count:challenge_participants(count)')
          .in('id', challengeIds);
          
        if (data && data.length > 0) {
          return data.map(c => ({
            ...c,
            participants_count: c.participants_count?.[0]?.count || 0
          })) as Challenge[];
        }
      }
    } catch {
      // Fallback
    }

    const joined = this.getStoredJoinedIds(id);
    return DEFAULT_CHALLENGES.filter(c => joined.includes(c.id));
  },

  async getChallenge(slug: string): Promise<Challenge | null> {
    try {
      const { data, error } = await supabase
        .from('challenges')
        .select('*, participants_count:challenge_participants(count)')
        .eq('slug', slug)
        .single();

      if (!error && data) {
        return {
          ...data,
          participants_count: data.participants_count?.[0]?.count || 0
        } as Challenge;
      }
    } catch {
      // Fallback
    }

    const found = DEFAULT_CHALLENGES.find(c => c.slug === slug);
    return found || null;
  },

  async joinChallenge(challengeId: string, profileId: string): Promise<void> {
    const id = profileId || 'musaveer';
    try {
      await supabase
        .from('challenge_participants')
        .insert({
          challenge_id: challengeId,
          profile_id: id,
          status: 'ACTIVE'
        });
    } catch {
      // Ignore
    }

    const list = this.getStoredJoinedIds(id);
    if (!list.includes(challengeId)) {
      list.push(challengeId);
      this.setStoredJoinedIds(id, list);
    }
  },

  async leaveChallenge(challengeId: string, profileId: string): Promise<void> {
    const id = profileId || 'musaveer';
    try {
      await supabase
        .from('challenge_participants')
        .update({ status: 'LEFT', left_at: new Date().toISOString() })
        .eq('challenge_id', challengeId)
        .eq('profile_id', id);
    } catch {
      // Ignore
    }

    const list = this.getStoredJoinedIds(id).filter(item => item !== challengeId);
    this.setStoredJoinedIds(id, list);
  },

  addCustomChallenge(profileId: string, challengeData: Omit<Challenge, 'id' | 'slug' | 'participants_count'>): Challenge {
    const slug = challengeData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const newChallenge: Challenge = {
      ...challengeData,
      id: `custom-${Date.now()}`,
      slug,
      participants_count: 1
    };
    DEFAULT_CHALLENGES.unshift(newChallenge);
    this.joinChallenge(newChallenge.id, profileId);
    return newChallenge;
  }
};
