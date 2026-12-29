import { useEffect } from 'react';
import { Bell, X, CheckCircle, Clock, Zap, MessageSquare, AlertTriangle, Award } from 'lucide-react';
import { useNotifications } from '../../lib/notifications';
import { useAuthStore } from '../../lib/auth';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../lib/utils';
import type { NotificationType } from '../../lib/notifications';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationCenter = ({ isOpen, onClose }: NotificationCenterProps) => {
  const { user } = useAuthStore();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications(user?.id);
  const navigate = useNavigate();

  // Prevent background scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleNotificationClick = (id: string, actionUrl?: string) => {
    markAsRead(id);
    if (actionUrl) {
      onClose();
      // Wait for slide animation
      setTimeout(() => {
        navigate(`/profile/${user?.id}${actionUrl}`);
      }, 300);
    }
  };

  const getIconForType = (type: NotificationType) => {
    if (type.includes('ACHIEVEMENT') || type.includes('LEVEL') || type.includes('MILESTONE')) return <Award className="w-5 h-5 text-yellow-500" />;
    if (type.includes('AI')) return <Zap className="w-5 h-5 text-purple-400" />;
    if (type.includes('COACH') || type.includes('PROGRAM')) return <MessageSquare className="w-5 h-5 text-blue-400" />;
    if (type.includes('BILLING') || type.includes('TRIAL') || type.includes('PAYMENT')) return <AlertTriangle className="w-5 h-5 text-orange-500" />;
    if (type.includes('FRIEND')) return <CheckCircle className="w-5 h-5 text-success" />;
    return <Clock className="w-5 h-5 text-primary" />;
  };

  const today = new Date().toISOString().split('T')[0];
  const todayNotifs = notifications.filter(n => n.createdAt.startsWith(today));
  const earlierNotifs = notifications.filter(n => !n.createdAt.startsWith(today));

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" 
        onClick={onClose}
      />
      
      {/* Sidebar */}
      <div className="relative w-full max-w-md bg-surface border-l border-border h-full flex flex-col animate-slide-left shadow-2xl">
        <div className="p-4 border-b border-border flex justify-between items-center bg-surfaceHighlight/50">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-white" />
            <h2 className="text-lg font-black tracking-widest text-white uppercase">Notifications</h2>
            {unreadCount > 0 && (
              <span className="bg-primary text-black text-[10px] font-black px-2 py-0.5 rounded-full">
                {unreadCount} NEW
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            {unreadCount > 0 && (
              <button 
                onClick={markAllAsRead}
                className="text-xs font-bold text-textMuted hover:text-white uppercase tracking-widest transition-colors"
              >
                Mark all read
              </button>
            )}
            <button 
              onClick={onClose}
              className="p-2 hover:bg-surfaceHighlight rounded-full text-textMuted hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
          {notifications.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 rounded-full bg-surfaceHighlight flex items-center justify-center mx-auto mb-4">
                <Bell className="w-8 h-8 text-textMuted" />
              </div>
              <p className="text-white font-bold mb-1">You're all caught up</p>
              <p className="text-sm text-textMuted">No new notifications.</p>
            </div>
          ) : (
            <>
              {todayNotifs.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold tracking-widest text-textMuted uppercase mb-3">Today</h3>
                  <div className="space-y-2">
                    {todayNotifs.map(n => (
                      <div 
                        key={n.id}
                        onClick={() => handleNotificationClick(n.id, n.actionUrl)}
                        className={cn(
                          "p-4 rounded-xl border transition-colors cursor-pointer group",
                          !n.readAt ? "bg-primary/5 border-primary/30" : "bg-surfaceHighlight/30 border-border hover:border-textMuted"
                        )}
                      >
                        <div className="flex gap-4">
                          <div className={cn("mt-1", !n.readAt && "animate-pulse")}>
                            {getIconForType(n.type)}
                          </div>
                          <div className="flex-1">
                            <h4 className={cn("text-sm font-bold mb-1", !n.readAt ? "text-white" : "text-gray-300")}>{n.title}</h4>
                            <p className="text-sm text-textMuted leading-snug">{n.body}</p>
                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-2">
                              {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                          {!n.readAt && (
                            <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {earlierNotifs.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold tracking-widest text-textMuted uppercase mb-3">Earlier</h3>
                  <div className="space-y-2">
                    {earlierNotifs.map(n => (
                      <div 
                        key={n.id}
                        onClick={() => handleNotificationClick(n.id, n.actionUrl)}
                        className={cn(
                          "p-4 rounded-xl border transition-colors cursor-pointer",
                          !n.readAt ? "bg-primary/5 border-primary/30" : "bg-surfaceHighlight/30 border-border hover:border-textMuted"
                        )}
                      >
                        <div className="flex gap-4">
                          <div className="mt-1 opacity-70">
                            {getIconForType(n.type)}
                          </div>
                          <div className="flex-1">
                            <h4 className={cn("text-sm font-bold mb-1", !n.readAt ? "text-white" : "text-gray-400")}>{n.title}</h4>
                            <p className="text-sm text-gray-500 leading-snug">{n.body}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
