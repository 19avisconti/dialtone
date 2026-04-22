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
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement
        options={{
          layout: 'tabs',
        }}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button type="submit" loading={loading} disabled={!stripe} className="w-full" size="lg">
        Start Free Trial
      </Button>
      <p className="text-center text-xs text-gray-400">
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
      <CardContent className="pt-6 pb-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Start your free trial</h1>
          <p className="text-gray-500 mt-1">
            7 days free, then $29/mo. Cancel anytime.
          </p>
        </div>

        <div className="mb-6 rounded-lg bg-blue-50 p-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="font-medium text-gray-900">Dialtone AI Receptionist</p>
              <p className="text-sm text-gray-500">Monthly plan</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-900">$29</p>
              <p className="text-sm text-gray-500">/month</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-600">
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
                  colorPrimary: '#2563eb',
                  borderRadius: '8px',
                },
              },
            }}
          >
            <PaymentForm clientSecret={clientSecret} />
          </Elements>
        ) : !error ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
