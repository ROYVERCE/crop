-- One row per signed-up user (email or Google). Only the owner can read it.
create table if not exists public.accounts (
 user_id uuid primary key references auth.users(id) on delete cascade,
 email text, full_name text, provider text,
 created_at timestamptz not null default now(), last_sign_in_at timestamptz);
alter table public.accounts enable row level security;
create policy "read own account" on public.accounts for select using (auth.uid() = user_id);
create or replace function public.sync_account() returns trigger language plpgsql security definer set search_path = '' as $$
begin
 insert into public.accounts values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_app_meta_data->>'provider', new.created_at, new.last_sign_in_at)
 on conflict (user_id) do update set email=excluded.email, full_name=excluded.full_name, last_sign_in_at=excluded.last_sign_in_at;
 return new;
end $$;
create trigger on_auth_user_sync after insert or update on auth.users for each row execute function public.sync_account();
insert into public.accounts select id, email, raw_user_meta_data->>'full_name', raw_app_meta_data->>'provider', created_at, last_sign_in_at from auth.users on conflict do nothing;
