-- ==========================================
-- MASTER FIX: SEARCH USERS RPC (SECURITY DEFINER)
-- ==========================================
-- Since winter_arc_profiles has strict Row Level Security (RLS) that prevents
-- users from seeing other people's data, the public_profiles view was returning empty.
-- We must use a SECURITY DEFINER function to bypass RLS and return ONLY public fields.

create or replace function public.search_users(search_query text)
returns table (
    id text,
    username text,
    display_name text,
    avatar_url text,
    fitness_goal text,
    activity_level text,
    profile_visibility text,
    discoverable boolean
)
language plpgsql
security definer
as $$
begin
    return query
    select 
        w.id::text as id,
        (w.data->>'username')::text as username,
        (w.data->>'displayName')::text as display_name,
        (w.data->>'avatarUrl')::text as avatar_url,
        (w.data->>'fitnessGoal')::text as fitness_goal,
        (w.data->>'activityLevel')::text as activity_level,
        coalesce(sp.profile_visibility, 'PUBLIC') as profile_visibility,
        coalesce(sp.discoverable, true) as discoverable
    from 
        public.winter_arc_profiles w
    left join 
        public.social_privacy sp on w.id::text = sp.profile_id::text
    where 
        (w.data->>'username' ilike '%' || search_query || '%'
        or w.data->>'displayName' ilike '%' || search_query || '%')
        and w.id::text != auth.uid()::text
        and coalesce(sp.discoverable, true) = true
    limit 20;
end;
$$;
