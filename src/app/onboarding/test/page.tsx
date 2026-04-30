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
      <CardContent>
        <div className="text-center mb-6">
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 400, letterSpacing: '-0.26px', color: '#061b31', margin: '0 0 8px' }}>The moment of truth</h1>
          <p style={{ color: '#64748d', fontSize: 15, fontWeight: 300, margin: 0 }}>
            Test your agent
          </p>
        </div>

        {status === 'instructions' && (
          <div className="space-y-5">
            <div style={{ background: 'rgba(83,58,253,0.06)', border: '1px solid #d6d9fc', borderRadius: 6, padding: '14px 18px' }}>
              <p style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 500, color: '#2e2b8c' }}>Here&apos;s what to do</p>
              <ol style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: '#273951', lineHeight: 1.7, fontWeight: 300 }}>
                <li>Grab a second phone (or ask a friend).</li>
                <li>Call your number.</li>
                <li>Don&apos;t answer — let it ring through to your agent.</li>
                <li>Have a short conversation.</li>
              </ol>
            </div>
            <Button onClick={startListening} full size="lg">
              I&apos;m ready — start listening
            </Button>
          </div>
        )}

        {status === 'waiting' && (
          <div className="text-center space-y-4 py-4">
            <div className="animate-pulse" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 72, height: 72, borderRadius: '50%', background: 'rgba(83,58,253,0.1)' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#533afd" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
            </div>
            <p style={{ color: '#061b31', fontWeight: 400, fontSize: 15 }}>Waiting for your call…</p>
            <p style={{ fontSize: 14, color: '#64748d', fontWeight: 300 }}>Call your number now and let it ring through</p>
          </div>
        )}

        {status === 'call_active' && (
          <div className="text-center space-y-4 py-4">
            <div className="animate-pulse" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 72, height: 72, borderRadius: '50%', background: 'rgba(21,190,83,0.15)' }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#108c3d" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
            </div>
            <p style={{ color: '#108c3d', fontWeight: 500, fontSize: 15 }}>Your agent is answering right now!</p>
            <p style={{ fontSize: 14, color: '#64748d', fontWeight: 300 }}>We&apos;ll show the summary when the call ends</p>
          </div>
        )}

        {status === 'complete' && callSummary && (
          <div className="space-y-6">
            <div className="text-center">
              <div style={{ width: 56, height: 56, margin: '0 auto 12px', borderRadius: '50%', background: 'rgba(21,190,83,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#108c3d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <p style={{ color: '#108c3d', fontWeight: 500, fontSize: 17, margin: 0 }}>Your agent nailed it!</p>
            </div>

            {/* SMS summary */}
            <div style={{ background: '#f6f9fc', borderRadius: 8, padding: 16, maxWidth: 360, margin: '0 auto' }}>
              <div style={{ background: '#fff', borderRadius: 8, padding: '12px 14px', boxShadow: 'rgba(50,50,93,0.1) 0px 4px 12px -4px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <p style={{ fontSize: 14, fontWeight: 500, color: '#061b31', margin: 0 }}>
                  📞 New call — {callSummary.callerName || 'Unknown caller'}
                </p>
                <p style={{ fontSize: 14, color: '#64748d', fontWeight: 300, margin: 0 }}>
                  &ldquo;{callSummary.summary}&rdquo;
                </p>
                {callSummary.appointmentTime && (
                  <p style={{ fontSize: 14, color: '#533afd', fontWeight: 400, margin: 0 }}>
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
              <p style={{ fontSize: 11, color: '#64748d', marginTop: 8, textAlign: 'center', fontWeight: 300 }}>
                This is what you&apos;ll receive after every call
              </p>
            </div>

            <div className="text-center space-y-3">
              <p style={{ fontSize: 14, color: '#64748d', fontWeight: 300 }}>
                You&apos;re all set. Your agent is live and ready to handle calls.
              </p>
              <Button onClick={() => (window.location.href = '/')} full size="lg">
                Done
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
