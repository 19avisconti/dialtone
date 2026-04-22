import { NextResponse } from 'next/server';
import { constructWebhookEvent } from '@/lib/stripe';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendSms } from '@/lib/twilio';
import type Stripe from 'stripe';

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = await constructWebhookEvent(body, signature);
  } catch (err) {
    console.error('Stripe webhook verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const supabase = createAdminClient();

  try {
    switch (event.type) {
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const { error } = await supabase
          .from('users')
          .update({
            stripe_subscription_status: subscription.status,
            trial_ends_at: subscription.trial_end
              ? new Date(subscription.trial_end * 1000).toISOString()
              : null,
          })
          .eq('stripe_customer_id', subscription.customer as string);

        if (error) console.error('Failed to update subscription status:', error);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const { error } = await supabase
          .from('users')
          .update({ stripe_subscription_status: 'canceled' })
          .eq('stripe_customer_id', subscription.customer as string);

        if (error) console.error('Failed to update canceled status:', error);
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;

        // Get user's phone number for SMS alert
        const { data: user } = await supabase
          .from('users')
          .select('phone, name')
          .eq('stripe_customer_id', customerId)
          .single();

        if (user?.phone) {
          await sendSms(
            user.phone,
            `Dialtone: Your payment failed. Please update your card to keep your AI receptionist active. Reply HELP for support.`
          ).catch((err) => console.error('Payment failure SMS failed:', err));
        }
        break;
      }

      case 'customer.subscription.trial_will_end': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        // Get user info + call count for trial ending SMS
        const { data: user } = await supabase
          .from('users')
          .select('phone, name')
          .eq('stripe_customer_id', customerId)
          .single();

        if (user?.phone) {
          // Count calls during trial
          const { data: businesses } = await supabase
            .from('businesses')
            .select('id')
            .eq('user_id', (await supabase.from('users').select('id').eq('stripe_customer_id', customerId).single()).data?.id || '');

          let callCount = 0;
          if (businesses && businesses.length > 0) {
            const { count } = await supabase
              .from('calls')
              .select('*', { count: 'exact', head: true })
              .eq('business_id', businesses[0].id)
              .eq('is_verification', false);
            callCount = count || 0;
          }

          await sendSms(
            user.phone,
            `Dialtone: Your free trial ends in 2 days. Your agent handled ${callCount} call${callCount !== 1 ? 's' : ''}. Your card will be charged $29/mo to continue.`
          ).catch((err) => console.error('Trial ending SMS failed:', err));
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Stripe webhook processing error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
