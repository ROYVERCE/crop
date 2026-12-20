# CROP — Cross-border payment infrastructure

CROP is being built from Tanzania on Avalanche. The goal is programmable payment infrastructure: cTZS token operations, user and merchant payments, developer APIs, and secure transfers between supported Avalanche networks.

**This repository is development-stage software. It is not production-ready and must not be used to hold or transfer customer funds.** The current FX and mobile-money payout adapters are mock implementations. The new cTZS contract is an issuer-control foundation; it does not prove that TZS reserves exist or guarantee redemption.

## Product map

| Product | Purpose |
|---|---|
| CROP Pay | Wallet, send/receive and merchant payment experience |
| cTZS | Issuer-controlled, TZS-denominated ERC-20 token |
| CROP Bridge | Transfers between supported Avalanche networks |
| CROP API | Developer APIs, SDKs and signed webhooks |
| CROP Explorer | Payment, token and bridge activity |

## Network strategy

- Initial chain: Avalanche C-Chain.
- Development network: Avalanche Fuji, chain ID 43113.
- Intended production network: Avalanche C-Chain, chain ID 43114.
- Bridge scope: supported Avalanche networks only, using Avalanche ICTT / ICM architecture.
- Ethereum, Base, Solana and other external networks are not included in the first bridge release.

Official references:
- Avalanche C-Chain: https://build.avax.network/docs/primary-network
- Avalanche Interchain Messaging: https://build.avax.network/docs/cross-chain/avalanche-warp-messaging/deep-dive
- ICM Contracts / Teleporter: https://build.avax.network/docs/cross-chain/icm-contracts/overview
- ICTT learning path: https://build.avax.network/academy/avalanche-l1/native-token-bridge

## cTZS design and reserve warning

The target convention is **1 cTZS = 1 TZS**, with six decimals (1 TZS = 1,000,000 base units). This is a design target, not a current redemption promise.

The contract at `contracts/src/CTZSToken.sol` provides:
- ERC-20 and EIP-2612 permit.
- Six decimals.
- Separate minter, redemption burner and pauser roles.
- Two-day delayed default-admin transfer.
- Unique deposit and redemption references to prevent replay.
- Pause/unpause controls.

The contract cannot verify money in a bank or mobile-money account. Before any production issuance, CROP needs an identified legal issuer, segregated TZS reserves, a reserve custodian, authenticated deposit reconciliation, mint limits, redemption operations, independent reserve assurance, legal/regulatory approval and independent security audits. Production admin must be a hardware-secured multisig. Do not describe testnet tokens as reserve-backed.

## Current implementation status

- Existing Next.js 15 / React 19 / TypeScript application.
- RainbowKit, wagmi and viem wallet integration.
- Supabase-backed payment intents and transaction records.
- Existing payment router and payment verification for the earlier multi-testnet prototype.
- FX and mobile-money payout remain mock-only.
- New issuer-controlled cTZS contract foundation and Foundry tests added on the CROP token branch.
- Avalanche ICTT bridge contracts are not yet integrated. The bridge must use official supported Home/Remote contracts and ICM/Teleporter messaging; no custom bridge verifier should be improvised.
- Developer API keys, production deposit reconciliation and a real redemption service remain future milestones.

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full system design, flows, security controls and implementation order.

## Requirements

- Node.js 22+
- npm
- Foundry (for Solidity)
- Supabase project (for the current web application)

## Run the web application

```bash
git clone <your-repository-url>
cd crop
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

Configure the required Supabase, WalletConnect and encryption variables from `.env.example`. Keep `SUPABASE_SERVICE_ROLE_KEY` server-side only. Never put private keys, seed phrases or signing secrets in the repository or browser environment.

## Supabase migrations

Run these files in order in the Supabase SQL Editor:

1. `supabase/migrations/0001_init.sql`
2. `supabase/migrations/0002_payment_chain_and_halopesa.sql`

The second migration adds chain binding and settlement idempotency to the earlier payment prototype. It does not create a production issuer ledger or reserve system. The additional issuer, redemption, API and webhook tables described in the architecture document still need to be implemented before live financial flows.

## Build and test the cTZS contract

From the repository root:

```bash
cd contracts
forge build
forge test -vv
forge fmt --check
```

Install the pinned Solidity dependencies once, then build and test:

```bash
git submodule update --init contracts/lib/openzeppelin-contracts
forge install foundry-rs/forge-std --no-git
forge build
forge test -vv
```

OpenZeppelin Contracts is pinned by the repository's submodule commit. CI checks out
that submodule and installs Foundry's standard library before building and testing.

### Deploy to Fuji only

Set the following environment variables in your shell:

- `CTZS_ADMIN` — test admin address.
- `CTZS_ISSUER` — test issuer address.
- `CTZS_REDEMPTION_OPERATOR` — test redemption operator address.
- `CTZS_PAUSER` — test pauser address.

Import a throwaway deployer key into Foundry's encrypted keystore; do not use a raw private key in shell history:

```bash
cast wallet import crop-fuji-deployer --interactive
forge script script/DeployCTZSToken.s.sol:DeployCTZSToken --rpc-url fuji --account crop-fuji-deployer --broadcast
```

The script rejects networks other than Fuji. It creates a test contract only. It does not create, custody, attest or redeem TZS reserves. Never deploy this contract to mainnet as a real stablecoin without completing the issuer, reserve, legal, operational and security requirements.

## Validate the application

From the repository root:

```bash
npm ci
npm run typecheck
npm test
npm run build
```

From `contracts/`:

```bash
forge build
forge test -vv
forge fmt --check
```

A successful build or test suite is not a security audit. Review all dependency advisories, contract permissions, provider behavior, database policies and deployment settings before any public release.

## Security and launch policy

- No real customer funds on testnet or mock providers.
- No client-side minting or privileged contract calls.
- Never mint from screenshots, unverified SMS or unauthenticated webhooks.
- Mint only after deposit reconciliation and issuer reserve checks.
- Burn only after confirmed fiat payout; ambiguous outcomes go to manual review.
- Use idempotency keys and unique provider event IDs for every money-moving workflow.
- Separate issuer, burner, pauser and admin roles.
- Use multisig administration, hardware-backed signing, monitoring, pause drills and incident response.
- Bridge only supported Avalanche networks and use audited official bridge components.
- Complete legal review, independent reserve assurance and independent smart-contract/backend/bridge audits before mainnet or real-value launch.

## License

Add the project's chosen license before distributing or accepting external contributions.
