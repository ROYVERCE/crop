# CROP repository guidance

## Preserve the existing application
- Work on a feature branch. Do not force-push or rewrite main.
- Keep the Next.js App Router structure and existing Supabase/Foundry integration.
- Read the relevant route, schema migration and contract before changing a payment flow.
- Add forward-only Supabase migrations. Never silently rewrite an already-applied migration.

## Payment safety rules
- Never trust a transaction hash, sender, chain ID, amount, token or router supplied by the browser without server-side verification.
- Bind payment intents to sender wallet, source chain, token, router, exact amount, FX quote and unique payment ID.
- Verify receipt success, router address, token address, sender, payment ID, amount and required confirmations.
- Use exact token approvals; never request unlimited approvals by default.
- A transaction is not a completed remittance until a payout provider confirms delivery.
- Payout requests must be idempotent and persisted before calling an external provider. Ambiguous outcomes go to manual review; never retry blindly.
- Keep phone numbers encrypted at rest and never return them in public APIs or logs.
- Never expose Supabase service-role keys or provider secrets in client code or NEXT_PUBLIC variables.

## Network boundaries
- Current EVM payment networks are Fuji (43113), Polygon Amoy (80002) and BNB testnet (97), only when their token and router addresses are configured.
- Solana requires its own wallet/SPL adapter and must not be passed through wagmi or an EVM router.
- cTZS is a non-redeemable test token. Never describe it as a real TZS-backed stablecoin.
- FX and payout are mock-only until real provider adapters, credentials, contracts and sandbox tests are supplied.

## Before declaring a task complete
Run:
- npm run typecheck
- npm test
- npm run build
- cd contracts && forge test -vv

Update README and add tests for changed behavior. Report any checks that could not be run. Do not claim a deployment, payout, bridge or integration is live without evidence.
