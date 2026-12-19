import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import Providers from "./providers";
import "./globals.css";
const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex" });
export const metadata: Metadata = { title: "CROP: send USDC, receive mobile money", description: "Cross-border remittance on Avalanche with mobile-money payout." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={plex.variable}><body><Providers>
    <header className="border-b border-line bg-white"><nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
      <Link href="/" className="text-lg font-semibold tracking-tight">CROP</Link>
      <div className="flex items-center gap-5 text-sm"><Link href="/create">Create link</Link><Link href="/dashboard">Dashboard</Link><ConnectButton showBalance={false} chainStatus="icon" accountStatus="address" /></div>
    </nav></header>
    <main className="mx-auto max-w-5xl px-4 py-10">{children}</main>
  </Providers></body></html>;
}
