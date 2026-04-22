import { google } from 'googleapis';
import type { GoogleCalendarToken } from '@/types/database';

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

export function getAuthUrl(state: string): string {
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: [
      'https://www.googleapis.com/auth/calendar',
      'https://www.googleapis.com/auth/calendar.events',
    ],
    state,
  });
}

export async function exchangeCode(code: string): Promise<GoogleCalendarToken> {
  const { tokens } = await oauth2Client.getToken(code);
  return {
    access_token: tokens.access_token!,
    refresh_token: tokens.refresh_token!,
    expiry_date: tokens.expiry_date || Date.now() + 3600 * 1000,
  };
}

export async function refreshTokenIfNeeded(
  token: GoogleCalendarToken
): Promise<GoogleCalendarToken> {
  if (token.expiry_date > Date.now() + 5 * 60 * 1000) {
    return token; // Still valid for 5+ minutes
  }

  oauth2Client.setCredentials({
    refresh_token: token.refresh_token,
  });

  const { credentials } = await oauth2Client.refreshAccessToken();
  return {
    access_token: credentials.access_token!,
    refresh_token: token.refresh_token, // Keep original refresh token
    expiry_date: credentials.expiry_date || Date.now() + 3600 * 1000,
  };
}

function getCalendarClient(token: GoogleCalendarToken) {
  oauth2Client.setCredentials({
    access_token: token.access_token,
    refresh_token: token.refresh_token,
  });
  return google.calendar({ version: 'v3', auth: oauth2Client });
}

export async function getAvailableSlots(
  token: GoogleCalendarToken,
  date: string,
  timePreference?: string
): Promise<{ time: string; display: string }[]> {
  const refreshedToken = await refreshTokenIfNeeded(token);
  const calendar = getCalendarClient(refreshedToken);

  const startOfDay = new Date(`${date}T08:00:00`);
  const endOfDay = new Date(`${date}T18:00:00`);

  // Get busy times
  const freeBusy = await calendar.freebusy.query({
    requestBody: {
      timeMin: startOfDay.toISOString(),
      timeMax: endOfDay.toISOString(),
      items: [{ id: 'primary' }],
    },
  });

  const busySlots = freeBusy.data.calendars?.primary?.busy || [];

  // Generate 1-hour slots from 8am to 5pm
  const allSlots: { time: string; display: string }[] = [];
  for (let hour = 8; hour < 17; hour++) {
    const slotStart = new Date(`${date}T${hour.toString().padStart(2, '0')}:00:00`);
    const slotEnd = new Date(`${date}T${(hour + 1).toString().padStart(2, '0')}:00:00`);

    // Check if slot conflicts with any busy time
    const isBusy = busySlots.some((busy) => {
      const busyStart = new Date(busy.start!);
      const busyEnd = new Date(busy.end!);
      return slotStart < busyEnd && slotEnd > busyStart;
    });

    if (!isBusy) {
      // Apply time preference filter
      if (timePreference === 'morning' && hour >= 12) continue;
      if (timePreference === 'afternoon' && (hour < 12 || hour >= 17)) continue;
      if (timePreference === 'evening' && hour < 16) continue;

      const display = slotStart.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
      allSlots.push({
        time: slotStart.toISOString(),
        display,
      });
    }
  }

  return allSlots;
}

export async function createEvent(
  token: GoogleCalendarToken,
  params: {
    summary: string;
    description: string;
    startTime: string;
    endTime: string;
    attendeeEmail?: string;
    attendeePhone?: string;
    location?: string;
  }
): Promise<string> {
  const refreshedToken = await refreshTokenIfNeeded(token);
  const calendar = getCalendarClient(refreshedToken);

  const event = await calendar.events.insert({
    calendarId: 'primary',
    sendUpdates: 'all',
    requestBody: {
      summary: params.summary,
      description: params.description,
      start: {
        dateTime: params.startTime,
        timeZone: 'America/New_York',
      },
      end: {
        dateTime: params.endTime,
        timeZone: 'America/New_York',
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'popup', minutes: 30 },
          { method: 'popup', minutes: 10 },
        ],
      },
    },
  });

  return event.data.id || '';
}
