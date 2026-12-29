import { useNavigate } from 'react-router-dom';
import { useRootStore, useAppStore } from '../data/store';
import { useAuthStore } from '../lib/auth';
import { calculateDayStatus, calculateStreak, getPersonalTrackerStats, getTodayStr } from '../lib/dateUtils';
import { DEFAULT_PROFILE_AVATAR } from '../lib/thumbnails';
import { ArrowRight } from 'lucide-react';

export const Home = () => {
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const switchProfile = useRootStore(state => state.switchProfile);
  const { settings, tasks, taskCompletions, avatarUrl } = useAppStore();
  const profileAvatar = avatarUrl || DEFAULT_PROFILE_AVATAR;

  const trackerStats = getPersonalTrackerStats(settings.startDate);
  const todayStats = calculateDayStatus(getTodayStr(), tasks, taskCompletions);
  const streak = calculateStreak(tasks, taskCompletions);

  const handleEnter = (path: 'command-center' | 'today') => {
    const targetId = isAuthenticated && user ? user.id : 'musaveer';
    switchProfile(targetId);
    navigate(`/profile/${targetId}/${path}`);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full bg-amber-500/[0.15] blur-[130px] animate-float-slow" />
        <div className="absolute -bottom-24 -right-24 w-[520px] h-[520px] rounded-full bg-sky-500/[0.14] blur-[130px] animate-float-slow-alt" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full bg-indigo-500/[0.12] blur-[140px]" />
        <div className="ambient-noise absolute inset-0 opacity-[0.025] mix-blend-overlay" />
      </div>

      <div className="text-center mb-10 relative z-10 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full apple-glass-tile text-[11px] font-bold tracking-[0.22em] text-amber-300 uppercase mb-5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
        </div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white mb-3">PERSONAL TRACKER</h1>
        <p className="text-xs md:text-sm font-semibold tracking-[0.22em] text-slate-300/80 uppercase">MUSAVEER'S DAILY CONSISTENCY & HEALTH OS</p>
      </div>

      <div className="w-full max-w-md relative z-10 animate-slide-up">
        <div className="apple-glass-elevated rounded-3xl p-8 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-14 -right-14 w-48 h-48 bg-amber-400/20 rounded-full blur-3xl" />

          <div className="flex items-center gap-4 mb-8 relative z-10">
            <img
              src={profileAvatar}
              alt="Musaveer"
              className="w-16 h-16 rounded-3xl object-cover border border-amber-300/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_12px_24px_rgba(0,0,0,0.4)] flex-shrink-0"
            />
            <div>
              <h2 className="text-3xl font-black tracking-tight text-white uppercase">Musaveer</h2>
              <p className="text-xs font-bold tracking-[0.22em] text-amber-400 uppercase mt-0.5">Personal Tracker</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 mb-8 relative z-10">
            <div className="apple-glass-tile rounded-2xl p-3 text-center">
              <img src="/images/3d/sun.png" alt="" className="w-7 h-7 object-contain mx-auto mb-1 drop-shadow-[0_3px_8px_rgba(0,0,0,0.35)]" />
              <div className="text-lg font-black text-white tabular-nums">Day {trackerStats.currentDay}</div>
              <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Active</div>
            </div>
            <div className="apple-glass-tile rounded-2xl p-3 text-center">
              <img src="/images/3d/sparkles.png" alt="" className="w-7 h-7 object-contain mx-auto mb-1 drop-shadow-[0_3px_8px_rgba(0,0,0,0.35)]" />
              <div className="text-lg font-black text-white tabular-nums">{todayStats.completedCount}/{todayStats.totalCount}</div>
              <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Today</div>
            </div>
            <div className="apple-glass-tile rounded-2xl p-3 text-center">
              <img src="/images/3d/fire.png" alt="" className="w-7 h-7 object-contain mx-auto mb-1 drop-shadow-[0_3px_8px_rgba(0,0,0,0.35)]" />
              <div className="text-lg font-black text-white tabular-nums">{streak}d</div>
              <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Streak</div>
            </div>
          </div>

          <div className="space-y-3 relative z-10">
            <button
              onClick={() => handleEnter('command-center')}
              className="w-full btn-primary py-3.5 text-xs font-black tracking-widest uppercase flex items-center justify-center group"
            >
              OPEN COMMAND CENTER <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => handleEnter('today')}
              className="w-full btn-secondary py-3 text-xs font-bold tracking-widest uppercase"
            >
              Jump to Today
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
