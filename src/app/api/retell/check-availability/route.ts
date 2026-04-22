import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getAvailableSlots, refreshTokenIfNeeded } from '@/lib/google-calendar';
import type { RetellToolCallRequest } from '@/types/retell';
import type { GoogleCalendarToken } from '@/types/database';

export async function POST(request: Request) {
  try {
    const body: RetellToolCallRequest = await request.json();
    const { date, time_preference } = body.args;
    const agentId = body.call.agent_id;

    const supabase = createAdminClient();

    // Look up business by agent ID
    const { data: business, error } = await supabase
      .from('businesses')
      .select('google_calendar_token')
      .eq('retell_agent_id', agentId)
      .single();

    if (error || !business?.google_calendar_token) {
      return NextResponse.json({
        result: 'I apologize, but I\'m unable to check the calendar right now. Can I take your information and have someone call you back to schedule?',
      });
    }

    const token = business.google_calendar_token as unknown as GoogleCalendarToken;
    const refreshedToken = await refreshTokenIfNeeded(token);

    // Update the token if it was refreshed
    if (refreshedToken.access_token !== token.access_token) {
      await supabase
        .from('businesses')
        .update({ google_calendar_token: refreshedToken as unknown as Record<string, unknown> })
        .eq('retell_agent_id', agentId);
    }

    const slots = await getAvailableSlots(refreshedToken, date, time_preference);

    if (slots.length === 0) {
      return NextResponse.json({
        result: `There are no available slots on ${date}. Would you like to try a different day?`,
      });
    }

    const slotList = slots.slice(0, 5).map((s) => s.display).join(', ');
    return NextResponse.json({
      result: `Available times on ${date}: ${slotList}. Which time works best for you?`,
    });
  } catch (error) {
    console.error('Check availability error:', error);
    return NextResponse.json({
      result: 'I\'m having trouble checking the calendar. Can I take your name and number and have someone call you back to schedule?',
    });
  }
}
