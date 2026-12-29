-- Partnership interest is stored as structured records for team review.
create table if not exists public.partnership_inquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 100),
  email text not null check (char_length(email) <= 254),
  organization text,
  role text,
  partnership_type text not null,
  website text,
  proposal text not null check (char_length(proposal) between 20 and 4000),
  consent_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new','reviewing','contacted','accepted','declined','archived')),
  created_at timestamptz not null default now()
);

alter table public.partnership_inquiries enable row level security;
-- No public or anon policies: submissions are written only by the server-side service-role API.
create index if not exists partnership_inquiries_created_at_idx
  on public.partnership_inquiries (created_at desc);
create index if not exists partnership_inquiries_status_idx
  on public.partnership_inquiries (status, created_at desc);
