import type { Metadata } from "next";
import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import Providers from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "CROP — Local money. Global rails.",
  description: "CROP is building stablecoin and cross-border payment infrastructure connecting local currencies with on-chain finance, starting in Tanzania.",
  applicationName: "CROP",
  metadataBase: new URL("https://crop-git-main-royverces-projects.vercel.app"),
  openGraph: {
    title: "CROP — Local money. Global rails.",
    description: "Stablecoin and cross-border payment infrastructure, starting with the Tanzanian Shilling.",
    siteName: "CROP",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <div className="site-announcement"><span className="announcement-dot" /> CROP IS IN DEVELOPMENT <span className="announcement-separator">·</span> FUJI TESTNET FIRST</div>
          <header className="site-header">
            <nav className="site-nav" aria-label="Main navigation">
              <Link href="/" className="brand-lockup" aria-label="CROP home">
                <img src="/crop-mark.svg" alt="" width={34} height={34} />
                <span className="brand-word">CROP<small>PAYMENT INFRASTRUCTURE</small></span>
              </Link>
              <div className="nav-links">
                <a href="/#vision">Vision</a>
                <a href="/#vision">Infrastructure</a>
                <a href="/#roadmap">Roadmap</a>
                <Link href="/wallet">Wallet</Link>
                <Link href="/dashboard">Network</Link>
              </div>
              <div className="nav-actions">
                <div className="wallet-connect"><ConnectButton showBalance={false} chainStatus="icon" accountStatus={{ smallScreen: "avatar", largeScreen: "address" }} /></div>
                <Link href="/create" className="nav-cta">Open test app <span>↗</span></Link>
              </div>
            </nav>
          </header>
          <main>{children}</main>
          <footer className="site-footer">
            <div className="footer-main">
              <div className="footer-brand"><Link href="/" className="brand-lockup"><img src="/crop-mark.svg" alt="" width={34} height={34} /><span className="brand-word">CROP<small>PAYMENT INFRASTRUCTURE</small></span></Link><p>Local money. Global rails.<br />Building from Tanzania. 🇹🇿</p></div>
              <div className="footer-column"><strong>Explore</strong><a href="/#vision">Our vision</a><a href="/#vision">Infrastructure</a><a href="/#roadmap">Roadmap</a></div>
              <div className="footer-column"><strong>Develop</strong><Link href="/create">Test payment</Link><Link href="/dashboard">Network status</Link><a href="https://github.com/ROYVERCE/crop" target="_blank" rel="noreferrer">GitHub ↗</a></div>
              <div className="footer-column"><strong>Network</strong><a href="https://www.avax.network/" target="_blank" rel="noreferrer">Avalanche ↗</a><span>Avalanche Fuji testnet</span><span>cTZS · In development</span></div>
            </div>
            <div className="footer-bottom"><span>© {new Date().getFullYear()} CROP. All rights reserved.</span><span>Founded by Clever Philimoni · Tanzania</span><span>Testnet only · No real-money payouts</span></div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
