import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1"
import Stripe from 'https://esm.sh/stripe@11.1.0?target=deno'

// Initialize Stripe
const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') as string, {
  apiVersion: '2022-11-15',
  httpClient: Stripe.createFetchHttpClient(),
})

// Initialize Supabase admin client
const supabaseUrl = Deno.env.get('SUPABASE_URL') as string
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') as string
const supabase = createClient(supabaseUrl, supabaseServiceKey)

const endpointSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET') as string

serve(async (req) => {
  const signature = req.headers.get('stripe-signature')
  
  if (!signature) {
    return new Response('No signature', { status: 400 })
  }

  try {
    const body = await req.text()
    const event = stripe.webhooks.constructEvent(body, signature, endpointSecret)

    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string
        
        // Find user by stripe_customer_id
        const { data: profile } = await supabase
          .from('fitness_profiles')
          .select('id')
          .eq('stripe_customer_id', customerId)
          .single()
          
        if (profile) {
           const priceId = subscription.items.data[0].price.id;
           const planCode = priceId === Deno.env.get('STRIPE_PRO_PRICE_ID') ? 'PRO' : 'TRAINER';
           
           await supabase.from('subscriptions').upsert({
             profile_id: profile.id,
             stripe_customer_id: customerId,
             stripe_subscription_id: subscription.id,
             plan_code: planCode,
             status: subscription.status,
             current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
           });
        }
        break;
      }
      case 'customer.subscription.deleted': {
         const subscription = event.data.object as Stripe.Subscription
         const customerId = subscription.customer as string
         await supabase.from('subscriptions')
           .update({ status: 'canceled' })
           .eq('stripe_customer_id', customerId);
         break;
      }
    }

    return new Response(JSON.stringify({ received: true }), { status: 200 })
  } catch (err: any) {
    console.error(`Webhook Error: ${err.message}`)
    return new Response(`Webhook Error: ${err.message}`, { status: 400 })
  }
})
