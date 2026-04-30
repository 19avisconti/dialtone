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
      <CardContent>
        <div className="text-center mb-6">
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 400, letterSpacing: '-0.26px', color: '#061b31', margin: '0 0 8px' }}>Activate call forwarding</h1>
          <p style={{ color: '#64748d', fontSize: 15, fontWeight: 300, margin: 0 }}>
            Send missed calls to your AI receptionist
          </p>
        </div>

        {status === 'confirmed' ? (
          <div className="text-center space-y-4">
            <div style={{ width: 56, height: 56, margin: '0 auto', borderRadius: '50%', background: 'rgba(21,190,83,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#108c3d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <p style={{ fontWeight: 500, color: '#108c3d', margin: 0 }}>Call forwarding is active.</p>
            <p style={{ fontSize: 14, color: '#64748d', fontWeight: 300 }}>
              Missed calls will now go to your agent at {formattedNumber}
            </p>
            <Button onClick={() => router.push('/onboarding/test')} full size="lg">
              Continue to live test
            </Button>
          </div>
        ) : status === 'retry_failed' ? (
          <div className="text-center space-y-4">
            <div style={{ width: 56, height: 56, margin: '0 auto', borderRadius: '50%', background: 'rgba(245,158,11,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <p style={{ fontWeight: 500, color: '#061b31', margin: 0 }}>Having trouble?</p>
            <p style={{ fontSize: 14, color: '#64748d', fontWeight: 300 }}>
              We couldn&apos;t confirm call forwarding. Text us at <strong style={{ fontWeight: 500 }}>(555) 123-4567</strong> and we&apos;ll help you set it up.
            </p>
            <Button variant="ghost" onClick={() => router.push('/onboarding/test')} full>
              Skip for now
            </Button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Agent number display */}
            <div style={{ background: '#f6f9fc', borderRadius: 6, padding: 20, textAlign: 'center' }}>
              <p style={{ fontSize: 12, color: '#64748d', marginBottom: 4, fontWeight: 300 }}>Your agent&apos;s phone number</p>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 24, fontWeight: 500, color: '#061b31', letterSpacing: '-0.5px', margin: 0 }}>{formattedNumber}</p>
            </div>

            {/* Carrier-specific instructions */}
            {carrierInfo && (
              <p style={{ fontSize: 14, color: '#64748d', fontWeight: 300 }}>{carrierInfo.instructions}</p>
            )}

            {carrier === 'google fi' ? (
              <div style={{ borderRadius: 6, background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)', padding: '14px 16px', fontSize: 14, color: '#92400e' }}>
                Google Fi requires you to set up call forwarding in the Google Fi app.
                Go to <strong>Settings › Calls › Call forwarding</strong> and enter: <strong>{formattedNumber}</strong>
              </div>
            ) : null}

            {status === 'waiting' ? (
              <div className="text-center space-y-3">
                <div style={{ width: 34, height: 34, margin: '0 auto', border: '3px solid #533afd', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                <p style={{ fontSize: 13, color: '#64748d', fontWeight: 300 }}>
                  Verifying… this can take up to 60s
                </p>
              </div>
            ) : status === 'failed' ? (
              <div className="space-y-3">
                <div style={{ borderRadius: 6, background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.2)', padding: '12px 14px', fontSize: 14, color: '#dc2626' }}>
                  Couldn&apos;t confirm forwarding. Make sure you tapped the button and heard a confirmation tone, then try again.
                </div>
                {forwardingUri ? (
                  <a href={forwardingUri} onClick={startPolling}>
                    <Button full size="lg">Try again</Button>
                  </a>
                ) : (
                  <Button onClick={startPolling} full size="lg">Try again</Button>
                )}
              </div>
            ) : forwardingUri ? (
              <a href={forwardingUri} onClick={startPolling}>
                <Button full size="lg">Tap to activate forwarding</Button>
              </a>
            ) : (
              <Button onClick={startPolling} full size="lg">
                I&apos;ve set up forwarding
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
