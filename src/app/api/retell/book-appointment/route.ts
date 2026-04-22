import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createEvent, refreshTokenIfNeeded } from '@/lib/google-calendar';
import { sendSms, formatCallSummary } from '@/lib/twilio';
import type { RetellToolCallRequest } from '@/types/retell';
import type { GoogleCalendarToken } from '@/types/database';

export async function POST(request: Request) {
  try {
    const body: RetellToolCallRequest = await request.json();
    const { caller_name, caller_phone, job_description, appointment_time } = body.args;
    const agentId = body.call.agent_id;

    const supabase = createAdminClient();

    // Look up business
    const { data: business, error } = await supabase
      .from('businesses')
      .select('*')
      .eq('retell_agent_id', agentId)
      .single();

    if (error || !business) {
      return NextResponse.json({
        result: 'I\'m sorry, I\'m having trouble booking right now. Can I take your info and have someone call you back?',
      });
    }

    const token = business.google_calendar_token as unknown as GoogleCalendarToken;

    if (!token) {
      return NextResponse.json({
        result: 'I\'m sorry, the calendar isn\'t connected yet. Let me take your information and have someone call you back to schedule.',
      });
    }

    const refreshedToken = await refreshTokenIfNeeded(token);

    // Update token if refreshed
    if (refreshedToken.access_token !== token.access_token) {
      await supabase
        .from('businesses')
        .update({ google_calendar_token: refreshedToken as unknown as Record<string, unknown> })
        .eq('retell_agent_id', agentId);
    }

    // Calculate end time (1 hour after start)
    const startTime = new Date(appointment_time);
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

    // Create Google Calendar event
    await createEvent(refreshedToken, {
      summary: `${job_description} - ${caller_name}`,
      description: `Customer: ${caller_name}\nPhone: ${caller_phone}\nJob: ${job_description}\n\nBooked by Dialtone AI Receptionist`,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
    });

    // Send SMS to contractor
    const { data: owner } = await supabase
      .from('users')
      .select('phone')
      .eq('id', business.user_id)
      .single();

    const contractorPhone = owner?.phone;
    if (contractorPhone) {
      const smsBody = formatCallSummary(
        caller_name,
        caller_phone,
        `Needs ${job_description}`,
        appointment_time
      );
      await sendSms(contractorPhone, smsBody).catch((err) =>
        console.error('SMS send failed during booking:', err)
      );
    }

    const formattedTime = startTime.toLocaleString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });

    return NextResponse.json({
      result: `I've booked your appointment for ${formattedTime}. ${caller_name}, we have your number as ${caller_phone}. You'll receive a calendar invite. Is there anything else I can help with?`,
    });
  } catch (error) {
    console.error('Book appointment error:', error);
    return NextResponse.json({
      result: 'I\'m having some trouble booking the appointment right now. Let me take your information and someone will call you back to confirm.',
    });
  }
}
