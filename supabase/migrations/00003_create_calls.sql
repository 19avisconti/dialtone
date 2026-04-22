-- Create calls table
create table public.calls (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  retell_call_id text,
  caller_number text,
  caller_name text,
  summary text,
  appointment_time timestamptz,
  is_verification boolean default false,
  created_at timestamptz default now()
);

-- Enable RLS
alter table public.calls enable row level security;

-- Indexes
create index idx_calls_business_id on public.calls(business_id);
create index idx_calls_retell_call_id on public.calls(retell_call_id);
create index idx_calls_created_at on public.calls(created_at desc);
