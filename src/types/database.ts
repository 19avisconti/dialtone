export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  stripe_subscription_status: string;
  trial_ends_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface BusinessHours {
  [day: string]: { open: string; close: string } | null;
}

export interface GoogleCalendarToken {
  access_token: string;
  refresh_token: string;
  expiry_date: number;
}

export interface Business {
  id: string;
  user_id: string;
  business_name: string | null;
  trade_type: string | null;
  service_area: string | null;
  service_rate: string | null;
  business_hours: BusinessHours;
  free_estimates: boolean;
  agent_number: string | null;
  retell_agent_id: string | null;
  google_calendar_token: GoogleCalendarToken | null;
  forwarding_confirmed: boolean;
  forwarding_checked_at: string | null;
  carrier: string | null;
  created_at: string;
  updated_at: string;
}

export interface Call {
  id: string;
  business_id: string;
  retell_call_id: string | null;
  caller_number: string | null;
  caller_name: string | null;
  summary: string | null;
  appointment_time: string | null;
  is_verification: boolean;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: Omit<User, 'created_at' | 'updated_at'> & {
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<User>;
      };
      businesses: {
        Row: Business;
        Insert: Omit<Business, 'id' | 'created_at' | 'updated_at'> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Business>;
      };
      calls: {
        Row: Call;
        Insert: Omit<Call, 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Call>;
      };
    };
  };
}
