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
        <CardContent className="py-12 flex justify-center">
          <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6 pb-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Connect your calendar</h1>
          <p className="text-gray-500 mt-1">
            Your AI receptionist will check your availability and book appointments directly
          </p>
        </div>

        {connected ? (
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100">
              <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-gray-700 font-medium">Google Calendar connected</p>
            <Button onClick={() => (window.location.href = '/onboarding/provisioning')} className="w-full" size="lg">
              Continue
            </Button>
          </div>
        ) : (
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100">
              <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <p className="text-sm text-gray-500">
              We&apos;ll only read your availability and create events for booked appointments. We never modify or delete existing events.
            </p>

            <Button onClick={handleConnect} className="w-full" size="lg">
              Connect Google Calendar
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
