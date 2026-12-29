import { useState, useEffect } from 'react';
import { useAuthStore } from '../lib/auth';
import { useRootStore } from '../data/store';
import { Users, AlertCircle, Activity, MessageSquare, Plus, ArrowRight, Lock, X, Check, Flame } from 'lucide-react';
import { EntitlementService } from '../lib/entitlements';
import { Link, useParams } from 'react-router-dom';

interface ClientCardData {
  id: string;
  name: string;
  status: 'ON TRACK' | 'NEEDS ATTENTION' | 'CRITICAL';
  adherence: number;
  streak: number;
  attention: boolean;
  goal: string;
  workoutsCompleted: number;
  lastCheckin: string;
}

const DEFAULT_CLIENTS: ClientCardData[] = [];

export const TrainerDashboard = () => {
  const { user } = useAuthStore();
  const { profileId } = useParams<{ profileId: string }>();
  const currentProfileId = useRootStore(state => state.currentProfileId);
  const targetId = user?.id || profileId || currentProfileId || 'musaveer';

  const [clients, setClients] = useState<ClientCardData[]>(DEFAULT_CLIENTS);
  const [selectedClient, setSelectedClient] = useState<ClientCardData | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [previewUnlocked, setPreviewUnlocked] = useState(false);

  // Invite form
  const [newClientName, setNewClientName] = useState('');
  const [newClientGoal, setNewClientGoal] = useState('Muscle Building & Consistency');

  const [usage, setUsage] = useState({ current: 0, limit: 50 });

  useEffect(() => {
    setUsage(EntitlementService.getUsageStat(targetId, 'MAX_ACTIVE_CLIENTS') as any);
  }, [targetId]);

  const hasTrainerEntitlement = previewUnlocked || EntitlementService.hasEntitlement(targetId, 'TRAINER_CLIENT_MANAGEMENT');

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName.trim()) return;

    const newClient: ClientCardData = {
      id: `c-${Date.now()}`,
      name: newClientName.trim(),
      status: 'ON TRACK',
      adherence: 100,
      streak: 1,
      attention: false,
      goal: newClientGoal,
      workoutsCompleted: 1,
      lastCheckin: 'Just now'
    };

    setClients([newClient, ...clients]);
    setShowInviteModal(false);
    setNewClientName('');
  };

  const avgAdherence = Math.round(clients.reduce((acc, c) => acc + c.adherence, 0) / (clients.length || 1));
  const attentionCount = clients.filter(c => c.attention).length;

  return (
    <div className="pb-32 animate-fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase flex items-center gap-3">
            COACH DASHBOARD
            {hasTrainerEntitlement && (
              <span className="text-[10px] bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-2.5 py-0.5 rounded-full uppercase tracking-widest font-black">
                {previewUnlocked ? 'PRO PREVIEW' : 'TRAINER PRO'}
              </span>
            )}
          </h1>
          <p className="text-primary font-bold tracking-widest text-xs mt-1 uppercase">Athlete Compliance & Client Management</p>
        </div>

        {hasTrainerEntitlement && (
          <button 
            onClick={() => setShowInviteModal(true)}
            className="bg-primary text-black font-black uppercase tracking-widest text-xs px-5 py-3 rounded-xl flex items-center gap-2 hover:bg-primary/90 transition-all shadow-lg shadow-primary/10 w-fit"
          >
            <Plus className="w-4 h-4" /> Invite Client
          </button>
        )}
      </div>

      {!hasTrainerEntitlement ? (
        <div className="mb-8 border border-blue-500/30 rounded-3xl p-8 bg-gradient-to-b from-blue-950/20 to-surface text-center relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
            <Lock className="w-32 h-32 text-blue-400" />
          </div>
          <div className="w-14 h-14 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7 text-blue-400" />
          </div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-2">TRAINER PRO SUITE</h2>
          <p className="text-textMuted max-w-md mx-auto mb-6 text-sm">
            Professional athlete management, live compliance heatmaps, custom workout programming, and adherence alerts.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link 
              to={`/profile/${targetId}/pricing`}
              className="inline-flex items-center justify-center px-6 py-3.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg shadow-blue-500/20"
            >
              Upgrade to Trainer Pro
            </Link>
            <button
              onClick={() => setPreviewUnlocked(true)}
              className="inline-flex items-center justify-center px-6 py-3.5 bg-surfaceHighlight hover:bg-border text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all border border-border"
            >
              Explore Interactive Demo
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Metrics Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-surface border border-border p-5 rounded-2xl">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-primary" />
                <span className="text-[10px] font-bold text-textMuted uppercase tracking-widest">Active Athletes</span>
              </div>
              <div className="flex items-baseline gap-1">
                 <p className="text-3xl font-black text-white">{clients.length}</p>
                 <p className="text-xs font-bold text-textMuted">/ {usage.limit ?? 50}</p>
              </div>
            </div>

            <div className="bg-orange-500/10 border border-orange-500/20 p-5 rounded-2xl">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4 text-orange-400" />
                <span className="text-[10px] font-bold text-orange-400 uppercase tracking-widest">Needs Attention</span>
              </div>
              <p className="text-3xl font-black text-orange-400">{attentionCount}</p>
            </div>

            <div className="bg-surface border border-border p-5 rounded-2xl">
              <div className="flex items-center gap-2 mb-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span className="text-[10px] font-bold text-textMuted uppercase tracking-widest">Avg Adherence</span>
              </div>
              <p className="text-3xl font-black text-white">{avgAdherence}%</p>
            </div>

            <div className="bg-surface border border-border p-5 rounded-2xl">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="w-4 h-4 text-purple-400" />
                <span className="text-[10px] font-bold text-textMuted uppercase tracking-widest">Check-Ins</span>
              </div>
              <p className="text-3xl font-black text-white">{clients.length * 2}</p>
            </div>
          </div>

          {/* Client Overview Cards */}
          <div className="mb-8">
            <h2 className="text-xs font-black tracking-widest text-textMuted uppercase mb-4">CLIENT ROSTER ({clients.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {clients.map(client => (
                <div key={client.id} className="bg-surface border border-border p-5 rounded-2xl flex flex-col justify-between hover:border-primary/40 transition-all shadow-sm">
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-surfaceHighlight flex items-center justify-center font-black text-white uppercase text-base border border-border">
                          {client.name[0]}
                        </div>
                        <div>
                          <h3 className="text-base font-black text-white uppercase">{client.name}</h3>
                          <p className="text-[11px] text-primary font-bold uppercase tracking-wider">{client.goal}</p>
                        </div>
                      </div>
                      {client.attention ? (
                        <span className="bg-orange-500/10 text-orange-400 border border-orange-500/20 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> Missed
                        </span>
                      ) : (
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest flex items-center gap-1">
                          <Check className="w-3 h-3" /> On Track
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2 py-3 border-y border-border/50 text-center my-3">
                      <div>
                        <span className="text-[10px] font-bold text-textMuted uppercase tracking-widest block">Adherence</span>
                        <span className="text-sm font-black text-white">{client.adherence}%</span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-textMuted uppercase tracking-widest block">Streak</span>
                        <span className="text-sm font-black text-orange-400 flex items-center justify-center gap-0.5">
                          <Flame className="w-3 h-3 fill-orange-400" /> {client.streak}D
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-textMuted uppercase tracking-widest block">Workouts</span>
                        <span className="text-sm font-black text-white">{client.workoutsCompleted}</span>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => setSelectedClient(client)}
                    className="mt-2 flex items-center justify-center gap-1.5 w-full py-2.5 bg-surfaceHighlight hover:bg-border rounded-xl text-xs font-bold text-white uppercase tracking-widest transition-colors"
                  >
                    View Performance <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* MODAL: INVITE CLIENT */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-surface border border-border p-6 md:p-8 rounded-3xl max-w-md w-full shadow-2xl relative">
            <button 
              onClick={() => setShowInviteModal(false)}
              className="absolute top-5 right-5 text-textMuted hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-black text-white uppercase mb-1">Add Athlete / Client</h3>
            <p className="text-xs text-textMuted mb-6">Enroll an athlete into your coaching roster.</p>

            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-textMuted uppercase tracking-wider block mb-1.5">Athlete Full Name</label>
                <input 
                  type="text" 
                  value={newClientName} 
                  onChange={e => setNewClientName(e.target.value)}
                  placeholder="e.g. Vikram Malhotra"
                  required
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-textMuted uppercase tracking-wider block mb-1.5">Target Fitness Goal</label>
                <input 
                  type="text" 
                  value={newClientGoal} 
                  onChange={e => setNewClientGoal(e.target.value)}
                  placeholder="e.g. Hypertrophy, 100-Day Discipline"
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="flex-1 py-3 bg-surfaceHighlight hover:bg-border text-textMuted text-xs font-bold uppercase tracking-widest rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-primary text-black text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary/90 shadow-lg"
                >
                  Add to Roster
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CLIENT PERFORMANCE PROFILE */}
      {selectedClient && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-surface border border-border p-6 md:p-8 rounded-3xl max-w-lg w-full shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setSelectedClient(null)}
              className="absolute top-5 right-5 text-textMuted hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center font-black text-primary text-2xl uppercase">
                {selectedClient.name[0]}
              </div>
              <div>
                <h3 className="text-xl font-black text-white uppercase">{selectedClient.name}</h3>
                <p className="text-xs font-bold text-primary uppercase tracking-wider">{selectedClient.goal}</p>
                <p className="text-[11px] text-textMuted">Last check-in: {selectedClient.lastCheckin}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 bg-background/60 p-4 rounded-2xl border border-border mb-6 text-center">
              <div>
                <span className="text-[10px] font-bold text-textMuted uppercase tracking-widest block mb-1">Consistency</span>
                <span className="text-xl font-black text-white">{selectedClient.adherence}%</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-textMuted uppercase tracking-widest block mb-1">Streak</span>
                <span className="text-xl font-black text-orange-400">{selectedClient.streak} Days</span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-textMuted uppercase tracking-widest block mb-1">Sessions</span>
                <span className="text-xl font-black text-white">{selectedClient.workoutsCompleted}</span>
              </div>
            </div>

            <div className="space-y-4 mb-6">
              <h4 className="text-xs font-black tracking-widest text-textMuted uppercase">COACH PROTOCOL DIRECTIVES</h4>
              <div className="p-3 bg-surfaceHighlight border border-border rounded-xl text-xs space-y-1">
                <p className="text-white font-bold">1. Progressive Overload Status</p>
                <p className="text-textMuted">Maintained weekly rep increases on compound movements. Form adherence rated 9/10.</p>
              </div>
              <div className="p-3 bg-surfaceHighlight border border-border rounded-xl text-xs space-y-1">
                <p className="text-white font-bold">2. Macronutrient Target</p>
                <p className="text-textMuted">Averaging 148g protein/day. Hydration target consistently achieved.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setSelectedClient(null)}
                className="w-full py-3 bg-primary text-black text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary/90"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
