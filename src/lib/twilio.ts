import twilio from 'twilio';

function getClient() {
  return twilio(
    process.env.TWILIO_ACCOUNT_SID!,
    process.env.TWILIO_AUTH_TOKEN!
  );
}

export async function sendSms(to: string, body: string): Promise<string> {
  const client = getClient();
  const message = await client.messages.create({
    to,
    from: process.env.TWILIO_PHONE_NUMBER!,
    body,
  });
  return message.sid;
}

export async function lookupCarrier(phoneNumber: string): Promise<string | null> {
  const client = getClient();
  try {
    const lookup = await client.lookups.v2.phoneNumbers(phoneNumber).fetch({
      fields: 'line_type_intelligence',
    });

    const lineType = lookup.lineTypeIntelligence as Record<string, string> | null;
    if (lineType?.carrier_name) {
      return normalizeCarrier(lineType.carrier_name);
    }
    return null;
  } catch (error) {
    console.error('Carrier lookup failed:', error);
    return null;
  }
}

function normalizeCarrier(carrier: string): string {
  const lower = carrier.toLowerCase();
  if (lower.includes('at&t') || lower.includes('att')) return 'att';
  if (lower.includes('t-mobile') || lower.includes('tmobile')) return 't-mobile';
  if (lower.includes('verizon')) return 'verizon';
  if (lower.includes('sprint')) return 'sprint';
  if (lower.includes('google') || lower.includes('fi')) return 'google fi';
  return lower;
}

export function formatCallSummary(
  callerName: string | null,
  callerNumber: string | null,
  summary: string | null,
  appointmentTime: string | null
): string {
  const name = callerName || 'Unknown caller';
  const number = callerNumber || 'No number';
  const summaryText = summary || 'No summary available';

  let message = `New call — ${name}, ${number}\n"${summaryText}"`;

  if (appointmentTime) {
    const date = new Date(appointmentTime);
    const formatted = date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
    message += `\nAppointment booked for ${formatted}`;
  }

  return message;
}
