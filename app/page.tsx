import Link from "next/link";
const steps = [
  ["Recipient shares a link", "They enter a name, country, network and phone number. The link contains none of it."],
  ["Sender pays in USDC", "Any Avalanche wallet. The sender sees the rate and fee before confirming."],
  ["CROP verifies on-chain", "The server checks the transaction receipt and contract event itself."],
  ["Recipient gets local money", "Mobile money payout. No wallet, no AVAX, no account needed."],
];
export default function Home() {
  return <div className="space-y-14">
    <section className="max-w-2xl space-y-5">
      <h1 className="text-4xl font-semibold leading-tight tracking-tight">Send USDC. They receive M-Pesa.</h1>
      <p className="text-lg text-muted">CROP turns a USDC payment on Avalanche into a mobile-money payout in Tanzania and Kenya. The recipient never touches crypto.</p>
      <div className="flex gap-3"><Link href="/create" className="btn">Create a payment link</Link></div>
      <p className="text-sm text-warn">Prototype on Avalanche Fuji testnet. Payouts are simulated unless a real provider is configured.</p>
    </section>
    <section className="grid gap-8 md:grid-cols-2">
      <div><h2 className="mb-3 font-semibold">Supported countries</h2><ul className="space-y-1 text-sm"><li>Tanzania: TZS</li><li>Kenya: KES</li></ul></div>
      <div><h2 className="mb-3 font-semibold">Supported networks</h2><ul className="space-y-1 text-sm"><li>M-Pesa (Tanzania, Kenya)</li><li>Airtel Money (Tanzania)</li><li>Mixx by Yas (Tanzania)</li></ul></div>
    </section>
    <section><h2 className="mb-4 font-semibold">How it works</h2>
      <ol className="divide-y divide-line border-y border-line">{steps.map(([t, d], i) => <li key={t} className="flex gap-4 py-4"><span className="w-5 text-muted">{i + 1}</span><div><p className="font-medium">{t}</p><p className="text-sm text-muted">{d}</p></div></li>)}</ol>
    </section>
  </div>;
}
