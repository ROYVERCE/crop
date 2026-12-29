import type { Metadata } from "next";
import Providers from "./providers";
import { SiteProvider, SiteChrome } from "./site";
import "./globals.css";
import "./wallet/wallet.css";

export const metadata: Metadata = {
  title: "CROP — Blockchain payments from Tanzania",
  description: "Explore CROP's Avalanche Fuji testnet wallet and cTZS token prototype. Test tokens have no monetary value and cannot be redeemed for TZS.",
  metadataBase: new URL("https://crop-ctzs.vercel.app"),
  openGraph: { title: "CROP — Payments infrastructure, built for Africa", description: "A Tanzania-first blockchain payments prototype on Avalanche.", siteName: "CROP", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-theme="dark" suppressHydrationWarning><body id="top"><SiteProvider><Providers><SiteChrome>{children}</SiteChrome></Providers></SiteProvider></body></html>;
}
