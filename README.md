# CROP

CROP is an experimental blockchain payments project exploring payment infrastructure for Tanzania and Africa. The current web app is a **testnet prototype on Avalanche Fuji**.

> **Important:** cTZS in this repository is a test token. It has no monetary value, is not backed by TZS reserves and cannot be redeemed for Tanzanian shillings. FX and payout providers are mock-only. Do not send real funds.

## Web application

| Route | Purpose | Current state |
| --- | --- | --- |
| `/` | Public product landing page and animated walkthrough | Informational |
| `/about` | Project story, implementation plan and roadmap | Informational |
| `/ctzs` | cTZS product overview, use cases, token facts and readiness requirements | Informational |
| `/ctzs/documentation` | cTZS technical guide and configuration notes | Documentation |
| `/wallet` | Dashboard, test balances, send/receive and demo fiat controls | Fuji testnet + local demo |
| `/wallet/convert` | Test USDC/cTZS conversion | Requires configured Fuji contracts |
| `/wallet/request` | Generate a prefilled payment request link | Link generation |
| `/wallet/profile` | Customize profile and claim a signed payment handle | Supabase + wallet signature |
| `/wallet/settings` | App preferences and wallet settings | Client preferences |
| `/signin` | Email/password, Google and external wallet entry | Supabase + Reown configuration |
| `/api/profile` | Authenticated profile and handle registration | Supabase service role |
| `/api/handles` | Resolve a public payment handle to a verified wallet | Supabase service role |
| `/api/waitlist` | Launch waitlist registration | Supabase migration + service role |
| `/contact` | Structured partnership application form | Supabase migration + service role |
| `/api/partnerships` | Store partnership proposals for team review | Supabase migration + service role |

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
7. Apply `supabase/migrations/0004_profiles_handles.sql` to create verified wallet profiles and unique handles.
8. Apply `supabase/migrations/0005_partnership_inquiries.sql` to store structured partnership enquiries.
9. Review new enquiries in Supabase Table Editor under `partnership_inquiries`; update the `status` field as the team follows up.\n10. Apply `supabase/migrations/0006_wallet_avatar_storage.sql` to add the public profile-avatar bucket and owner-scoped upload policies.\n11. No additional avatar storage environment variable is required; the app uses the configured Supabase project.\n12. Review the `/terms` and `/privacy` pages before enabling public account creation; obtain local legal review before any production financial launch.
13. Set `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` for Reown wallet connection.
14. Set `NEXT_PUBLIC_PAYMENT_HANDLE_DOMAIN` to a domain you control. The domain shown in the UI is not automatically configured for email or DNS routing.

The cTZS guide is available in [docs/CTZS.md](docs/CTZS.md) and on the website at `/ctzs/documentation`.


## Wallet dashboard, payment handles and demo rails

The wallet dashboard reads cTZS and Fuji USDC balances independently. Send and receive are on-chain testnet actions. The receive QR encodes the connected public wallet address for the selected test asset.

Top-up and withdrawal controls are **simulations only**. They record a local demo activity entry in the browser and do not alter on-chain balances or contact a bank/mobile-money provider.

Profile handles are stored as unique usernames in Supabase and mapped to a wallet address only after the connected wallet signs a short verification message. Configure `NEXT_PUBLIC_PAYMENT_HANDLE_DOMAIN` to the domain you control (for example, `spnodex.xyz` only if you intentionally want CROP handles under that domain and control its DNS). A handle is not itself a blockchain address. The current resolver returns the verified public wallet address; production payment routing, domain ownership and account recovery still need operational hardening.

Apply `supabase/migrations/0004_profiles_handles.sql` after the existing migrations. The profile API uses `SUPABASE_SERVICE_ROLE_KEY` on the server only.


## Wallet dashboard and payment handles

The wallet reads cTZS and Fuji USDC balances independently. The receive QR contains the connected public wallet address for the selected test asset. Send and receive require a compatible connected wallet and user approval.

Top-up and withdrawal controls are local UI simulations. They record a demo activity entry in the browser and do not change on-chain balances, call a bank/mobile-money provider or move real TZS.

A payment handle such as `clever@your-domain.tld` is an alias, not a blockchain address. Users sign a short, expiring message to prove ownership of the wallet mapped to their handle. Configure `NEXT_PUBLIC_PAYMENT_HANDLE_DOMAIN` to a domain you control. Use `spnodex.xyz` only if you intentionally want CROP handles under that domain and control the domain/DNS. Production routing, recovery and abuse controls still need additional hardening.

Apply `supabase/migrations/0004_profiles_handles.sql` after the previous migrations. The profile and handle APIs use `SUPABASE_SERVICE_ROLE_KEY` server-side only.


## Waitlist and partnership enquiries

The global footer includes the waitlist form on every route. Waitlist signups are stored in the private Supabase `waitlist` table. The contact page contains a structured partnership intake form; submissions are stored in `partnership_inquiries` with contact details, partnership category, proposal, consent timestamp and a review status. Review records in Supabase Table Editor. Apply `supabase/migrations/0005_partnership_inquiries.sql` after the existing waitlist and profile migrations.

Before substantial public traffic, add durable API rate limiting and spam controls, publish a privacy notice, and restrict internal access to partnership submissions. The form is not a substitute for a secure partner onboarding or due-diligence process.

## Cross-border payments

CROP's cross-border payment model is a proposed direction, not a live remittance service. A future corridor would require licensed funding and payout partners, compliant FX quotes, liquidity, customer checks, settlement, reconciliation, dispute handling and local regulatory review. No live M-Pesa payout, bank payout, fiat FX or cTZS redemption is currently available. See [docs/CTZS.md](docs/CTZS.md#13-cross-border-payments-proposed-direction).


## Wallet account, avatar and legal setup

All `/wallet` routes are protected by the CROP account session. Users sign in or create an account first, then connect an external EVM wallet through Reown AppKit. Email/Google authentication does not create or custody an on-chain wallet. Account creation and sign-in require acceptance of the CROP Terms of Service and Privacy Policy.

Apply `supabase/migrations/0006_wallet_avatar_storage.sql` after migrations 0003–0005. This creates the `crop-profile-avatars` public-read bucket with 2 MB image limits and owner-folder write policies. Profile photos use the existing Supabase project credentials; no separate avatar API key is required.

The preferred fiat display currency (`TZS` or `USD`) is stored in local browser storage. The testnet prototype does not yet convert balances into live fiat estimates and continues to show native token units until a reliable pricing source is integrated. Read the [Terms of Service](/terms) and [Privacy Policy](/privacy); these project-level draft notices require local legal review before production.
