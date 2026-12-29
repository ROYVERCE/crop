create table if not exists public.waitlist (
 id uuid primary key default gen_random_uuid(),
 email text not null unique check (char_length(email) <= 254),
 created_at timestamptz not null default now()
);
alter table public.waitlist enable row level security;
-- No anon/authenticated policies: waitlist writes are performed by the server using service role only.
