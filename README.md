# CROP — Cross-border Remittance & Off-ramp Protocol

CROP is a development-stage cross-border payment prototype. A sender pays an ERC-20 test asset from a supported EVM test network; CROP verifies the on-chain payment and then asks a payout adapter to deliver local currency.

**Current truth:** FX is mock-only, mobile-money payout is mock-only, cTZS is a non-redeemable test token, and no real customer funds should be used.

## Current implementation

- Web: Next.js 15, React 19, TypeScript, Tailwind CSS.
- EVM wallets: RainbowKit + wagmi.
- EVM payment chains: Avalanche Fuji (43113), Polygon Amoy (80002), BNB Smart Chain Testnet (97). A chain is selectable only after its 6-decimal token and CROP router addresses are configured.
- Solana: not payment-enabled yet; it needs a separate wallet, SPL-token and server-verification adapter.
- Contracts: Foundry, Solidity 0.8.24, OpenZeppelin.
- Backend: Next.js route handlers, Supabase Postgres, chain-specific receipt verification.
- Payout: mock provider only. M-Pesa, Airtel Money, Mixx by Yas and HaloPesa are test destinations, not live payout integrations.

## 1. Install and run

Requirements: Node.js 22+, npm, Git, and (for contracts) Foundry.

```bash
git clone <your-repository-url>
cd crop
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## 2. Supabase setup

Create a Supabase project. In the Supabase SQL Editor, run these migrations in order:

1. `supabase/migrations/0001_init.sql`
2. `supabase/migrations/0002_payment_chain_and_halopesa.sql`

The second migration:
- Adds HaloPesa to the allowed Tanzania mobile-money rails.
- Binds every transaction to its source chain, token, router and token symbol.
- Adds a durable payout idempotency key.

Set these environment variables in `.env.local` and Vercel:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` — server only; never expose as NEXT_PUBLIC.
- `PHONE_ENCRYPTION_KEY` — generate using `openssl rand -hex 32`.

## 3. WalletConnect

Create a project at https://cloud.walletconnect.com and set:

`NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`

The ID must be the real 32-character project ID. Without it, WalletConnect QR and mobile sessions will not work reliably. Injected browser wallets may still be available.

## 4. EVM testnet configuration

### Avalanche Fuji

- Chain ID: 43113
- RPC: https://api.avax-test.network/ext/bc/C/rpc
- USDC test token: `0x5425890298aed601595a70AB815c96711a31Bc65`
- Explorer: https://testnet.snowtrace.io

Set `NEXT_PUBLIC_USDC_ADDRESS`, `NEXT_PUBLIC_FUJI_TOKEN_SYMBOL=USDC` and `NEXT_PUBLIC_CROP_CONTRACT_ADDRESS`.

### Polygon Amoy

- Chain ID: 80002
- RPC: https://rpc-amoy.polygon.technology
- Explorer: https://amoy.polygonscan.com

Deploy the worthless six-decimal tUSD test token and CROP router. Set:
- `NEXT_PUBLIC_POLYGON_AMOY_TOKEN_ADDRESS`
- `NEXT_PUBLIC_POLYGON_AMOY_ROUTER_ADDRESS`

### BNB Smart Chain Testnet

- Chain ID: 97
- RPC: https://data-seed-prebsc-1-s1.bnbchain.org:8545
- Explorer: https://testnet.bscscan.com

Deploy the worthless six-decimal tUSD test token and CROP router. Set:
- `NEXT_PUBLIC_BNB_TESTNET_TOKEN_ADDRESS`
- `NEXT_PUBLIC_BNB_TESTNET_ROUTER_ADDRESS`

A chain is not enabled merely because the wallet can connect to it. CROP requires a configured token and router, and the backend verifies the chain, token, router, sender, amount and payment event against the saved payment intent.

## 5. Deploy test contracts

From `contracts/`, install dependencies if they are not already present:

```bash
forge install foundry-rs/forge-std --no-git
forge install OpenZeppelin/openzeppelin-contracts@v5.0.2 --no-git
forge build
forge test -vv
```

Import a deployer into Foundry's encrypted keystore:

```bash
cast wallet import deployer --interactive
```

Before deploying any router, set `FEE_TREASURY`, `SETTLEMENT_TREASURY` and `CONTRACT_OWNER` in your shell environment. Deploy the cTZS test token separately on Fuji if you want to test the cTZS balance and transfer UI:\n\n```bash\nCTZS_TEST_TOKEN_OWNER=<test-owner-address> forge script script/DeployCTZSTestToken.s.sol --rpc-url fuji --account deployer --broadcast\n```\n\nFor the Fuji payment router, leave `PAYMENT_TOKEN_ADDRESS` unset so the script uses the Fuji USDC address from `USDC_ADDRESS`:\n\n```bash\nforge script script/Deploy.s.sol --rpc-url fuji --account deployer --broadcast\n```\n\nDeploy the worthless tUSD test token on Polygon Amoy or BNB testnet. Set `TEST_TOKEN_OWNER` to the address that should control test minting:

```bash
TEST_TOKEN_OWNER=<your-test-owner-address> forge script script/DeployTestUSDToken.s.sol --rpc-url polygon_amoy --account deployer --broadcast
```

Deploy the CROP payment router against that test token:

```bash
PAYMENT_TOKEN_ADDRESS=<deployed-test-token-address> forge script script/Deploy.s.sol --rpc-url polygon_amoy --account deployer --broadcast
```

Repeat with `bnb_testnet` for BNB testnet. For Fuji, the router can use the Fuji USDC token address.

Set the printed token and router addresses in the matching Vercel environment variables and redeploy. Do not use cTZS test tokens for real payments. Never place private keys in source code, GitHub or client-side environment variables.

## 6. Environment variables

See `.env.example` for the full template. Key settings:

- `NEXT_PUBLIC_AVALANCHE_RPC`
- `NEXT_PUBLIC_USDC_ADDRESS`
- `NEXT_PUBLIC_CROP_CONTRACT_ADDRESS`
- `NEXT_PUBLIC_POLYGON_AMOY_RPC`
- `NEXT_PUBLIC_POLYGON_AMOY_TOKEN_ADDRESS`
- `NEXT_PUBLIC_POLYGON_AMOY_ROUTER_ADDRESS`
- `NEXT_PUBLIC_BNB_TESTNET_RPC`
- `NEXT_PUBLIC_BNB_TESTNET_TOKEN_ADDRESS`
- `NEXT_PUBLIC_BNB_TESTNET_ROUTER_ADDRESS`
- `PAYOUT_PROVIDER=mock`
- `FX_PROVIDER=mock`
- `MIN_PAYMENT_CONFIRMATIONS=1`

After changing any `NEXT_PUBLIC_*` variable in Vercel, trigger a new deployment because these values are embedded at build time.

## 7. Test a payment

1. Apply both Supabase migrations.
2. Configure the required Supabase and phone-encryption environment variables.
3. Deploy the Fuji CROP router and set its address in Vercel.
4. Fund a throwaway wallet with Fuji test AVAX and test USDC.
5. Open `/create`, add a test recipient and create a payment link.
6. Open the link, connect a wallet, choose an enabled network and review the quote.
7. Approve the exact token amount and submit the payment.
8. CROP verifies the transaction server-side and displays a receipt.

A mock payout may show completed, but the receipt must say **simulated**. No mobile-money funds are transferred.

## 8. Backend diagnostics

Open `/dashboard` or `/api/health`.

The health endpoint checks:
- Supabase connectivity.
- Whether the new chain/HaloPesa database migration is present.
- Phone encryption key format.
- WalletConnect project ID format.
- Which EVM networks have token and router addresses configured.
- Whether FX and payout providers are mock or not implemented.

It does not expose secret values and does not claim that a provider account is live.

## 9. Development checks

```bash
npm ci
npm run typecheck
npm test
npm run build
cd contracts && forge test -vv
```

GitHub Actions runs the web typecheck, tests and production build for pull requests and pushes to the development branches.

## 10. Important limitations before real cross-border payments

- The FX rate is currently a development mock rate, not a market quote.
- The payout provider is currently mock-only. No real M-Pesa, Airtel Money, Mixx or HaloPesa transfer occurs.
- HaloPesa is a test destination only until a contracted provider adapter and sandbox tests exist.
- Polygon and BNB require their own test token and router deployments before checkout enables them.
- Solana wallet and SPL payment support are not implemented.
- CROP currently accepts payments on each configured source EVM chain; it does not yet bridge arbitrary tokens between chains. Treasury conversion and rebalancing are separate future services.
- Real remittances require licensed/contracted payout partners, TZS liquidity, FX execution, compliance approval, reconciliation, operational support and security review.
- cTZS is a test token only. It is not TZS-backed, redeemable or approved for real payments.

Do not deploy to mainnet or accept customer funds until legal, compliance, liquidity, provider, security and operational requirements have been independently reviewed.
