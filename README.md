# CROP
Testnet wallet on Avalanche Fuji: sign in with Google, email or an external wallet; send, receive, request and convert test cTZS and USDC.
**No real money. cTZS is not backed by shillings. Contracts are not audited.**

## Pages
| Path | What it does |
|---|---|
| `/` | Company landing page |
| `/ctzs` | Token information, rules, terms, privacy; API docs coming soon |
| `/wallet` | Send and receive cTZS and USDC, settings. Top up, withdraw and market are not built |
| `/convert` | Test USDC and cTZS swap |
| `/create` | Payment request link |

Contact details are in `app/contact.ts`.

## Deploy on Vercel
Add these under Settings → Environment Variables (Production and Preview), then redeploy.

| Name | Value |
|---|---|
| NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID | Project ID from https://dashboard.reown.com |
| NEXT_PUBLIC_CTZS_ADDRESS | Your deployed cTZS test token |
| NEXT_PUBLIC_CONVERSION_CONTRACT_ADDRESS | Your deployed CROPConvert |

All three are public values. Never add a private key or recovery phrase.

In the Reown dashboard: add your Vercel address to the allowed domains, and enable Email and Google under the wallet features.

## Contracts (Remix, compiler 0.8.24, Fuji)
1. Deploy `contracts/src/CTZSTestToken.sol` with your address.
2. Deploy `contracts/src/CROPConvert.sol` with USDC `0x5425890298aed601595a70AB815c96711a31Bc65` and your cTZS address.
3. `mint` cTZS to the converter to fill the pool.

## Test
Get AVAX at https://core.app/tools/testnet-faucet/ and USDC at https://faucet.circle.com (Avalanche Fuji). Sending needs AVAX for gas, including from Google and email wallets.

## Security
Sign-in wallets are managed by Reown's embedded wallet service; CROP never sees or stores keys. There is no CROP database: balances and history live on chain.

## Contact
classicroykizzy@gmail.com · +255 614 303 771 · X @crop_bridge · Instagram @crop_network
