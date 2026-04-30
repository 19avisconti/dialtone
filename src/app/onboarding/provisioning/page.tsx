'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent } from '@/components/ui/card';

const STEPS = [
  { label: 'Building your AI receptionist', duration: 2000 },
  { label: 'Configuring voice and personality', duration: 1500 },
  { label: 'Setting up your phone number', duration: 2500 },
  { label: 'Running final checks', duration: 1000 },
];

export default function ProvisioningPage() {
  const router = useRouter();
  const supabase = createClient();
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState('');
  const provisioningStarted = useRef(false);

  useEffect(() => {
    if (provisioningStarted.current) return;
    provisioningStarted.current = true;

    async function provision() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: business } = await supabase
          .from('businesses')
          .select('id, retell_agent_id')
          .eq('user_id', user.id)
          .single();

        if (!business) {
          setError('Business not found');
          return;
        }

        // If already provisioned, skip
        if (business.retell_agent_id) {
          router.push('/onboarding/forwarding');
          return;
        }

        // Animate through steps while provisioning happens
        const stepTimer = setInterval(() => {
          setCurrentStep((prev) => {
            if (prev < STEPS.length - 1) return prev + 1;
            return prev;
          });
        }, 2000);

        // Fire provisioning request
        const res = await fetch('/api/retell/create-agent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ businessId: business.id }),
        });

        clearInterval(stepTimer);

        const data = await res.json();
        if (!data.success) {
          setError(data.error || 'Failed to provision agent');
          return;
        }

        // Show completion briefly then advance
        setCurrentStep(STEPS.length);
        setTimeout(() => {
          router.push('/onboarding/forwarding');
        }, 1000);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Provisioning failed');
      }
    }

    provision();
  }, [supabase, router]);

  return (
    <Card>
      <CardContent>
        <div className="text-center mb-8">
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 400, letterSpacing: '-0.26px', color: '#061b31', margin: '0 0 8px' }}>Setting up your agent</h1>
          <p style={{ color: '#64748d', fontSize: 15, fontWeight: 300, margin: 0 }}>This takes about 10 seconds</p>
        </div>

        {error ? (
          <div className="text-center">
            <div style={{ width: 56, height: 56, margin: '0 auto 16px', borderRadius: '50%', background: 'rgba(220,38,38,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </div>
            <p style={{ color: '#dc2626', marginBottom: 8, fontSize: 14 }}>{error}</p>
            <button
              onClick={() => window.location.reload()}
              style={{ color: '#533afd', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, fontFamily: 'inherit' }}
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {STEPS.map((step, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                {i < currentStep ? (
                  <div style={{ flexShrink: 0, width: 24, height: 24, borderRadius: '50%', background: 'rgba(21,190,83,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#108c3d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                ) : i === currentStep ? (
                  <div style={{ flexShrink: 0, width: 24, height: 24, border: '2.5px solid #533afd', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                ) : (
                  <div style={{ flexShrink: 0, width: 24, height: 24, borderRadius: '50%', background: '#f6f9fc', border: '1px solid #e5edf5' }} />
                )}
                <span style={{ fontSize: 14, color: i <= currentStep ? '#061b31' : '#64748d', fontWeight: i === currentStep ? 400 : 300 }}>
                  {step.label}
                </span>
              </div>
            ))}

            {currentStep >= STEPS.length && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
                <div style={{ flexShrink: 0, width: 24, height: 24, borderRadius: '50%', background: 'rgba(21,190,83,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#108c3d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <span style={{ fontSize: 14, color: '#108c3d', fontWeight: 500 }}>All done!</span>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
