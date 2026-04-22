export interface RetellCallData {
  call_id: string;
  agent_id: string;
  call_status: 'registered' | 'ongoing' | 'ended' | 'error';
  start_timestamp?: number;
  end_timestamp?: number;
  transcript?: string;
  recording_url?: string;
  call_analysis?: {
    call_summary?: string;
    custom_analysis_data?: Record<string, unknown>;
  };
  metadata?: Record<string, unknown>;
  retell_llm_dynamic_variables?: Record<string, string>;
  call_type?: 'web_call' | 'phone_call';
  from_number?: string;
  to_number?: string;
  disconnection_reason?: string;
}

export interface RetellWebhookPayload {
  event: 'call_started' | 'call_ended' | 'call_analyzed';
  call: RetellCallData;
}

export interface RetellToolCallRequest {
  call: RetellCallData;
  name: string;
  args: Record<string, string>;
}

export interface RetellToolCallResponse {
  result: string;
}

export interface RetellCreateAgentRequest {
  agent_name: string;
  response_engine: {
    type: 'retell-llm';
    llm_id: string;
  };
  voice_id: string;
  language?: string;
}

export interface RetellCreateAgentResponse {
  agent_id: string;
  agent_name: string;
}

export interface RetellCreatePhoneNumberResponse {
  phone_number: string;
  phone_number_pretty: string;
  inbound_agent_id: string;
}

export interface RetellCreateLLMResponse {
  llm_id: string;
}
