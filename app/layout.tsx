import type { Metadata } from "next";
import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import Providers from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "CROP — Cross-border payments",
  description: "Send digital value across networks and deliver local money through mobile-money partners.",
  applicationName: "CROP",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <header className="sticky top-0 z-40 border-b border-line/80 bg-white/90 backdrop-blur-xl">
            <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
              <Link href="/" className="flex items-center gap-3" aria-label="CROP home">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ink text-sm font-bold tracking-tight text-white">C</span>
                <span><span className="block text-base font-semibold tracking-tight">CROP</span><span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-muted">Move value forward</span></span>
              </Link>
              <div className="flex items-center gap-2 sm:gap-5">
                <Link className="rounded-lg px-2 py-2 text-sm font-semibold text-signal md:hidden" href="/create">Send</Link>
                <div className="hidden items-center gap-5 text-sm font-medium text-muted md:flex">
                  <Link className="hover:text-ink" href="/create">Create payment</Link>
                  <Link className="hover:text-ink" href="/dashboard">Network status</Link>
                </div>
                <ConnectButton showBalance={false} chainStatus="icon" accountStatus={{ smallScreen: "avatar", largeScreen: "address" }} />
              </div>
            </nav>
          </header>
          <main className="mx-auto min-h-[calc(100vh-76px)] max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">{children}</main>
          <footer className="border-t border-line bg-white">
            <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
              <span>© {new Date().getFullYear()} CROP. Cross-border payment infrastructure.</span>
              <span>Developer preview · Test networks only · No real-money payouts</span>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
