import { isSupabaseConfigured, supabase } from './supabase';

export type FeatureCode =
  | 'AI_DAILY_BRIEFING'
  | 'AI_CHAT'
  | 'AI_WEEKLY_REVIEW'
  | 'AI_MEAL_PLANNER'
  | 'AI_WORKOUT_PLANNER'
  | 'AI_ADVANCED_ANALYTICS'
  | 'AI_TRAINER_ASSISTANT'
  | 'ADVANCED_PROGRESS'
  | 'ADVANCED_REPORTS'
  | 'EXPORT_REPORTS'
  | 'UNLIMITED_CHALLENGES'
  | 'CUSTOM_CHALLENGES'
  | 'CUSTOM_PROGRAMS'
  | 'ADVANCED_TRANSFORMATION'
  | 'TRAINER_CLIENT_MANAGEMENT'
  | 'TRAINER_PROGRAM_BUILDER'
  | 'TRAINER_ADVANCED_ANALYTICS'
  | 'TRAINER_AI_ASSISTANT'
  | 'TRAINER_REPORTS'
  | 'TRAINER_CHECKINS'
  | 'GYM_MEMBER_MANAGEMENT'
  | 'GYM_TRAINER_MANAGEMENT'
  | 'GYM_ANALYTICS'
  | 'GYM_CHALLENGES'
  | 'GYM_LEADERBOARDS'
  | 'GYM_PROGRAMS'
  | 'GYM_STAFF_PERMISSIONS'
  | 'MAX_ACTIVE_CHALLENGES'
  | 'MAX_AI_REQUESTS_PER_DAY'
  | 'MAX_AI_REQUESTS_PER_MONTH'
  | 'MAX_PROGRESS_PHOTOS'
  | 'MAX_CUSTOM_PROGRAMS'
  | 'MAX_ACTIVE_CLIENTS'
  | 'MAX_GYM_MEMBERS'
  | 'MAX_STAFF'
  | 'MAX_REPORT_EXPORTS'
  | 'MAX_STORAGE';

export type PlanCode = 'FREE' | 'PRO' | 'TRAINER_PRO' | 'GYM_STARTER' | 'GYM_PRO' | 'GYM_ENTERPRISE';

export interface Entitlement {
  featureCode: FeatureCode;
  enabled: boolean;
  limit?: number;
}

export interface SubscriptionStatus {
  isActive: boolean;
  planCode: PlanCode;
  status: string;
  currentPeriodEnd?: string;
  trialEnd?: string;
  cancelAtPeriodEnd?: boolean;
}

// In-memory cache for fast frontend checks
let cachedEntitlements: Record<string, Entitlement[]> = {};
let cachedSubscriptions: Record<string, SubscriptionStatus> = {};
let localUsageCounters: Record<string, Record<string, number>> = {};

const FREE_ENTITLEMENTS: Entitlement[] = [
  { featureCode: 'MAX_ACTIVE_CHALLENGES', enabled: true, limit: 5 },
  { featureCode: 'MAX_AI_REQUESTS_PER_DAY', enabled: true, limit: 10 },
  { featureCode: 'MAX_PROGRESS_PHOTOS', enabled: true, limit: 10 },
  { featureCode: 'AI_DAILY_BRIEFING', enabled: true },
  { featureCode: 'AI_CHAT', enabled: true },
];

const PRO_ENTITLEMENTS: Entitlement[] = [
  ...FREE_ENTITLEMENTS,
  { featureCode: 'MAX_ACTIVE_CHALLENGES', enabled: true, limit: 100 },
  { featureCode: 'MAX_AI_REQUESTS_PER_DAY', enabled: true, limit: 100 },
  { featureCode: 'MAX_PROGRESS_PHOTOS', enabled: true, limit: 500 },
  { featureCode: 'ADVANCED_PROGRESS', enabled: true },
  { featureCode: 'AI_WEEKLY_REVIEW', enabled: true },
  { featureCode: 'AI_WORKOUT_PLANNER', enabled: true },
  { featureCode: 'ADVANCED_REPORTS', enabled: true },
  { featureCode: 'EXPORT_REPORTS', enabled: true },
  { featureCode: 'CUSTOM_CHALLENGES', enabled: true },
  { featureCode: 'ADVANCED_TRANSFORMATION', enabled: true }
];

const TRAINER_ENTITLEMENTS: Entitlement[] = [
  ...PRO_ENTITLEMENTS,
  { featureCode: 'TRAINER_CLIENT_MANAGEMENT', enabled: true },
  { featureCode: 'TRAINER_PROGRAM_BUILDER', enabled: true },
  { featureCode: 'TRAINER_ADVANCED_ANALYTICS', enabled: true },
  { featureCode: 'TRAINER_AI_ASSISTANT', enabled: true },
  { featureCode: 'TRAINER_REPORTS', enabled: true },
  { featureCode: 'TRAINER_CHECKINS', enabled: true },
  { featureCode: 'MAX_ACTIVE_CLIENTS', enabled: true, limit: 50 }
];

export const EntitlementService = {
  getEntitlementsList(planCode: PlanCode): Entitlement[] {
    if (planCode === 'PRO') return PRO_ENTITLEMENTS;
    if (planCode === 'TRAINER_PRO') return TRAINER_ENTITLEMENTS;
    return FREE_ENTITLEMENTS;
  },

  async fetchUserEntitlements(userId: string): Promise<void> {
    try {
      // Check stored preference first
      const storedPlan = localStorage.getItem(`winter_arc_sub_${userId}`) as PlanCode;
      if (storedPlan) {
        this.setPlanLocally(userId, storedPlan);
      }

      // 1. Get active subscription from Supabase if configured
      let planCode: PlanCode = storedPlan || 'FREE';
      let isActive = true;

      if (isSupabaseConfigured) {
        const { data: subData, error: subError } = await supabase
          .from('subscriptions')
          .select(`
            status, current_period_end, trial_end, cancel_at_period_end,
            plans ( code )
          `)
          .eq('owner_id', userId)
          .in('status', ['ACTIVE', 'TRIALING', 'PAST_DUE'])
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        if (!subError && subData) {
          const plansObj = subData.plans as any;
          planCode = plansObj?.code as PlanCode || planCode;
          isActive = ['ACTIVE', 'TRIALING'].includes(subData.status);
          
          cachedSubscriptions[userId] = {
            isActive,
            planCode,
            status: subData.status,
            currentPeriodEnd: subData.current_period_end,
            trialEnd: subData.trial_end,
            cancelAtPeriodEnd: subData.cancel_at_period_end
          };
        }
      }
      if (!cachedSubscriptions[userId]) {
        cachedSubscriptions[userId] = {
          isActive: true,
          planCode,
          status: 'ACTIVE'
        };
      }

      cachedEntitlements[userId] = this.getEntitlementsList(planCode);

    } catch (_err) {
      const plan = (localStorage.getItem(`winter_arc_sub_${userId}`) as PlanCode) || 'FREE';
      this.setPlanLocally(userId, plan);
    }
  },

  async getDefaultEntitlements(planCode: PlanCode): Promise<Entitlement[]> {
    return this.getEntitlementsList(planCode);
  },

  setPlanLocally(userId: string | undefined, planCode: PlanCode) {
    const id = userId || 'musaveer';
    cachedSubscriptions[id] = {
      isActive: true,
      planCode,
      status: 'ACTIVE'
    };
    cachedEntitlements[id] = this.getEntitlementsList(planCode);
    try {
      localStorage.setItem(`winter_arc_sub_${id}`, planCode);
    } catch {
      // Ignore
    }
  },

  hasEntitlement(userId: string | undefined, featureCode: FeatureCode): boolean {
    const id = userId || 'musaveer';
    const sub = this.getSubscriptionStatus(id);
    const userEntitlements = cachedEntitlements[id] || this.getEntitlementsList(sub.planCode);
    return userEntitlements.some(e => e.featureCode === featureCode && e.enabled);
  },

  getFeatureLimit(userId: string | undefined, featureCode: FeatureCode): number | undefined {
    const id = userId || 'musaveer';
    const sub = this.getSubscriptionStatus(id);
    const userEntitlements = cachedEntitlements[id] || this.getEntitlementsList(sub.planCode);
    const entitlement = userEntitlements.find(e => e.featureCode === featureCode);
    return entitlement?.limit;
  },

  getSubscriptionStatus(userId: string | undefined): SubscriptionStatus {
    const id = userId || 'musaveer';
    if (!cachedSubscriptions[id]) {
      try {
        const stored = localStorage.getItem(`winter_arc_sub_${id}`) as PlanCode;
        if (stored) {
          cachedSubscriptions[id] = { isActive: true, planCode: stored, status: 'ACTIVE' };
          cachedEntitlements[id] = this.getEntitlementsList(stored);
        }
      } catch {
        // Ignore
      }
    }
    return cachedSubscriptions[id] || { isActive: true, planCode: 'FREE', status: 'ACTIVE' };
  },

  clearCache(userId: string) {
    delete cachedEntitlements[userId];
    delete cachedSubscriptions[userId];
    delete localUsageCounters[userId];
  },

  async checkAndRecordUsage(userId: string | undefined, featureCode: FeatureCode): Promise<{ allowed: boolean; remaining?: number }> {
    const id = userId || 'musaveer';
    const limit = this.getFeatureLimit(id, featureCode);
    
    // If no limit exists but feature is enabled, it's unlimited
    if (limit === undefined) {
      const hasAccess = this.hasEntitlement(id, featureCode);
      return { allowed: hasAccess };
    }

    if (!localUsageCounters[id]) {
      localUsageCounters[id] = {};
    }
    
    const currentUsage = localUsageCounters[id][featureCode] || 0;
    
    if (currentUsage >= limit) {
      return { allowed: false, remaining: 0 };
    }

    // Try atomic increment in DB if configured
    if (isSupabaseConfigured) {
      try {
         const today = new Date().toISOString().split('T')[0];
         const usageKey = featureCode.includes('PER_DAY') ? `${featureCode}_${today}` : featureCode;
         
         const { data, error } = await supabase.rpc('increment_entitlement_usage', {
           p_profile_id: id,
           p_entitlement_code: usageKey,
           p_increment_by: 1,
           p_quota: limit
         });

         if (!error && data?.success) {
           localUsageCounters[id][featureCode] = data.new_count;
           return { allowed: true, remaining: limit - data.new_count };
         }
      } catch {
         // Fall through to local increment
      }
    }

    // Local Increment
    localUsageCounters[id][featureCode] = currentUsage + 1;
    return { allowed: true, remaining: limit - (currentUsage + 1) };
  },

  getUsageStat(userId: string | undefined, featureCode: FeatureCode): { current: number; limit?: number } {
    const id = userId || 'musaveer';
    const limit = this.getFeatureLimit(id, featureCode);
    const current = localUsageCounters[id]?.[featureCode] || 0;
    return { current, limit };
  }
};
