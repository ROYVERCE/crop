-- Invite-a-friend. Server routes only: RLS is on and there are no anon/authenticated policies.
create table if not exists public.referral_codes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  code text not null unique check (code ~ '^[a-z2-9]{8}$'),
  created_at timestamptz not null default now()
);
create table if not exists public.referrals (
  referred_user_id uuid primary key references auth.users(id) on delete cascade,
  referrer_user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (referred_user_id <> referrer_user_id)
);
create index if not exists referrals_referrer_idx on public.referrals(referrer_user_id);
alter table public.referral_codes enable row level security;
alter table public.referrals enable row level security;
