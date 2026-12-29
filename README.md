# CROP

CROP is an experimental blockchain payments project exploring payment infrastructure for Tanzania and Africa. The current web app is a **testnet prototype on Avalanche Fuji**.

> **Important:** cTZS in this repository is a test token. It has no monetary value, is not backed by TZS reserves and cannot be redeemed for Tanzanian shillings. FX and payout providers are mock-only. Do not send real funds.

## Web application

| Route | Purpose | Current state |
| --- | --- | --- |
| `/` | Public landing page and project overview | Informational |
| `/ctzs` | cTZS overview, token design, network, limitations and roadmap | Informational |
| `/wallet` | Connect wallet, view test balances, send/receive supported test tokens | On-chain testnet actions |
| `/convert` | Test USDC/cTZS conversion through the configured Fuji contract | Requires token and pool configuration |
| `/create` | Create a pre-filled wallet link for a cTZS test transfer | Link generation only |
| `/api/health` | Safe deployment-configuration summary | Configuration check only |

The interface includes English/Kiswahili switching and persistent dark/light themes. Social links in the footer open the CROP X and Instagram accounts or the contact email.

## Backend status — read before assuming production readiness

The repository contains Supabase migrations and server-side helper modules for payment links, FX quotes, chain verification and payout settlement. However, the current `main` application does **not** include the API route handlers needed to expose the full payment-link, quote, prepare, confirm, webhook and settlement flows. Those helpers must not be treated as a working production backend.

`GET /api/health` reports whether selected deployment variables are present. It does not verify live contract bytecode, prove a successful transaction, check reserve backing or test a mobile-money provider. The current FX and payout implementations are simulated.

## Development

Requirements: Node.js 22 and npm.

```bash
npm ci
npm run dev
npm run typecheck
npm test
npm run build
cd contracts && forge test -vv
```

## Environment

Copy `.env.example` to `.env.local` and configure the testnet values you actually use. Never commit private keys, seed phrases, Supabase service-role keys or provider secrets. Keep service-role and encryption keys server-only.

Important public settings:
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`
- `NEXT_PUBLIC_CTZS_ADDRESS`
- `NEXT_PUBLIC_CONVERSION_CONTRACT_ADDRESS`

Server settings:
- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `PHONE_ENCRYPTION_KEY`
- `PAYOUT_PROVIDER=mock`
- `FX_PROVIDER=mock`

## Network and safety

The wallet and cTZS prototype target Avalanche Fuji (chain ID 43113). Test AVAX is used for gas. Confirm the selected network and contract addresses before sending test tokens. Blockchain transfers are generally irreversible.

## Contact and social

- X: https://x.com/crop_bridge
- Instagram: https://www.instagram.com/crop_network/
- Email: mailto:classicroykizzy@gmail.com
