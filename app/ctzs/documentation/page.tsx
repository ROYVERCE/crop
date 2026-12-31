"use client";
import {useEffect,useState} from "react";
const S:[string,string[]][]=[
["Overview",["CROP (Cross-border Remittance & Off-ramp Protocol) is payment infrastructure built on Avalanche C-Chain, starting from Tanzania. It combines a shilling-denominated token, cTZS, with a self-custodial wallet, human-readable payment names and payment requests."]],
["Current status",["CROP runs on Avalanche Fuji (chain ID 43113). Mobile money payouts, bank settlement and cross-border delivery are not yet live. cTZS is not redeemable for Tanzanian shillings, and the contracts have not been independently audited."]],
["Architecture",["Web application: Next.js and TypeScript. Wallets connect through Reown AppKit; users sign every transaction and CROP never holds private keys.","Accounts and data: Supabase (PostgreSQL) with email and Google sign-in and row level security.","Contracts: Solidity, built and tested with Foundry using OpenZeppelin libraries."]],
["The cTZS token",["An ERC-20 token with 6 decimals. Minting and burning are restricted by role, transfers can be paused, and deposit and redemption references cannot be reused."]],
["Wallet",["Users send and receive cTZS and USDC, convert between them at the rate set in the conversion contract, and view balances in TZS or USD. Displayed currency values are estimates."]],
["CROP names",["A CROP name such as name@crop-ctzs.vercel.app points to a wallet address. The owner proves control with a signature. Senders see the recipient’s name before confirming. GET /api/handles?handle=name resolves a name."]],
["Payment requests",["A request is a link and QR code carrying the recipient and amount. The payer reviews both and signs the transfer in their own wallet."]],
["Security",["Always check the recipient, amount and network before signing. CROP never asks for a recovery phrase. Independent audit, abuse handling and account recovery for names are required before any real-money launch."]],
["Roadmap",["Ledger and reconciliation, developer API, merchant gateway, then regulated issuance and mobile money partnerships after legal approval."]]];
export default function Docs(){
 const [active,setActive]=useState(0);
 useEffect(()=>{const on=()=>{let n=0;document.querySelectorAll<HTMLElement>(".docs section").forEach((e,i)=>{if(e.getBoundingClientRect().top<200)n=i;});if(innerHeight+scrollY>=document.body.scrollHeight-4)n=S.length-1;setActive(n);};on();addEventListener("scroll",on,{passive:true});return()=>removeEventListener("scroll",on);},[]);
 return <main className="docs"><aside><small>Documentation</small><nav aria-label="Sections">{S.map(([t],i)=><a key={t} href={"#s"+i} aria-current={i===active?"true":undefined}>{t}</a>)}</nav></aside>
  <article><h1>CROP Documentation</h1><p className="docs-lede">How the CROP wallet, cTZS and payment names work.</p>{S.map(([t,p],i)=><section key={t} id={"s"+i}><span>{String(i+1).padStart(2,"0")}</span><h2>{t}</h2>{p.map(x=><p key={x}>{x}</p>)}</section>)}</article></main>}
