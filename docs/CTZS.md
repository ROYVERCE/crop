# cTZS — Technical and Product Documentation

## 1. Overview
cTZS is CROP's experimental ERC-20 token used to test token balances, transfers and conversion flows on Avalanche Fuji C-Chain (chain ID 43113). The current deployment is a testnet prototype only.

**Critical status:** cTZS is not a live Tanzanian shilling stablecoin. It is not backed by TZS reserves, has no monetary value, cannot be redeemed for TZS, and does not support M-Pesa, bank or other mobile-money payouts.

## 2. Token properties
- Network: Avalanche Fuji C-Chain
- Chain ID: 43113
- Token standard: ERC-20
- Decimals: 6
- Test assets: cTZS and test USDC
- Gas asset: test AVAX
- Wallet integration: Reown AppKit / compatible EVM wallets
- Explorer: https://testnet.snowtrace.io/

The configured token contract address is supplied through NEXT_PUBLIC_CTZS_ADDRESS. Never assume an address is valid without verifying deployed bytecode, chain ID and contract metadata.

## 3. Current user flows
### Connect a wallet
Users can connect a compatible EVM wallet through the wallet interface. Confirm Avalanche Fuji is selected before interacting with test contracts. Never share a seed phrase or private key with CROP.

### Send and receive
The wallet reads the cTZS and USDC test balances and can transfer configured ERC-20 assets to a valid EVM address. Receive displays the connected public address and a QR code. Transactions require user approval in their wallet and test AVAX for gas.

### Convert
The conversion interface calls the configured Fuji conversion contract. It first requests ERC-20 allowance and then calls the buy or sell function. The quoted rate is a contract-configured test rate, not a market price, bank rate or redemption promise. Conversion is unavailable if token or pool addresses are missing or balances are insufficient.

### Request payment
A request creates a shareable URL with a recipient address and amount prefilled in the wallet. It is a convenience link only; it does not create an invoice on a payment server, guarantee payment, or settle funds automatically.

## 4. Architecture
- Next.js application: public site and wallet UI.
- Reown AppKit + wagmi: EVM wallet connection and transaction signing.
- Avalanche Fuji: test network for ERC-20 transfers and conversion contract calls.
- cTZS token contract: test asset contract.
- Conversion contract: test USDC/cTZS exchange flow.
- Supabase: optional account/auth and future application data configuration. Authentication does not custody wallet assets.

## 5. Environment variables
Public browser variables:
- NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID
- NEXT_PUBLIC_CTZS_ADDRESS
- NEXT_PUBLIC_CONVERSION_CONTRACT_ADDRESS
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY

Server-only variables:
- SUPABASE_SERVICE_ROLE_KEY (never expose as NEXT_PUBLIC_)

Google sign-in requires enabling Google as an OAuth provider in Supabase and configuring the Google OAuth client ID/secret and authorized redirect URLs in the Supabase dashboard. Add the site URL and callback URL (https://YOUR_DOMAIN/auth/callback) to Supabase's allowed redirect URLs. Email/password requires enabling email auth and configuring confirmation/email templates as desired.

## 6. Wallet connection and account identity
Email/password and Google authentication identify a CROP application account through Supabase. Connecting a crypto wallet is a separate action that grants the browser access to the public address and requests transaction signatures. Signing in with email or Google does not automatically custody, import or recover an external wallet. WalletConnect/Reown connects compatible wallets; it cannot connect every wallet or bypass wallet security.

## 7. Security
- Never request or store seed phrases or private keys.
- Never put Supabase service-role credentials in browser variables.
- Verify chain ID and token addresses before signing.
- Treat all testnet assets as valueless.
- Review transaction recipient, token, amount and gas before confirming.
- Testnet contracts may change and are not independently audited.

## 8. Roadmap to a real TZS-backed asset
A production cTZS would require a legally accountable issuer, reserve custody and independent attestations, clear redemption rights, banking/mobile-money partners, AML/KYC and compliance review, security audits, incident response, operational liquidity and a transparent reconciliation process. A testnet token alone proves none of these.

## 9. Current limitations
There is no production mobile-money payout integration, live fiat on/off-ramp, guaranteed conversion liquidity, merchant payment API or production redemption service in this prototype. Waitlist and auth configuration depend on Supabase project settings and deployment environment variables.
