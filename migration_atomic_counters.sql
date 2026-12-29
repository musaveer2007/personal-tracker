-- RPC to atomically increment usage for a specific entitlement tracking key
CREATE OR REPLACE FUNCTION increment_entitlement_usage(
  p_profile_id uuid,
  p_entitlement_code text,
  p_increment_by integer DEFAULT 1,
  p_quota integer DEFAULT NULL
) RETURNS jsonb AS $$
DECLARE
  v_usage_key text;
  v_current_count integer;
  v_new_count integer;
BEGIN
  -- Construct usage key like "AI_COACH_MESSAGE_2023-10-05" for daily/monthly tracking
  v_usage_key := p_entitlement_code;
  
  -- Select current usage with row lock
  SELECT COALESCE((usage_counts->>v_usage_key)::integer, 0)
  INTO v_current_count
  FROM public.entitlements
  WHERE profile_id = p_profile_id
  FOR UPDATE;

  IF NOT FOUND THEN
    -- If no entitlement record exists for some reason, create it
    INSERT INTO public.entitlements (profile_id, usage_counts)
    VALUES (p_profile_id, jsonb_build_object(v_usage_key, p_increment_by));
    
    v_new_count := p_increment_by;
  ELSE
    v_new_count := v_current_count + p_increment_by;
    
    -- Check quota if provided
    IF p_quota IS NOT NULL AND v_new_count > p_quota THEN
      RAISE EXCEPTION 'Quota exceeded for %', v_usage_key;
    END IF;

    -- Update the JSONB field atomically
    UPDATE public.entitlements
    SET usage_counts = jsonb_set(
          COALESCE(usage_counts, '{}'::jsonb), 
          array[v_usage_key], 
          to_jsonb(v_new_count)
        ),
        updated_at = now()
    WHERE profile_id = p_profile_id;
  END IF;

  RETURN jsonb_build_object(
    'success', true, 
    'new_count', v_new_count,
    'key', v_usage_key
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
