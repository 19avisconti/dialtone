'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

export default function AccountPage() {
  const router = useRouter();
  const supabase = createClient();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [carrierLookupDone, setCarrierLookupDone] = useState(false);
  const [carrier, setCarrier] = useState<string | null>(null);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Background carrier lookup when phone number is entered
  const handlePhoneBlur = useCallback(async () => {
    const phone = form.phone.replace(/\D/g, '');
    if (phone.length < 10 || carrierLookupDone) return;

    try {
      const formattedPhone = phone.startsWith('1') ? `+${phone}` : `+1${phone}`;
      const res = await fetch('/api/twilio/carrier-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: formattedPhone }),
      });
      const data = await res.json();
      if (data.success && data.data.carrier) {
        setCarrier(data.data.carrier);
      }
      setCarrierLookupDone(true);
    } catch {
      // Carrier lookup is best-effort, don't block signup
    }
  }, [form.phone, carrierLookupDone]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Sign up with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: { name: form.name },
        },
      });

      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      if (!authData.user) {
        setError('Signup failed. Please try again.');
        setLoading(false);
        return;
      }

      const userId = authData.user.id;
      const formattedPhone = form.phone.replace(/\D/g, '');
      const phone = formattedPhone.startsWith('1') ? `+${formattedPhone}` : `+1${formattedPhone}`;

      // 2. Insert user record
      const { error: userError } = await supabase.from('users').insert({
        id: userId,
        name: form.name,
        email: form.email,
        phone,
        stripe_subscription_status: 'none',
      });

      if (userError) {
        setError('Failed to create user profile. Please try again.');
        setLoading(false);
        return;
      }

      // 3. Insert partial business record (with carrier if detected)
      const { error: bizError } = await supabase.from('businesses').insert({
        user_id: userId,
        carrier,
      });

      if (bizError) {
        setError('Failed to create business profile. Please try again.');
        setLoading(false);
        return;
      }

      router.push('/onboarding/business');
    } catch {
      setError('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardContent>
        <div className="text-center mb-6">
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 400, letterSpacing: '-0.26px', color: '#061b31', margin: '0 0 8px' }}>Create your account</h1>
          <p style={{ color: '#64748d', fontSize: 15, fontWeight: 300, margin: 0 }}>Start your 7-day free trial</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="name"
            label="Full name"
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="John Smith"
            required
          />
          <Input
            id="email"
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
            placeholder="john@example.com"
            required
          />
          <Input
            id="phone"
            label="Phone number"
            type="tel"
            value={form.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            onBlur={handlePhoneBlur}
            placeholder="(555) 123-4567"
            required
          />
          <Input
            id="password"
            label="Password"
            type="password"
            value={form.password}
            onChange={(e) => handleChange('password', e.target.value)}
            placeholder="At least 8 characters"
            minLength={8}
            required
          />

          {error && <p className="text-sm text-[#dc2626]">{error}</p>}

          <Button type="submit" loading={loading} full size="lg">
            Create account
          </Button>

          <p style={{ textAlign: 'center', fontSize: 12, color: '#64748d', fontWeight: 300, marginTop: 14 }}>
            By creating an account, you agree to our{' '}
            <a href="#" style={{ color: '#533afd' }}>Terms</a> and{' '}
            <a href="#" style={{ color: '#533afd' }}>Privacy Policy</a>.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
