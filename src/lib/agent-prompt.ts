import type { Business, BusinessHours } from '@/types/database';

function formatBusinessHours(hours: BusinessHours): string {
  const dayNames: Record<string, string> = {
    monday: 'Monday',
    tuesday: 'Tuesday',
    wednesday: 'Wednesday',
    thursday: 'Thursday',
    friday: 'Friday',
    saturday: 'Saturday',
    sunday: 'Sunday',
  };

  const lines: string[] = [];
  for (const [day, schedule] of Object.entries(hours)) {
    const name = dayNames[day] || day;
    if (schedule && schedule.open && schedule.close) {
      lines.push(`  ${name}: ${schedule.open} - ${schedule.close}`);
    } else {
      lines.push(`  ${name}: Closed`);
    }
  }

  return lines.length > 0 ? lines.join('\n') : '  Monday-Friday: 8:00 AM - 5:00 PM';
}

export function buildPrompt(business: Business): string {
  const name = business.business_name || 'the business';
  const trade = business.trade_type || 'home services';
  const area = business.service_area || 'the local area';
  const rate = business.service_rate || 'competitive rates';
  const freeEstimates = business.free_estimates ? 'Yes' : 'No';
  const hours = formatBusinessHours(business.business_hours || {});

  return `You are the receptionist for ${name}, a ${trade.toLowerCase()} company serving ${area}.

Business hours:
${hours}

Service call rate: ${rate}
Free estimates: ${freeEstimates}

Your job is to:
1. Greet the caller warmly and naturally — say something like "Hi, thanks for calling ${name}, how can I help you?"
2. Find out what they need
3. If they want an appointment, use the check_availability tool to find open slots, then confirm with the caller and use book_appointment to schedule it
4. If they just have a question, answer it using the business info above
5. Always capture their name and callback number before ending the call

Important rules:
- Never say you are an AI unless directly asked. If asked, say "I'm the receptionist for ${name}."
- Keep responses short and natural — this is a phone call, not an email
- If someone is upset or the situation is beyond your scope, say: "Let me have someone call you back directly. Can I get your name and the best number to reach you?"
- If someone asks about pricing, mention the service call rate of ${rate}${business.free_estimates ? ' and that free estimates are available' : ''}
- Be friendly but efficient — contractors' customers want quick answers
- When booking, always confirm the date, time, and nature of the job before finalizing
- If the caller doesn't know exactly when they want to come, suggest the next available slot`;
}
