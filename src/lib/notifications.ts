import { v4 as uuidv4 } from 'uuid';
import { getIsoTimestamp } from './dateUtils';
import type { ActivityEvent } from './events';
import { useState, useEffect, useCallback } from 'react';

export type NotificationType = 
  // Social
  | 'FRIEND_REQUEST' | 'FRIEND_ACCEPTED' | 'FRIEND_ACHIEVEMENT' | 'FRIEND_LEVEL_UP' | 'FRIEND_CHALLENGE_INVITE'
  // Progress
  | 'PERSONAL_BEST' | 'ACHIEVEMENT_UNLOCKED' | 'LEVEL_UP' | 'STREAK_MILESTONE' | 'CHALLENGE_COMPLETED'
  // Challenges
  | 'CHALLENGE_INVITE' | 'CHALLENGE_STARTED' | 'CHALLENGE_ENDING' | 'CHALLENGE_RESULT'
  // Fitness reminders
  | 'WORKOUT_REMINDER' | 'RUN_REMINDER' | 'WATER_REMINDER' | 'SLEEP_REMINDER' | 'CHECK_IN_REMINDER'
  // AI
  | 'AI_DAILY_BRIEFING' | 'AI_WEEKLY_REVIEW' | 'AI_INSIGHT'
  // Professional
  | 'COACH_MESSAGE' | 'PROGRAM_ASSIGNED' | 'CHECKIN_REQUEST' | 'PROGRAM_UPDATED' | 'GYM_NOTIFICATION'
  // Billing
  | 'TRIAL_ENDING' | 'SUBSCRIPTION_RENEWED' | 'PAYMENT_ISSUE' | 'PLAN_CHANGED';

export type NotificationPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL';

export interface AppNotification {
  id: string;
  recipientId: string;
  type: NotificationType;
  title: string;
  body: string;
  priority: NotificationPriority;
  sourceType?: string;
  sourceId?: string;
  actionUrl?: string;
  metadata?: Record<string, any>;
  scheduledAt?: string;
  deliveredAt?: string;
  readAt?: string;
  expiresAt?: string;
  createdAt: string;
}

export interface NotificationPreferences {
  fitnessReminders: { push: boolean, email: boolean, inapp: boolean };
  social: { push: boolean, email: boolean, inapp: boolean };
  achievements: { push: boolean, email: boolean, inapp: boolean };
  ai: { push: boolean, email: boolean, inapp: boolean };
  coaching: { push: boolean, email: boolean, inapp: boolean };
  billing: { push: boolean, email: boolean, inapp: boolean };
  quietHours: { enabled: boolean, start: string, end: string };
  personalization: {
    wakeTime: string;
    workoutTime: string;
    motivationStyle: 'CALM' | 'DIRECT' | 'ENERGETIC' | 'MINIMAL';
    weeklyDigestEnabled: boolean;
  };
}

const defaultPreferences: NotificationPreferences = {
  fitnessReminders: { push: true, email: false, inapp: true },
  social: { push: true, email: false, inapp: true },
  achievements: { push: true, email: false, inapp: true },
  ai: { push: true, email: false, inapp: true },
  coaching: { push: true, email: true, inapp: true },
  billing: { push: true, email: true, inapp: true },
  quietHours: { enabled: true, start: '22:00', end: '07:00' },
  personalization: {
    wakeTime: '07:00',
    workoutTime: '18:00',
    motivationStyle: 'DIRECT',
    weeklyDigestEnabled: true
  }
};

class NotificationServiceClass {
  private notifications: AppNotification[] = [];
  private preferences: Record<string, NotificationPreferences> = {};

  getPreferences(userId: string): NotificationPreferences {
    return this.preferences[userId] || defaultPreferences;
  }

  updatePreferences(userId: string, prefs: Partial<NotificationPreferences>) {
    this.preferences[userId] = { ...this.getPreferences(userId), ...prefs };
  }

  async createNotification(notification: Omit<AppNotification, 'id' | 'createdAt'>): Promise<AppNotification | null> {
    const prefs = this.getPreferences(notification.recipientId);
    
    // Check if we should suppress based on category settings for in-app
    // (In a real app, this would also check push/email preferences before dispatching)
    const category = this.getCategoryForType(notification.type);
    if (category && !(prefs as any)[category]?.inapp && notification.priority !== 'CRITICAL') {
      console.log(`[NotificationService] Suppressed ${notification.type} due to preferences.`);
      return null;
    }

    // Check quiet hours
    if (this.isQuietHours(prefs) && notification.priority !== 'CRITICAL') {
      // Delay it until morning (mocked by scheduling it 8 hours later or at wake time)
      notification.scheduledAt = getIsoTimestamp(Date.now() + 8 * 3600000); 
    }

    const newNotif: AppNotification = {
      ...notification,
      id: uuidv4(),
      createdAt: getIsoTimestamp(),
      deliveredAt: notification.scheduledAt ? undefined : getIsoTimestamp()
    };

    // Deduplication
    const isDuplicate = this.notifications.some(n => 
      n.type === newNotif.type && 
      n.sourceId === newNotif.sourceId && 
      n.recipientId === newNotif.recipientId &&
      !n.readAt
    );

    if (isDuplicate) {
      console.log(`[NotificationService] Suppressed duplicate ${newNotif.type}.`);
      return null;
    }

    this.notifications.unshift(newNotif);
    
    // Dispatch event to update UI badge immediately
    window.dispatchEvent(new CustomEvent('notification-received', { detail: newNotif }));
    
    return newNotif;
  }

  getNotifications(userId: string): AppNotification[] {
    return this.notifications.filter(n => n.recipientId === userId && (!n.scheduledAt || n.scheduledAt <= getIsoTimestamp()));
  }

  getUnreadCount(userId: string): number {
    return this.getNotifications(userId).filter(n => !n.readAt).length;
  }

  markAsRead(notificationId: string) {
    const n = this.notifications.find(n => n.id === notificationId);
    if (n && !n.readAt) {
      n.readAt = getIsoTimestamp();
      window.dispatchEvent(new CustomEvent('notification-read', { detail: { id: notificationId } }));
    }
  }

  markAllAsRead(userId: string) {
    this.getNotifications(userId).forEach(n => n.readAt = getIsoTimestamp());
    window.dispatchEvent(new CustomEvent('notifications-cleared'));
  }

  private getCategoryForType(type: NotificationType): string | null {
    if (type.startsWith('FRIEND') || type.startsWith('CHALLENGE')) return 'social';
    if (['PERSONAL_BEST', 'ACHIEVEMENT_UNLOCKED', 'LEVEL_UP', 'STREAK_MILESTONE'].includes(type)) return 'achievements';
    if (type.includes('REMINDER')) return 'fitnessReminders';
    if (type.startsWith('AI_')) return 'ai';
    if (['COACH_MESSAGE', 'PROGRAM_ASSIGNED', 'CHECKIN_REQUEST', 'PROGRAM_UPDATED', 'GYM_NOTIFICATION'].includes(type)) return 'coaching';
    if (['TRIAL_ENDING', 'SUBSCRIPTION_RENEWED', 'PAYMENT_ISSUE', 'PLAN_CHANGED'].includes(type)) return 'billing';
    return null;
  }

  private isQuietHours(prefs: NotificationPreferences): boolean {
    if (!prefs.quietHours.enabled) return false;
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    
    const [startH, startM] = prefs.quietHours.start.split(':').map(Number);
    const [endH, endM] = prefs.quietHours.end.split(':').map(Number);
    const startMins = startH * 60 + startM;
    const endMins = endH * 60 + endM;

    if (startMins > endMins) {
      // Crosses midnight (e.g., 22:00 to 07:00)
      return currentMinutes >= startMins || currentMinutes <= endMins;
    } else {
      // Same day (e.g., 14:00 to 16:00)
      return currentMinutes >= startMins && currentMinutes <= endMins;
    }
  }
}

export const NotificationService = new NotificationServiceClass();

/**
 * ENGAGEMENT ENGINE
 * Central authority for evaluating events and deciding if/when to engage the user.
 */
class EngagementEngineClass {
  
  async processEvent(event: ActivityEvent) {
    // 1. Process specific events
    switch (event.eventType) {
      case 'STREAK_7_DAYS':
      case 'STREAK_30_DAYS':
      case 'STREAK_100_DAYS':
        await NotificationService.createNotification({
          recipientId: event.profileId,
          type: 'STREAK_MILESTONE',
          priority: 'NORMAL',
          title: '🏆 Streak Milestone Unlocked!',
          body: `You've hit a ${event.eventType.split('_')[1]}-day streak. Incredible consistency.`,
          actionUrl: '/achievements'
        });
        break;

      case 'DAY_COMPLETE':
        // Perhaps schedule a morning briefing for tomorrow
        break;

      case 'WORKOUT_COMPLETED':
        // Check for personal best
        if (event.metadata?.isPersonalBest) {
          await NotificationService.createNotification({
            recipientId: event.profileId,
            type: 'PERSONAL_BEST',
            priority: 'NORMAL',
            title: '⚡ New Personal Best',
            body: `You hit a new PR in your workout today!`,
            actionUrl: '/progress'
          });
        }
        break;
        
      case 'CHALLENGE_COMPLETED':
         await NotificationService.createNotification({
            recipientId: event.profileId,
            type: 'CHALLENGE_RESULT',
            priority: 'NORMAL',
            title: 'Challenge Finished',
            body: 'A challenge you participated in has ended. See your final rank.',
            actionUrl: `/challenges/${event.sourceId}`
         });
         break;
    }
  }

  async triggerFriendRequest(senderName: string, recipientId: string) {
    await NotificationService.createNotification({
      recipientId,
      type: 'FRIEND_REQUEST',
      priority: 'NORMAL',
      title: 'New Friend Request',
      body: `${senderName} wants to connect with you.`,
      actionUrl: '/friends'
    });
  }

  async triggerAchievement(profileId: string, achievementName: string) {
    await NotificationService.createNotification({
      recipientId: profileId,
      type: 'ACHIEVEMENT_UNLOCKED',
      priority: 'NORMAL',
      title: '🏆 Achievement Unlocked',
      body: `You earned the ${achievementName} badge.`,
      actionUrl: '/achievements'
    });
  }

  async triggerLevelUp(profileId: string, newLevel: number) {
    await NotificationService.createNotification({
      recipientId: profileId,
      type: 'LEVEL_UP',
      priority: 'NORMAL',
      title: '⬆️ Level Up!',
      body: `You've reached Level ${newLevel}. Keep climbing!`,
      actionUrl: '/command-center'
    });
  }

  // Called periodically or on app launch
  evaluateDailyBriefing(userId: string) {
    // Check if we already sent a briefing today
    NotificationService.createNotification({
      recipientId: userId,
      type: 'AI_DAILY_BRIEFING',
      priority: 'NORMAL',
      title: 'ARC Daily Briefing',
      body: 'Your personalized plan for today is ready. Let’s get after it.',
      actionUrl: '/today'
    });
  }

  evaluateReminders(userId: string, tasksPending: number) {
    if (tasksPending > 0) {
       NotificationService.createNotification({
         recipientId: userId,
         type: 'WORKOUT_REMINDER',
         priority: 'LOW',
         title: 'Workout Scheduled',
         body: 'Your planned workout is still waiting for you today.',
         actionUrl: '/workout'
       });
    }
  }
}

export const EngagementEngine = new EngagementEngineClass();

// React Hook
export function useNotifications(userId: string | undefined) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!userId) return;
    
    const update = () => {
      setNotifications(NotificationService.getNotifications(userId));
      setUnreadCount(NotificationService.getUnreadCount(userId));
    };

    update();

    window.addEventListener('notification-received', update);
    window.addEventListener('notification-read', update);
    window.addEventListener('notifications-cleared', update);

    return () => {
      window.removeEventListener('notification-received', update);
      window.removeEventListener('notification-read', update);
      window.removeEventListener('notifications-cleared', update);
    };
  }, [userId]);

  const markAllAsReadCb = useCallback(() => {
    if (userId) NotificationService.markAllAsRead(userId);
  }, [userId]);

  return {
    notifications,
    unreadCount,
    markAsRead: NotificationService.markAsRead.bind(NotificationService),
    markAllAsRead: markAllAsReadCb
  };
}
