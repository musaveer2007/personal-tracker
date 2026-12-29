import { type ReactNode, useEffect } from 'react';
import { NavLink, useLocation, useParams, useNavigate } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, Dumbbell, Activity, Apple, Settings as SettingsIcon, Calendar, ArrowLeft, Droplets, UserCircle, HeartPulse, Sparkles, Search } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAppStore } from '../../data/store';
import { calculateDayStatus, getTodayStr } from '../../lib/dateUtils';
import { DEFAULT_PROFILE_AVATAR } from '../../lib/thumbnails';
import { CommandPalette } from './CommandPalette';

interface AppShellProps {
  children: ReactNode;
}

const navItems = [
  { path: 'command-center', label: 'Command Center', icon: LayoutDashboard },
  { path: 'today', label: 'Today', icon: CheckSquare },
  { path: 'workout', label: 'Workout', icon: Dumbbell },
  { path: 'running', label: 'Running', icon: Activity },
  { path: 'nutrition', label: 'Nutrition', icon: Apple },
  { path: 'water', label: 'Water', icon: Droplets },
  { path: 'body', label: 'Body', icon: UserCircle },
  { path: 'recovery', label: 'Recovery', icon: HeartPulse },
  { path: 'skincare', label: 'Skincare', icon: Sparkles },
  { path: 'calendar', label: 'Calendar', icon: Calendar },
];

export const AppShell = ({ children }: AppShellProps) => {
  const location = useLocation();
  const { profileId } = useParams<{ profileId: string }>();
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
  };

  const openSpotlight = () => {
    window.dispatchEvent(new CustomEvent('open-command-palette'));
  };

  const getFullPath = (path: string) => `/profile/${profileId}/${path}`;

  const { displayName, username, avatarUrl, tasks, taskCompletions } = useAppStore();
  const profileName = displayName || username || 'MUSAVEER';
  const profileAvatar = avatarUrl || DEFAULT_PROFILE_AVATAR;
  const todayStats = calculateDayStatus(getTodayStr(), tasks, taskCompletions);
  const todayPct = todayStats.totalCount > 0 ? Math.round((todayStats.completedCount / todayStats.totalCount) * 100) : 0;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      
      const key = e.key.toLowerCase();
      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        switch (key) {
          case 't': navigate(`/profile/${profileId}/today`); break;
          case 'w': navigate(`/profile/${profileId}/workout`); break;
          case 'r': navigate(`/profile/${profileId}/running`); break;
          case 'n': navigate(`/profile/${profileId}/nutrition`); break;
          case 'c': navigate(`/profile/${profileId}/calendar`); break;
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, profileId]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row text-textMain relative">
      {/* Living Ambient Aurora Layer */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full bg-amber-500/[0.12] blur-[130px] animate-float-slow" />
        <div className="absolute top-1/4 -right-32 w-[480px] h-[480px] rounded-full bg-sky-500/[0.12] blur-[130px] animate-float-slow-alt" />
        <div className="absolute -bottom-36 left-1/3 w-[560px] h-[560px] rounded-full bg-indigo-500/[0.14] blur-[140px] animate-float-slow" />
        <div className="ambient-noise absolute inset-0 opacity-[0.025] mix-blend-overlay" />
      </div>

      <CommandPalette />
      
      {/* Desktop Floating macOS Sidebar */}
      <aside className="hidden md:flex w-72 p-4 pr-0 flex-shrink-0">
        <div className="apple-glass rounded-3xl w-full flex flex-col h-[calc(100vh-2rem)] sticky top-4 overflow-hidden">
          <div className="p-5 pb-4 relative border-b border-white/[0.08]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-1.5 opacity-85">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400/90 shadow-inner" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/90 shadow-inner" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/90 shadow-inner" />
              </div>
              <button 
                onClick={handleGoHome}
                className="apple-pill flex items-center text-[11px] font-semibold text-slate-300 hover:text-white px-2.5 py-1 uppercase tracking-wider"
              >
                <ArrowLeft className="w-3 h-3 mr-1" /> Home
              </button>
            </div>

            <div className="flex items-center gap-3 mb-4">
              <img
                src={profileAvatar}
                alt={profileName}
                className="w-10 h-10 rounded-2xl object-cover border border-amber-300/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_6px_16px_rgba(0,0,0,0.35)] flex-shrink-0"
              />
              <div className="min-w-0">
                <h1 className="text-base font-extrabold tracking-tight text-white uppercase truncate">{profileName}'S</h1>
                <h2 className="text-[10px] font-bold tracking-[0.22em] text-amber-400 uppercase">PERSONAL TRACKER</h2>
              </div>
            </div>

            <button
              onClick={openSpotlight}
              className="w-full flex items-center justify-between px-3 py-2 rounded-2xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.1] text-xs text-slate-400 hover:text-white transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
            >
              <span className="flex items-center gap-2 font-medium">
                <Search className="w-3.5 h-3.5 text-slate-400" />
                Quick Jump...
              </span>
              <kbd className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white/[0.07] border border-white/[0.1] text-slate-300">⌘K</kbd>
            </button>
          </div>
          
          <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto custom-scrollbar">
            {navItems.map((item) => {
              const Icon = item.icon;
              const fullPath = getFullPath(item.path);
              const isActive = location.pathname === fullPath || (item.path === 'command-center' && location.pathname === `/profile/${profileId}`);
              
              return (
                <NavLink
                  key={item.path}
                  to={fullPath}
                  className={cn(
                    "flex items-center space-x-3 px-3.5 py-2.5 rounded-2xl transition-all duration-200 font-medium text-sm",
                    isActive 
                      ? "bg-white/[0.13] text-white border border-white/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_8px_20px_rgba(0,0,0,0.3)]" 
                      : "text-slate-400 hover:bg-white/[0.06] hover:text-white border border-transparent"
                  )}
                >
                  <Icon className={cn("w-[18px] h-[18px] transition-colors", isActive ? "text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.55)]" : "text-slate-400")} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <div className="mt-3 pt-3 border-t border-white/[0.08]">
              <NavLink
                to={`/profile/${profileId}/settings`}
                className={cn(
                  "flex items-center space-x-3 px-3.5 py-2.5 rounded-2xl transition-all duration-200 font-medium text-sm",
                  location.pathname === `/profile/${profileId}/settings`
                    ? "bg-white/[0.13] text-white border border-white/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_8px_20px_rgba(0,0,0,0.3)]" 
                    : "text-slate-400 hover:bg-white/[0.06] hover:text-white border border-transparent"
                )}
              >
                <SettingsIcon className={cn("w-[18px] h-[18px]", location.pathname === `/profile/${profileId}/settings` ? "text-amber-400" : "text-slate-400")} />
                <span>Settings</span>
              </NavLink>
            </div>
          </nav>

          {/* Sidebar Live Today Status Pill */}
          <div className="p-3 pt-2 border-t border-white/[0.08]">
            <div className="apple-glass-tile rounded-2xl p-3">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider mb-1.5">
                <span className="text-slate-400">Today's Focus</span>
                <span className="text-amber-400 tabular-nums">{todayStats.completedCount}/{todayStats.totalCount}</span>
              </div>
              <div className="h-1.5 w-full bg-white/[0.08] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500 transition-all duration-500"
                  style={{ width: `${todayPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 pb-28 md:pb-10 overflow-x-hidden min-h-screen relative">
        <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-white/[0.1] bg-[#0a0e1b]/65 backdrop-blur-2xl backdrop-saturate-150 sticky top-0 z-40">
           <div className="flex items-center gap-2.5">
             <img
               src={profileAvatar}
               alt={profileName}
               className="w-7 h-7 rounded-xl object-cover border border-amber-300/35 flex-shrink-0"
             />
             <h1 className="text-sm font-black tracking-wider text-white uppercase">{profileName}'S TRACKER</h1>
           </div>
           <div className="flex items-center gap-2">
             <button
               onClick={openSpotlight}
               className="apple-pill p-2 text-slate-300 hover:text-white"
               title="Quick Jump"
             >
               <Search className="w-3.5 h-3.5" />
             </button>
             <button 
               onClick={handleGoHome}
               className="apple-pill flex items-center text-[11px] font-bold text-slate-300 hover:text-white px-3 py-1.5 uppercase tracking-widest"
             >
               <ArrowLeft className="w-3 h-3 mr-1" /> Home
             </button>
           </div>
        </div>
        <div className="max-w-5xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>

      {/* Mobile Floating Apple Dock */}
      <nav className="md:hidden fixed bottom-3 left-3 right-3 rounded-3xl apple-glass-elevated z-50">
        <div className="flex items-center overflow-x-auto py-2.5 px-4 space-x-4 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const fullPath = getFullPath(item.path);
            const isActive = location.pathname === fullPath || (item.path === 'command-center' && location.pathname === `/profile/${profileId}`);
            
            return (
              <NavLink
                key={item.path}
                to={fullPath}
                className={cn(
                  "flex flex-col items-center flex-shrink-0 px-3 py-1.5 rounded-2xl transition-all",
                  isActive ? "bg-white/[0.13] text-amber-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]" : "text-slate-400 hover:text-white"
                )}
              >
                <Icon className="w-5 h-5 mb-1" />
                <span className="text-[10px] font-semibold tracking-tight">{item.label}</span>
              </NavLink>
            );
          })}
          
          <NavLink
            to={`/profile/${profileId}/settings`}
            className={cn(
              "flex flex-col items-center flex-shrink-0 px-3 py-1.5 rounded-2xl transition-all",
              location.pathname === `/profile/${profileId}/settings` ? "bg-white/[0.13] text-amber-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]" : "text-slate-400 hover:text-white"
            )}
          >
            <SettingsIcon className="w-5 h-5 mb-1" />
            <span className="text-[10px] font-semibold tracking-tight">Settings</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
};
