import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createCustomer, createTrialSubscription } from '@/lib/stripe';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user record
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    if (userError || !userData) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Create Stripe customer if not exists
    let customerId = userData.stripe_customer_id;
    if (!customerId) {
      customerId = await createCustomer(userData.email, userData.name);
      await supabase
        .from('users')
        .update({ stripe_customer_id: customerId })
        .eq('id', user.id);
    }

    // Create subscription with trial
    const { subscriptionId, clientSecret, trialEnd } = await createTrialSubscription(
      customerId,
      process.env.STRIPE_PRICE_ID!
    );

    // Update user with subscription info
    await supabase.from('users').update({
      stripe_subscription_id: subscriptionId,
      stripe_subscription_status: 'trialing',
      trial_ends_at: new Date(trialEnd * 1000).toISOString(),
    }).eq('id', user.id);

    return NextResponse.json({
      success: true,
      data: { subscriptionId, clientSecret },
    });
  } catch (error) {
    console.error('Create checkout error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create checkout' },
      { status: 500 }
    );
  }
}
