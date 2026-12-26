import Link from "next/link";

const sections = [
  ["what", "What is cTZS?", ["A test token on Avalanche Fuji, with 6 decimals.", "It is designed to explore a digital Tanzanian shilling. Today it has no value and is not backed by or redeemable for shillings."]],
  ["rules", "Token rules", ["Only the token owner can create new cTZS. Holders can burn their own.", "Conversion uses a fixed test rate set by the owner, not a market rate, and is limited to what the pool holds."]],
  ["terms", "Terms of use", ["This is an experimental service, offered as is. It may change, stop or be reset.", "Do not send real funds or mainnet assets. Do not buy or sell test tokens. You are responsible for your wallet, and blockchain transfers cannot be reversed."]],
  ["privacy", "Privacy", ["Wallet addresses and transactions are public on the blockchain.", "Email and Google sign-in are handled by Reown, and the site is hosted by Vercel. Both process data under their own policies. CROP runs no user database for this app."]],
  ["api", "API documentation", ["Coming soon."]],
] as const;

export default function Ctzs() {
  return (
    <div className="land doc">
      <img src="/ctzs-coin.svg" alt="cTZS coin" width={96} height={96} />
      <h1>cTZS</h1>
      <nav>{sections.map(([id, title]) => <a key={id} href={`#${id}`}>{title}</a>)}</nav>
      {sections.map(([id, title, lines]) => <section key={id} id={id}><h2>{title}</h2>{lines.map((l) => <p key={l}>{l}</p>)}</section>)}
      <div className="cta"><Link href="/wallet">Open wallet</Link></div>
    </div>
  );
}
