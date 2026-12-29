-- MASTER UPGRADE 12: Notifications & Engagement

-- 1. Notification Preferences
CREATE TABLE IF NOT EXISTS public.notification_preferences (
    profile_id uuid REFERENCES public.fitness_profiles(id) ON DELETE CASCADE PRIMARY KEY,
    fitness_reminders_push boolean DEFAULT true,
    fitness_reminders_email boolean DEFAULT false,
    fitness_reminders_inapp boolean DEFAULT true,
    
    social_push boolean DEFAULT true,
    social_email boolean DEFAULT false,
    social_inapp boolean DEFAULT true,
    
    achievements_push boolean DEFAULT true,
    achievements_email boolean DEFAULT false,
    achievements_inapp boolean DEFAULT true,
    
    ai_push boolean DEFAULT true,
    ai_email boolean DEFAULT false,
    ai_inapp boolean DEFAULT true,
    
    coaching_push boolean DEFAULT true,
    coaching_email boolean DEFAULT true,
    coaching_inapp boolean DEFAULT true,
    
    billing_push boolean DEFAULT true,
    billing_email boolean DEFAULT true,
    billing_inapp boolean DEFAULT true,
    
    quiet_hours_enabled boolean DEFAULT true,
    quiet_hours_start time DEFAULT '22:00:00',
    quiet_hours_end time DEFAULT '07:00:00',
    
    preferred_wake_time time DEFAULT '07:00:00',
    preferred_workout_time time DEFAULT '18:00:00',
    motivation_style text DEFAULT 'DIRECT', -- CALM, DIRECT, ENERGETIC, MINIMAL
    
    weekly_digest_enabled boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 2. Notification Devices (Push tokens)
CREATE TABLE IF NOT EXISTS public.notification_devices (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    profile_id uuid REFERENCES public.fitness_profiles(id) ON DELETE CASCADE,
    device_id text NOT NULL,
    platform text NOT NULL,
    push_token text,
    permission_status text DEFAULT 'GRANTED',
    last_seen_at timestamptz DEFAULT now(),
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(profile_id, device_id)
);

-- 3. Notifications (The actual delivered messages)
CREATE TABLE IF NOT EXISTS public.notifications (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    recipient_id uuid REFERENCES public.fitness_profiles(id) ON DELETE CASCADE,
    type text NOT NULL, -- FRIEND_REQUEST, ACHIEVEMENT_UNLOCKED, etc.
    title text NOT NULL,
    body text NOT NULL,
    priority text DEFAULT 'NORMAL', -- LOW, NORMAL, HIGH, CRITICAL
    source_type text, -- E.g. 'friend', 'achievement', 'coach'
    source_id text,   -- E.g. friend profile_id, achievement_id
    action_url text,  -- Deep link
    metadata jsonb DEFAULT '{}'::jsonb,
    
    scheduled_at timestamptz,
    delivered_at timestamptz,
    read_at timestamptz,
    expires_at timestamptz,
    
    created_at timestamptz DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_notifications_recipient_id ON public.notifications(recipient_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read_at ON public.notifications(read_at);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications(created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_scheduled_at ON public.notifications(scheduled_at);

-- 4. Notification Templates (Optional central template config)
CREATE TABLE IF NOT EXISTS public.notification_templates (
    type text PRIMARY KEY,
    title_template text NOT NULL,
    body_template text NOT NULL,
    default_priority text DEFAULT 'NORMAL',
    default_channels text[] DEFAULT ARRAY['INAPP'],
    enabled boolean DEFAULT true,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 5. RLS
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own preferences" ON public.notification_preferences
    FOR ALL USING (profile_id = (SELECT id FROM public.fitness_profiles WHERE owner_id = auth.uid()));

CREATE POLICY "Users can manage own devices" ON public.notification_devices
    FOR ALL USING (profile_id = (SELECT id FROM public.fitness_profiles WHERE owner_id = auth.uid()));

CREATE POLICY "Users can view own notifications" ON public.notifications
    FOR SELECT USING (recipient_id = (SELECT id FROM public.fitness_profiles WHERE owner_id = auth.uid()));

CREATE POLICY "Users can update own notifications" ON public.notifications
    FOR UPDATE USING (recipient_id = (SELECT id FROM public.fitness_profiles WHERE owner_id = auth.uid()));

CREATE POLICY "Users can delete own notifications" ON public.notifications
    FOR DELETE USING (recipient_id = (SELECT id FROM public.fitness_profiles WHERE owner_id = auth.uid()));

CREATE POLICY "Anyone can read templates" ON public.notification_templates
    FOR SELECT USING (true);
