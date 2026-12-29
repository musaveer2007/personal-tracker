import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../lib/auth';
import { useRootStore } from '../data/store';
import { Activity, Flame, UserPlus, ShieldBan, Crown, Check } from 'lucide-react';
import { socialService } from '../lib/social';
import { getLevelTitle } from '../lib/grit';
import { calculateStreak } from '../lib/dateUtils';

interface ProfileData {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  fitnessGoal?: string;
  isFriend: boolean;
  totalXP?: number;
  currentLevel?: number;
  league?: string;
  globalRank?: number;
  currentStreak?: number;
  longestStreak?: number;
}

export const PublicProfile = () => {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuthStore();
  const currentProfileId = useRootStore(state => state.currentProfileId);
  const profiles = useRootStore(state => state.profiles);
  const gritBalances = useRootStore(state => state.gritBalances);

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionStatus, setActionStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!username) return;

    const fetchProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data, error: rpcError } = await supabase.rpc('get_user_profile', {
          target_username: username
        });

        if (!rpcError && data) {
          setProfile(data as ProfileData);
          setLoading(false);
          return;
        }
      } catch {
        // Fall back to local profiles
      }

      // Check local profiles
      const cleanUser = username.toLowerCase().replace('@', '');
      const localKey = Object.keys(profiles).find(k => k.toLowerCase() === cleanUser);
      
      if (localKey && profiles[localKey]) {
        const p = profiles[localKey];
        const grit = gritBalances[localKey] || { totalXP: 0, currentLevel: 1 };
        const streak = calculateStreak(p.tasks || [], p.taskCompletions || []);
        setProfile({
          id: localKey,
          username: localKey,
          displayName: p.displayName || (localKey.charAt(0).toUpperCase() + localKey.slice(1)),
          fitnessGoal: p.fitnessGoal || 'Personal Fitness & Consistency',
          isFriend: localKey !== (user?.id || currentProfileId),
          totalXP: grit.totalXP,
          currentLevel: grit.currentLevel,
          league: grit.totalXP > 4000 ? 'Diamond' : grit.totalXP > 2500 ? 'Platinum' : grit.totalXP > 1200 ? 'Gold' : grit.totalXP > 600 ? 'Silver' : 'Bronze',
          globalRank: 1,
          currentStreak: streak,
          longestStreak: streak
        });
      } else {
        setError('User not found');
        setProfile(null);
      }
      setLoading(false);
    };

    fetchProfile();
  }, [username, profiles, gritBalances, user?.id, currentProfileId]);

  const handleAddFriend = async () => {
    if (!profile) return;
    try {
      await socialService.sendFriendRequest(profile.id);
      setActionStatus('Friend request sent!');
      setTimeout(() => setActionStatus(null), 3500);
    } catch (e: any) {
      setActionStatus(e.message || 'Error sending request');
      setTimeout(() => setActionStatus(null), 3500);
    }
  };

  const handleBlock = async () => {
    if (!profile) return;
    if (confirm('Are you sure you want to block this user?')) {
      try {
        await socialService.blockUser(profile.id);
        setError('Profile blocked');
        setProfile(null);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const backLink = `/profile/${currentProfileId || 'musaveer'}/friends`;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center text-textMuted p-8 font-bold uppercase tracking-widest animate-pulse">
          Loading Profile...
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <Activity className="w-12 h-12 text-textMuted mx-auto mb-4" />
        <h1 className="text-2xl font-black text-white uppercase mb-2">Profile Unavailable</h1>
        <p className="text-textMuted mb-6 text-sm">{error || 'This user does not exist or has set their profile to private.'}</p>
        <Link to={backLink} className="bg-surfaceHighlight text-white font-bold tracking-widest uppercase text-xs px-6 py-3 rounded-lg hover:bg-surface/80">
          Go Back to Squad
        </Link>
      </div>
    );
  }

  const isSelf = user?.id === profile.id || currentProfileId === profile.id;

  return (
    <div className="min-h-screen bg-background pb-24 px-4 pt-12 max-w-2xl mx-auto animate-fade-in">
      <Link to={backLink} className="text-xs font-bold text-textMuted tracking-widest uppercase hover:text-white mb-8 inline-block">
        ← Back to Squad
      </Link>

      {actionStatus && (
        <div className="mb-6 p-4 bg-primary/10 border border-primary/30 rounded-xl flex items-center gap-3 text-primary text-sm font-bold animate-in fade-in">
          <Check className="w-5 h-5 flex-shrink-0" />
          <span>{actionStatus}</span>
        </div>
      )}

      <div className="bg-surface border border-border rounded-3xl p-8 relative overflow-hidden">
        {/* Header */}
        <div className="flex flex-col items-center text-center relative z-10 mb-10">
          <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center border-4 border-background mb-4 shadow-xl shadow-primary/10">
            <span className="font-black text-primary uppercase text-4xl">
              {profile.avatarUrl ? <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full rounded-full object-cover" /> : (profile.displayName?.charAt(0) || profile.username.charAt(0))}
            </span>
          </div>
          <h1 className="text-3xl font-black text-white uppercase tracking-tight">{profile.displayName}</h1>
          <p className="text-primary text-sm font-bold tracking-widest uppercase">@{profile.username}</p>
          
          {profile.fitnessGoal && (
            <div className="mt-3 bg-background/50 backdrop-blur px-4 py-1.5 rounded-full border border-border">
              <span className="text-xs font-bold text-textMuted uppercase tracking-wider">{profile.fitnessGoal}</span>
            </div>
          )}

          {/* Action Buttons */}
          {!isSelf && (
            <div className="flex gap-3 mt-6">
              <button 
                onClick={handleAddFriend}
                className="flex items-center gap-2 bg-primary text-black font-black uppercase tracking-widest text-xs px-6 py-3 rounded-xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/10"
              >
                <UserPlus className="w-4 h-4" /> Add Friend
              </button>
              <button 
                onClick={handleBlock}
                className="p-3 bg-surfaceHighlight hover:bg-red-500/10 hover:text-red-500 rounded-xl text-textMuted transition-colors"
                title="Block User"
              >
                <ShieldBan className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-surfaceHighlight/50 border border-border p-4 rounded-2xl text-center">
            <span className="text-[10px] font-bold text-textMuted uppercase tracking-widest block mb-1">Rank</span>
            <span className="text-xl font-black text-white flex items-center justify-center gap-1">
              <Crown className="w-4 h-4 text-primary" /> #{profile.globalRank || '-'}
            </span>
          </div>

          <div className="bg-surfaceHighlight/50 border border-border p-4 rounded-2xl text-center">
            <span className="text-[10px] font-bold text-textMuted uppercase tracking-widest block mb-1">League</span>
            <span className="text-xl font-black text-yellow-400">
              {profile.league || 'Bronze'}
            </span>
          </div>

          <div className="bg-surfaceHighlight/50 border border-border p-4 rounded-2xl text-center">
            <span className="text-[10px] font-bold text-textMuted uppercase tracking-widest block mb-1">Streak</span>
            <span className="text-xl font-black text-orange-500 flex items-center justify-center gap-1">
              <Flame className="w-4 h-4 fill-orange-500" /> {profile.currentStreak || 0}
            </span>
          </div>

          <div className="bg-surfaceHighlight/50 border border-border p-4 rounded-2xl text-center">
            <span className="text-[10px] font-bold text-textMuted uppercase tracking-widest block mb-1">Level</span>
            <span className="text-xl font-black text-primary">
              {profile.currentLevel || 1}
            </span>
          </div>
        </div>

        {/* Level Progression */}
        <div className="bg-background/50 border border-border p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-textMuted uppercase tracking-widest">
              {getLevelTitle(profile.currentLevel || 1)}
            </span>
            <span className="text-xs font-black text-primary uppercase tracking-widest">
              {(profile.totalXP || 0).toLocaleString()} GRIT
            </span>
          </div>
          <div className="w-full bg-surfaceHighlight h-2.5 rounded-full overflow-hidden">
            <div 
              className="bg-primary h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, ((profile.totalXP || 0) % 1000) / 10)}%` }}
            />
          </div>
        </div>

      </div>
    </div>
  );
};
