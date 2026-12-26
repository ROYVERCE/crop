import type { Metadata } from "next";
import Link from "next/link";
import Providers from "./providers";
import "./globals.css";
import "./wallet/wallet.css";

export const metadata: Metadata = { title: "CROP wallet", description: "Send and receive test cTZS and USDC on Avalanche Fuji." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body><Providers>
      <header className="bar">
        <Link href="/" className="logo"><img src="/crop-mark.svg" alt="" width={32} height={32} />CROP</Link>
        <nav><Link href="/wallet">Wallet</Link><Link href="/convert">Convert</Link><Link href="/create">Request</Link></nav>
      </header>
      <main>{children}</main>
      <footer className="foot">Avalanche Fuji testnet. Test tokens have no value.</footer>
    </Providers></body></html>
  );
}
