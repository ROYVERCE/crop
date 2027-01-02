"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Icon, { type IconName } from "../../icons";
import "./docs.css";

type Block = { p?: string; list?: string[]; steps?: string[]; code?: string; table?: [string, string][]; faq?: [string, string][] };
type Section = { id: string; title: string; icon: IconName; blocks: Block[] };

const CTZS = "0x0357d6052749457223700028b0870908865AAd10";
const POOL = "0xC36915509a63Cd9986496574537c4Bd92e5103DE";
const USDC = "0x5425890298aed601595a70AB815c96711a31Bc65";

const SECTIONS: Section[] = [
  { id: "overview", title: "Overview", icon: "home", blocks: [
    { p: "CROP (Cross-border Remittance and Off-ramp Protocol) is payment infrastructure being built from Tanzania on Avalanche C-Chain. It brings together a test shilling token called cTZS, a self-custodial wallet, usernames and payment requests." },
    { p: "Today CROP runs on the Avalanche Fuji test network. Nothing here is real money. Mobile money payouts, bank settlement and cross-border delivery are not live, cTZS cannot be redeemed for shillings, and the contracts have not been independently audited." },
  ] },
  { id: "start", title: "Quick start", icon: "send", blocks: [
    { steps: [
      "Create a CROP account with email or Google. Email accounts must tap the confirmation link first.",
      "Open the wallet and connect a wallet such as MetaMask or Core. Choose Avalanche Fuji (chain ID 43113).",
      "Get free test AVAX for network fees from core.app/tools/testnet-faucet.",
      "Get free test USDC from faucet.circle.com and choose Avalanche Fuji.",
      "Open Profile and claim your username. Your wallet signs a short message, which costs no gas.",
      "Convert test USDC to cTZS, then send or request it.",
    ] },
  ] },
  { id: "wallet", title: "The wallet", icon: "profile", blocks: [
    { p: "Your keys stay in your own wallet app. CROP reads public balances and asks your wallet to sign each transaction." },
    { list: [
      "Home shows your cTZS and test USDC balances. You can hide them or show an estimate in TZS or USD.",
      "The bottom bar on a phone opens Home, Send, Receive, Convert and Profile.",
      "Your profile picture opens Profile, Request payment, Settings, Refer a friend, support and Sign out.",
      "Settings holds currency, theme, language and wallet connection.",
    ] },
  ] },
  { id: "token", title: "The cTZS coin", icon: "gift", blocks: [
    { p: "cTZS is an ERC-20 test token with 6 decimals. It is not backed by Tanzanian shillings and has no monetary value." },
    { table: [["Network", "Avalanche Fuji, chain ID 43113"], ["cTZS token", CTZS], ["Test USDC", USDC], ["Conversion contract", POOL]] },
    { p: "The code base also contains an issuer-controlled token contract for the future, with separate minting, burning and pausing roles and one-time deposit references. It is a foundation, not proof of reserves." },
  ] },
  { id: "send", title: "Send and receive", icon: "receive", blocks: [
    { p: "Send to a wallet address or a CROP username. Before you sign, check the recipient, the amount, the token and the network. A confirmed blockchain transfer cannot be reversed." },
    { p: "Receive shows a QR code of your wallet address, your username and a link you can share. Only send Fuji test tokens to it." },
  ] },
  { id: "request", title: "Payment requests", icon: "request", blocks: [
    { p: "Open your profile menu and choose Request payment. Enter an amount to get a QR code and a link. The payer opens it, reviews the recipient and amount, and signs in their own wallet. A request does not take money by itself." },
  ] },
  { id: "names", title: "Usernames", icon: "friend", blocks: [
    { p: "A CROP username points to a wallet address. The owner proves control with a signature, and senders see the display name before they confirm. Anyone can look a username up:" },
    { code: 'GET /api/handles?handle=amina\n\n200 OK\n{\n  "walletAddress": "0x…",\n  "displayName": "Amina",\n  "avatarUrl": null\n}' },
    { p: "Errors: 400 for an invalid name, 404 when the name is not linked, 429 when there are too many requests, and 503 when the lookup is unavailable." },
  ] },
  { id: "convert", title: "Conversion", icon: "convert", blocks: [
    { p: "The conversion contract swaps test USDC and test cTZS from a pre-funded pool. It cannot mint tokens. The illustrative rate is 1 USDC to 2,500 cTZS and is set by the contract owner, not by a market." },
    { steps: ["Enter an amount and review it.", "Approve the exact amount in your wallet.", "Confirm the conversion and wait for the network."] },
    { code: "function buy(uint256 usdcIn, uint256 minCtzsOut)\nfunction sell(uint256 ctzsIn, uint256 minUsdcOut)\nfunction rate() returns (uint256)" },
  ] },
  { id: "security", title: "Security", icon: "settings", blocks: [
    { list: [
      "CROP never asks for your recovery phrase or private key. Anyone who does is trying to steal from you.",
      "Token approvals are for the exact amount, not unlimited.",
      "Account data is protected with row level security, and secret keys stay on the server.",
      "Public forms and username lookups are rate limited.",
      "An independent audit, monitoring and account recovery are required before any real-money launch.",
    ] },
  ] },
  { id: "help", title: "Troubleshooting", icon: "phone", blocks: [
    { faq: [
      ["I cannot convert", "Open Conversion status under the Convert button. It shows whether your wallet, the contract, the pool, your USDC and your gas are ready."],
      ["My confirmation email did not arrive", "Check spam. If the address already has an account, no new email is sent, so sign in instead. You can also continue with Google."],
      ["My balance shows zero", "Make sure the connected address is the one holding the tokens, and that the network is Avalanche Fuji."],
      ["How do I reach a person?", "Call +255 614 303 771 or email classicroykizzy@gmail.com."],
    ] },
  ] },
  { id: "build", title: "For developers", icon: "bank", blocks: [
    { p: "The web app uses Next.js and TypeScript, Reown AppKit with wagmi for wallets, Supabase for accounts and data, and Solidity contracts tested with Foundry and built on OpenZeppelin." },
    { table: [["GET /api/health", "Which settings are configured"], ["GET /api/handles", "Look up a username"]] },
    { p: "A merchant payment API, API keys and webhooks are planned. They are not available yet." },
  ] },
  { id: "roadmap", title: "Roadmap", icon: "shop", blocks: [
    { steps: [
      "Now: wallet, usernames, payment requests and test conversion on Fuji.",
      "Next: financial ledger and reconciliation.",
      "Then: developer API and merchant gateway.",
      "Later, only with legal approval and licensed partners: issuance backed by reserves, mobile money and cross-border routes.",
    ] },
  ] },
];

function Body({ b }: { b: Block }) {
  if (b.p) return <p>{b.p}</p>;
  if (b.list) return <ul>{b.list.map(x => <li key={x}>{x}</li>)}</ul>;
  if (b.steps) return <ol>{b.steps.map(x => <li key={x}>{x}</li>)}</ol>;
  if (b.code) return <pre><code>{b.code}</code></pre>;
  if (b.table) return <dl>{b.table.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
  return <>{b.faq!.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</>;
}

export default function Docs() {
  const [active, setActive] = useState(SECTIONS[0].id);
  useEffect(() => {
    const io = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-20% 0px -70% 0px" });
    SECTIONS.forEach(s => { const el = document.getElementById(s.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return <div className="dx">
    <header className="dx-hero">
      <div><span>Documentation</span><h1>Build and pay with CROP</h1><p>Everything about the wallet, the cTZS coin, usernames and conversion, in plain language.</p>
        <div className="dx-actions"><a href="#start">Quick start</a><Link href="/wallet">Open wallet</Link></div></div>
      <img src="/ctzs-coin.svg" alt="cTZS coin" width="170" height="170" />
    </header>
    <div className="dx-body">
      <nav aria-label="Sections">{SECTIONS.map(s => <a key={s.id} href={"#" + s.id} aria-current={active === s.id ? "true" : undefined}><Icon name={s.icon} size={16} />{s.title}</a>)}</nav>
      <article>{SECTIONS.map(s => <section key={s.id} id={s.id}><h2><i><Icon name={s.icon} size={20} /></i>{s.title}</h2>{s.blocks.map((b, i) => <Body key={i} b={b} />)}</section>)}</article>
    </div>
  </div>;
}
