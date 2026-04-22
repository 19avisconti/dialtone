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
      <CardContent className="pt-8 pb-10">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Setting up your agent</h1>
          <p className="text-gray-500 mt-1">This takes about 10 seconds</p>
        </div>

        {error ? (
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <p className="text-red-600 mb-2">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="text-blue-600 hover:underline text-sm"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {STEPS.map((step, i) => (
              <div key={i} className="flex items-center gap-3">
                {i < currentStep ? (
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                ) : i === currentStep ? (
                  <div className="flex-shrink-0 w-6 h-6">
                    <div className="animate-spin h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full" />
                  </div>
                ) : (
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-gray-100" />
                )}
                <span className={`text-sm ${i <= currentStep ? 'text-gray-900' : 'text-gray-400'}`}>
                  {step.label}
                </span>
              </div>
            ))}

            {currentStep >= STEPS.length && (
              <div className="flex items-center gap-3 mt-2">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 flex items-center justify-center">
                  <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm text-green-700 font-medium">All done!</span>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
