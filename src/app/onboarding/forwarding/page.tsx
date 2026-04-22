'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { CARRIER_FORWARDING_CODES } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function ForwardingPage() {
  const router = useRouter();
  const supabase = createClient();
  const [agentNumber, setAgentNumber] = useState('');
  const [carrier, setCarrier] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'waiting' | 'confirmed' | 'failed' | 'retry_failed'>('idle');
  const [attempts, setAttempts] = useState(0);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    async function fetchBusiness() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('businesses')
        .select('agent_number, carrier, forwarding_confirmed')
        .eq('user_id', user.id)
        .single();

      if (data) {
        setAgentNumber(data.agent_number || '');
        setCarrier(data.carrier);
        if (data.forwarding_confirmed) {
          setStatus('confirmed');
        }
      }
    }
    fetchBusiness();

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [supabase]);

  const startPolling = useCallback(() => {
    setStatus('waiting');

    // Poll every 3 seconds
    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch('/api/verify-forwarding');
        const data = await res.json();
        if (data.confirmed) {
          if (pollRef.current) clearInterval(pollRef.current);
          if (timeoutRef.current) clearTimeout(timeoutRef.current);
          setStatus('confirmed');
        }
      } catch {
        // Continue polling on error
      }
    }, 3000);

    // 60 second timeout
    timeoutRef.current = setTimeout(() => {
      if (pollRef.current) clearInterval(pollRef.current);
      setAttempts((prev) => {
        const newAttempts = prev + 1;
        setStatus(newAttempts >= 2 ? 'retry_failed' : 'failed');
        return newAttempts;
      });
    }, 60000);
  }, []);

  const getForwardingUri = () => {
    if (!carrier || !agentNumber) return null;
    const info = CARRIER_FORWARDING_CODES[carrier];
    if (!info?.code) return null;
    const cleanNumber = agentNumber.replace(/\D/g, '');
    return `tel:${info.code}${cleanNumber}`;
  };

  const carrierInfo = carrier ? CARRIER_FORWARDING_CODES[carrier] : null;
  const forwardingUri = getForwardingUri();
  const formattedNumber = agentNumber
    ? agentNumber.replace(/(\+1)(\d{3})(\d{3})(\d{4})/, '($2) $3-$4')
    : '';

  return (
    <Card>
      <CardContent className="pt-6 pb-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Activate call forwarding</h1>
          <p className="text-gray-500 mt-1">
            Send missed calls to your AI receptionist
          </p>
        </div>

        {status === 'confirmed' ? (
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100">
              <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-gray-700 font-medium">Call forwarding is active!</p>
            <p className="text-sm text-gray-500">
              Missed calls will now go to your AI receptionist at {formattedNumber}
            </p>
            <Button onClick={() => router.push('/onboarding/test')} className="w-full" size="lg">
              Continue to Live Test
            </Button>
          </div>
        ) : status === 'retry_failed' ? (
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-yellow-100">
              <svg className="w-8 h-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <p className="text-gray-700 font-medium">Having trouble?</p>
            <p className="text-sm text-gray-500">
              We couldn&apos;t confirm call forwarding. Text us at <strong>(555) 123-4567</strong> and we&apos;ll help you set it up.
            </p>
            <Button variant="outline" onClick={() => router.push('/onboarding/test')} className="w-full">
              Skip for now
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Agent number display */}
            <div className="rounded-lg bg-gray-50 p-4 text-center">
              <p className="text-sm text-gray-500 mb-1">Your agent&apos;s phone number</p>
              <p className="text-2xl font-mono font-bold text-gray-900">{formattedNumber}</p>
            </div>

            {/* Carrier-specific instructions */}
            {carrierInfo && (
              <p className="text-sm text-gray-600">{carrierInfo.instructions}</p>
            )}

            {carrier === 'google fi' ? (
              <div className="rounded-lg bg-yellow-50 p-4 text-sm text-yellow-800">
                Google Fi requires you to set up call forwarding in the Google Fi app.
                Go to <strong>Settings &gt; Calls &gt; Call forwarding</strong> and enter: <strong>{formattedNumber}</strong>
              </div>
            ) : null}

            {status === 'waiting' ? (
              <div className="text-center space-y-3">
                <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto" />
                <p className="text-sm text-gray-500">
                  Verifying call forwarding... This may take up to 60 seconds.
                </p>
              </div>
            ) : status === 'failed' ? (
              <div className="space-y-3">
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  Couldn&apos;t confirm forwarding. Make sure you tapped the button and heard a confirmation tone, then try again.
                </div>
                {forwardingUri ? (
                  <a href={forwardingUri} onClick={startPolling}>
                    <Button className="w-full" size="lg">
                      Try Again
                    </Button>
                  </a>
                ) : (
                  <Button onClick={startPolling} className="w-full" size="lg">
                    Try Again
                  </Button>
                )}
              </div>
            ) : forwardingUri ? (
              <a href={forwardingUri} onClick={startPolling}>
                <Button className="w-full" size="lg">
                  Tap to Activate Forwarding
                </Button>
              </a>
            ) : (
              <Button onClick={startPolling} className="w-full" size="lg">
                I&apos;ve Set Up Forwarding
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
