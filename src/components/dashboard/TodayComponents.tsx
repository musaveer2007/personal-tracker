import { useAppStore } from '../../data/store';
import { getTodayStr, calculateDayStatus } from '../../lib/dateUtils';
import { getTaskThumbnail } from '../../lib/thumbnails';
import { cn } from '../../lib/utils';
import { Check, Circle, X, Trophy, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { leaderboardService } from '../../lib/leaderboard';
import type { LeaderboardEntry } from '../../lib/leaderboard';
import { NotificationService } from '../../lib/notifications';
import { EntitlementService } from '../../lib/entitlements';
import { Sparkles } from 'lucide-react';

export const TodayScore = () => {
  const { tasks, taskCompletions } = useAppStore();
  const today = getTodayStr();

  const { status, completedCount, totalCount } = calculateDayStatus(today, tasks, taskCompletions);

  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="card mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-bold tracking-[0.2em] text-slate-400 uppercase mb-1.5">Today's Status</h3>
          <div className="flex items-baseline space-x-4 mb-2">
            <span className={cn(
              "text-4xl font-black uppercase tracking-tight",
              status === 'completed' ? "text-emerald-400" : status === 'failed' ? "text-rose-400" : "text-white"
            )}>
              {status === 'completed' ? 'COMPLETE' : status === 'failed' ? 'MISSED' : 'ACTIVE'}
            </span>
          </div>
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider tabular-nums">
            Tasks Completed: {completedCount} / {totalCount}
          </div>
        </div>
        
        {/* Visual icon for status */}
        <div className="flex items-center justify-center w-16 h-16 rounded-2xl apple-glass-tile">
          {status === 'completed' && <Check className="w-8 h-8 text-emerald-400" strokeWidth={3} />}
          {status === 'failed' && <X className="w-8 h-8 text-rose-400" strokeWidth={3} />}
          {status === 'pending' && <Circle className="w-8 h-8 text-amber-400 animate-pulse" strokeWidth={3} />}
        </div>
      </div>

      <div className="h-2 w-full bg-white/[0.06] rounded-full overflow-hidden mt-5 border border-white/[0.06]">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-700",
            status === 'completed' ? "bg-gradient-to-r from-emerald-400 to-teal-400" : "bg-gradient-to-r from-amber-300 to-amber-500"
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export const TodayChecklist = () => {
  const { tasks, taskCompletions, toggleTaskCompletion } = useAppStore();
  const today = getTodayStr();
  const dayOfWeek = new Date().getDay();

  const todayTasks = tasks.filter(t => {
    if (t.frequency === 'daily') return true;
    if (t.frequency === 'specific_days' && t.daysOfWeek?.includes(dayOfWeek)) return true;
    return false;
  });

  const isTaskCompleted = (taskId: string) => {
    return taskCompletions.some(tc => tc.taskId === taskId && tc.date === today && tc.completed);
  };

  const categories = Array.from(new Set(todayTasks.map(t => t.category)));

  return (
    <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
      <h2 className="text-xs font-bold tracking-[0.2em] text-slate-300/80 mb-4 uppercase">TODAY'S CHECKLIST</h2>
      <div className="space-y-6">
        {categories.map(category => {
          const categoryTasks = todayTasks.filter(t => t.category === category);
          const catCompleted = categoryTasks.filter(t => isTaskCompleted(t.id)).length;
          
          return (
            <div key={category} className="card p-5 space-y-3">
              <div className="flex items-center justify-between px-1 mb-1">
                <h3 className="text-[11px] font-bold tracking-[0.22em] text-slate-300 uppercase">{category}</h3>
                <span className="text-[11px] font-bold text-amber-400/90 tabular-nums bg-white/[0.06] border border-white/[0.1] px-2.5 py-0.5 rounded-full">
                  {catCompleted} / {categoryTasks.length}
                </span>
              </div>
              <div className="space-y-2">
                {categoryTasks.map(task => {
                  const completed = isTaskCompleted(task.id);
                  
                  return (
                    <div 
                      key={task.id}
                      onClick={() => toggleTaskCompletion(task.id, today)}
                      className={cn(
                        "flex items-center p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer group active:scale-[0.99]",
                        completed 
                          ? "bg-white/[0.025] border-white/[0.05] opacity-65" 
                          : "bg-white/[0.05] border-white/[0.1] hover:bg-white/[0.09] hover:border-white/[0.2] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]"
                      )}
                    >
                      <button className="mr-3.5 flex-shrink-0 focus:outline-none">
                        {completed ? (
                          <div className="w-6 h-6 rounded-full bg-gradient-to-b from-amber-300 to-amber-500 text-black flex items-center justify-center checkbox-animate shadow-[0_0_14px_rgba(245,158,11,0.45)]">
                            <Check className="w-4 h-4" strokeWidth={3} />
                          </div>
                        ) : (
                          <Circle className="w-6 h-6 text-slate-400 group-hover:text-amber-400 transition-colors" />
                        )}
                      </button>
                      
                      <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center mr-3 flex-shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                        <img
                          src={getTaskThumbnail(task.name, task.category)}
                          alt=""
                          loading="lazy"
                          className="w-6 h-6 object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)] transition-transform duration-200 group-hover:scale-110"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <span className={cn(
                          "font-medium transition-colors text-sm md:text-base",
                          completed ? "text-slate-400 line-through" : "text-white"
                        )}>
                          {task.name}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const TodayCompetitionCard = () => {
  const currentProfileId = useAppStore(state => state.currentProfileId);
  const [me, setMe] = useState<LeaderboardEntry | null>(null);
  const [aboveMe, setAboveMe] = useState<LeaderboardEntry | null>(null);

  useEffect(() => {
    if (!currentProfileId) return;
    leaderboardService.getLeaderboard('FRIENDS', 'THIS_WEEK').then(entries => {
      const myIndex = entries.findIndex(e => e.profile_id === currentProfileId);
      if (myIndex >= 0) {
        setMe(entries[myIndex]);
        if (myIndex > 0) {
          setAboveMe(entries[myIndex - 1]);
        }
      }
    }).catch(console.error);
  }, [currentProfileId]);

  if (!me) return null;

  return (
    <div className="card bg-surface/30 border-border mb-8 animate-slide-up" style={{ animationDelay: '0.15s' }}>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-bold tracking-widest text-textMuted uppercase mb-2 flex items-center gap-1">
            <Trophy className="w-3 h-3" /> Your Competition
          </h3>
          <p className="text-lg font-black text-white uppercase tracking-tight">
            🔥 You're #{me.rank} among friends
          </p>
          <p className="text-sm font-bold text-primary tracking-widest mt-1">
            {me.score.toLocaleString()} GRIT
          </p>
          
          {aboveMe && (
            <p className="text-xs font-medium text-textMuted mt-2">
              #{aboveMe.rank} is only {aboveMe.score - me.score} GRIT ahead.
            </p>
          )}
          {!aboveMe && (
            <p className="text-xs font-medium text-textMuted mt-2">
              You're in the lead! Don't slow down.
            </p>
          )}
        </div>
        
        <Link to={`/profile/${currentProfileId || 'musaveer'}/leaderboards`} className="w-10 h-10 rounded-full bg-surfaceHighlight flex items-center justify-center text-textMuted hover:text-white transition-colors">
          <ChevronRight className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
};

export const DailyBriefing = () => {
  const currentProfileId = useAppStore(state => state.currentProfileId);
  
  if (!currentProfileId) return null;

  const prefs = NotificationService.getPreferences(currentProfileId);
  const hasAIBriefing = EntitlementService.hasEntitlement(currentProfileId, 'AI_DAILY_BRIEFING');
  
  if (!hasAIBriefing || !prefs.ai.inapp) return null;

  return (
    <div className="card bg-gradient-to-br from-purple-900/40 to-blue-900/40 border-purple-500/30 mb-8 animate-slide-up relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
        <Sparkles className="w-24 h-24 text-purple-400" />
      </div>
      <div className="flex items-center gap-2 mb-3">
        <div className="bg-purple-500/20 p-2 rounded-lg border border-purple-500/30">
          <Sparkles className="w-4 h-4 text-purple-400" />
        </div>
        <h3 className="text-xs font-bold tracking-widest text-purple-300 uppercase">ARC Daily Briefing</h3>
      </div>
      
      <p className="text-white font-medium text-lg mb-2">Good morning.</p>
      <p className="text-purple-200/80 text-sm leading-relaxed mb-4">
        Your biggest priority today is completing your planned workout while protecting recovery. You're on track to hit your weekly goal if you finish your protein targets today.
      </p>
      
      {prefs.personalization.motivationStyle === 'DIRECT' && (
        <p className="text-xs font-black text-white uppercase tracking-widest bg-black/30 inline-block px-3 py-1.5 rounded-lg border border-white/10">
          Get it done.
        </p>
      )}
      {prefs.personalization.motivationStyle === 'ENERGETIC' && (
        <p className="text-xs font-black text-white uppercase tracking-widest bg-black/30 inline-block px-3 py-1.5 rounded-lg border border-white/10">
          Let's crush it today! 🔥
        </p>
      )}
      {prefs.personalization.motivationStyle === 'CALM' && (
        <p className="text-xs font-black text-white uppercase tracking-widest bg-black/30 inline-block px-3 py-1.5 rounded-lg border border-white/10">
          Stay focused and steady.
        </p>
      )}
    </div>
  );
};
