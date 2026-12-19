import Link from "next/link";

const steps = [
  ["Create a payment request", "Choose the destination, mobile-money network and recipient."],
  ["Sender connects a wallet", "CROP is being built for multiple EVM wallets and Solana wallets."],
  ["Review the full quote", "See the exchange rate, network cost and service fees before signing."],
  ["Track delivery", "Follow source confirmation, route settlement and mobile-money payout."],
];

const rails = ["M-Pesa", "Airtel Money", "Mixx by Yas", "HaloPesa"];

export default function Home() {
  return (
    <div className="space-y-16 pb-10">
      <section className="relative overflow-hidden rounded-3xl border border-line bg-white px-6 py-12 shadow-sm md:px-12 md:py-16">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-signal/10 blur-3xl" />
        <div className="relative max-w-2xl space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-signal">Cross-border payments infrastructure</p>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight md:text-6xl">Move value across borders. Deliver locally.</h1>
          <p className="max-w-xl text-base leading-7 text-muted md:text-lg">
            CROP is building a simpler way to send digital dollars and deliver local money through mobile-money networks.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/create" className="btn">Create a payment link</Link>
            <a href="#how-it-works" className="inline-flex items-center rounded border border-line px-4 py-2.5 text-sm font-medium hover:bg-paper">How it works</a>
          </div>
          <p className="text-xs text-warn">Developer preview · Avalanche Fuji testnet · Mobile-money payouts are simulated. No real money moves.</p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          ["Multiple networks", "Avalanche first, with Polygon, BNB Chain and Solana in the integration roadmap."],
          ["One payment experience", "A consistent quote, payment status and receipt across supported wallet types."],
          ["Local delivery", "Tanzania mobile-money rails, including HaloPesa, are being prepared for provider testing."],
        ].map(([title, body]) => (
          <article key={title} className="rounded-2xl border border-line bg-white p-5">
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{body}</p>
          </article>
        ))}
      </section>

      <section className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-signal">Local payout options</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">Built around how people receive money</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {rails.map((rail) => <span key={rail} className="rounded-full border border-line bg-white px-4 py-2 text-sm">{rail}</span>)}
        </div>
        <p className="text-sm text-muted">These are target payout rails. Availability depends on a contracted provider, corridor, account approval and live payout testing.</p>
      </section>

      <section id="how-it-works" className="space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-signal">The flow</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">From sender to recipient</h2>
        </div>
        <ol className="grid gap-3 md:grid-cols-2">
          {steps.map(([title, body], i) => (
            <li key={title} className="flex gap-4 rounded-2xl border border-line bg-white p-5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-signal/10 text-sm font-semibold text-signal">{i + 1}</span>
              <div><p className="font-medium">{title}</p><p className="mt-1 text-sm leading-6 text-muted">{body}</p></div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
