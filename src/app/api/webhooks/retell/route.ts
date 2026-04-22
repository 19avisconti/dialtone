import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendSms, formatCallSummary } from '@/lib/twilio';
import type { RetellWebhookPayload } from '@/types/retell';

export async function POST(request: Request) {
  try {
    const body: RetellWebhookPayload = await request.json();

    // Only process call_analyzed events (final event with summary)
    if (body.event !== 'call_analyzed') {
      return NextResponse.json({ received: true });
    }

    const call = body.call;
    const supabase = createAdminClient();

    // Look up business by agent_id
    const { data: business, error: bizError } = await supabase
      .from('businesses')
      .select('*')
      .eq('retell_agent_id', call.agent_id)
      .single();

    if (bizError || !business) {
      console.error('Business not found for agent:', call.agent_id);
      return NextResponse.json({ error: 'Business not found' }, { status: 404 });
    }

    // Check if this is a verification call
    const isVerification = call.metadata?.is_verification === true;

    // Extract call data
    const callerName = (call.call_analysis?.custom_analysis_data?.caller_name as string) || null;
    const callerNumber = call.from_number || null;
    const summary = call.call_analysis?.call_summary || null;
    const appointmentTime = (call.call_analysis?.custom_analysis_data?.appointment_time as string) || null;

    // Insert call record
    const { error: insertError } = await supabase.from('calls').insert({
      business_id: business.id,
      retell_call_id: call.call_id,
      caller_number: callerNumber,
      caller_name: callerName,
      summary,
      appointment_time: appointmentTime,
      is_verification: isVerification,
    });

    if (insertError) {
      console.error('Failed to insert call:', insertError);
    }

    // If it's a verification call, update forwarding status and skip SMS
    if (isVerification) {
      await supabase
        .from('businesses')
        .update({
          forwarding_confirmed: true,
          forwarding_checked_at: new Date().toISOString(),
        })
        .eq('id', business.id);

      return NextResponse.json({ received: true, verification: true });
    }

    // Fetch contractor phone for SMS
    const { data: owner } = await supabase
      .from('users')
      .select('phone')
      .eq('id', business.user_id)
      .single();

    const contractorPhone = owner?.phone;
    if (contractorPhone && summary) {
      const smsBody = formatCallSummary(callerName, callerNumber, summary, appointmentTime);
      await sendSms(contractorPhone, smsBody).catch((err) =>
        console.error('SMS send failed:', err)
      );
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Retell webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
