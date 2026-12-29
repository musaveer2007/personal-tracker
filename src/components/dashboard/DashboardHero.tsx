import { getPersonalTrackerStats, calculateStreak, calculateDayStatus, getTodayStr } from '../../lib/dateUtils';
import { DEFAULT_PROFILE_AVATAR } from '../../lib/thumbnails';
import { useAppStore } from '../../data/store';

export const DashboardHero = () => {
  const { settings } = useAppStore();
  const stats = getPersonalTrackerStats(settings.startDate);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'GOOD MORNING';
    if (hour < 18) return 'GOOD AFTERNOON';
    return 'GOOD EVENING';
  };

  const { displayName, username, avatarUrl, tasks, taskCompletions } = useAppStore();
  const profileName = displayName || username || 'MUSAVEER';
  const profileAvatar = avatarUrl || DEFAULT_PROFILE_AVATAR;
  
  const currentStreak = calculateStreak(tasks, taskCompletions);
  const todayStats = calculateDayStatus(getTodayStr(), tasks, taskCompletions);
  const todayPercent = todayStats.totalCount > 0 ? Math.round((todayStats.completedCount / todayStats.totalCount) * 100) : 0;

  return (
    <div className="mb-6 animate-slide-up flex flex-col md:flex-row gap-8 items-start">
      <div className="flex-1 w-full">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <img
              src={profileAvatar}
              alt={profileName}
              className="w-14 h-14 md:w-16 md:h-16 rounded-2xl object-cover border border-amber-300/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_10px_24px_rgba(0,0,0,0.4)] flex-shrink-0"
            />
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/25 text-[10px] font-black tracking-[0.2em] text-amber-300 uppercase mb-2">
                Day {stats.currentDay} • Personal OS
              </div>
              <h2 className="text-2xl md:text-4xl font-black tracking-tight text-white uppercase">
                {greeting()}, {profileName}
              </h2>
            </div>
          </div>
          
          <div className="inline-flex items-center gap-2 bg-orange-500/15 border border-orange-400/30 backdrop-blur-xl px-4 py-2.5 rounded-full shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_8px_20px_rgba(249,115,22,0.15)]">
            <img src="/images/3d/fire.png" alt="" className="w-5 h-5 object-contain" />
            <span className="text-xs font-black text-orange-200 uppercase tracking-widest tabular-nums">{currentStreak} Day Streak</span>
          </div>
        </div>
      
        <div className="card relative overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -right-20 w-64 h-64 rounded-full bg-amber-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 w-56 h-56 rounded-full bg-sky-400/10 blur-3xl" />

          <div className="flex items-center justify-between mb-6 relative z-10">
            <h2 className="text-xs font-bold tracking-[0.22em] text-slate-300/80 uppercase">TODAY'S PROGRESS</h2>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
          </div>
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
            {/* Luminous Progress Ring */}
            <div className="relative w-48 h-48 flex-shrink-0 flex items-center justify-center">
              <div className="absolute inset-4 rounded-full bg-amber-400/[0.06] blur-xl" />
              <svg className="w-48 h-48 transform -rotate-90 drop-shadow-[0_0_20px_rgba(245,158,11,0.35)]">
                <defs>
                  <linearGradient id="heroRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fde68a" />
                    <stop offset="50%" stopColor="#f59e0b" />
                    <stop offset="100%" stopColor="#ea580c" />
                  </linearGradient>
                </defs>
                <circle cx="96" cy="96" r="82" stroke="rgba(255,255,255,0.08)" strokeWidth="13" fill="transparent" />
                <circle 
                  cx="96" cy="96" r="82" stroke="url(#heroRingGradient)" strokeWidth="13" strokeLinecap="round" fill="transparent" 
                  strokeDasharray={2 * Math.PI * 82}
                  strokeDashoffset={2 * Math.PI * 82 * (1 - todayPercent / 100)}
                  className="transition-all duration-1000 ease-out" 
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-black text-white tabular-nums tracking-tight">{todayPercent}%</span>
                <span className="text-[10px] font-bold tracking-[0.2em] text-slate-400 uppercase mt-1">Complete</span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-1 gap-4 w-full">
              <div className="apple-glass-tile rounded-2xl p-4 flex items-center justify-between gap-4 hover:bg-white/[0.07] transition-colors">
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">TODAY'S TASKS</p>
                  <p className="text-2xl md:text-3xl font-black text-white tabular-nums">{todayStats.completedCount} / {todayStats.totalCount}</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-400/25 flex items-center justify-center flex-shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
                  <img src="/images/3d/sparkles.png" alt="" className="w-7 h-7 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]" />
                </div>
              </div>
              <div className="apple-glass-tile rounded-2xl p-4 flex items-center justify-between gap-4 hover:bg-white/[0.07] transition-colors">
                <div>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">DAYS ACTIVE</p>
                  <p className="text-2xl md:text-3xl font-black text-white tabular-nums">{stats.currentDay} {stats.currentDay === 1 ? 'DAY' : 'DAYS'}</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-sky-400/15 border border-sky-400/25 flex items-center justify-center flex-shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
                  <img src="/images/3d/footprints.png" alt="" className="w-7 h-7 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
