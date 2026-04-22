-- Create users table linked to auth.users
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null unique,
  phone text not null,
  stripe_customer_id text,
  stripe_subscription_id text,
  stripe_subscription_status text default 'none',
  trial_ends_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable RLS
alter table public.users enable row level security;

-- Index for Stripe lookups
create index idx_users_stripe_customer_id on public.users(stripe_customer_id);
create index idx_users_stripe_subscription_status on public.users(stripe_subscription_status);
