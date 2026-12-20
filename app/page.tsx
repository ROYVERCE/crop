import Link from "next/link";

const pillars = [
  { number: "01", title: "Local currency", body: "A clear path for Tanzanian Shillings to become usable in digital payment flows, with issuer and reserve controls designed in from day one." },
  { number: "02", title: "On-chain settlement", body: "Use Avalanche infrastructure to coordinate transparent, programmable transfers and settlement between supported networks." },
  { number: "03", title: "Cross-border access", body: "Build the rails that can connect local payment systems with digital dollars, stablecoins and regional payment corridors." },
];

const steps = [
  { number: "01", title: "Connect", body: "A wallet or application starts a payment through a supported CROP integration." },
  { number: "02", title: "Settle on-chain", body: "The transaction is verified on the configured Avalanche network." },
  { number: "03", title: "Deliver locally", body: "A licensed, integrated payout partner can deliver local currency when that service is available." },
];

export default function Home() {
  return (
    <div className="crop-home">
      <section className="hero-shell">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-glow hero-glow-one" aria-hidden="true" />
        <div className="hero-glow hero-glow-two" aria-hidden="true" />
        <div className="hero-content">
          <div className="eyebrow"><span className="live-dot" /> BUILDING ON AVALANCHE <span className="eyebrow-divider">/</span> TANZANIA FIRST</div>
          <h1>Local money.<br /><span className="hero-accent">Global rails.</span></h1>
          <p className="hero-copy">CROP is building stablecoin and payment infrastructure to connect local currencies with on-chain finance — starting with the Tanzanian Shilling.</p>
          <div className="hero-actions">
            <Link href="/create" className="button-primary">Explore the test build <span aria-hidden="true">↗</span></Link>
            <a href="#vision" className="button-secondary">Discover CROP <span aria-hidden="true">↓</span></a>
          </div>
          <div className="hero-footnote"><span className="status-pill">TESTNET DEVELOPMENT</span><span>No real-money services are currently offered.</span></div>
        </div>
        <div className="hero-art" aria-label="Abstract CROP network illustration">
          <div className="orbit orbit-outer" />
          <div className="orbit orbit-middle" />
          <div className="orbit orbit-inner" />
          <div className="orbit-node node-top" />
          <div className="orbit-node node-right" />
          <div className="orbit-node node-bottom" />
          <div className="orbit-node node-left" />
          <div className="core-mark"><span>C</span><i /></div>
          <div className="floating-label label-chain"><span className="mini-pulse" /> AVALANCHE C-CHAIN</div>
          <div className="floating-label label-token"><strong>cTZS</strong><span>LOCAL VALUE LAYER</span></div>
          <div className="floating-label label-settle"><span className="label-arrow">↗</span><span>ON-CHAIN<br />SETTLEMENT</span></div>
        </div>
        <div className="hero-bottomline"><span>PAYMENTS INFRASTRUCTURE</span><span>01 — 03</span></div>
      </section>

      <section id="vision" className="section-intro section-pad">
        <div className="section-kicker">01 / THE OPPORTUNITY</div>
        <div className="intro-layout">
          <h2>Money moves globally.<br /><span className="muted-heading">Local systems don't always move with it.</span></h2>
          <div className="intro-copy"><p>Cross-border payments can involve multiple providers, conversion steps and settlement delays. Meanwhile, stablecoins are making digital value easier to move — but local currency access, redemption and trust still matter.</p><p>CROP is being designed to connect those layers responsibly: local currency, blockchain settlement and real-world payment infrastructure.</p></div>
        </div>
      </section>

      <section className="dark-section section-pad">
        <div className="section-kicker light-kicker">02 / WHAT WE ARE BUILDING</div>
        <div className="section-heading-row"><h2>One infrastructure.<br /><span className="muted-heading-dark">Three connected layers.</span></h2><p>Designed for developers, payment providers and people moving value across borders.</p></div>
        <div className="pillar-grid">
          {pillars.map((item) => <article className="pillar-card" key={item.number}><span className="pillar-number">{item.number}</span><div className="pillar-symbol">{item.number === "01" ? "◉" : item.number === "02" ? "⌘" : "↗"}</div><h3>{item.title}</h3><p>{item.body}</p><span className="card-line" /></article>)}
        </div>
      </section>

      <section className="section-pad token-section">
        <div className="section-kicker">03 / THE LOCAL VALUE LAYER</div>
        <div className="token-layout">
          <div><h2>Meet <span className="red-text">cTZS.</span><br />A Tanzanian shilling concept for on-chain finance.</h2><p className="body-large">CROP's planned cTZS token is designed to represent Tanzanian Shilling value on Avalanche, with a six-decimal token format and controlled issuance.</p><p className="body-muted">A token contract alone does not make a stablecoin trustworthy. A real launch requires a qualified issuer, safeguarded TZS reserves, clear redemption, reconciliation, independent assurance and regulatory approval.</p></div>
          <div className="token-card"><div className="token-card-top"><span className="token-brand"><span className="token-logo">C</span> CROP / TOKEN DESIGN</span><span className="token-state">IN DEVELOPMENT</span></div><div className="token-value">cTZS</div><div className="token-subtitle">Tanzanian Shilling · Planned on Avalanche</div><div className="token-divider" /><div className="token-facts"><div><span>Network</span><strong>Avalanche C-Chain</strong></div><div><span>Decimals</span><strong>6</strong></div><div><span>Launch stage</span><strong>Fuji testnet build</strong></div><div><span>Fiat backing</span><strong>Not yet established</strong></div></div><div className="token-disclaimer">Illustrative token design. Not a live or redeemable TZS stablecoin.</div></div>
        </div>
      </section>

      <section className="flow-section section-pad">
        <div className="section-kicker">04 / HOW IT CAN WORK</div>
        <div className="section-heading-row"><h2>From digital value<br />to local delivery.</h2><p>The intended payment journey. Real-world payout depends on regulated partners and completed integrations.</p></div>
        <div className="flow-track">{steps.map((step, index) => <article className="flow-step" key={step.number}><div className="flow-top"><span>{step.number}</span>{index < 2 && <i />}</div><h3>{step.title}</h3><p>{step.body}</p></article>)}</div>
      </section>

      <section className="network-section section-pad">
        <div className="network-panel"><div className="network-copy"><div className="section-kicker light-kicker">05 / NETWORK FOUNDATION</div><h2>Built for Avalanche.<br /><span className="muted-heading-dark">Starting with C-Chain.</span></h2><p>CROP's first development environment targets Avalanche Fuji. The initial scope is deliberately focused before expanding to additional Avalanche networks through established interoperability components.</p><a href="https://www.avax.network/" target="_blank" rel="noreferrer" className="text-link">Explore Avalanche <span>↗</span></a></div><div className="network-visual"><div className="network-ring ring-a" /><div className="network-ring ring-b" /><div className="network-core"><span>AVAX</span><strong>C-CHAIN</strong></div><div className="network-chip chip-one">FUJI TESTNET</div><div className="network-chip chip-two">EVM</div><div className="network-chip chip-three">cTZS DESIGN</div></div></div>
      </section>

      <section id="roadmap" className="roadmap-section section-pad">
        <div className="section-kicker">06 / THE ROAD AHEAD</div><h2>Build carefully.<br /><span className="muted-heading">Earn trust at every step.</span></h2>
        <div className="roadmap-list"><div><span className="roadmap-index">01</span><div><strong>Testnet foundation</strong><p>Token controls, payment flow and developer testing on Fuji.</p></div><span className="roadmap-status">IN PROGRESS</span></div><div><span className="roadmap-index">02</span><div><strong>Issuer and reserve framework</strong><p>Identify qualified partners and establish legal, custody and reconciliation controls.</p></div><span className="roadmap-status planned">PLANNED</span></div><div><span className="roadmap-index">03</span><div><strong>Payment and interoperability pilots</strong><p>Integrate approved payout partners and Avalanche-native cross-chain messaging.</p></div><span className="roadmap-status planned">PLANNED</span></div></div>
      </section>

      <section className="founder-section section-pad"><div className="founder-card"><div className="founder-mark">C<span>.</span></div><div><div className="section-kicker light-kicker">FOUNDED IN TANZANIA</div><h2>Building financial infrastructure for a more connected economy.</h2><p>CROP was founded by <strong>Clever Philimoni</strong>, with a vision to connect local currencies, stablecoin technology and cross-border payments through open blockchain infrastructure.</p></div><div className="founder-side"><span>FOUNDER & CEO</span><strong>Clever Philimoni</strong><span className="founder-location">TANZANIA 🇹🇿</span></div></div></section>

      <section className="closing-section section-pad"><div className="closing-kicker">THE NEXT CHAPTER STARTS HERE</div><h2>Local roots.<br /><span>Borderless ambition.</span></h2><p>Explore the early CROP build and follow the infrastructure as it develops.</p><div className="hero-actions"><Link href="/create" className="button-primary">Explore the test build <span>↗</span></Link><a href="https://github.com/ROYVERCE/crop" target="_blank" rel="noreferrer" className="button-secondary">View on GitHub <span>↗</span></a></div></section>
    </div>
  );
}
