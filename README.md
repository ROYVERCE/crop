# CROP — Cross-border Remittance & Off-ramp Protocol

Send USDC on Avalanche Fuji (testnet). Recipient gets local money via mobile
money (simulated by default).

Time needed: about 30 minutes. Cost: free.

---

## 0. Install these tools first

| Tool | Check it works | Get it from |
|------|----------------|-------------|
| Node.js 20+ | `node -v` | https://nodejs.org |
| Git | `git --version` | https://git-scm.com |
| Foundry | `forge --version` | run: `curl -L https://foundry.paradigm.xyz \| bash` then `foundryup` |
| MetaMask or Core wallet | browser extension | https://metamask.io or https://core.app |

**Windows:** install WSL first (`wsl --install` in PowerShell as admin),
then run everything below inside the Ubuntu terminal.

---

## 1. Get the project ready

```bash
cd crop                      # your project root
git init                     # only if not already a git repo
npm install
cp .env.example .env.local
```

---

## 2. Smart contract: install libraries and test

Run this from the folder that contains `foundry.toml`
(check with `ls`. If it's in the project root, do NOT `cd contracts`).

```bash
forge install foundry-rs/forge-std OpenZeppelin/openzeppelin-contracts@v5.0.2 --no-git
forge build
forge test -vv
```

Success looks like: `Suite result: ok. N passed; 0 failed`.
(N is whatever the number of tests is. It does not have to be 8.)

If you see `source "@openzeppelin/..." not found`, make sure `foundry.toml` has:

```toml
remappings = [
  "@openzeppelin/=lib/openzeppelin-contracts/",
  "forge-std/=lib/forge-std/src/"
]
```

---

## 3. Get free test funds (Fuji)

1. Create a **new throwaway wallet** just for testing. Never use a wallet that holds real money.
2. Add the Fuji network to the wallet:
   - Network name: Avalanche Fuji
   - RPC: https://api.avax-test.network/ext/bc/C/rpc
   - Chain ID: 43113
   - Symbol: AVAX
   - Explorer: https://testnet.snowtrace.io
3. **Test AVAX (for gas):** https://core.app/tools/testnet-faucet (select Avalanche C-Chain)
4. **Test USDC:** https://faucet.circle.com (select Avalanche Fuji)
5. You need a **second wallet address** as treasury (or reuse the same address for testing).

---

## 4. Supabase (database)

1. Create a free project at https://supabase.com.
2. Open **SQL Editor → New query**, paste the contents of
   `supabase/migrations/001_init.sql` (use the actual file name in your repo), then click **Run**.
3. Open **Project Settings → API** and copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` `public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (**secret, server only**)

---

## 5. Fill in `.env.local`

| Variable | Where to get it |
|----------|-----------------|
| `NEXT_PUBLIC_CHAIN_ID` | `43113` (Fuji). Do not use 43114 (mainnet) in development |
| `NEXT_PUBLIC_USDC_ADDRESS` | `0x5425890298aed601595a70AB815c96711a31Bc65` |
| `NEXT_PUBLIC_AVALANCHE_RPC` | `https://api.avax-test.network/ext/bc/C/rpc` |
| `NEXT_PUBLIC_CROP_CONTRACT_ADDRESS` | Printed after you deploy in step 6 |
| `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` | Free at https://cloud.reown.com → create project → copy Project ID |
| `NEXT_PUBLIC_SUPABASE_URL` / `ANON_KEY` | Step 4 |
| `SUPABASE_SERVICE_ROLE_KEY` | Step 4 (never put `NEXT_PUBLIC_` in front of it) |
| `PHONE_ENCRYPTION_KEY` | Run `openssl rand -hex 32` and paste the result |
| `WEBHOOK_SECRET` | Run `openssl rand -hex 32` and paste the result |
| `PAYOUT_PROVIDER` | `mock` (leave as is) |
| `FX_PROVIDER` | `mock` (leave as is) |
| `PAYIN_API_URL`, `PAYIN_API_KEY` | Leave empty until you have sandbox access from Payin (their developer/sales contact and docs) |
| `KOTANI_API_URL`, `KOTANI_API_KEY` | Leave empty until you have sandbox access from Kotani Pay (their developer portal and docs) |

Keep the variable names the same as in your `.env.example`. If your repo uses a
different name for any of these, follow the repo.

Never commit `.env.local`. Confirm `.gitignore` contains `.env*.local`.

---

## 6. Deploy the contract to Fuji

Store your deployer key in Foundry's encrypted keystore (it asks for a password,
and nothing is written to a plain file):

```bash
cast wallet import deployer --interactive
```

Set these in your shell (or in the deploy script's `.env`):

```bash
export USDC_ADDRESS=0x5425890298aed601595a70AB815c96711a31Bc65
export FEE_TREASURY=0xYourFeeWallet
export SETTLEMENT_TREASURY=0xYourSettlementWallet
export FEE_BPS=100          # 100 = 1%
```

Deploy:

```bash
forge script script/Deploy.s.sol \
  --rpc-url https://api.avax-test.network/ext/bc/C/rpc \
  --account deployer --broadcast
```

Copy the printed contract address into `NEXT_PUBLIC_CROP_CONTRACT_ADDRESS`
in `.env.local`. You can look it up at https://testnet.snowtrace.io.

---

## 7. Run the app

```bash
npm run dev
```

Open http://localhost:3000.

---

## 8. Test one full USDC → simulated mobile money payment

1. Go to `/create`. Enter a name, country (Tanzania), a fake phone number, a network, and currency TZS. Copy the generated link.
2. Open the link (`/pay/...`) in the browser with your Fuji wallet.
3. Click **Connect Wallet** and make sure the network is **Avalanche Fuji**.
4. Enter an amount, check the FX preview (labelled MOCK), and click **Approve USDC**, then **Pay**.
5. Wait for confirmation. The app sends the tx hash to the backend, which re-verifies it on-chain.
6. You are redirected to `/receipt/[id]`. The status goes from pending to completed (mock provider).
7. Check `/dashboard` for the totals.

The payout is **simulated**. No real money moves until a real provider is enabled.

---

## 9. Run all tests

```bash
forge test -vv        # smart contract
npm test              # backend + frontend
```

---

## 10. Deploy the website (Vercel)

1. Push the repo to GitHub.
2. At https://vercel.com click **Add New → Project** and import the repo.
3. Paste every variable from `.env.local` into **Settings → Environment Variables**.
4. Deploy.

---

## 11. Going live later

- Mainnet (chain ID 43114, USDC `0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E`) only after an independent contract audit.
- Real payouts: set `PAYOUT_PROVIDER=payin` or `kotani` only after you hold sandbox, then production, credentials and have read the provider's current API docs.

---

## Troubleshooting

| Error | Fix |
|-------|-----|
| `forge: command not

---

## Multi-chain and cTZS development status

See [the implementation blueprint](docs/architecture/IMPLEMENTATION_BLUEPRINT.md) for the architecture, API/data model, cross-chain routing strategy, wallet plan, Tanzania payout plan (including HaloPesa), mobile-first frontend, reliability controls and delivery checklist.

**Important development boundaries:**
- The payment checkout and server-side receipt verifier are still Avalanche Fuji-only.
- Polygon Amoy and BNB testnet are configured for EVM wallet connection, not enabled payment settlement.
- Solana is in the architecture/registry only; a separate Solana wallet and SPL-token adapter is still required.
- cTZS is a non-redeemable test token for testnets only. It is not backed by TZS and must not be used for real payments.
- HaloPesa is available in the simulated destination list only. A real payout adapter requires a contracted provider, sandbox credentials and successful end-to-end tests.
- No production funds or real customer payouts should be enabled from this branch.


---

## Payment-flow hardening (development branch)

The latest reliability work is on `fix/crop-payment-flow-multichain`.

### Database migration

Apply all migrations in order in the Supabase SQL editor or with the Supabase CLI:

1. `supabase/migrations/0001_init.sql`
2. `supabase/migrations/0002_payment_chain_and_halopesa.sql`

The second migration adds HaloPesa to the allowed Tanzania payout rails, binds each payment to its source chain/token/router, stores the asset display symbol and adds durable payout idempotency.

### EVM testnet payments

CROP now has chain-aware intent preparation and server-side receipt verification for:
- Avalanche Fuji (43113)
- Polygon Amoy (80002)
- BNB Smart Chain Testnet (97)

A network is only enabled in checkout when both its ERC-20 token and CROP router addresses are configured. Every payment intent stores the source chain, token, router, sender and asset symbol. The server verifies the receipt against those stored values and checks the token has six decimals.

To enable Polygon Amoy or BNB testnet:
1. Deploy a six-decimal test token (the cTZS contract is test-only) on that chain.
2. Deploy `CROPPaymentRouter` using that token as `PAYMENT_TOKEN_ADDRESS`.
3. Set the corresponding `NEXT_PUBLIC_*_TOKEN_ADDRESS` and `NEXT_PUBLIC_*_ROUTER_ADDRESS` variables in Vercel.
4. Redeploy the web application and verify a small test transaction end to end.

Example Foundry commands (use a configured Foundry keystore; never paste a private key into a public file):

```bash
cd contracts
forge script script/DeployCTZSTestToken.s.sol --rpc-url polygon_amoy --account deployer --broadcast
PAYMENT_TOKEN_ADDRESS=<deployed-test-token> forge script script/Deploy.s.sol --rpc-url polygon_amoy --account deployer --broadcast
```

Repeat with `bnb_testnet` for BNB testnet. Save the printed addresses in Vercel environment variables. Do not use the test token for real payments.

### Backend diagnostics

Open `/api/health` on the deployed site or visit `/dashboard` to inspect Supabase connectivity, required environment variables, enabled EVM payment networks, and whether FX/payout providers are mock or not implemented. This endpoint does not expose secrets.

Required environment variables include:
- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (server-side only)
- `PHONE_ENCRYPTION_KEY` (32-byte hex key)
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` (for WalletConnect QR/mobile sessions)
- Fuji router address and token address
- Per-network token/router addresses for Polygon and BNB

### Important live-status limits

- The FX provider is mock-only; its rate is not a live market quote.
- The payout provider is mock-only; no real mobile-money funds move.
- HaloPesa is accepted as a test destination only until a licensed/contracted payout provider is integrated.
- Solana wallet and SPL-token payment support are not implemented in this branch.
- Polygon and BNB require actual test token/router deployments before they become selectable.
- Real cross-border remittances require a contracted payout partner, liquidity, compliance approval and reconciliation. A successful blockchain transfer alone is not a completed remittance.
