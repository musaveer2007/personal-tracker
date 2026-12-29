-- Drop the existing one to be safe
DROP FUNCTION IF EXISTS get_leaderboard(text, text, text);
DROP FUNCTION IF EXISTS get_leaderboard(text, date, date);

-- Recreate with proper casting
CREATE OR REPLACE FUNCTION get_leaderboard(
  p_scope text, -- 'GLOBAL' or 'FRIENDS'
  p_start_date date DEFAULT NULL,
  p_end_date date DEFAULT NULL
)
RETURNS TABLE (
  profile_id uuid,
  score bigint,
  rank bigint,
  league text,
  username text,
  display_name text,
  avatar_url text
) AS $$
DECLARE
  v_user_id uuid;
BEGIN
  v_user_id := auth.uid();

  RETURN QUERY
  WITH user_scores AS (
    SELECT 
      g.profile_id,
      SUM(g.points) as total_points
    FROM public.grit_history g
    WHERE 
      (p_start_date IS NULL OR g.created_at::date >= p_start_date)
      AND (p_end_date IS NULL OR g.created_at::date <= p_end_date)
    GROUP BY g.profile_id
  ),
  ranked_users AS (
    SELECT 
      us.profile_id,
      us.total_points as score,
      RANK() OVER (ORDER BY us.total_points DESC) as rank,
      -- Simple league calculation for demo
      CASE 
        WHEN us.total_points > 5000 THEN 'Diamond'
        WHEN us.total_points > 2500 THEN 'Platinum'
        WHEN us.total_points > 1000 THEN 'Gold'
        WHEN us.total_points > 500 THEN 'Silver'
        ELSE 'Bronze'
      END as league
    FROM user_scores us
    WHERE 
      -- Filter for friends if requested
      p_scope = 'GLOBAL' 
      OR (
        p_scope = 'FRIENDS' AND (
          us.profile_id IN (
            SELECT profile_b_id FROM public.friendships WHERE profile_a_id = v_user_id
            UNION
            SELECT profile_a_id FROM public.friendships WHERE profile_b_id = v_user_id
          )
          OR us.profile_id = v_user_id -- Include self in friends leaderboard
        )
      )
  )
  SELECT 
    r.profile_id,
    r.score,
    r.rank,
    r.league,
    p.username,
    p.display_name,
    p.avatar_url
  FROM ranked_users r
  JOIN public.public_profiles p ON p.id = r.profile_id
  ORDER BY r.rank ASC
  LIMIT 100;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
