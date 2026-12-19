# CROP implementation blueprint

Decision baseline: 19 December 2026

- cTZS is a test token only. It is not TZS, e-money, a deposit, a claim on reserves, or redeemable for cash.
- Initial networks: Avalanche, Polygon, BNB Chain and Solana.
- Wallet experience: multiple EVM wallets plus Solana wallets.
- Product: cross-border sender-to-recipient payments, with Tanzania mobile-money payout as the first destination.
- Existing project remains the foundation: Next.js 15, React 19, TypeScript, wagmi/viem, RainbowKit, Supabase, Foundry and the existing payment-link/router flow.

## 1. Existing repository assessment

The application is a useful prototype, but it is not yet a multi-chain or real-payout system.

| Area | Existing implementation | Work still required |
|---|---|---|
| Web app | Next.js App Router, basic home/create/pay/receipt pages | Full responsive product experience, accessible mobile UI, transaction timeline |
| EVM wallet | RainbowKit + wagmi, one configured chain | Multi-EVM chain registry and Solana wallet adapter |
| Payment contract | CROPPaymentRouter.sol, fee split, duplicate payment ID protection, pause | Deploy/configure a router per EVM testnet; chain-aware verification and tests |
| Payment verification | Server verifies a receipt and PaymentProcessed event | Select RPC/router/token by the payment's recorded chain; verify confirmations and all intent fields |
| FX | Mock-only provider | Real quote provider, quote expiry, spread and fee disclosure |
| Payout | Mock provider only | Provider adapters, sandbox, webhook verification, reconciliation |
| Data | Supabase client and application queries | Confirm and version the actual SQL migrations, indexes, RLS and constraints |
| Dashboard | Placeholder | Sender/merchant/operations dashboards |
| Solana | @x402/svm dependency exists | Wallet connection, SPL token handling, payment intent and settlement adapter; dependency alone is not integration |

Important: README instructions refer to supabase/migrations/001_init.sql, but that exact path was not present when checked. The database schema must be recovered or recreated and committed before a fresh setup is reproducible.

## 2. Target architecture

Keep the browser thin. It creates a payment intent, obtains a quote, asks the wallet to sign, and displays progress. The server owns the route decision, verification, ledger, payout and reconciliation.

Mobile Web / PWA
  -> EVM wallets: MetaMask, Trust Wallet, Coinbase Wallet, Rainbow, WalletConnect
  -> Solana wallets: Phantom, Solflare, Trust Wallet where supported
  -> CROP API (Next.js route handlers)
       -> Payment Intent + Quote Service
       -> Chain Adapter Registry
            -> Avalanche C-Chain
            -> Polygon PoS
            -> BNB Smart Chain
            -> Solana
       -> Route / Bridge Orchestrator
       -> Transaction Verifier + Risk Checks
       -> Double-entry Settlement Ledger
       -> Payout Provider Router
            -> HaloPesa
            -> M-Pesa
            -> Airtel Money
            -> Mixx by Yas
            -> Bank / bill-pay partners
  -> Supabase (Postgres, RLS, encrypted PII, audit trail)
  -> Treasury / Liquidity Operations
       -> USDC / supported stablecoin inventory
       -> cTZS test token (testnet only)
       -> TZS prefunded payout balance with licensed provider

Do not build four independent payment products. Build one intent/ledger/payout system and four chain adapters. Every adapter must return the same normalized transaction shape.

## 3. Cross-chain payment strategy

### User experience

1. Sender chooses the destination country, recipient rail, recipient phone or wallet, and amount to deliver.
2. CROP obtains a live quote: source asset, source chain, route, expected destination value, FX rate, all fees, estimated time and quote expiry.
3. Sender connects a supported wallet and approves the exact spend. Never request unlimited approval by default.
4. CROP receives the source-chain transaction and verifies it independently.
5. The route adapter completes the supported cross-chain transfer or swap. CROP waits for the destination proof/finality required by that provider.
6. CROP credits the internal settlement ledger only after the destination asset is verified.
7. The payout router sends TZS through the selected licensed provider. The provider's authoritative transaction lookup/webhook confirms completion.
8. Recipient receives a reference and receipt. If payout is pending, the app says pending—not completed.

### Route selection

Use a provider abstraction rather than hard-coding a single bridge.

- Preferred for native USDC: Circle CCTP V2 where the exact source chain, destination chain and token route are supported. Avalanche (domain 1), Polygon PoS (domain 7) and Solana (domain 5) are listed in Circle's domain table. Circle's current supported-token table says USDC is supported on CCTP domains except BNB Smart Chain; BNB currently lists USYC, not USDC. Therefore do not promise a native USDC CCTP route from BNB.
- BNB Chain: support only assets and routes confirmed by a live route quote. Allbridge documents USDT on BNB and USDC/USDT on several other selected chains. This is a candidate integration, not a guarantee of route, price, speed or liquidity for every amount.
- Solana: use a Solana wallet/SPL token adapter. Do not try to pass a Solana transaction through wagmi or an EVM router.
- Fallback: if no trusted route is available, stop and show the reason. Do not silently switch to a wrapped token or an unverified bridge.

Every route quote must include provider, source/destination chain, token contract or mint, amount in/out, estimated network/provider fees, minimum received, expiry, route ID and risk/availability status. Re-quote if the route expires.

### How cTZS fits cross-border payments

The test token is for testing token balances, transfers, checkout display and bill-pay flows only. It must never be used to settle real remittances or represented as a real TZS-backed coin.

A future, legally approved cTZS design could work like this:

- Sender abroad pays an accepted source asset (for example, USDC) or fiat through an approved on-ramp.
- CROP routes the source value into a licensed/approved TZS liquidity pool or treasury.
- An authorized issuer mints the corresponding cTZS only against the required TZS reserves and controls.
- A Tanzania recipient can receive cTZS in a wallet, spend it at participating billers, or redeem it through an approved provider.
- A recipient without a crypto wallet receives TZS through mobile money instead.

The cross-border value transfer and the last-mile payout are separate operations. cTZS does not itself cause M-Pesa, HaloPesa or a biller to accept the token. The provider must have TZS liquidity and a settlement agreement.

A less risky early commercial model is to keep USDC as the blockchain settlement asset and use a licensed local payout partner for TZS. Keep cTZS as a testnet experiment until legal classification, issuer, reserves, redemption, audits and partner agreements are solved.

## 4. Network and wallet implementation

### EVM networks

Use RainbowKit/wagmi for EVM wallet discovery and connection. Configure Avalanche Fuji, Polygon Amoy and BNB testnet for development; production chain IDs and contract addresses must be a separate allow-listed deployment configuration.

Do not make the checkout's active chain equal to the first connected chain. The payment intent records the chosen chain and asset. The server selects the matching chain RPC, token address and router address from a server-side allow-list.

### Solana

Use a separate Solana wallet adapter/provider and SPL token transaction path. Phantom and Solflare are typical wallet options; Trust Wallet support must be tested against the chosen SDK and target platforms. The app should present one wallet area, but the underlying adapters remain chain-specific.

### Wallet requirements

- Connect/disconnect, account change and chain change handling.
- WalletConnect project ID configured for production domains.
- No private keys, seed phrases or wallet secrets collected by CROP.
- Mobile deep-link and in-app browser testing (iOS Safari, Android Chrome, Trust Wallet and Phantom).
- Show the active wallet, network, asset, token contract/mint and explorer link before confirmation.
- Provide a manual recovery path if the wallet closes or the browser reloads during a transaction.

## 5. Backend build plan

### API modules

| Module | Responsibilities |
|---|---|
| payment-intents | Create intent, validate recipient, idempotency key, expiry and allowed amount |
| quotes | FX + route quote; lock quote snapshot and disclose all fees |
| chains | Chain registry, RPC selection, token allow-list, receipt/event verification |
| routes | CCTP/bridge/swap provider selection, status polling and fallback rules |
| ledger | Append-only debit/credit journal, reconciliation and treasury balances |
| payouts | Provider selection, idempotent disbursement, status lookup and retries |
| webhooks | Signature validation, event de-duplication, state transitions |
| risk | Velocity limits, sanctions/KYC hooks, address risk and manual review flags |
| notifications | SMS/email/WhatsApp receipt and payout status notifications |
| operations | Failed/pending queues, provider reconciliation, refunds and audit exports |

Suggested route contracts:

- POST /api/payment-intents — recipient, destination country/rail, amount, asset and selected source chain.
- POST /api/quotes — intent ID; returns route and FX quote with expiry.
- POST /api/payments/prepare — binds an intent to a unique payment ID and returns the exact contract call.
- POST /api/payments/confirm — accepts a transaction reference, then verifies it server-side.
- GET /api/transactions/:id — returns normalized status and event timeline.
- POST /api/webhooks/:provider — verifies provider signature and de-duplicates event IDs.
- POST /api/payouts/:id/reconcile — protected operations-only status reconciliation.

### Data model

Retain existing payment_links, transactions, fx_quotes, settlements and audit_logs if their migrations match the live schema. Add migrations—not manual dashboard-only edits—for:

- payment_intents: public ID, recipient reference, destination country, rail, amount, currency, expiry, state.
- route_quotes: provider, source chain/token, destination chain/token, min received, fees, ETA, quote expiry and provider route ID.
- chain_transactions: intent ID, chain namespace, chain ID, tx signature/hash, token address/mint, sender, amount, confirmations and verification state.
- ledger_accounts and ledger_entries: immutable double-entry journal for source funds, fees, FX, payout payable, treasury and reversals.
- provider_events: provider event ID unique per provider, raw-body hash, signature result and processed timestamp.
- payout_attempts: provider, idempotency key, provider reference, attempt number, status and failure code.
- treasury_balances: asset, chain, wallet/provider account, available/reserved amount and last reconciled timestamp.

Use database constraints for unique payment IDs, unique chain transaction hashes/signatures per chain, unique provider event IDs, positive amounts and valid state transitions. Store phone numbers encrypted; do not put phone numbers in payment URLs, logs or public API responses. Service-role keys remain server-only. Enforce RLS for all user-facing tables.

### Transaction state machine

CREATED -> QUOTED -> AWAITING_PAYMENT -> SOURCE_CONFIRMED
        -> ROUTE_PENDING -> DESTINATION_CONFIRMED
        -> PAYOUT_QUEUED -> PAYOUT_PENDING -> COMPLETED

Any stage may move to EXPIRED, FAILED or NEEDS_REVIEW.
Refund/reversal is a separate, audited workflow—not a status overwrite.

Never treat a wallet's success toast or a browser-supplied transaction hash as proof. Verify the chain ID, receipt status, destination contract/program, token, sender, payment ID, amount, event/signature and required confirmations. Prevent replay across chains by binding the payment intent to its source chain and contract.

## 6. Tanzania payout and HaloPesa

The current NETWORKS enum has M-Pesa Tanzania, Airtel Money Tanzania, Mixx by Yas Tanzania and M-Pesa Kenya. Add halopesa_tz only together with provider mapping, phone validation, supported-rail checks and tests.

Candidate providers to diligence:

- Stakaba: its public developer page describes a REST API, sandbox/live separation, idempotent disbursements and authoritative webhooks; it lists M-Pesa, Airtel Money, Mixx by Yas and HaloPesa for collections and links to disbursement docs.
- MalipoPay: its developer docs list Halopesa/Halotel and describe mobile-money/bank payouts. Its API introduction describes a TZS 2,500 or 2.5% minimum formula, while its current public tariff page shows tiered mobile-money payout fees from TZS 500 to TZS 7,000. This pricing inconsistency must be resolved in a written merchant offer before using it for unit economics.

Do not claim either provider is integrated or approved for CROP. Obtain written confirmation of outbound HaloPesa payouts, sandbox credentials, KYB requirements, settlement timing, fees, reversals, webhook signatures, rate limits and support SLA. Add one adapter per provider behind the existing PayoutProvider interface. Never send a payout twice after a timeout until status has been checked by provider reference/idempotency key.

For lower cost, compare provider fees on real payout sizes, not just blockchain gas. Maintain a controlled prefunded TZS balance with the provider (only under an approved legal/treasury arrangement) so the recipient payout can be sent immediately after source funds are final. Replenish the TZS pool separately through reconciled treasury operations. This can make recipient delivery faster, but it introduces liquidity, counterparty and FX risk that must be measured and capped.

## 7. Mobile-first frontend plan

Build as an installable responsive PWA before paying for native iOS/Android apps.

- Landing: clear “Send across borders. Deliver to mobile money.” value proposition, supported corridors, fee transparency, how it works and testnet warning.
- Send flow: destination country -> recipient method -> recipient details -> amount to deliver -> source asset/network -> wallet -> quote review -> payment.
- Quote card: recipient receives, exchange rate, network fee, CROP fee, payout fee, total sender pays, minimum received and expiry countdown.
- Wallet sheet: EVM wallet choices and Solana wallet choices; clear network badges and connection errors.
- Progress screen: source submitted, source confirmed, bridge/route pending, destination confirmed, payout processing, completed. Each step has timestamp and explorer/provider reference where safe.
- Receipt: reference, sender amount, delivered amount, destination rail, fee breakdown, status, support link and share/download action.
- Dashboard: transactions, filters, exports, saved recipients, business payment links and wallet history.
- Operations console: route health, payout queue, liquidity alerts, pending/failed transactions, webhook delivery, reconciliation and manual review.
- Visual direction: polished fintech interface; deep navy/forest-green base, warm white surfaces, one accent color, restrained gradients, clear typography, subtle motion, skeleton states and accessible contrast. Use a bottom navigation on mobile and a compact desktop sidebar. Avoid decorative animations during signing or payout processing.

## 8. Speed, reliability and fee controls

- Use fast/standard route modes only when the provider offers them for the exact chain and asset. Do not promise a universal 1-second or instant transfer.
- Prefer low-fee source networks when the sender is free to choose, but show the total fee and expected delivery time before signing.
- Use destination-local TZS liquidity for immediate mobile payout after on-chain finality; rebalance inventory in batches.
- Cache public token/chain metadata, not balances or FX quotes beyond their validity.
- Use multiple RPC endpoints with health checks and bounded retries. Never retry a transaction broadcast with a new payment ID.
- Persist each stage before calling the next provider. Use a durable queue/outbox for payouts and webhooks.
- Use idempotency keys for every payout attempt and unique provider event IDs.
- Reconcile on-chain balances, provider balances and ledger balances daily (and after incidents).
- Track p50/p95 source confirmation, route completion, payout completion, failed payout rate, quote slippage, total fee as % of principal, liquidity utilisation and reconciliation variance.
- Fail closed when price, route, chain or payout status cannot be verified.

## 9. Compliance and launch gates

This project must not launch real cTZS issuance, custody, exchange or real-money cross-border payouts just because the smart contracts work. The Bank of Tanzania's 2024 National Payment Systems Annual Report described restrictions on payment-system providers engaging in virtual-asset issuance, distribution and settlement. Its 2025 National Payment Systems Annual Report says electronic-money issuance remains restricted to banks and mobile-network operators. A TZS-referenced token could raise both virtual-asset and e-money/payment-system questions; its classification and CROP's role must be confirmed with Tanzanian counsel and the Bank of Tanzania before production. The Bank's 2024 Fintech Regulatory Sandbox Regulations and sandbox programme provide a formal controlled-testing route for eligible applicants, including fintechs collaborating with licensed providers.

Before any real-money pilot, obtain a written regulatory assessment, required licence/approval or sandbox acceptance, licensed payout/on-ramp partners, AML/KYC/sanctions procedures, customer disclosures, complaints/refunds process, safeguarding and reconciliation design, data-protection controls, smart-contract audit and incident response plan.

## 10. Delivery sequence and acceptance tests

1. Stabilise the baseline: recover/commit the SQL migrations; run existing npm run typecheck, npm test, npm run build, and cd contracts && forge test. Fix baseline failures before new features.
2. cTZS test token: deploy only to Fuji; test owner-only mint, holder burn, decimals and transfer. Label every UI view as TEST TOKEN.
3. EVM wallet/network layer: add Fuji, Polygon Amoy and BNB testnet to RainbowKit/wagmi. Add a per-chain registry and refuse payments where token/router addresses are absent.
4. Solana wallet layer: connect Phantom/Solflare and build an SPL test-token payment adapter. Keep Solana verification separate from EVM verification.
5. Chain-aware intents and verification: store chain namespace, chain ID, token and router/program in the intent; test wrong chain, wrong token, wrong amount, replay, failed receipt and duplicate confirmation.
6. Cross-chain route adapter: integrate one test route first; verify source and destination independently; add timeout and manual-review paths.
7. Tanzania payout adapter: add HaloPesa and test sandbox payouts, signed webhooks, idempotency, provider status lookups and reconciliation.
8. Frontend redesign/PWA: complete mobile layouts and all transaction states; test wallet deep links on real iOS and Android devices.
9. Pilot readiness: security review, regulatory clearance, provider contracts, operational runbooks and production monitoring.

Definition of done for a corridor: a test sender can pay from its declared source chain, CROP verifies the correct asset and amount, the route completes to the destination asset, the ledger reconciles, the payout provider confirms the correct mobile wallet, the recipient gets a receipt, and every failure can be safely retried or escalated without double payment.

## References

- Circle CCTP supported chains/domains: https://developers.circle.com/cctp/cctp-supported-blockchains
- Circle CCTP V2 overview: https://developers.circle.com/cctp
- Allbridge Core supported chains/assets: https://docs-core.allbridge.io/product
- Stakaba developer documentation: https://www.stakaba.com/developers
- MalipoPay developer documentation: https://developers.malipopay.co.tz/
- Bank of Tanzania FinTech Sandbox: https://www.bot.go.tz/DFDI/Sandbox?lang=en
- Bank of Tanzania Fintech Regulatory Sandbox Regulations, 2024: https://www.bot.go.tz/Publications/Acts%2C%20Regulations%2C%20Circulars%2C%20Guidelines/Regulations/en/2024092416104214.pdf
- Bank of Tanzania National Payment Systems: https://www.bot.go.tz/PaymentSystem/?lang=en
- Bank of Tanzania Annual Reports: https://www.bot.go.tz/Publications
