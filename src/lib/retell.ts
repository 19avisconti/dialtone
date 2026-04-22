import type { Business } from '@/types/database';
import type {
  RetellCreateAgentResponse,
  RetellCreatePhoneNumberResponse,
  RetellCreateLLMResponse,
} from '@/types/retell';
import { buildPrompt } from './agent-prompt';

const RETELL_API_BASE = 'https://api.retellai.com';

async function retellFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${RETELL_API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.RETELL_API_KEY}`,
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Retell API error ${res.status}: ${body}`);
  }

  return res.json();
}

export async function createLLM(business: Business): Promise<RetellCreateLLMResponse> {
  const prompt = buildPrompt(business);

  return retellFetch<RetellCreateLLMResponse>('/create-retell-llm', {
    method: 'POST',
    body: JSON.stringify({
      general_prompt: prompt,
      general_tools: [
        {
          type: 'custom',
          name: 'check_availability',
          description: 'Check available appointment slots for a given date. Call this when the caller wants to schedule an appointment.',
          parameters: {
            type: 'object',
            properties: {
              date: {
                type: 'string',
                description: 'The date to check availability for, in YYYY-MM-DD format',
              },
              time_preference: {
                type: 'string',
                description: 'Optional time preference: morning, afternoon, or evening',
              },
            },
            required: ['date'],
          },
          url: `${process.env.NEXT_PUBLIC_APP_URL}/api/retell/check-availability`,
          speak_during_execution: true,
          speak_after_execution: true,
          execution_message_description: 'Let me check what times are available...',
        },
        {
          type: 'custom',
          name: 'book_appointment',
          description: 'Book an appointment for the caller. Call this after confirming the time with the caller.',
          parameters: {
            type: 'object',
            properties: {
              caller_name: {
                type: 'string',
                description: 'The name of the caller',
              },
              caller_phone: {
                type: 'string',
                description: 'The callback phone number of the caller',
              },
              job_description: {
                type: 'string',
                description: 'Brief description of the job or service needed',
              },
              appointment_time: {
                type: 'string',
                description: 'The appointment date and time in ISO 8601 format',
              },
            },
            required: ['caller_name', 'caller_phone', 'job_description', 'appointment_time'],
          },
          url: `${process.env.NEXT_PUBLIC_APP_URL}/api/retell/book-appointment`,
          speak_during_execution: true,
          speak_after_execution: true,
          execution_message_description: 'Let me get that booked for you...',
        },
      ],
    }),
  });
}

export async function createAgent(
  business: Business,
  llmId: string
): Promise<RetellCreateAgentResponse> {
  const agentName = `${business.business_name || 'Dialtone'} Receptionist`;

  return retellFetch<RetellCreateAgentResponse>('/create-agent', {
    method: 'POST',
    body: JSON.stringify({
      agent_name: agentName,
      response_engine: {
        type: 'retell-llm',
        llm_id: llmId,
      },
      voice_id: '11labs-Adrian',
      language: 'en-US',
      enable_backchannel: true,
      boosted_keywords: [
        business.trade_type,
        business.business_name,
        'appointment',
        'estimate',
        'schedule',
      ].filter(Boolean) as string[],
    }),
  });
}

export async function purchasePhoneNumber(
  agentId: string
): Promise<RetellCreatePhoneNumberResponse> {
  return retellFetch<RetellCreatePhoneNumberResponse>('/create-phone-number', {
    method: 'POST',
    body: JSON.stringify({
      inbound_agent_id: agentId,
      area_code: 415, // Default area code, can be made dynamic
    }),
  });
}

export async function provisionAgent(business: Business) {
  // 1. Create the LLM with the business-specific prompt and tools
  const llm = await createLLM(business);

  // 2. Create the agent linked to this LLM
  const agent = await createAgent(business, llm.llm_id);

  // 3. Purchase a phone number and assign to the agent
  const phoneNumber = await purchasePhoneNumber(agent.agent_id);

  return {
    agentId: agent.agent_id,
    agentNumber: phoneNumber.phone_number,
    llmId: llm.llm_id,
  };
}

export async function placeVerificationCall(
  agentNumber: string,
  fromNumber: string
): Promise<string> {
  const result = await retellFetch<{ call_id: string }>('/create-phone-call', {
    method: 'POST',
    body: JSON.stringify({
      from_number: fromNumber,
      to_number: agentNumber,
      metadata: { is_verification: true },
    }),
  });

  return result.call_id;
}

export function validateRetellWebhook(body: string, signature: string): boolean {
  // Retell signs webhooks with the API key
  // In production, validate using crypto.timingSafeEqual
  // For now, check that the request includes valid call data
  if (!signature || !body) return false;

  try {
    const payload = JSON.parse(body);
    return payload.event && payload.call;
  } catch {
    return false;
  }
}
