import { useState, useEffect, useCallback } from 'react';
import { Trophy, Users, Calendar as CalendarIcon, ArrowRight, Activity, Shield, Swords, Plus, Lock, CheckCircle2, Flame, X } from 'lucide-react';
import { challengeService } from '../lib/challenges';
import type { Challenge, Squad, Battle } from '../lib/challenges';
import { useAuthStore } from '../lib/auth';
import { useRootStore } from '../data/store';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EntitlementService } from '../lib/entitlements';

const INITIAL_SQUADS: Squad[] = [];

const INITIAL_BATTLES: Battle[] = [];

export const Challenges = () => {
  const { user } = useAuthStore();
  const { profileId } = useParams<{ profileId: string }>();
  const currentProfileId = useRootStore(state => state.currentProfileId);
  const targetId = user?.id || profileId || currentProfileId || 'musaveer';

  const [publicChallenges, setPublicChallenges] = useState<Challenge[]>([]);
  const [myChallenges, setMyChallenges] = useState<Challenge[]>([]);
  const [squads, setSquads] = useState<Squad[]>(INITIAL_SQUADS);
  const [battles, setBattles] = useState<Battle[]>(INITIAL_BATTLES);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'challenges' | 'squads' | 'battles'>('challenges');
  const [joinedSquadId, setJoinedSquadId] = useState<string | null>(null);

  // Modals
  const [showCreateChallenge, setShowCreateChallenge] = useState(false);
  const [showCreateSquad, setShowCreateSquad] = useState(false);
  const [showCreateBattle, setShowCreateBattle] = useState(false);

  // Form states
  const [newChallengeName, setNewChallengeName] = useState('');
  const [newChallengeDesc, setNewChallengeDesc] = useState('');
  const [newChallengeDays, setNewChallengeDays] = useState(30);

  const [newSquadName, setNewSquadName] = useState('');
  const [newSquadDesc, setNewSquadDesc] = useState('');

  const [newBattleOpponent, setNewBattleOpponent] = useState('');
  const [newBattleTitle, setNewBattleTitle] = useState('7-Day Consistency Duel');

  const navigate = useNavigate();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pub, mine] = await Promise.all([
        challengeService.getPublicChallenges(),
        challengeService.getMyChallenges(targetId)
      ]);
      setPublicChallenges(pub);
      setMyChallenges(mine);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [targetId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChallengeName.trim()) return;

    const created = challengeService.addCustomChallenge(targetId, {
      name: newChallengeName.trim(),
      description: newChallengeDesc.trim() || 'Custom community fitness challenge.',
      type: 'CUSTOM',
      status: 'ACTIVE',
      visibility: 'PUBLIC',
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + newChallengeDays * 86400000).toISOString().split('T')[0],
      rules: { duration: newChallengeDays }
    });

    setShowCreateChallenge(false);
    setNewChallengeName('');
    setNewChallengeDesc('');
    loadData();
    navigate(`/profile/${targetId}/challenges/${created.slug}`);
  };

  const handleCreateSquad = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSquadName.trim()) return;

    const newSq: Squad = {
      id: `sq-${Date.now()}`,
      name: newSquadName.trim().toUpperCase(),
      description: newSquadDesc.trim() || 'New high performance fitness squad.',
      members_count: 1,
      max_members: 8,
      streak: 1,
      leader: 'You',
      members: ['You']
    };
    setSquads([newSq, ...squads]);
    setJoinedSquadId(newSq.id);
    setShowCreateSquad(false);
    setNewSquadName('');
    setNewSquadDesc('');
  };

  const handleCreateBattle = (e: React.FormEvent) => {
    e.preventDefault();
    const newBat: Battle = {
      id: `bat-${Date.now()}`,
      title: newBattleTitle,
      challenger: { name: 'You', score: 0 },
      opponent: { name: newBattleOpponent, score: 0 },
      daysLeft: 7,
      metric: 'Completed Daily Workouts',
      status: 'ACTIVE'
    };
    setBattles([newBat, ...battles]);
    setShowCreateBattle(false);
  };

  const toggleJoinSquad = (sqId: string) => {
    if (joinedSquadId === sqId) {
      setJoinedSquadId(null);
    } else {
      setJoinedSquadId(sqId);
    }
  };

  if (loading) {
    return (
      <div className="pb-32 px-4 pt-4 animate-pulse space-y-6 max-w-4xl mx-auto">
        <div className="h-10 w-48 bg-surface rounded-xl"></div>
        <div className="h-40 w-full bg-surface rounded-xl"></div>
        <div className="h-40 w-full bg-surface rounded-xl"></div>
      </div>
    );
  }

  const joinedIds = new Set(myChallenges.map(c => c.id));
  const discoverable = publicChallenges.filter(c => !joinedIds.has(c.id));
  const hasCustomChallengeEntitlement = EntitlementService.hasEntitlement(targetId, 'CUSTOM_CHALLENGES');

  return (
    <div className="pb-32 animate-fade-in relative min-h-screen max-w-4xl mx-auto">
      <div className="mb-6 px-4 pt-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase flex items-center gap-3">
            <Activity className="w-8 h-8 text-primary" /> CHALLENGES & SQUADS
          </h1>
          <p className="text-textMuted font-bold tracking-widest text-xs mt-1 uppercase">COMPETE, COLLABORATE, CONQUER</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-4 mb-6">
        <div className="flex bg-surface border border-border p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('challenges')}
            className={`flex-1 py-3 text-xs font-black tracking-widest uppercase rounded-lg transition-colors ${activeTab === 'challenges' ? "bg-primary text-black" : "text-textMuted hover:text-white"}`}
          >
            Challenges
          </button>
          <button
            onClick={() => setActiveTab('squads')}
            className={`flex-1 py-3 text-xs font-black tracking-widest uppercase rounded-lg transition-colors ${activeTab === 'squads' ? "bg-primary text-black" : "text-textMuted hover:text-white"}`}
          >
            Squads ({squads.length})
          </button>
          <button
            onClick={() => setActiveTab('battles')}
            className={`flex-1 py-3 text-xs font-black tracking-widest uppercase rounded-lg transition-colors ${activeTab === 'battles' ? "bg-primary text-black" : "text-textMuted hover:text-white"}`}
          >
            1v1 Battles ({battles.length})
          </button>
        </div>
      </div>

      {/* TAB 1: CHALLENGES */}
      {activeTab === 'challenges' && (
        <>
          <div className="px-4 mb-6">
            {hasCustomChallengeEntitlement ? (
              <button 
                onClick={() => setShowCreateChallenge(true)}
                className="w-full py-4 border-2 border-dashed border-primary/40 bg-primary/5 hover:bg-primary/10 rounded-2xl flex items-center justify-center gap-2 text-primary transition-all"
              >
                <Plus className="w-5 h-5" />
                <span className="font-black uppercase tracking-widest text-xs">Create Custom Challenge</span>
              </button>
            ) : (
              <div className="p-4 bg-purple-900/10 border border-purple-500/30 rounded-2xl flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-purple-400 shrink-0" />
                  <div>
                    <span className="text-white font-bold text-xs uppercase tracking-wider block">Custom Challenge Creator</span>
                    <span className="text-textMuted text-[11px]">Pro feature: Create private or public community challenges.</span>
                  </div>
                </div>
                <Link 
                  to={`/profile/${targetId}/pricing`}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
                >
                  Unlock Pro
                </Link>
              </div>
            )}
          </div>

          {myChallenges.length > 0 && (
            <div className="px-4 mb-10">
              <h2 className="text-xs font-black tracking-widest text-primary uppercase mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> ACTIVE CHALLENGES ({myChallenges.length})
              </h2>
              <div className="space-y-4">
                {myChallenges.map(challenge => (
                  <ChallengeCard key={challenge.id} challenge={challenge} isJoined={true} profileId={targetId} />
                ))}
              </div>
            </div>
          )}

          <div className="px-4 mb-10">
            <h2 className="text-xs font-black tracking-widest text-textMuted uppercase mb-4 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-primary" /> DISCOVER NEW CHALLENGES
            </h2>
            {discoverable.length === 0 ? (
               <div className="bg-surface border border-border rounded-2xl p-8 text-center">
                 <Shield className="w-10 h-10 text-primary mx-auto mb-3" />
                 <p className="text-white font-black uppercase text-base">ALL CHALLENGES JOINED</p>
                 <p className="text-textMuted text-xs font-bold uppercase tracking-widest mt-1">You are currently enrolled in all available challenges.</p>
               </div>
            ) : (
              <div className="space-y-4">
                {discoverable.map(challenge => (
                  <ChallengeCard key={challenge.id} challenge={challenge} isJoined={false} profileId={targetId} />
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* TAB 2: SQUADS */}
      {activeTab === 'squads' && (
        <div className="px-4 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-sm font-black text-white uppercase tracking-wider">FITNESS SQUADS</h2>
              <p className="text-xs text-textMuted">Compete together as a unit and stack collective consistency streaks.</p>
            </div>
            <button 
              onClick={() => setShowCreateSquad(true)}
              className="bg-primary text-black font-black uppercase tracking-widest text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 hover:bg-primary/90 transition-all shadow-md"
            >
              <Plus className="w-4 h-4" /> Create Squad
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {squads.map(sq => {
              const isJoined = joinedSquadId === sq.id;
              return (
                <div key={sq.id} className={`bg-surface border p-6 rounded-2xl flex flex-col justify-between transition-all ${isJoined ? 'border-primary shadow-lg shadow-primary/5' : 'border-border'}`}>
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-primary" />
                        <h3 className="text-lg font-black text-white uppercase tracking-tight">{sq.name}</h3>
                      </div>
                      <span className="flex items-center gap-1 text-xs font-black text-orange-400 bg-orange-400/10 px-2.5 py-1 rounded-full border border-orange-400/20">
                        <Flame className="w-3.5 h-3.5 fill-orange-400" /> {sq.streak}D STREAK
                      </span>
                    </div>

                    <p className="text-xs text-textMuted font-medium mb-4">{sq.description}</p>
                    
                    <div className="flex flex-wrap gap-2 mb-6">
                      {sq.members.map((m, i) => (
                        <span key={i} className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-surfaceHighlight border border-border text-white">
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-border/50">
                    <span className="text-[11px] font-bold text-textMuted uppercase tracking-wider">
                      {sq.members_count} / {sq.max_members} MEMBERS
                    </span>
                    <button
                      onClick={() => toggleJoinSquad(sq.id)}
                      className={`text-xs font-black uppercase tracking-widest px-4 py-2 rounded-xl transition-all ${
                        isJoined 
                          ? 'bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20' 
                          : 'bg-primary text-black hover:bg-primary/90'
                      }`}
                    >
                      {isJoined ? 'Leave Squad' : 'Join Squad'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: BATTLES */}
      {activeTab === 'battles' && (
        <div className="px-4 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-sm font-black text-white uppercase tracking-wider">1V1 CONSISTENCY DUELS</h2>
              <p className="text-xs text-textMuted">Wager your discipline against a friend in real-time performance matches.</p>
            </div>
            <button 
              onClick={() => setShowCreateBattle(true)}
              className="bg-primary text-black font-black uppercase tracking-widest text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 hover:bg-primary/90 transition-all shadow-md"
            >
              <Swords className="w-4 h-4" /> Challenge Friend
            </button>
          </div>

          <div className="space-y-4">
            {battles.map(battle => {
              const userAhead = battle.challenger.score >= battle.opponent.score;
              return (
                <div key={battle.id} className="bg-surface border border-border p-6 rounded-2xl relative overflow-hidden">
                  <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-2">
                      <Swords className="w-5 h-5 text-primary" />
                      <h3 className="text-base font-black text-white uppercase tracking-tight">{battle.title}</h3>
                    </div>
                    <span className="text-xs font-bold text-textMuted uppercase tracking-widest">
                      ⏱️ {battle.daysLeft} DAYS LEFT
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 bg-background/50 p-4 rounded-xl border border-border mb-3">
                    <div className="text-center border-r border-border/50 pr-2">
                      <span className="text-[10px] font-bold text-textMuted uppercase tracking-widest block mb-1">YOU</span>
                      <span className={`text-2xl font-black ${userAhead ? 'text-primary' : 'text-white'}`}>
                        {battle.challenger.score}
                      </span>
                    </div>
                    <div className="text-center pl-2">
                      <span className="text-[10px] font-bold text-textMuted uppercase tracking-widest block mb-1">{battle.opponent.name}</span>
                      <span className={`text-2xl font-black ${!userAhead ? 'text-primary' : 'text-white'}`}>
                        {battle.opponent.score}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-xs text-textMuted font-bold">
                    <span>Metric: {battle.metric}</span>
                    <span className={userAhead ? 'text-emerald-400' : 'text-amber-400'}>
                      {userAhead ? 'Currently Winning 🔥' : 'Trail by small margin'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL: CREATE CUSTOM CHALLENGE */}
      {showCreateChallenge && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-surface border border-border p-6 md:p-8 rounded-3xl max-w-md w-full shadow-2xl relative">
            <button 
              onClick={() => setShowCreateChallenge(false)}
              className="absolute top-5 right-5 text-textMuted hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-black text-white uppercase mb-1">Create Custom Challenge</h3>
            <p className="text-xs text-textMuted mb-6">Build your own fitness objective for the Winter Arc community.</p>

            <form onSubmit={handleCreateChallenge} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-textMuted uppercase tracking-wider block mb-1.5">Challenge Name</label>
                <input 
                  type="text" 
                  value={newChallengeName} 
                  onChange={e => setNewChallengeName(e.target.value)}
                  placeholder="e.g. 50-Day Abs of Steel"
                  required
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-textMuted uppercase tracking-wider block mb-1.5">Description & Goal</label>
                <textarea 
                  value={newChallengeDesc} 
                  onChange={e => setNewChallengeDesc(e.target.value)}
                  placeholder="Explain the daily rules and target metrics..."
                  rows={3}
                  className="w-full bg-background border border-border rounded-xl p-3 text-sm text-white focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-textMuted uppercase tracking-wider block mb-1.5">Duration (Days)</label>
                <input 
                  type="number" 
                  value={newChallengeDays} 
                  onChange={e => setNewChallengeDays(Number(e.target.value))}
                  min={7}
                  max={100}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowCreateChallenge(false)}
                  className="flex-1 py-3 bg-surfaceHighlight hover:bg-border text-textMuted text-xs font-bold uppercase tracking-widest rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-primary text-black text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary/90 shadow-lg"
                >
                  Create & Join
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREATE SQUAD */}
      {showCreateSquad && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-surface border border-border p-6 md:p-8 rounded-3xl max-w-md w-full shadow-2xl relative">
            <button 
              onClick={() => setShowCreateSquad(false)}
              className="absolute top-5 right-5 text-textMuted hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-black text-white uppercase mb-1">Found a New Squad</h3>
            <p className="text-xs text-textMuted mb-6">Gather your athletes and dominate consistency leaderboards.</p>

            <form onSubmit={handleCreateSquad} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-textMuted uppercase tracking-wider block mb-1.5">Squad Name</label>
                <input 
                  type="text" 
                  value={newSquadName} 
                  onChange={e => setNewSquadName(e.target.value)}
                  placeholder="e.g. TITAN ATHLETICS"
                  required
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-textMuted uppercase tracking-wider block mb-1.5">Motto / Description</label>
                <input 
                  type="text" 
                  value={newSquadDesc} 
                  onChange={e => setNewSquadDesc(e.target.value)}
                  placeholder="e.g. Relentless effort every single day."
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowCreateSquad(false)}
                  className="flex-1 py-3 bg-surfaceHighlight hover:bg-border text-textMuted text-xs font-bold uppercase tracking-widest rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-primary text-black text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary/90 shadow-lg"
                >
                  Launch Squad
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CHALLENGE FRIEND (BATTLE) */}
      {showCreateBattle && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-surface border border-border p-6 md:p-8 rounded-3xl max-w-md w-full shadow-2xl relative">
            <button 
              onClick={() => setShowCreateBattle(false)}
              className="absolute top-5 right-5 text-textMuted hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-black text-white uppercase mb-1">Issue 1v1 Duel</h3>
            <p className="text-xs text-textMuted mb-6">Choose a rival athlete and start a 7-day consistency battle.</p>

            <form onSubmit={handleCreateBattle} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-textMuted uppercase tracking-wider block mb-1.5">Competitor Username</label>
                <input 
                  type="text"
                  value={newBattleOpponent} 
                  onChange={e => setNewBattleOpponent(e.target.value)}
                  placeholder="Enter friend's username"
                  required
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-textMuted uppercase tracking-wider block mb-1.5">Duel Objective</label>
                <input 
                  type="text" 
                  value={newBattleTitle} 
                  onChange={e => setNewBattleTitle(e.target.value)}
                  placeholder="e.g. 7-Day Consistency Duel"
                  required
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowCreateBattle(false)}
                  className="flex-1 py-3 bg-surfaceHighlight hover:bg-border text-textMuted text-xs font-bold uppercase tracking-widest rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-primary text-black text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary/90 shadow-lg"
                >
                  Send Challenge
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

const ChallengeCard = ({ challenge, isJoined, profileId }: { challenge: Challenge, isJoined: boolean, profileId: string }) => {
  const isWinterArc = challenge.slug === 'winter-arc-100';

  return (
    <Link 
      to={`/profile/${profileId}/challenges/${challenge.slug}`} 
      className="block bg-surface border border-border rounded-2xl overflow-hidden group hover:border-primary/50 transition-all shadow-md"
    >
      <div className={`p-6 ${isWinterArc ? 'bg-gradient-to-br from-blue-900/30 to-background border-b border-blue-500/20' : 'bg-surfaceHighlight/40 border-b border-border'}`}>
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-2xl font-black text-white uppercase tracking-tight">{challenge.name}</h3>
          {isJoined && (
            <span className="bg-primary/20 text-primary border border-primary/30 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
              JOINED
            </span>
          )}
        </div>
        <p className="text-sm text-textMuted font-medium mb-4">{challenge.description}</p>
        
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-1.5 bg-background/80 px-3 py-1.5 rounded-lg border border-border">
            <CalendarIcon className="w-3.5 h-3.5 text-primary" />
            <span className="text-[10px] font-bold tracking-widest text-white uppercase">{challenge.rules?.duration || 0} DAYS</span>
          </div>
          <div className="flex items-center gap-1.5 bg-background/80 px-3 py-1.5 rounded-lg border border-border">
            <Users className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-[10px] font-bold tracking-widest text-white uppercase">{challenge.participants_count?.toLocaleString() || 0} PARTICIPANTS</span>
          </div>
        </div>
      </div>
      <div className="px-6 py-4 flex items-center justify-between bg-surface">
        <span className="text-xs font-bold tracking-widest text-textMuted uppercase">Starts: {new Date(challenge.start_date).toLocaleDateString()}</span>
        <span className="flex items-center gap-1 text-xs font-black tracking-widest text-primary uppercase group-hover:translate-x-1 transition-transform">
          VIEW DETAILS <ArrowRight className="w-4 h-4" />
        </span>
      </div>
    </Link>
  );
};
