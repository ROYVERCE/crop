# CROP Whitepaper (testnet draft v0.2)
Founder: Clever Philimoni

## Goal
Payment infrastructure for Tanzanian shilling value, starting as an open prototype on Avalanche.

## What works on Fuji
- cTZS test token: 6 decimals, owner-only minting, holders can burn.
- Website: send, receive and payment request links.
- Conversion: swaps test USDC and cTZS from a pre-funded pool at an illustrative rate set by the owner.

## Conversion design
The pool holds no mint rights. The owner funds it, can change the rate, pause swaps and withdraw funds. Users trust the owner. Swaps are limited to what the pool holds.

## Limits
Test tokens have no value. cTZS is not backed by shillings or redeemable. Contracts are not audited.

## Before real money
Legal advice, Bank of Tanzania approval, a qualified issuer, held reserves, identity and anti-money-laundering checks, and an independent audit.

## Roadmap
Transaction history and ledger, developer API, merchant gateway, then regulated real-world connections.
