import React, { useState, useEffect } from 'react';
import { Zap, Check, ArrowRight, Loader2, Briefcase, CheckCircle, Sparkles } from 'lucide-react';
import { useAuthStore } from '../lib/auth';
import { useRootStore } from '../data/store';
import { EntitlementService } from '../lib/entitlements';
import type { SubscriptionStatus, PlanCode } from '../lib/entitlements';
import { useParams, Link } from 'react-router-dom';

export const Pricing: React.FC = () => {
  const { user } = useAuthStore();
  const { profileId } = useParams<{ profileId: string }>();
  const currentProfileId = useRootStore(state => state.currentProfileId);
  const targetId = user?.id || profileId || currentProfileId || 'musaveer';

  const [loading, setLoading] = useState<string | null>(null);
  const [status, setStatus] = useState<SubscriptionStatus | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  useEffect(() => {
    const subStatus = EntitlementService.getSubscriptionStatus(targetId);
    setStatus(subStatus);
  }, [targetId]);

  const handleSelectPlan = async (planCode: PlanCode) => {
    setLoading(planCode);
    
    // Simulate activation
    setTimeout(() => {
      EntitlementService.setPlanLocally(targetId, planCode);
      const newStatus = EntitlementService.getSubscriptionStatus(targetId);
      setStatus(newStatus);
      setLoading(null);
      setSuccessToast(`Plan successfully updated to ${planCode === 'FREE' ? 'Free' : planCode === 'PRO' ? 'Winter Arc Pro' : 'Trainer Pro'}!`);
      setTimeout(() => setSuccessToast(null), 4000);
    }, 600);
  };

  const currentPlan = status?.planCode || 'FREE';

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20 pt-6 animate-fade-in">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 rounded-full text-xs font-bold text-primary uppercase tracking-widest">
          <Sparkles className="w-3.5 h-3.5" /> Flexible Fitness Tiers
        </div>
        <h1 className="text-4xl md:text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white via-primary to-amber-200 uppercase tracking-tight">
          TRAIN FREE. UPGRADE WHEN READY.
        </h1>
        <p className="text-sm md:text-base text-textMuted max-w-xl mx-auto font-medium">
          Choose the tier that matches your dedication. Activate instantly to test or unlock all tools.
        </p>
      </div>

      {successToast && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-emerald-400 font-bold text-sm animate-in fade-in slide-in-from-top-2">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        {/* Free Plan */}
        <div className={`bg-surface/80 rounded-2xl border p-6 flex flex-col relative overflow-hidden transition-all ${currentPlan === 'FREE' ? 'border-primary shadow-xl shadow-primary/5' : 'border-border hover:border-border/80'}`}>
          {currentPlan === 'FREE' && (
            <div className="absolute top-0 right-0 bg-primary text-black text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-bl-lg">
              CURRENT PLAN
            </div>
          )}
          <div className="mb-6">
            <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-1">Standard</h2>
            <p className="text-textMuted text-xs font-medium h-8">Core 100-day tracking and personal consistency.</p>
            <div className="mt-4 flex items-baseline">
              <span className="text-3xl font-black text-white">₹0</span>
              <span className="text-textMuted text-xs ml-2 uppercase font-bold tracking-wider">/ FOREVER</span>
            </div>
          </div>

          <div className="flex-grow">
            <ul className="space-y-3">
              {[
                'Full 100-Day Tracker',
                'GRIT Gamification & Levels',
                'Standard Challenges',
                'Squads & Leaderboards',
                'Core Nutrition & Hydration',
                'Daily ARC Intelligence Brief'
              ].map((feature, i) => (
                <li key={i} className="flex items-start text-xs font-medium">
                  <Check className="w-4 h-4 text-emerald-400 mr-2 shrink-0 mt-0.5" />
                  <span className="text-textMain">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <button
              onClick={() => handleSelectPlan('FREE')}
              disabled={currentPlan === 'FREE' || loading !== null}
              className="w-full py-3 px-4 bg-surfaceHighlight hover:bg-border disabled:opacity-50 text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center"
            >
              {loading === 'FREE' ? <Loader2 className="w-4 h-4 animate-spin" /> : (currentPlan === 'FREE' ? 'Active Plan' : 'Switch to Free')}
            </button>
          </div>
        </div>

        {/* Pro Plan */}
        <div className={`bg-gradient-to-b from-purple-950/30 to-surface/90 rounded-2xl border p-6 flex flex-col relative overflow-hidden transition-all ${currentPlan === 'PRO' ? 'border-purple-500 shadow-2xl shadow-purple-500/20' : 'border-purple-500/40 hover:border-purple-500'}`}>
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-indigo-500" />
          
          {currentPlan === 'PRO' && (
            <div className="absolute top-0 right-0 bg-purple-500 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-bl-lg">
              CURRENT PLAN
            </div>
          )}

          <div className="mb-6">
            <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2 mb-1">
              <Zap className="w-5 h-5 text-purple-400" />
              ARC PRO
            </h2>
            <p className="text-purple-200/70 text-xs font-medium h-8">Complete personal fitness OS and AI coach.</p>
            <div className="mt-4 flex items-baseline">
              <span className="text-3xl font-black text-white">₹999</span>
              <span className="text-textMuted text-xs ml-2 uppercase font-bold tracking-wider">/ MONTH</span>
            </div>
          </div>

          <div className="flex-grow">
            <p className="text-[10px] font-bold text-purple-400 mb-3 uppercase tracking-wider">Includes all Free features, plus:</p>
            <ul className="space-y-3">
              {[
                'Unlimited ARC AI Coach Access',
                'Weekly AI Transformation Reviews',
                'Advanced Trend Analytics',
                'Create Custom Challenges',
                'Exportable 100-Day Reports',
                'Extended Photo & Storage Quotas'
              ].map((feature, i) => (
                <li key={i} className="flex items-start text-xs font-medium">
                  <Check className="w-4 h-4 text-purple-400 mr-2 shrink-0 mt-0.5" />
                  <span className="text-white">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <button
              onClick={() => handleSelectPlan('PRO')}
              disabled={currentPlan === 'PRO' || loading !== null}
              className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center shadow-lg shadow-purple-600/20 disabled:opacity-50"
            >
              {loading === 'PRO' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                currentPlan === 'PRO' ? 'Active Plan' : <>Activate Pro <ArrowRight className="w-3.5 h-3.5 ml-1.5" /></>
              )}
            </button>
          </div>
        </div>

        {/* Trainer Pro */}
        <div className={`bg-gradient-to-b from-blue-950/30 to-surface/90 rounded-2xl border p-6 flex flex-col relative overflow-hidden transition-all ${currentPlan === 'TRAINER_PRO' ? 'border-blue-500 shadow-2xl shadow-blue-500/20' : 'border-blue-500/40 hover:border-blue-500'}`}>
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-500" />
          
          {currentPlan === 'TRAINER_PRO' && (
            <div className="absolute top-0 right-0 bg-blue-500 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-bl-lg">
              CURRENT PLAN
            </div>
          )}

          <div className="mb-6">
            <h2 className="text-2xl font-black text-white uppercase tracking-tight flex items-center gap-2 mb-1">
              <Briefcase className="w-5 h-5 text-blue-400" />
              TRAINER PRO
            </h2>
            <p className="text-blue-200/70 text-xs font-medium h-8">Client rosters, compliance tracking & coach tooling.</p>
            <div className="mt-4 flex items-baseline">
              <span className="text-3xl font-black text-white">₹2,499</span>
              <span className="text-textMuted text-xs ml-2 uppercase font-bold tracking-wider">/ MONTH</span>
            </div>
          </div>

          <div className="flex-grow">
            <p className="text-[10px] font-bold text-blue-400 mb-3 uppercase tracking-wider">Includes all Pro features, plus:</p>
            <ul className="space-y-3">
              {[
                'Manage Up to 50 Active Clients',
                'Client Check-ins & Adherence Alerts',
                'Custom Program Builder',
                'Trainer AI Intelligence Assistant',
                'Client Transformation Reports',
                'Priority Verification Badge'
              ].map((feature, i) => (
                <li key={i} className="flex items-start text-xs font-medium">
                  <Check className="w-4 h-4 text-blue-400 mr-2 shrink-0 mt-0.5" />
                  <span className="text-white">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <button
              onClick={() => handleSelectPlan('TRAINER_PRO')}
              disabled={currentPlan === 'TRAINER_PRO' || loading !== null}
              className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center shadow-lg shadow-blue-600/20 disabled:opacity-50"
            >
              {loading === 'TRAINER_PRO' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                currentPlan === 'TRAINER_PRO' ? 'Active Plan' : <>Activate Trainer Pro <ArrowRight className="w-3.5 h-3.5 ml-1.5" /></>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="text-center pt-8 border-t border-border/50">
        <Link 
          to={`/profile/${targetId}/trainer`}
          className="text-xs font-bold text-primary hover:text-white uppercase tracking-widest transition-colors inline-flex items-center gap-1.5"
        >
          Go to Coach Dashboard <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
