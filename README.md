# CROP

CROP is an experimental blockchain payments project exploring payment infrastructure for Tanzania and Africa. The current web app is a **testnet prototype on Avalanche Fuji**.

> **Important:** cTZS in this repository is a test token. It has no monetary value, is not backed by TZS reserves and cannot be redeemed for Tanzanian shillings. FX and payout providers are mock-only. Do not send real funds.

## Web application

| Route | Purpose | Current state |
| --- | --- | --- |
| `/` | Public landing page and project overview | Informational |
| `/ctzs` | cTZS overview, token design, network, limitations and roadmap | Informational |
| `/wallet` | Connect wallet, view test balances, send/receive supported test tokens | On-chain testnet actions |
| `/wallet/convert` | Test USDC/cTZS conversion through the configured Fuji contract | Requires token and pool configuration |
| `/wallet/request` | Create a pre-filled wallet link for a cTZS test transfer | Link generation only |
| `/api/health` | Safe deployment-configuration summary | Configuration check only |\n| `/signin` | Email/password, Google or external wallet access | Requires Supabase and Reown configuration |\n| `/about`, `/contact` | Public project information and contact details | Informational |\n| `/ctzs/documentation` | Full cTZS product and technical documentation | Informational |\n| `/api/waitlist` | Server-side launch waitlist signup | Requires Supabase migration and service role key |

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


## Wallet-first product experience

The public home page explains CROP and the capabilities of the test wallet. The wallet is the primary app entry point. Conversion and payment requests are located under `/wallet/convert` and `/wallet/request`; the old `/convert` and `/create` routes redirect into the wallet.

Authentication options:
- Email and password: Supabase Auth.
- Google: Supabase Google OAuth provider.
- External EVM wallet: Reown AppKit / WalletConnect.

Email/Google authentication is an application account. It does not create, import or custody an external blockchain wallet. Users must separately connect a compatible wallet to sign on-chain transactions. The wallet connection supports compatible EVM wallets exposed by Reown AppKit, not every wallet brand.

### Supabase setup

1. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel.
2. Set `SUPABASE_SERVICE_ROLE_KEY` as a server-only environment variable for waitlist writes. Never prefix this key with `NEXT_PUBLIC_`.
3. Enable Email authentication in Supabase Auth.
4. Enable Google under Supabase Auth providers and configure the Google OAuth client ID and secret in Supabase.
5. Add `https://YOUR_DOMAIN/auth/callback` to the Supabase allowed redirect URLs.
6. Apply `supabase/migrations/0003_waitlist.sql` to create the private waitlist table.
7. Set `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` for Reown wallet connection.

The cTZS guide is available in [docs/CTZS.md](docs/CTZS.md) and on the website at `/ctzs/documentation`.


## Wallet dashboard, payment handles and demo rails

The wallet dashboard reads cTZS and Fuji USDC balances independently. Send and receive are on-chain testnet actions. The receive QR encodes the connected public wallet address for the selected test asset.

Top-up and withdrawal controls are **simulations only**. They record a local demo activity entry in the browser and do not alter on-chain balances or contact a bank/mobile-money provider.

Profile handles are stored as unique usernames in Supabase and mapped to a wallet address only after the connected wallet signs a short verification message. Configure `NEXT_PUBLIC_PAYMENT_HANDLE_DOMAIN` to the domain you control (for example, `spnodex.xyz` only if you intentionally want CROP handles under that domain and control its DNS). A handle is not itself a blockchain address. The current resolver returns the verified public wallet address; production payment routing, domain ownership and account recovery still need operational hardening.

Apply `supabase/migrations/0004_profiles_handles.sql` after the existing migrations. The profile API uses `SUPABASE_SERVICE_ROLE_KEY` on the server only.
