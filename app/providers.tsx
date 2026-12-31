"use client";
import { createAppKit } from "@reown/appkit/react";
import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";
import { avalancheFuji } from "@reown/appkit/networks";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { WagmiProvider } from "wagmi";

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "missing-project-id";
const adapter = new WagmiAdapter({ projectId, networks: [avalancheFuji], ssr: true });
createAppKit({
  adapters: [adapter], projectId, networks: [avalancheFuji], defaultNetwork: avalancheFuji,
  metadata: { name: "CROP", description: "Testnet wallet for cTZS and USDC", url: "https://crop-ctzs.vercel.app", icons: ["https://crop-ctzs.vercel.app/crop-mark.svg"] },
  features: { email: true, socials: ["google"], analytics: false, swaps: false, onramp: false },
  themeMode: "dark", themeVariables: { "--w3m-accent": "#8a6446" },
});
export default function Providers({ children }: { children: React.ReactNode }) {
  const [qc] = useState(() => new QueryClient());
  return <WagmiProvider config={adapter.wagmiConfig}><QueryClientProvider client={qc}>{children}</QueryClientProvider></WagmiProvider>;
}
