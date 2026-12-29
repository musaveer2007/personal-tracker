import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Search, LayoutDashboard, CheckSquare, Dumbbell, Activity, Apple, Droplets, UserCircle, HeartPulse, Sparkles, Calendar, Settings as SettingsIcon } from 'lucide-react';

export const CommandPalette = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { profileId } = useParams<{ profileId: string }>();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handleCustomOpen = () => setIsOpen(true);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('open-command-palette', handleCustomOpen);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('open-command-palette', handleCustomOpen);
    };
  }, []);

  if (!isOpen) return null;

  const handleSelect = (action: () => void) => {
    action();
    setIsOpen(false);
    setQuery('');
  };

  const commands = [
    { name: 'Go to Command Center', icon: LayoutDashboard, action: () => navigate(`/profile/${profileId}/command-center`) },
    { name: 'Go to Today', icon: CheckSquare, action: () => navigate(`/profile/${profileId}/today`) },
    { name: 'Start Workout', icon: Dumbbell, action: () => navigate(`/profile/${profileId}/workout`) },
    { name: 'Log Run', icon: Activity, action: () => navigate(`/profile/${profileId}/running`) },
    { name: 'Add Food', icon: Apple, action: () => navigate(`/profile/${profileId}/nutrition`) },
    { name: 'Track Water', icon: Droplets, action: () => navigate(`/profile/${profileId}/water`) },
    { name: 'Body Measurements', icon: UserCircle, action: () => navigate(`/profile/${profileId}/body`) },
    { name: 'Log Recovery', icon: HeartPulse, action: () => navigate(`/profile/${profileId}/recovery`) },
    { name: 'Skincare Routine', icon: Sparkles, action: () => navigate(`/profile/${profileId}/skincare`) },
    { name: 'Open Calendar', icon: Calendar, action: () => navigate(`/profile/${profileId}/calendar`) },
    { name: 'Open Settings', icon: SettingsIcon, action: () => navigate(`/profile/${profileId}/settings`) },
    { name: 'Go to Home', icon: Search, action: () => navigate('/') },
  ];

  const filteredCommands = commands.filter(cmd => cmd.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[18vh] bg-black/55 backdrop-blur-md p-4 animate-fade-in">
      <div 
        className="fixed inset-0" 
        onClick={() => setIsOpen(false)}
      />
      <div className="relative apple-glass-elevated w-full max-w-xl rounded-3xl overflow-hidden animate-slide-up" onClick={e => e.stopPropagation()}>
        <div className="flex items-center px-5 py-4 border-b border-white/[0.1]">
          <Search className="w-5 h-5 text-slate-400 mr-3" />
          <input
            type="text"
            className="flex-1 bg-transparent border-none outline-none text-white placeholder-slate-400 text-base font-medium"
            placeholder="Spotlight Search — jump anywhere..."
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <kbd className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-300 bg-white/[0.08] border border-white/[0.12] rounded-lg">
            ESC
          </kbd>
        </div>
        
        <div className="max-h-80 overflow-y-auto p-2.5 custom-scrollbar">
          {filteredCommands.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-sm font-medium">No results found.</div>
          ) : (
            filteredCommands.map((cmd, i) => {
              const Icon = cmd.icon;
              return (
                <button
                  key={i}
                  onClick={() => handleSelect(cmd.action)}
                  className="w-full flex items-center px-4 py-3 text-left rounded-2xl hover:bg-white/[0.09] border border-transparent hover:border-white/[0.1] transition-all group"
                >
                  <Icon className="w-5 h-5 text-slate-400 group-hover:text-amber-400 mr-3 transition-colors" />
                  <span className="text-white font-medium text-sm">{cmd.name}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
