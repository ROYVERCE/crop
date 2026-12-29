create table if not exists public.profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 handle text not null unique check (handle ~ '^[a-z0-9][a-z0-9_]{2,19}$'),
 display_name text not null default 'CROP user' check (char_length(display_name) between 1 and 40),
 avatar_color text not null default '#896747' check (avatar_color ~ '^#[0-9A-Fa-f]{6}$'),
 wallet_address text not null unique check (wallet_address ~ '^0x[0-9a-fA-F]{40}$'),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
-- Profile writes and reads use authenticated server routes with the Supabase service role.
-- The public handle lookup returns only the verified public wallet address.
create index if not exists profiles_wallet_address_idx on public.profiles (lower(wallet_address));
