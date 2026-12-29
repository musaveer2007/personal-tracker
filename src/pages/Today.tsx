import { TodayScore, TodayChecklist } from '../components/dashboard/TodayComponents';
import { useAppStore } from '../data/store';
import { getTodayStr, getPersonalTrackerStats, calculateDayStatus, calculateStreak } from '../lib/dateUtils';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

export const Today = () => {
  const { tasks, taskCompletions, settings, currentProfileId } = useAppStore();
  const { profileId } = useParams<{ profileId: string }>();
  const activeId = profileId || currentProfileId || 'musaveer';
  const today = getTodayStr();
  const stats = getPersonalTrackerStats(settings.startDate);

  const { status, completedCount, totalCount } = calculateDayStatus(today, tasks, taskCompletions);
  const isAllCompleted = status === 'completed';

  return (
    <div className="pb-24">
      <div className="mb-8 animate-slide-up flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white uppercase">DAY {stats.currentDay}</h1>
          <p className="text-slate-400 font-medium tracking-wider text-sm mt-1">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
        </div>
        <div className="flex items-center gap-2 bg-orange-500/15 border border-orange-400/25 backdrop-blur-xl px-4 py-2 rounded-full text-orange-300 font-black tracking-widest uppercase text-xs shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] w-fit">
          <img src="/images/3d/fire.png" alt="" className="w-4 h-4 object-contain" />
          {calculateStreak(tasks, taskCompletions)} Day Streak
        </div>
      </div>
      
      <div className="mb-8">
        <TodayScore />
      </div>
      
      <div className="mb-8">
        <TodayChecklist />
      </div>

      <div className="mb-8 animate-slide-up" style={{ animationDelay: '0.3s' }}>
        <h2 className="text-xs font-bold tracking-[0.2em] text-slate-300/80 mb-4 uppercase">RECOVERY</h2>
        <Link
          to={`/profile/${activeId}/recovery`}
          className="card block bg-gradient-to-br from-indigo-500/15 via-white/[0.04] to-purple-500/10 hover:border-indigo-300/30 group"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-400/15 border border-indigo-300/25 flex items-center justify-center flex-shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
                <img src="/images/3d/bed.png" alt="" className="w-10 h-10 object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.4)]" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-300/90 tracking-widest uppercase mb-1">
                  Sleep Window
                </div>
                <p className="text-2xl md:text-3xl font-black text-white tracking-tight mb-0.5">10:00 – 10:30 PM</p>
                <p className="text-sm font-medium text-slate-400">Prepare for tomorrow.</p>
              </div>
            </div>
            <div className="apple-pill p-3 text-indigo-200 group-hover:translate-x-0.5 transition-transform flex-shrink-0">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </Link>
      </div>
      
      <div className="mt-10 text-center animate-slide-up" style={{ animationDelay: '0.4s' }}>
        {isAllCompleted ? (
          <div className="py-8 rounded-3xl bg-emerald-500/15 border border-emerald-400/30 backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
            <h2 className="text-2xl font-black text-emerald-300 uppercase mb-2">DAY COMPLETE</h2>
            <h3 className="text-sm font-bold text-white/80 uppercase tracking-widest">ANOTHER DAY WON.</h3>
          </div>
        ) : (
          <div className="py-6 card text-center">
            <h2 className="text-lg font-bold text-white uppercase mb-1">KEEP PUSHING</h2>
            <p className="text-sm text-slate-400 font-medium">You still have {totalCount - completedCount} tasks remaining.</p>
          </div>
        )}
      </div>
    </div>
  );
};
