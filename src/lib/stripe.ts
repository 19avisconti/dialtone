import Stripe from 'stripe';
import { TRIAL_DAYS } from './constants';

function getStripe(): Stripe {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: '2026-03-25.dahlia',
  });
}

export async function createCustomer(email: string, name: string): Promise<string> {
  const stripe = getStripe();
  const customer = await stripe.customers.create({
    email,
    name,
    metadata: { source: 'dialtone_onboarding' },
  });
  return customer.id;
}

export async function createTrialSubscription(
  customerId: string,
  priceId: string
): Promise<{ subscriptionId: string; clientSecret: string; trialEnd: number }> {
  const stripe = getStripe();
  const subscription = await stripe.subscriptions.create({
    customer: customerId,
    items: [{ price: priceId }],
    trial_period_days: TRIAL_DAYS,
    payment_behavior: 'default_incomplete',
    payment_settings: {
      save_default_payment_method: 'on_subscription',
    },
    expand: ['latest_invoice.payment_intent'],
  });

  // Extract client secret from the expanded invoice
  const invoice = subscription.latest_invoice as unknown as Record<string, unknown>;
  const paymentIntent = invoice?.payment_intent as Record<string, unknown> | null;
  const clientSecret = (paymentIntent?.client_secret as string) || '';

  return {
    subscriptionId: subscription.id,
    clientSecret,
    trialEnd: subscription.trial_end || 0,
  };
}

export async function cancelSubscription(subscriptionId: string): Promise<void> {
  const stripe = getStripe();
  await stripe.subscriptions.update(subscriptionId, {
    cancel_at_period_end: true,
  });
}

export async function constructWebhookEvent(
  body: string,
  signature: string
): Promise<Stripe.Event> {
  const stripe = getStripe();
  return stripe.webhooks.constructEvent(
    body,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET!
  );
}
