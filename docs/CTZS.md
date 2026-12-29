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


## 10. Payment handles
A payment handle such as `clever@your-domain.tld` is a human-readable alias, not a wallet address. The prototype stores a unique username against a CROP account and maps it to a wallet address only after the wallet signs a short-lived verification message. Senders resolve the handle to the public address and must review it before approving a transfer.

Configure `NEXT_PUBLIC_PAYMENT_HANDLE_DOMAIN` to a domain controlled by the project operator. Use `spnodex.xyz` only if CROP is intentionally using the SP Nodex domain and the operator controls its DNS. A production handle system still needs domain ownership checks, rate limiting, account recovery, dispute handling, monitoring and support procedures.

Apply `supabase/migrations/0004_profiles_handles.sql` to create the profile and handle registry. The API uses the Supabase service-role key server-side only.

## 11. Simulated top-up and withdrawal
The wallet's top-up and withdrawal buttons currently create local demo activity records in the browser. They do not change blockchain balances, submit transactions, contact mobile-money or bank providers, or move real TZS. Keep the controls clearly labelled as simulations until licensed providers, compliance checks, settlement and reconciliation are implemented.

## 12. Production readiness checklist
Before representing cTZS as a real TZS-backed digital asset, CROP would need:
- A legally accountable issuer and reviewed terms of issuance.
- Segregated and safeguarded TZS reserve arrangements.
- Enforceable redemption and customer complaint procedures.
- Independent reserve attestations and reconciliation.
- Banking, mobile-money and liquidity partners with documented settlement SLAs.
- AML/KYC, sanctions, fraud and transaction-monitoring controls as legally required.
- Independent smart-contract, infrastructure and operational security reviews.
- Incident response, key management, business continuity and customer support.
- Clear fees, risk disclosures and public reporting.


## 13. Cross-border payments: proposed direction

CROP is exploring cross-border payment infrastructure that may connect familiar local funding methods with blockchain-based settlement and authorised local-currency payout. The intended experience is straightforward: a sender funds a transfer in one country, the transfer is quoted and checked, settlement takes place through an approved design, and the recipient receives local currency through a licensed partner in the destination country. This is a roadmap direction only; it is not a live remittance product.

A future payment corridor would need the following stages:

1. **Sender funding:** onboard and identify the sender as required, disclose the total fee and FX rate, then collect funds through an authorised bank or mobile-money provider.
2. **Quote and checks:** validate source and destination currencies, recipient details, transaction limits, quote expiry, KYC requirements and sanctions screening before accepting the payment.
3. **Settlement:** use a legally reviewed liquidity and settlement arrangement. An on-chain transfer may be part of the process, but blockchain settlement alone does not provide a licence, FX liquidity, custody safeguards or local payout.
4. **Destination payout:** convert into the recipient currency through an authorised provider and pay to a supported bank account or mobile-money wallet after settlement confirmation.
5. **Reconciliation and support:** connect the sender's funding reference, settlement transaction and payout reference; provide status updates, receipts, exception handling, refunds and dispute support.

Before launching any corridor, CROP must establish responsible legal entities, licensed partners at both ends, safeguarding and custody arrangements, reliable liquidity, transparent pricing, AML/CFT and fraud controls, data protection, reconciliation, customer support, business continuity and independent security/legal reviews for every market.

**Current limitation:** CROP does not currently accept real remittance funds, perform live FX conversion, connect to M-Pesa or bank payout rails, or redeem cTZS. The app remains an Avalanche Fuji testnet prototype. Do not send real funds to the test contracts.

## 14. Current Fuji contract configuration

The following public addresses were supplied for the Fuji deployment. Confirm their bytecode, verified source, expected ABI and deployed network before use. These values belong in the deployment environment and `.env.local` for local testing:

- cTZS test token (`NEXT_PUBLIC_CTZS_ADDRESS`): `0x0357d6052749457223700028b0870908865AAd10`
- Conversion contract (`NEXT_PUBLIC_CONVERSION_CONTRACT_ADDRESS`): `0xC36915509a63Cd9986496574537c4Bd92e5103DE`
- Network: Avalanche Fuji C-Chain, chain ID 43113.

## 15. Wallet identity and merchant sandbox status

The Fuji wallet and token foundation is deployed. The active development focus is wallet identity and the merchant sandbox. This includes verified payment handles, merchant onboarding, payment intents, checkout testing, API access, signed webhooks and reliable settlement records. These are in-progress development areas; they should not be represented as a production merchant payment service until the end-to-end flows, security controls and operational support are complete.

## 16. Partnership enquiries

The website's `/contact` page collects structured partnership proposals, including contact name, work email, organisation, role, partnership area and a description of the proposed collaboration. Submissions are stored in the private Supabase table `partnership_inquiries` and can be reviewed in the Supabase Table Editor. The status field supports a basic review pipeline (`new`, `reviewing`, `contacted`, `accepted`, `declined`, `archived`).

Apply `supabase/migrations/0005_partnership_inquiries.sql` after migrations 0003 and 0004. The API writes through the server-side Supabase service-role client; no public table read policy is created. Before opening the form to significant public traffic, add durable rate limiting, spam controls, a published privacy notice and an internal access policy for staff reviewing submissions.
