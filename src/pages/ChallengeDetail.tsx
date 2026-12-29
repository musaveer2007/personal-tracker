import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Users, Calendar, ArrowLeft, CheckCircle2, Shield, Activity } from 'lucide-react';
import { challengeService } from '../lib/challenges';
import type { Challenge } from '../lib/challenges';
import { useAuthStore } from '../lib/auth';
import { useRootStore } from '../data/store';
import { getChallengeStats } from '../lib/dateUtils';

export const ChallengeDetail = () => {
  const { slug, profileId } = useParams<{ slug: string; profileId?: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const currentProfileId = useRootStore(state => state.currentProfileId);
  const targetId = user?.id || profileId || currentProfileId || 'musaveer';
  
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [isJoined, setIsJoined] = useState(false);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const loadData = async () => {
      try {
        const c = await challengeService.getChallenge(slug);
        setChallenge(c);
        if (c) {
          const mine = await challengeService.getMyChallenges(targetId);
          setIsJoined(mine.some(m => m.id === c.id));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [slug, targetId]);

  const handleJoin = async () => {
    if (!challenge || processing) return;
    setProcessing(true);
    try {
      await challengeService.joinChallenge(challenge.id, targetId);
      setIsJoined(true);
      setChallenge(prev => prev ? { ...prev, participants_count: (prev.participants_count || 0) + 1 } : null);
    } catch (e) {
      console.error(e);
    }
    setProcessing(false);
  };

  const handleLeave = async () => {
    if (!challenge || processing) return;
    if (!confirm('Are you sure you want to leave this challenge? Your progress will be retained if you rejoin.')) return;
    setProcessing(true);
    try {
      await challengeService.leaveChallenge(challenge.id, targetId);
      setIsJoined(false);
      setChallenge(prev => prev ? { ...prev, participants_count: Math.max(0, (prev.participants_count || 1) - 1) } : null);
    } catch (e) {
      console.error(e);
    }
    setProcessing(false);
  };

  const challengesListLink = `/profile/${targetId}/challenges`;
  const leaderboardLink = `/profile/${targetId}/leaderboards`;

  if (loading) {
    return (
      <div className="p-12 text-center text-textMuted font-bold uppercase tracking-widest animate-pulse max-w-4xl mx-auto">
        Loading Challenge...
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="p-12 text-center text-white max-w-4xl mx-auto">
        <h2 className="text-2xl font-black uppercase mb-4">Challenge Not Found</h2>
        <button onClick={() => navigate(challengesListLink)} className="text-primary font-bold tracking-widest uppercase hover:underline">
          Return to Challenges
        </button>
      </div>
    );
  }

  const isWinterArc = challenge.slug === 'winter-arc-100';
  const stats = getChallengeStats(challenge.start_date, challenge.end_date);

  return (
    <div className="pb-32 animate-fade-in relative min-h-screen max-w-4xl mx-auto">
      <div className={`pt-8 pb-8 px-6 rounded-3xl mb-8 ${isWinterArc ? 'bg-gradient-to-br from-blue-900/40 via-surface to-background border border-blue-500/30' : 'bg-surface border border-border'}`}>
        <Link to={challengesListLink} className="text-xs font-bold text-textMuted tracking-widest uppercase hover:text-white mb-6 inline-flex items-center gap-1.5 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Challenges
        </Link>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white uppercase">{challenge.name}</h1>
          {isJoined && (
            <span className="bg-primary/20 text-primary border border-primary/30 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest w-fit">
              ACTIVE PARTICIPANT
            </span>
          )}
        </div>
        
        <p className="text-textMuted font-medium text-base mb-6 leading-relaxed">{challenge.description}</p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="flex items-center gap-3 bg-background/80 px-4 py-3 rounded-2xl border border-border shadow-sm">
            <Calendar className="w-5 h-5 text-primary" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-textMuted tracking-widest uppercase">Duration</span>
              <span className="text-sm font-black text-white tracking-widest uppercase">{challenge.rules?.duration || 0} DAYS</span>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-background/80 px-4 py-3 rounded-2xl border border-border shadow-sm">
            <Users className="w-5 h-5 text-blue-400" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-textMuted tracking-widest uppercase">Competitors</span>
              <span className="text-sm font-black text-white tracking-widest uppercase">{challenge.participants_count?.toLocaleString() || 0}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-background/80 px-4 py-3 rounded-2xl border border-border shadow-sm">
            <Shield className="w-5 h-5 text-purple-400" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-textMuted tracking-widest uppercase">Status</span>
              <span className="text-sm font-black text-white tracking-widest uppercase">{stats.status}</span>
            </div>
          </div>
        </div>

        {isJoined ? (
          <div className="flex flex-col gap-3">
             <div className="bg-emerald-500/10 border border-emerald-500/30 px-6 py-4 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                   <div>
                     <p className="text-emerald-400 font-black tracking-widest uppercase text-sm">YOU ARE ENROLLED.</p>
                     <p className="text-textMuted text-xs font-bold tracking-widest uppercase">Consistency is the only metric that matters.</p>
                   </div>
                </div>
                <Link to={leaderboardLink} className="bg-emerald-500 hover:bg-emerald-400 text-black px-4 py-2 rounded-xl font-black tracking-widest uppercase text-xs transition-colors">
                  View Standings
                </Link>
             </div>
             <button onClick={handleLeave} disabled={processing} className="text-red-500/70 hover:text-red-500 font-bold uppercase tracking-widest text-[11px] text-center w-full mt-2 transition-colors">
               Leave Challenge
             </button>
          </div>
        ) : (
          <button 
            onClick={handleJoin} 
            disabled={processing}
            className="w-full bg-primary text-black font-black text-base py-4 rounded-2xl tracking-widest uppercase hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 flex items-center justify-center"
          >
            {processing ? 'ENROLLING...' : 'ENROLL IN CHALLENGE'}
          </button>
        )}
      </div>

      <div className="px-2">
        <h2 className="text-xs font-black tracking-widest text-textMuted uppercase mb-4 flex items-center gap-2">
           <Activity className="w-4 h-4 text-primary" /> CHALLENGE TIMELINE & METRICS
        </h2>
        <div className="bg-surface border border-border p-6 rounded-3xl">
           <div className="flex justify-between items-center mb-6">
             <div className="text-center">
                <span className="block text-[10px] font-bold text-textMuted tracking-widest uppercase mb-1">STARTS</span>
                <span className="block text-white font-black uppercase text-sm">{new Date(challenge.start_date).toLocaleDateString()}</span>
             </div>
             <div className="h-1.5 bg-border rounded-full flex-1 mx-4 relative overflow-hidden">
                <div className="absolute inset-y-0 left-0 bg-primary rounded-full transition-all duration-700" style={{ width: `${Math.min(100, Math.max(5, stats.completionPercentage))}%` }}></div>
             </div>
             <div className="text-center">
                <span className="block text-[10px] font-bold text-textMuted tracking-widest uppercase mb-1">ENDS</span>
                <span className="block text-white font-black uppercase text-sm">{new Date(challenge.end_date).toLocaleDateString()}</span>
             </div>
           </div>
           
           <div className="bg-background/60 border border-border/80 rounded-2xl p-5 text-center">
             <span className="block text-4xl font-black text-primary uppercase">{stats.currentDay > stats.totalDays ? stats.totalDays : stats.currentDay} / {stats.totalDays}</span>
             <span className="block text-xs font-bold text-textMuted tracking-widest uppercase mt-1">DAYS COMPLETED</span>
           </div>
        </div>
      </div>
    </div>
  );
};
