'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

type TestStatus = 'instructions' | 'waiting' | 'call_active' | 'complete';

export default function TestPage() {
  const supabase = createClient();
  const [status, setStatus] = useState<TestStatus>('instructions');
  const [callSummary, setCallSummary] = useState<{
    callerName: string | null;
    summary: string | null;
    appointmentTime: string | null;
  } | null>(null);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [initialCallCount, setInitialCallCount] = useState(0);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: business } = await supabase
        .from('businesses')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (business) {
        setBusinessId(business.id);

        // Get current call count
        const { count } = await supabase
          .from('calls')
          .select('*', { count: 'exact', head: true })
          .eq('business_id', business.id)
          .eq('is_verification', false);

        setInitialCallCount(count || 0);
      }
    }
    init();

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [supabase]);

  function startListening() {
    if (!businessId) return;
    setStatus('waiting');

    pollRef.current = setInterval(async () => {
      const { data: calls, count } = await supabase
        .from('calls')
        .select('*', { count: 'exact' })
        .eq('business_id', businessId)
        .eq('is_verification', false)
        .order('created_at', { ascending: false })
        .limit(1);

      if (count && count > initialCallCount) {
        // New call detected
        const latestCall = calls?.[0];

        if (latestCall?.summary) {
          // Call is complete with summary
          if (pollRef.current) clearInterval(pollRef.current);
          setCallSummary({
            callerName: latestCall.caller_name,
            summary: latestCall.summary,
            appointmentTime: latestCall.appointment_time,
          });
          setStatus('complete');
        } else {
          // Call is in progress
          setStatus('call_active');
        }
      }
    }, 3000);
  }

  return (
    <Card>
      <CardContent className="pt-6 pb-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Test your AI receptionist</h1>
          <p className="text-gray-500 mt-1">
            The moment of truth
          </p>
        </div>

        {status === 'instructions' && (
          <div className="space-y-6">
            <div className="rounded-lg bg-blue-50 p-4 space-y-3">
              <p className="text-sm font-medium text-blue-900">Here&apos;s what to do:</p>
              <ol className="text-sm text-blue-800 space-y-2 list-decimal list-inside">
                <li>Grab a second phone (or ask a friend)</li>
                <li>Call your phone number</li>
                <li>Don&apos;t answer — let it ring through to your agent</li>
                <li>Have a short conversation with the agent</li>
              </ol>
            </div>
            <Button onClick={startListening} className="w-full" size="lg">
              I&apos;m Ready — Start Listening
            </Button>
          </div>
        )}

        {status === 'waiting' && (
          <div className="text-center space-y-4 py-4">
            <div className="animate-pulse">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-blue-100">
                <svg className="w-10 h-10 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
            </div>
            <p className="text-gray-700 font-medium">Waiting for your call...</p>
            <p className="text-sm text-gray-500">Call your number now and let it ring through</p>
          </div>
        )}

        {status === 'call_active' && (
          <div className="text-center space-y-4 py-4">
            <div className="animate-pulse">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100">
                <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
            </div>
            <p className="text-green-700 font-medium">Your agent is answering right now!</p>
            <p className="text-sm text-gray-500">We&apos;ll show the summary when the call ends</p>
          </div>
        )}

        {status === 'complete' && callSummary && (
          <div className="space-y-6">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-green-700 font-medium text-lg">Your agent nailed it!</p>
            </div>

            {/* Simulated SMS summary */}
            <div className="rounded-xl bg-gray-100 p-4 max-w-sm mx-auto">
              <div className="rounded-2xl bg-white p-3 shadow-sm space-y-1">
                <p className="text-sm font-medium text-gray-900">
                  New call — {callSummary.callerName || 'Unknown'}{callSummary.callerName ? '' : ''}
                </p>
                <p className="text-sm text-gray-600">
                  &ldquo;{callSummary.summary}&rdquo;
                </p>
                {callSummary.appointmentTime && (
                  <p className="text-sm text-blue-600 font-medium">
                    Appointment booked for{' '}
                    {new Date(callSummary.appointmentTime).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </p>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-2 text-center">
                This is the SMS your customers will trigger
              </p>
            </div>

            <div className="text-center space-y-3">
              <p className="text-sm text-gray-500">
                You&apos;re all set. Your AI receptionist is live and ready to handle calls.
              </p>
              <Button onClick={() => (window.location.href = '/')} className="w-full" size="lg">
                Go to Dashboard
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
