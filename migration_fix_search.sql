-- FIX: Update public_profiles view to handle text vs uuid join
-- The previous view joined winter_arc_profiles (id: text) with social_privacy (profile_id: uuid)
-- This causes a type mismatch error when queried: "operator does not exist: text = uuid"

create or replace view public.public_profiles as
select 
    w.id,
    w.data->>'username' as username,
    w.data->>'displayName' as display_name,
    w.data->>'avatarUrl' as avatar_url,
    w.data->>'fitnessGoal' as fitness_goal,
    w.data->>'activityLevel' as activity_level,
    coalesce(sp.profile_visibility, 'PUBLIC') as profile_visibility,
    coalesce(sp.discoverable, true) as discoverable
from 
    public.winter_arc_profiles w
left join 
    public.social_privacy sp on w.id::text = sp.profile_id::text;
