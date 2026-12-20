# CROP Technical Architecture

**Status:** Engineering foundation / testnet only  
**Primary chain:** Avalanche C-Chain  
**Initial network:** Fuji testnet (43113)  
**Token:** cTZS, six decimals  
**Bridge scope:** C-Chain to supported Avalanche L1s, using Avalanche's official ICTT / ICM stack where supported.

## 1. Product boundaries

CROP is a programmable payment protocol, not only a consumer wallet.

- **CROP Pay:** user and merchant payment application.
- **cTZS:** issuer-controlled TZS-denominated token.
- **CROP Bridge:** cross-chain transfer experience and monitoring for supported Avalanche networks.
- **CROP API:** authenticated developer endpoints, test mode and webhooks.
- **CROP Explorer:** payment, token and bridge activity.

The current repository is a development prototype. Existing FX and payout adapters are mock implementations. The new CTZSToken contract is a control foundation; it does not establish that reserves exist or that a holder can redeem tokens for fiat.

## 2. High-level architecture

```text
Users / Merchants / Partner Applications
                 |
          CROP Pay / SDK
                 |
        CROP API + Auth + Webhooks
                 |
     Payment / Issuer / Redemption Services
          |                   |
     Supabase DB         Provider Adapters
          |              (mock until partner)
          |
      Avalanche C-Chain
          |
   cTZS ERC-20 + Payment Router
          |
   ICTT TokenHome / ICM Messenger
          |
   Supported Avalanche L1 TokenRemote
```

The API is not the source of truth for token balances. The C-Chain is authoritative for cTZS supply, balances and contract events. Supabase stores payment intents, off-chain deposit evidence references, redemption workflow state, provider references, webhook delivery state and audit records.

## 3. cTZS token model

- Name: CROP Tanzanian Shilling
- Symbol: cTZS
- Decimals: 6
- Display convention: 1 cTZS represents 1 TZS, subject to issuer reserves and redemption terms.
- Token standard: ERC-20 with EIP-2612 permit, pause controls and role-based issuance/redemption.
- Issuance: only MINTER_ROLE can mint, using a unique deposit reference.
- Redemption: only BURNER_ROLE can burn, and the holder must approve the redemption operator. The burn must happen only after the off-chain TZS payout is confirmed.
- Emergency control: PAUSER_ROLE can pause transfers, minting and burning.
- Admin: AccessControlDefaultAdminRules with a two-day default-admin transfer delay. Production admin must be a hardware-secured multisig.

The contract prevents replay of deposit and redemption reference IDs. It does not verify bank or mobile-money deposits, inspect reserve bank accounts, guarantee solvency, or make a legal claim that cTZS is redeemable. Those controls belong to the issuer, reserve custodian, reconciliation service and applicable legal/regulatory framework.

### Required production reserve controls

1. Identified legal issuer and documented holder rights.
2. Segregated TZS reserve account(s) and custody agreement.
3. Deposit reconciliation against bank/mobile-money provider evidence.
4. Mint limits based on reconciled eligible reserves.
5. Daily outstanding-supply versus reserve reconciliation.
6. Redemption SLA, fees, dispute and failed-payout procedures.
7. Independent reserve assurance and public reporting.
8. Operational key management, multisig approvals, monitoring and incident response.

Do not deploy a production token or advertise 1:1 redemption until these controls are real and independently reviewed.

## 4. Deposit-to-mint flow

1. User creates a deposit intent through CROP Pay.
2. CROP returns a unique deposit reference and payment instructions from an integrated provider.
3. Provider callback is authenticated and deduplicated.
4. Reconciliation service verifies amount, currency, recipient account, provider transaction ID and final status.
5. Issuer policy checks the deposit against reserve eligibility and available mint capacity.
6. Authorized issuer submits mintForDeposit(depositId, recipient, amount) on Fuji during testing.
7. The service waits for the transaction receipt and confirms the DepositMinted event.
8. CROP updates the intent and notifies the user through a signed webhook.

Never mint from a client-side request, screenshot, unverified SMS, or untrusted webhook payload.

## 5. Redemption-to-burn flow

1. User creates a redemption intent and approves the configured redemption operator for the exact cTZS amount.
2. CROP checks identity/risk rules, limits, fees and payout destination.
3. The payout service creates one durable idempotent payout request.
4. Provider status is verified using authenticated callbacks and/or provider status lookup.
5. Only after final payout success does the redemption operator call burnForRedemption with the unique redemption reference.
6. CROP verifies the burn receipt and updates the redemption record.
7. Ambiguous provider outcomes move to needs_review. Never retry a payout with a new idempotency key just because a callback is delayed.

A production design should add an audited escrow and a carefully reviewed recovery process before enabling material value. The current token contract is not a complete redemption escrow.

## 6. Cross-chain architecture

For the first bridge milestone, target only supported Avalanche networks.

- Use Avalanche's Interchain Token Transfer (ICTT) architecture, with TokenHome on the origin network and TokenRemote on the destination network.
- Use Avalanche Interchain Messaging (ICM) / Teleporter for cross-chain messaging.
- Use the official, maintained Avalanche bridge contracts and deployment guidance. Do not write a custom message verifier or accept arbitrary relayer messages.
- Track source transaction, bridge message ID, destination transaction, status, retries and recovery.
- Enforce supported destination IDs, token mapping, amount limits, pause controls and replay protection.
- Monitor relayer health and destination execution; provide an explicit pending state.
- Reconcile aggregate remote supply against home-chain escrow/bridge accounting.

Important: C-Chain-to-Avalanche-L1 token bridging is a distinct implementation from transfers between two custom Avalanche L1s. Confirm the current ICTT support matrix and official deployment instructions before choosing exact Home/Remote contracts. The Avalanche TypeScript Interchain SDK is currently documented as beta/developer preview; do not make it a production dependency without version pinning and review.

Do not claim CROP supports Ethereum, Base, Solana or arbitrary EVM chains under this bridge milestone. Those require separate integrations and security assumptions.

## 7. API design

Version all public endpoints under /api/v1.

Initial resource groups:

- POST /api/v1/deposits — create a fiat deposit intent.
- GET /api/v1/deposits/:id — inspect deposit status.
- POST /api/v1/redemptions — create a redemption intent.
- GET /api/v1/redemptions/:id — inspect redemption status.
- POST /api/v1/payments — create an on-chain payment intent.
- GET /api/v1/payments/:id — inspect payment status.
- POST /api/v1/webhooks/endpoints — register a webhook destination.
- GET /api/v1/bridge/transfers/:id — inspect a supported bridge transfer.

API requirements:
- Per-application API keys stored as hashes, never plaintext.
- Scoped keys, rotation and revocation.
- HMAC-signed webhooks with timestamp and replay protection.
- Idempotency-Key required for money-moving POST requests.
- Zod validation and strict amount parsing; use integer base units internally.
- Rate limits, audit logs, request IDs and structured error codes.
- No private keys or service-role credentials in browser bundles.
- Test and live environments must be isolated.

## 8. Data model additions before real-money flows

Create separate tables for:
- issuer_deposits: provider, provider_transaction_id, amount_minor, currency, status, evidence_reference, reconciliation status, unique idempotency key.
- token_issuances: deposit_id, chain_id, token_address, tx_hash, recipient, amount_base_units, status; unique deposit_id and tx_hash.
- redemptions: user, amount_base_units, fiat amount/currency, destination reference, provider idempotency key, provider reference, payout status, burn tx hash.
- api_apps and api_keys: app ownership, hashed key, scopes, environment, revoked_at.
- webhook_endpoints and webhook_deliveries: endpoint, secret version, event ID, attempts, next retry, response status.
- bridge_transfers: source/destination chain, source/destination token, amount, sender, recipient, message ID, tx hashes, status and recovery metadata.

Keep sensitive mobile-money numbers encrypted. Do not put raw PII or secrets in audit logs.

## 9. Security requirements

- Production issuer, burner, pauser and default-admin keys must be separated.
- Default admin must be a multisig; consider a timelock for role grants and configuration changes.
- Use hardware-backed key custody; never store a raw signing key in Vercel environment variables if an external signer/KMS is available.
- Enforce chain ID, token address, router address, payment ID, sender, amount and event checks server-side.
- Use integer base units; never calculate financial values with JavaScript floating-point arithmetic.
- Verify webhook signatures, timestamps and provider event IDs.
- Use database uniqueness constraints and idempotent state transitions.
- Add limits, monitoring, alerting, pause drills and incident runbooks.
- Commission independent smart-contract, backend and bridge security reviews before mainnet or real funds.

## 10. Implementation order

### Milestone A — C-Chain foundation
- Make Fuji the only enabled payment chain.
- Add the role-controlled CTZSToken contract and tests.
- Deploy to Fuji only, verify source code and configure the test environment.
- Add read-only token balance, supply and event views.

### Milestone B — Issuer and reserve operations
- Define issuer entity and partner responsibilities.
- Integrate one deposit provider in sandbox mode.
- Add deposit reconciliation, mint queue, audit trail and limits.
- Add redemption provider sandbox and payout-to-burn workflow.
- Keep all real-money functions disabled until approvals and reserve controls exist.

### Milestone C — Avalanche bridge
- Confirm supported C-Chain ↔ Avalanche L1 ICTT path.
- Deploy Home/Remote contracts on Fuji test environments.
- Test lock/mint and burn/release accounting, replay protection, message delays and relayer failure.
- Add bridge status API and monitoring.
- Do not launch until an independent bridge review is complete.

### Milestone D — Developer platform
- API keys, scopes, test mode, OpenAPI spec, SDK examples and webhook delivery.
- Sandbox merchant checkout and test tokens.
- Rate limits, key rotation and usage analytics.

### Milestone E — Mainnet readiness
- Legal and compliance review, reserve custodian, provider contracts, audits, operational controls, incident response and capped pilot.
- Mainnet deployment is a separate release decision, not a configuration toggle.

## 11. Local validation

From the repository root:

```bash
npm ci
npm run typecheck
npm test
npm run build
```

For Solidity:

```bash
cd contracts
forge build
forge test -vv
forge fmt --check
```

The new token tests must pass in CI before merging. A successful compile is not a security audit.
