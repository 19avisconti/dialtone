'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { TRADE_TYPES, DAYS_OF_WEEK } from '@/types';
import type { BusinessHours } from '@/types/database';

const TRADE_OPTIONS = TRADE_TYPES.map((t) => ({ value: t, label: t }));

const DEFAULT_HOURS: BusinessHours = {
  monday: { open: '08:00', close: '17:00' },
  tuesday: { open: '08:00', close: '17:00' },
  wednesday: { open: '08:00', close: '17:00' },
  thursday: { open: '08:00', close: '17:00' },
  friday: { open: '08:00', close: '17:00' },
  saturday: null,
  sunday: null,
};

export default function BusinessPage() {
  const router = useRouter();
  const supabase = createClient();
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [form, setForm] = useState({
    business_name: '',
    trade_type: '',
    service_area: '',
    service_rate: '',
    free_estimates: false,
  });
  const [hours, setHours] = useState<BusinessHours>(DEFAULT_HOURS);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Fetch existing business record
  useEffect(() => {
    async function fetchBusiness() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('businesses')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (data) {
        setBusinessId(data.id);
        if (data.business_name) setForm((prev) => ({ ...prev, business_name: data.business_name! }));
        if (data.trade_type) setForm((prev) => ({ ...prev, trade_type: data.trade_type! }));
        if (data.service_area) setForm((prev) => ({ ...prev, service_area: data.service_area! }));
        if (data.service_rate) setForm((prev) => ({ ...prev, service_rate: data.service_rate! }));
        if (data.free_estimates) setForm((prev) => ({ ...prev, free_estimates: data.free_estimates }));
        if (data.business_hours && Object.keys(data.business_hours).length > 0) {
          setHours(data.business_hours as BusinessHours);
        }
      }
    }
    fetchBusiness();
  }, [supabase]);

  const handleChange = (field: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const toggleDay = (day: string) => {
    setHours((prev) => ({
      ...prev,
      [day]: prev[day] ? null : { open: '08:00', close: '17:00' },
    }));
  };

  const updateHour = (day: string, field: 'open' | 'close', value: string) => {
    setHours((prev) => ({
      ...prev,
      [day]: prev[day] ? { ...prev[day]!, [field]: value } : { open: '08:00', close: '17:00', [field]: value },
    }));
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!businessId) {
      setError('Business record not found. Please go back and try again.');
      setLoading(false);
      return;
    }

    const { error: updateError } = await supabase
      .from('businesses')
      .update({
        business_name: form.business_name,
        trade_type: form.trade_type,
        service_area: form.service_area,
        service_rate: form.service_rate,
        free_estimates: form.free_estimates,
        business_hours: hours as unknown as Record<string, unknown>,
      })
      .eq('id', businessId);

    if (updateError) {
      setError('Failed to save business details.');
      setLoading(false);
      return;
    }

    router.push('/onboarding/payment');
  }

  return (
    <Card>
      <CardContent className="pt-6 pb-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Business details</h1>
          <p className="text-gray-500 mt-1">This info shapes how your AI receptionist handles calls</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="business_name"
            label="Business name"
            value={form.business_name}
            onChange={(e) => handleChange('business_name', e.target.value)}
            placeholder="Smith Plumbing"
            required
          />
          <Select
            id="trade_type"
            label="Trade type"
            options={TRADE_OPTIONS}
            value={form.trade_type}
            onChange={(e) => handleChange('trade_type', e.target.value)}
            placeholder="Select your trade"
            required
          />
          <Input
            id="service_area"
            label="Service area"
            value={form.service_area}
            onChange={(e) => handleChange('service_area', e.target.value)}
            placeholder="Austin, TX and surrounding areas"
            required
          />
          <Input
            id="service_rate"
            label="Service call rate"
            value={form.service_rate}
            onChange={(e) => handleChange('service_rate', e.target.value)}
            placeholder="$85 service call fee"
            required
          />

          {/* Free estimates toggle */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="free_estimates"
              checked={form.free_estimates}
              onChange={(e) => handleChange('free_estimates', e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="free_estimates" className="text-sm text-gray-700">
              We offer free estimates
            </label>
          </div>

          {/* Business hours */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business hours
            </label>
            <div className="space-y-2">
              {DAYS_OF_WEEK.map((day) => (
                <div key={day} className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={hours[day] !== null}
                    onChange={() => toggleDay(day)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="w-24 text-sm text-gray-700 capitalize">{day}</span>
                  {hours[day] ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="time"
                        value={hours[day]!.open}
                        onChange={(e) => updateHour(day, 'open', e.target.value)}
                        className="rounded border border-gray-300 px-2 py-1 text-sm"
                      />
                      <span className="text-gray-400">to</span>
                      <input
                        type="time"
                        value={hours[day]!.close}
                        onChange={(e) => updateHour(day, 'close', e.target.value)}
                        className="rounded border border-gray-300 px-2 py-1 text-sm"
                      />
                    </div>
                  ) : (
                    <span className="text-sm text-gray-400">Closed</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <Button type="submit" loading={loading} className="w-full" size="lg">
            Continue
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
