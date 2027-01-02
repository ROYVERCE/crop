import type { Metadata } from "next";
import { Suspense } from "react";
import NavProgress from "./nav-progress";
import Providers from "./providers";
import { SiteProvider } from "./site";
import { SiteHeader, SiteFooter } from "./site-chrome";
import "@fontsource-variable/inter";
import "@fontsource-variable/sora";
import "./globals.css";
import "./wallet/wallet.css";
import "./refresh.css";

export const metadata: Metadata = {
  title: "CROP — Blockchain payment infrastructure",
  description: "CROP is exploring blockchain payment infrastructure connecting Tanzania with the global digital economy. Testnet preview on Avalanche Fuji.",
  openGraph: { title: "CROP — Blockchain payment infrastructure", description: "Building better ways to move value from Tanzania to the world.", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-theme="dark"><body><SiteProvider><Providers>
    <Suspense fallback={null}><NavProgress /></Suspense>
    <SiteHeader />
    <main>{children}</main>
    <SiteFooter />
  </Providers></SiteProvider></body></html>;
}
