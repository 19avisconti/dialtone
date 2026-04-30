'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.push('/onboarding/business');
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f6f9fc', padding: '0 16px' }}>
      <Card style={{ width: '100%', maxWidth: 440 }}>
        <CardContent>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 400, letterSpacing: '-0.26px', color: '#061b31', margin: '0 0 8px' }}>Welcome back</h1>
            <p style={{ color: '#64748d', fontSize: 15, fontWeight: 300, margin: 0 }}>Sign in to your Dialtone account</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              id="email"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
            <Input
              id="password"
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              required
            />

            {error && <p style={{ fontSize: 14, color: '#dc2626' }}>{error}</p>}

            <Button type="submit" loading={loading} full size="lg">
              Sign in
            </Button>
          </form>

          <p style={{ textAlign: 'center', fontSize: 14, color: '#64748d', fontWeight: 300, marginTop: 24 }}>
            Don&apos;t have an account?{' '}
            <a href="/onboarding/account" style={{ color: '#533afd', fontWeight: 400 }}>
              Start free trial
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
