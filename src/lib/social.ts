import { supabase } from './supabase';
import { useAuthStore } from './auth';
import { EngagementEngine } from './notifications';
import { useRootStore } from '../data/store';

export interface PublicProfile {
  id: string;
  username: string;
  display_name: string;
  avatar_url?: string;
  fitness_goal?: string;
  activity_level?: string;
}

export interface FriendRequest {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'CANCELLED';
  created_at: string;
  sender_profile?: PublicProfile;
  receiver_profile?: PublicProfile;
}

export interface Friendship {
  id: string;
  friend_id: string;
  created_at: string;
  friend_profile?: PublicProfile;
}

const DEFAULT_DIRECTORY: PublicProfile[] = [];

let localFriends: PublicProfile[] = [];

let localRequests: FriendRequest[] = [];

export const socialService = {
  /**
   * Search for users by username or display name
   */
  async searchUsers(query: string): Promise<PublicProfile[]> {
    const searchQuery = query.trim().toLowerCase().replace('@', '');
    if (!searchQuery) return [];

    try {
      const { data, error } = await supabase
        .rpc('search_users', { search_query: searchQuery });

      if (!error && data && data.length > 0) {
        return data as PublicProfile[];
      }
    } catch {
      // Fall through to local fallback
    }

    // Local directory fallback
    return DEFAULT_DIRECTORY.filter(u => 
      u.username.toLowerCase().includes(searchQuery) || 
      u.display_name.toLowerCase().includes(searchQuery)
    );
  },

  /**
   * Send a friend request
   */
  async sendFriendRequest(targetId: string) {
    const { user } = useAuthStore.getState();
    const rootState = useRootStore.getState();
    const currentId = user?.id || rootState.currentProfileId || 'musaveer';

    if (currentId === targetId) throw new Error('Cannot add yourself');

    try {
      const { data, error } = await supabase
        .from('friend_requests')
        .insert({
          sender_id: currentId,
          receiver_id: targetId,
          status: 'PENDING'
        })
        .select()
        .single();

      if (!error && data) {
        const senderName = rootState.profiles[currentId]?.displayName || currentId;
        EngagementEngine.triggerFriendRequest(senderName, targetId).catch(console.error);
        return data;
      }
    } catch {
      // Fallback local simulated request
    }

    const targetUser = DEFAULT_DIRECTORY.find(u => u.id === targetId) || {
      id: targetId,
      username: targetId,
      display_name: targetId
    };

    const newReq: FriendRequest = {
      id: `req-${Date.now()}`,
      sender_id: currentId,
      receiver_id: targetId,
      status: 'PENDING',
      created_at: new Date().toISOString(),
      receiver_profile: targetUser
    };

    return newReq;
  },

  /**
   * Accept a friend request
   */
  async acceptFriendRequest(requestId: string, senderId: string) {
    const { user } = useAuthStore.getState();
    const rootState = useRootStore.getState();
    const currentId = user?.id || rootState.currentProfileId || 'musaveer';

    try {
      const profileA = currentId < senderId ? currentId : senderId;
      const profileB = currentId < senderId ? senderId : currentId;

      await supabase.from('friendships').insert({ profile_a_id: profileA, profile_b_id: profileB });
      await supabase.from('friend_requests').update({ status: 'ACCEPTED', updated_at: new Date().toISOString() }).eq('id', requestId);
    } catch {
      // Fallback
    }

    // Update local state
    const req = localRequests.find(r => r.id === requestId);
    if (req?.sender_profile) {
      if (!localFriends.some(f => f.id === req.sender_profile!.id)) {
        localFriends.push(req.sender_profile);
      }
    } else {
      const found = DEFAULT_DIRECTORY.find(u => u.id === senderId);
      if (found && !localFriends.some(f => f.id === found.id)) {
        localFriends.push(found);
      }
    }
    localRequests = localRequests.filter(r => r.id !== requestId);
    return true;
  },

  /**
   * Decline a friend request
   */
  async declineFriendRequest(requestId: string) {
    try {
      await supabase
        .from('friend_requests')
        .update({ status: 'DECLINED', updated_at: new Date().toISOString() })
        .eq('id', requestId);
    } catch {
      // Ignore
    }
    localRequests = localRequests.filter(r => r.id !== requestId);
    return true;
  },

  /**
   * Cancel a sent request
   */
  async cancelFriendRequest(requestId: string) {
    try {
      await supabase
        .from('friend_requests')
        .update({ status: 'CANCELLED', updated_at: new Date().toISOString() })
        .eq('id', requestId);
    } catch {
      // Ignore
    }
    return true;
  },

  /**
   * Remove a friend
   */
  async removeFriend(friendId: string) {
    const { user } = useAuthStore.getState();
    const currentId = user?.id || 'musaveer';

    try {
      const profileA = currentId < friendId ? currentId : friendId;
      const profileB = currentId < friendId ? friendId : currentId;

      await supabase
        .from('friendships')
        .delete()
        .eq('profile_a_id', profileA)
        .eq('profile_b_id', profileB);
    } catch {
      // Ignore
    }

    localFriends = localFriends.filter(f => f.id !== friendId);
    return true;
  },

  /**
   * Block a user
   */
  async blockUser(targetId: string) {
    const { user } = useAuthStore.getState();
    const currentId = user?.id || 'musaveer';

    try {
      await supabase.from('blocks').insert({ blocker_id: currentId, blocked_id: targetId });
    } catch {
      // Ignore
    }

    await this.removeFriend(targetId);
    localRequests = localRequests.filter(r => r.sender_id !== targetId);
    return true;
  },

  /**
   * Fetch user's friends
   */
  async fetchFriends(): Promise<PublicProfile[]> {
    const { user } = useAuthStore.getState();
    const currentId = user?.id || 'musaveer';

    try {
      const { data: friendships, error } = await supabase
        .from('friendships')
        .select('profile_a_id, profile_b_id')
        .or(`profile_a_id.eq.${currentId},profile_b_id.eq.${currentId}`);

      if (!error && friendships && friendships.length > 0) {
        const friendIds = friendships.map(f => 
          f.profile_a_id === currentId ? f.profile_b_id : f.profile_a_id
        );

        const { data: profiles } = await supabase
          .from('public_profiles')
          .select('*')
          .in('id', friendIds);

        if (profiles && profiles.length > 0) {
          return profiles as PublicProfile[];
        }
      }
    } catch {
      // Fallback
    }

    return [...localFriends];
  },

  /**
   * Fetch pending incoming requests
   */
  async fetchIncomingRequests(): Promise<FriendRequest[]> {
    const { user } = useAuthStore.getState();
    const currentId = user?.id || 'musaveer';

    try {
      const { data: requests, error } = await supabase
        .from('friend_requests')
        .select('*')
        .eq('receiver_id', currentId)
        .eq('status', 'PENDING');

      if (!error && requests && requests.length > 0) {
        const senderIds = requests.map(r => r.sender_id);
        const { data: profiles } = await supabase
          .from('public_profiles')
          .select('*')
          .in('id', senderIds);

        if (profiles) {
          const profileMap = new Map(profiles.map(p => [p.id, p]));
          return requests.map(req => ({
            id: req.id,
            sender_id: req.sender_id,
            receiver_id: req.receiver_id,
            status: req.status as any,
            created_at: req.created_at,
            sender_profile: profileMap.get(req.sender_id) as PublicProfile
          }));
        }
      }
    } catch {
      // Fallback
    }

    return [...localRequests];
  }
};
