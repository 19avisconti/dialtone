'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function CalendarPage() {
  const searchParams = useSearchParams();
  const supabase = createClient();
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const errorParam = searchParams.get('error');
    if (errorParam) {
      setError(
        errorParam === 'missing_params'
          ? 'Google authorization was incomplete. Please try again.'
          : `Google authorization failed: ${errorParam}`
      );
    }

    async function checkCalendar() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('businesses')
        .select('google_calendar_token')
        .eq('user_id', user.id)
        .single();

      if (data?.google_calendar_token) {
        setConnected(true);
      }
      setLoading(false);
    }
    checkCalendar();
  }, [supabase, searchParams]);

  function handleConnect() {
    window.location.href = '/api/google/auth';
  }

  if (loading) {
    return (
      <Card>
        <CardContent style={{ display: 'flex', justifyContent: 'center', padding: '48px 0' }}>
          <div style={{ width: 34, height: 34, border: '3px solid #533afd', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <div className="text-center mb-6">
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 400, letterSpacing: '-0.26px', color: '#061b31', margin: '0 0 8px' }}>Connect your calendar</h1>
          <p style={{ color: '#64748d', fontSize: 15, fontWeight: 300, margin: 0 }}>
            Your agent will check your availability and book appointments directly
          </p>
        </div>

        {connected ? (
          <div className="text-center space-y-4">
            <div style={{ width: 56, height: 56, margin: '0 auto', borderRadius: '50%', background: 'rgba(21,190,83,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#108c3d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <p style={{ fontWeight: 500, color: '#108c3d', margin: 0 }}>Google Calendar connected</p>
            <Button onClick={() => (window.location.href = '/onboarding/provisioning')} full size="lg">
              Continue
            </Button>
          </div>
        ) : (
          <div className="text-center space-y-4">
            <div style={{ width: 56, height: 56, margin: '0 auto', borderRadius: '50%', background: '#f6f9fc', border: '1px solid #e5edf5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#64748d" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>

            {error && (
              <div style={{ borderRadius: 6, background: 'rgba(220,38,38,0.06)', border: '1px solid rgba(220,38,38,0.2)', padding: '12px 14px', fontSize: 14, color: '#dc2626' }}>
                {error}
              </div>
            )}

            <p style={{ fontSize: 14, color: '#64748d', fontWeight: 300, maxWidth: 360, margin: '0 auto' }}>
              We&apos;ll only read your availability and create events for booked appointments. We never modify or delete existing events.
            </p>

            <Button onClick={handleConnect} full size="lg">
              Connect Google Calendar
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
