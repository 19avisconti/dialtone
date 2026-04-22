-- Create businesses table
create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  business_name text,
  trade_type text,
  service_area text,
  service_rate text,
  business_hours jsonb default '{}',
  free_estimates boolean default false,
  agent_number text,
  retell_agent_id text,
  google_calendar_token jsonb,
  forwarding_confirmed boolean default false,
  forwarding_checked_at timestamptz,
  carrier text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable RLS
alter table public.businesses enable row level security;

-- Indexes
create index idx_businesses_user_id on public.businesses(user_id);
create index idx_businesses_retell_agent_id on public.businesses(retell_agent_id);
