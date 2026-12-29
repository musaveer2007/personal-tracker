-- MASTER UPGRADE 11: SUBSCRIPTIONS & ENTITLEMENTS

CREATE TABLE IF NOT EXISTS public.plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  billing_type text NOT NULL, -- 'FREE', 'SUBSCRIPTION', 'ONE_TIME'
  price numeric,
  currency text,
  interval text, -- 'MONTH', 'YEAR'
  is_active boolean DEFAULT true,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.plan_entitlements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid REFERENCES public.plans(id) ON DELETE CASCADE,
  feature_code text NOT NULL,
  enabled boolean DEFAULT true,
  feature_limit integer,
  metadata jsonb DEFAULT '{}'::jsonb,
  UNIQUE(plan_id, feature_code)
);

CREATE TABLE IF NOT EXISTS public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL, -- user_id or gym_id
  owner_type text NOT NULL DEFAULT 'USER', -- 'USER', 'GYM'
  plan_id uuid REFERENCES public.plans(id),
  provider text, -- e.g., 'STRIPE', 'RAZORPAY'
  provider_customer_id text,
  provider_subscription_id text,
  status text NOT NULL DEFAULT 'INCOMPLETE', -- 'TRIALING', 'ACTIVE', 'PAST_DUE', 'CANCELED', 'EXPIRED', 'PAUSED'
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean DEFAULT false,
  trial_start timestamptz,
  trial_end timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own subscriptions" 
ON public.subscriptions FOR SELECT 
USING (auth.uid() = owner_id);

CREATE TABLE IF NOT EXISTS public.usage_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  feature_code text NOT NULL,
  period_start timestamptz NOT NULL,
  period_end timestamptz NOT NULL,
  usage_count integer DEFAULT 0,
  feature_limit integer,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(owner_id, feature_code, period_start)
);

-- Enable RLS
ALTER TABLE public.usage_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own usage" 
ON public.usage_records FOR SELECT 
USING (auth.uid() = owner_id);

CREATE TABLE IF NOT EXISTS public.entitlement_grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  feature_code text NOT NULL,
  source text NOT NULL, -- 'PROMO', 'TRIAL', 'COMP', 'PARTNER'
  start_at timestamptz DEFAULT now(),
  end_at timestamptz,
  reason text,
  granted_by uuid,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.entitlement_grants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own grants" 
ON public.entitlement_grants FOR SELECT 
USING (auth.uid() = owner_id);


-- Insert Base Plans
INSERT INTO public.plans (code, name, description, billing_type, price, currency, interval, is_active)
VALUES
  ('FREE', 'Free', 'Core fitness tracking', 'FREE', 0, 'USD', 'MONTH', true),
  ('PRO', 'Pro', 'Complete personal fitness intelligence', 'SUBSCRIPTION', 9.99, 'USD', 'MONTH', true),
  ('TRAINER_PRO', 'Trainer Pro', 'Professional client management', 'SUBSCRIPTION', 29.99, 'USD', 'MONTH', true),
  ('GYM_STARTER', 'Gym Starter', 'Basic gym management', 'SUBSCRIPTION', 99.99, 'USD', 'MONTH', true),
  ('GYM_PRO', 'Gym Pro', 'Advanced gym management', 'SUBSCRIPTION', 299.99, 'USD', 'MONTH', true)
ON CONFLICT (code) DO NOTHING;

-- Note: In a real environment, you'd insert the plan_entitlements here as well.
