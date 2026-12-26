import Link from "next/link";

const solutions = [
  ["Local payments", "Simple digital payments for people and small businesses.", "In testing"],
  ["Cross-border", "Moving value into and out of Tanzania with fewer steps.", "Planned"],
  ["Developer API", "Tools for apps and merchants to build on CROP.", "Coming soon"],
];
const steps = [
  ["Sign in", "Use Google, email or your own wallet."],
  ["Get test funds", "Free AVAX for fees and test USDC from faucets."],
  ["Send and receive", "Paste an address or show your QR code."],
];

export default function Home() {
  return (
    <div className="land">
      <section className="hero">
        <div>
          <h1>Payments for Tanzania, built on blockchain</h1>
          <p>Our mission: make money move simply, at home and across borders.</p>
          <div className="cta"><Link href="/wallet">Open wallet</Link><Link href="/ctzs">Explore cTZS</Link></div>
        </div>
        <div className="orbit" aria-hidden="true"><i /><i /><img src="/ctzs-coin.svg" alt="" /></div>
      </section>
      <h2>What we are building</h2>
      <ul className="cards">{solutions.map(([t, b, s]) => <li key={t}><small>{s}</small><h3>{t}</h3><p>{b}</p></li>)}</ul>
      <h2>Start in three steps</h2>
      <ol className="cards steps">{steps.map(([t, b], i) => <li key={t}><b>{i + 1}</b><h3>{t}</h3><p>{b}</p></li>)}</ol>
    </div>
  );
}
