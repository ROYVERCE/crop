-- Expand Tanzania payout rails and bind each payment to its source chain.
-- Safe to apply to an existing CROP database; existing transactions remain Fuji-bound.
alter table payment_links drop constraint if exists payment_links_mobile_network_check;
alter table payment_links add constraint payment_links_mobile_network_check
  check (mobile_network in ('mpesa_tz','airtel_tz','mixx_tz','halopesa_tz','mpesa_ke'));

alter table transactions
  add column if not exists source_chain_id integer not null default 43113,
  add column if not exists token_address text,
  add column if not exists router_address text,
  add column if not exists token_symbol text not null default 'USDC';

create index if not exists idx_transactions_chain_status
  on transactions (source_chain_id, onchain_status, created_at desc);

comment on column transactions.source_chain_id is 'EVM chain ID on which the sender paid; do not infer from the browser at confirmation time.';
comment on column transactions.token_address is 'ERC-20 token address verified for this payment on source_chain_id.';
comment on column transactions.router_address is 'CROP payment router address verified for this payment on source_chain_id.';
comment on column transactions.token_symbol is 'Display symbol stored with the intent; it is not proof of token identity.';

-- Persist payout idempotency before calling an external provider.
alter table settlements add column if not exists idempotency_key text;
create unique index if not exists idx_settlements_idempotency_key
  on settlements (idempotency_key) where idempotency_key is not null;
