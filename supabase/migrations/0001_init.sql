create extension if not exists pgcrypto;

create table payment_links (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]{10,32}$'),
  recipient_name text not null check (char_length(recipient_name) between 1 and 120),
  encrypted_phone_number text not null,          -- AES-256-GCM ciphertext, encrypted server-side only
  mobile_network text not null check (mobile_network in ('mpesa_tz','airtel_tz','mixx_tz','mpesa_ke')),
  country text not null check (country in ('TZ','KE')),
  currency text not null check (currency in ('TZS','KES')),
  status text not null default 'active' check (status in ('active','disabled')),
  created_at timestamptz not null default now()
);

create table fx_quotes (
  id uuid primary key default gen_random_uuid(),
  source_currency text not null default 'USDC',
  target_currency text not null check (target_currency in ('TZS','KES')),
  exchange_rate numeric(18,6) not null check (exchange_rate > 0),
  provider text not null,                         -- 'mock' rates are NOT market rates
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table transactions (
  id uuid primary key default gen_random_uuid(),
  payment_id_hash text not null unique,           -- 0x bytes32 paymentId; unique => idempotency
  link_id uuid not null references payment_links(id),
  quote_id uuid references fx_quotes(id),
  sender_wallet text not null,
  usdc_amount numeric(20,6) not null check (usdc_amount > 0),
  fee_amount numeric(20,6) not null default 0,
  fx_rate numeric(18,6),
  fiat_amount numeric(20,2),
  currency text not null,
  blockchain_tx_hash text unique,
  onchain_status text not null default 'pending' check (onchain_status in ('pending','confirmed','failed')),
  payout_status text not null default 'not_started'
    check (payout_status in ('not_started','queued','pending','completed','failed','needs_review')),
  provider_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table settlements (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null unique references transactions(id), -- one payout per tx
  provider text not null,
  provider_reference text,
  amount numeric(20,2) not null,
  currency text not null,
  status text not null check (status in ('pending','completed','failed','needs_review')),
  failure_reason text,
  created_at timestamptz not null default now()
);

create table webhook_events (                      -- duplicate-webhook protection
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  event_id text not null,
  received_at timestamptz not null default now(),
  unique (provider, event_id)
);

create table audit_logs (
  id bigserial primary key,
  actor text not null,
  action text not null,
  entity text not null,
  entity_id text,
  detail jsonb,
  created_at timestamptz not null default now()
);

create index on transactions (link_id);
create index on transactions (sender_wallet);
create index on transactions (payout_status, created_at desc);
create index on settlements (status);
create index on fx_quotes (target_currency, expires_at desc);

create function touch_updated_at() returns trigger language plpgsql as
$$ begin new.updated_at = now(); return new; end $$;
create trigger trg_tx_updated before update on transactions
  for each row execute function touch_updated_at();

-- RLS: enabled everywhere. No anon/authenticated policies on tables holding PII or
-- financial state => browser (anon key) cannot read or write them directly.
-- All access goes through server API routes using the service role (which bypasses RLS).
alter table payment_links enable row level security;
alter table transactions enable row level security;
alter table settlements enable row level security;
alter table fx_quotes enable row level security;
alter table webhook_events enable row level security;
alter table audit_logs enable row level security;

-- Safe public projection for checkout: no phone number column exposed.
create view public_payment_links with (security_invoker = false) as
  select slug, recipient_name, mobile_network, country, currency
  from payment_links where status = 'active';
grant select on public_payment_links to anon, authenticated;
