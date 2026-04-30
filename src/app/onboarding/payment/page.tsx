'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

function PaymentForm({ clientSecret }: { clientSecret: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    setError('');

    const { error: submitError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/onboarding/calendar`,
      },
      redirect: 'if_required',
    });

    if (submitError) {
      setError(submitError.message || 'Payment failed');
      setLoading(false);
      return;
    }

    router.push('/onboarding/calendar');
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <PaymentElement options={{ layout: 'tabs' }} />
      {error && <p className="text-sm text-[#dc2626]">{error}</p>}
      <Button type="submit" loading={loading} disabled={!stripe} full size="lg">
        Start free trial
      </Button>
      <p style={{ textAlign: 'center', fontSize: 12, color: '#64748d', fontWeight: 300 }}>
        Your card won&apos;t be charged until your 7-day trial ends. Cancel anytime.
      </p>
    </form>
  );
}

export default function PaymentPage() {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function createCheckout() {
      try {
        const res = await fetch('/api/stripe/create-checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });
        const data = await res.json();

        if (data.success && data.data.clientSecret) {
          setClientSecret(data.data.clientSecret);
        } else {
          setError(data.error || 'Failed to initialize payment');
        }
      } catch {
        setError('Failed to connect to payment service');
      }
    }
    createCheckout();
  }, []);

  return (
    <Card>
      <CardContent>
        <div className="text-center mb-6">
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 400, letterSpacing: '-0.26px', color: '#061b31', margin: '0 0 8px' }}>Start your free trial</h1>
          <p style={{ color: '#64748d', fontSize: 15, fontWeight: 300, margin: 0 }}>
            7 days free, then $29/mo. Cancel anytime.
          </p>
        </div>

        <div style={{ marginBottom: 24, borderRadius: 6, background: '#f6f9fc', border: '1px solid #e5edf5', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ fontWeight: 400, color: '#061b31', fontSize: 15, margin: 0 }}>Dialtone AI Receptionist</p>
            <p style={{ fontSize: 13, color: '#64748d', fontWeight: 300, margin: '2px 0 0' }}>Monthly plan</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: '#061b31', letterSpacing: '-0.5px', margin: 0, lineHeight: 1 }}>$29</p>
            <p style={{ fontSize: 13, color: '#64748d', fontWeight: 300, margin: '2px 0 0' }}>/month</p>
          </div>
        </div>

        {error && (
          <div style={{ marginBottom: 16, borderRadius: 6, background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.2)', padding: '12px 14px', fontSize: 14, color: '#dc2626' }}>
            {error}
          </div>
        )}

        {clientSecret ? (
          <Elements
            stripe={stripePromise}
            options={{
              clientSecret,
              appearance: {
                theme: 'stripe',
                variables: {
                  colorPrimary: '#533afd',
                  borderRadius: '4px',
                  fontFamily: 'Inter, sans-serif',
                },
              },
            }}
          >
            <PaymentForm clientSecret={clientSecret} />
          </Elements>
        ) : !error ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '32px 0' }}>
            <div style={{ width: 34, height: 34, border: '3px solid #533afd', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
