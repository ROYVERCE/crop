import type { Metadata } from "next";
import Link from "next/link";
import Providers from "./providers";
import { contacts } from "./contact";
import "./globals.css";
import "./wallet/wallet.css";

export const metadata: Metadata = { title: "CROP — Blockchain payments from Tanzania", description: "CROP builds blockchain solutions for local and cross-border payments. Testnet preview." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body><Providers>
      <header className="bar">
        <Link href="/" className="logo"><img src="/crop-mark.svg" alt="" width={32} height={32} />CROP</Link>
        <nav><Link href="/ctzs">cTZS</Link><Link href="/wallet">Wallet</Link><Link href="/convert">Convert</Link><Link href="/create">Request</Link></nav>
      </header>
      <main>{children}</main>
      <footer className="foot">
        <div>{contacts.map(([k, v, href]) => <a key={k} href={href}>{k}: {v}</a>)}</div>
        <p>© {new Date().getFullYear()} CROP. Testnet preview. Test tokens have no value.</p>
      </footer>
    </Providers></body></html>
  );
}
