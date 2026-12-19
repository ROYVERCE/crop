import Link from "next/link";
import { CROP_PAYMENT_CHAINS } from "@/lib/payment-chains";

const corridors = [
  { title: "Wallet to mobile money", detail: "Start with a digital asset. Deliver local currency to a recipient's phone." },
  { title: "One transparent quote", detail: "See the estimated exchange rate, platform fee and recipient amount before signing." },
  { title: "Track every stage", detail: "Follow the source-chain payment and payout status with a clear transaction reference." },
];

export default function Home() {
  const enabled = CROP_PAYMENT_CHAINS.filter((chain) => chain.enabled);
  return (
    <div className="space-y-16 pb-12">
      <section className="relative isolate overflow-hidden rounded-[2rem] bg-ink px-6 py-12 text-white shadow-xl sm:px-10 sm:py-16 lg:px-16 lg:py-20">
        <div className="pointer-events-none absolute -right-28 -top-28 -z-10 h-[26rem] w-[26rem] rounded-full bg-signal/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-1/3 -z-10 h-80 w-80 rounded-full bg-teal-300/10 blur-3xl" />
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium tracking-wide text-white/75">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> CROSS-BORDER PAYMENT INFRASTRUCTURE
          </span>
          <h1 className="mt-7 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
            Move money across borders. <span className="text-emerald-300">Deliver locally.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/65 sm:text-lg sm:leading-8">
            CROP is building a simpler bridge between digital assets and everyday payments — starting with Tanzania mobile-money delivery.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/create" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-300 px-6 py-3 text-sm font-semibold text-ink hover:bg-emerald-200">Create a payment link <span className="ml-2">↗</span></Link>
            <Link href="/dashboard" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10">View network status</Link>
          </div>
          <p className="mt-6 text-xs leading-5 text-white/45">Developer preview. Test networks and simulated mobile-money payouts only. Do not send real funds.</p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {corridors.map((item, index) => (
          <article key={item.title} className="surface p-6 sm:p-7">
            <span className="text-xs font-semibold tracking-[0.18em] text-signal">0{index + 1}</span>
            <h2 className="mt-5 text-lg font-semibold tracking-tight">{item.title}</h2>
            <p className="mt-3 text-sm leading-6 text-muted">{item.detail}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-8 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-signal">Network strategy</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Different networks. One payment experience.</h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-muted">CROP is adding chain-specific payment verification behind one checkout. A network is only enabled after its token and CROP router are deployed and configured.</p>
        </div>
        <div className="surface p-5 sm:p-7">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <h3 className="font-semibold">EVM payment networks</h3>
            <span className="rounded-full bg-paper px-3 py-1 text-xs text-muted">{enabled.length} configured</span>
          </div>
          <div className="mt-2 divide-y divide-line">
            {CROP_PAYMENT_CHAINS.map((chain) => (
              <div key={chain.id} className="flex items-center justify-between gap-4 py-4">
                <div><p className="text-sm font-semibold">{chain.name}</p><p className="mt-1 text-xs text-muted">Chain ID {chain.id}</p></div>
                <span className={chain.enabled ? "rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800" : "rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800"}>{chain.enabled ? "Addresses set" : "Setup required"}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-2xl bg-paper p-4 text-xs leading-5 text-muted">Solana is a separate integration and is not yet enabled for payments. We will not represent an unsupported network as live.</div>
        </div>
      </section>

      <section className="rounded-3xl border border-line bg-white px-6 py-8 sm:px-9 sm:py-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-signal">Start a test payment</p><h2 className="mt-2 text-2xl font-semibold tracking-tight">Build and test a payment flow.</h2><p className="mt-2 text-sm text-muted">Create a recipient link and inspect the checkout on your phone.</p></div>
          <Link href="/create" className="btn shrink-0">Create payment link</Link>
        </div>
      </section>
    </div>
  );
}
