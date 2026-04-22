import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { placeVerificationCall } from '@/lib/retell';
import { sendSms } from '@/lib/twilio';
import { CARRIER_FORWARDING_CODES } from '@/lib/constants';
import type { Business } from '@/types/database';

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createAdminClient();

  // Get all active businesses with confirmed forwarding
  const { data, error } = await supabase
    .from('businesses')
    .select('*')
    .eq('forwarding_confirmed', true)
    .not('retell_agent_id', 'is', null)
    .not('agent_number', 'is', null);

  const businesses = data as Business[] | null;

  if (error || !businesses) {
    console.error('Failed to fetch businesses:', error);
    return NextResponse.json({ error: 'Failed to fetch businesses' }, { status: 500 });
  }

  const results: { businessId: string; success: boolean; error?: string }[] = [];

  for (const business of businesses) {
    // Fetch user separately to avoid join type issues
    const { data: userData } = await supabase
      .from('users')
      .select('phone, name, stripe_subscription_status')
      .eq('id', business.user_id)
      .single();

    const user = userData as { phone: string; name: string; stripe_subscription_status: string } | null;
    if (!user) continue;

    // Only check businesses with active/trialing subscriptions
    if (!['active', 'trialing'].includes(user.stripe_subscription_status)) {
      continue;
    }

    try {
      // Reset forwarding_confirmed before the test
      await supabase
        .from('businesses')
        .update({ forwarding_confirmed: false })
        .eq('id', business.id);

      // Place verification call
      await placeVerificationCall(
        business.agent_number!,
        process.env.TWILIO_PHONE_NUMBER!
      );

      // Wait 15 seconds for the call to be processed
      await new Promise((resolve) => setTimeout(resolve, 15000));

      // Check if forwarding was confirmed
      const { data: updated } = await supabase
        .from('businesses')
        .select('forwarding_confirmed')
        .eq('id', business.id)
        .single();

      if (updated?.forwarding_confirmed) {
        // Update check timestamp
        await supabase
          .from('businesses')
          .update({ forwarding_checked_at: new Date().toISOString() })
          .eq('id', business.id);

        results.push({ businessId: business.id, success: true });
      } else {
        // Forwarding broken — send SMS with reactivation link
        const carrier = business.carrier || 'unknown';
        const forwardingInfo = CARRIER_FORWARDING_CODES[carrier];
        const agentNumber = business.agent_number!.replace(/\D/g, '');

        let tapLink = '';
        if (forwardingInfo?.code) {
          tapLink = `\nTap to reactivate: tel:${forwardingInfo.code}${agentNumber}`;
        }

        await sendSms(
          user.phone,
          `Dialtone: Heads up — your call forwarding may be off. Your AI receptionist isn't receiving calls.${tapLink}`
        ).catch((err) => console.error('Health check SMS failed:', err));

        results.push({ businessId: business.id, success: false });
      }
    } catch (err) {
      console.error(`Health check failed for business ${business.id}:`, err);
      results.push({
        businessId: business.id,
        success: false,
        error: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  }

  return NextResponse.json({
    checked: results.length,
    healthy: results.filter((r) => r.success).length,
    unhealthy: results.filter((r) => !r.success).length,
    results,
  });
}
